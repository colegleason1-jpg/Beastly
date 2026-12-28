"""Print one complete orbit of Nereid's repeating voices as stereo PCM."""
import base64
import os
from pathlib import Path
import wave
from playwright.sync_api import sync_playwright

out = Path(os.getenv("SHOT_DIR", "dist"))
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"))
    page = browser.new_page(reduced_motion="reduce")
    page.set_content(Path("web/spells/nereid.html").read_text())
    # One tick at 48 kHz is exactly 125 Web Audio blocks. Start playback
    # before the loop and compare the first second of the following lap.
    report = page.evaluate("""async () => {
        const { loop, chords } = phrase(initial)
        const song = chords.slice(loop)
        const period = song.length
        const rate = 48000, tick = rate / 3, warm = 45, size = tick * period
        const audio = new OfflineAudioContext(2, tick * (warm + period + 3), rate)
        const master = instrument(audio)
        for(let j = -warm; j < period + 3; j++){
          const phase = (j + period) % period
          const mask = song[phase]
          const fish = notes.map((_,i)=>i).filter(i => mask & (1 << i))
          for(const i of fish){
            const pan = audio.createStereoPanner()
            pan.pan.value = .72 * sin(PI + i * PI/4 + 3 * tau * phase / period)
            pan.connect(master)
            voice(audio, pan, i, (j + warm)/3, 1/sqrt(fish.length))
          }
        }
        const buffer = await audio.startRendering()
        const left = buffer.getChannelData(0).subarray(warm*tick)
        const right = buffer.getChannelData(1).subarray(warm*tick)
        let peak = 0, delta = 0
        for(const channel of [left,right]){
           for(let j=0; j<size; j++)peak=max(peak,abs(channel[j]))
           for(let j=0; j<rate; j++)delta=max(delta,abs(channel[j]-channel[j+size]))
        }
        const level = 29000/peak
        window.readSecond = i => {
           const samples = new DataView(new ArrayBuffer(rate*4))
           for(let k=0; k<rate; k++){
             samples.setInt16(k*4,round(left[i*rate+k]*level),true)
             samples.setInt16(k*4+2,round(right[i*rate+k]*level),true)
           }
           let text = ''
           const bytes = new Uint8Array(samples.buffer)
           for(let j=0;j<bytes.length;j+=8192)text+=String.fromCharCode(...bytes.slice(j,j+8192))
           return btoa(text)
        }
        return {period,peak,delta,seconds:size/rate}
    }""")
    print(report, flush=True)
    assert report["seconds"] == 77 and report["peak"] > 0 and report["delta"] < .0001
    with wave.open(str(out / "Nereid-77.wav"), "wb") as song:
        song.setparams((2, 2, 48000, 0, "NONE", "NONE"))
        for second in range(report["seconds"]):
            song.writeframes(base64.b64decode(page.evaluate("i=>readSecond(i)", second)))
    browser.close()
