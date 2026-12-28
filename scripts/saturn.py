"""Record the first closed orbit of the orchard, with the echo already ringing."""
import base64
import os
from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright

out = Path(os.getenv("SHOT_DIR", "dist"))
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"))
    page = browser.new_page(reduced_motion="reduce")
    page.set_content(Path("web/spells/orpheus.html").read_text())
    report = page.evaluate("""async () => {
        const route = generations(initial.song)
        let event = route.next()
        while(!event.done)event=route.next()
        const {entry,period,songs}=event.value
        if(!period)throw Error('The score did not return in time')
        const music = songs.slice(entry).flat()
        const asBytes = bytes => {
          let raw=''
          for(let j=0;j<bytes.length;j+=8192)raw+=String.fromCharCode(...bytes.slice(j,j+8192))
          return btoa(raw)
        }
        window.loopMidi=asBytes(midi({chords:music,loop:0}))
        const rate=48000,warm=15,length=music.length/3
        const audio=new OfflineAudioContext(2,rate*(warm+length+1),rate)
        // Strike each bell once. Reuse those waveforms at sample-accurate
        // offsets in the stereo field, then run the mixed track through
        // the instrument's original echo and compressor just once.
        const bank=[]
        for(let i=0;i<8;i++){
          const sample=new OfflineAudioContext(1,4*rate,rate)
          voice(sample,sample.destination,i,0,1)
          bank.push((await sample.startRendering()).getChannelData(0))
        }
        const track=audio.createBuffer(2,audio.length,rate)
        const left=track.getChannelData(0),right=track.getChannelData(1)
        for(let j=-warm*3;j<music.length+3;j++){
          const phase=(j+music.length)%music.length
          const attack=(j+warm*3)*(rate/3)
          const pitches=pitchOrder.filter(i=>music[phase]&1<<i)
          for(const i of pitches){
            const pan=.5*heights[i]/12+.32*Math.sin(tauO*phase/music.length)
            const angle=(pan+1)*Math.PI/4
            const l=Math.cos(angle)/Math.sqrt(pitches.length)
            const r=Math.sin(angle)/Math.sqrt(pitches.length)
            const tone=bank[i],n=Math.min(tone.length,left.length-attack)
            for(let k=0;k<n;k++){
              left[attack+k]+=tone[k]*l
              right[attack+k]+=tone[k]*r
            }
          }
        }
        const source=audio.createBufferSource()
        source.buffer=track
        source.connect(instrument(audio))
        source.start()
        const buffer=await audio.startRendering()
        const stereo=[0,1].map(k=>buffer.getChannelData(k).subarray(rate*warm))
        let peak=0,delta=0
        for(const ch of stereo){
          for(let j=0;j<length*rate;j++)peak=Math.max(peak,Math.abs(ch[j]))
          for(let j=0;j<rate;j++)delta=Math.max(delta,Math.abs(ch[j]-ch[j+length*rate]))
        }
        window.segment=t=>{
          const data=new DataView(new ArrayBuffer(rate*4))
          for(let j=0;j<rate;j++)for(let k=0;k<2;k++)
            data.setInt16(j*4+k*2,Math.round(stereo[k][t*rate+j]*29000/peak),true)
          return asBytes(new Uint8Array(data.buffer))
        }
        return {entry,period,length,peak,delta}
    }""")
    print(report, flush=True)
    assert report["period"] == 21 and report["entry"] == 76
    assert report["peak"] > 0 and report["delta"] < .0001
    (out / "Saturn.mid").write_bytes(base64.b64decode(page.evaluate("loopMidi")))
    encoder = subprocess.Popen([
        "ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", "48000", "-ac", "2", "-i", "pipe:0",
        "-metadata", "title=Saturn’s Return", "-c:a", "flac", str(out / "Saturn.flac"),
        "-metadata", "title=Saturn’s Return", "-c:a", "aac", "-b:a", "192k", str(out / "Saturn.m4a")
    ], stdin=subprocess.PIPE)
    for t in range(report["length"]):
        encoder.stdin.write(base64.b64decode(page.evaluate("t=>segment(t)", t)))
    encoder.stdin.close()
    if encoder.wait():
        raise RuntimeError("Audio encoding failed")
    browser.close()
