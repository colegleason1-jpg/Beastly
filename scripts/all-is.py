"""Bounce the three voices of All Is or Physis to a stereo recording."""
import argparse
import base64
import os
from pathlib import Path
import subprocess
import tempfile
import wave
from playwright.sync_api import sync_playwright

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--physis',action='store_true',help='Render a full cycle of the first tree')
physis=parser.parse_args().physis
name='Physis' if physis else 'All-Is'
source='Physis-Vesper' if physis else 'All-Is'
out = Path(os.getenv('SHOT_DIR', 'dist'))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw, tempfile.TemporaryDirectory() as scratch:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    p=browser.new_page()
    p.evaluate('window.requestAnimationFrame = () => 0')
    p.set_content((Path('dist')/(source+'.html')).read_text())
    frames,voices=p.evaluate("""async tree=>{
        // Play each of the opening three notes once more after the common period.
        const end=tree?5+1170:3+7*11*13
        const ac=new OfflineAudioContext(2,Math.ceil((end/3+5)*44100),44100)
        const master=instrument(ac)
        // Synthesize each flower once. Reuse its stereo waveform for the full
        // arrangement, then apply the shared echo and compressor exactly once.
        const tones=[]
        for(let i=0;i<anchors.length;i++){
          const single=new OfflineAudioContext(2,4*44100,44100)
          const pan=single.createStereoPanner()
          pan.pan.value=(anchors[i][0]-.5)*1.45
          pan.connect(single.destination)
          voice(single,pan,i,0,1)
          const b=await single.startRendering()
          tones.push([b.getChannelData(0),b.getChannelData(1)])
        }
        const mix=ac.createBuffer(2,ac.length,44100)
        const left=mix.getChannelData(0),right=mix.getChannelData(1)
        const q=sequencer()
        q.fire(loaded.start)
        let voices=0
        for(let step=0;step<=end;step++){
          const hits=q.step(loaded.edges)
          const start=step*14700+5292
          for(const i of hits){
            const [a,b]=tones[i],amp=1/Math.sqrt(hits.length)
            for(let j=0;j<a.length;j++){
              left[start+j]+=amp*a[j]
              right[start+j]+=amp*b[j]
            }
          }
          voices+=hits.length
        }
        const source=ac.createBufferSource()
        source.buffer=mix
        source.connect(master)
        source.start()
        const buffer=await ac.startRendering()
        window.stereo=[buffer.getChannelData(0),buffer.getChannelData(1)]
        return [buffer.length,voices]
    }""",physis)
    print(frames,'frames and',voices,'notes including the return',flush=True)
    wav=Path(scratch)/'score.wav'
    with wave.open(str(wav),'wb') as file:
        file.setparams((2,2,44100,0,'NONE','NONE'))
        for start in range(0,frames,262144):
            chunk=p.evaluate("""([offset,n])=>{
                const pcm=new Int16Array(n*2)
                for(let j=0;j<n;j++)for(let ch=0;ch<2;ch++)
                  pcm[2*j+ch]=Math.max(-32767,Math.min(32767,Math.round(stereo[ch][offset+j]*32767)))
                const bytes=new Uint8Array(pcm.buffer)
                let data=''
                for(let i=0;i<bytes.length;i+=8192)data+=String.fromCharCode(...bytes.slice(i,i+8192))
                return btoa(data)
            }""",[start,min(frames-start,262144)])
            file.writeframesraw(base64.b64decode(chunk))
    browser.close()
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(wav),
                    '-af',f'loudnorm=I=-16:TP=-2:LRA=10,afade=t=out:st={frames/44100-2.6:.3f}:d=2.6','-ar','44100',
                    '-metadata','title='+name.replace('-',' '),'-metadata','album=Vesper','-metadata','artist=Athanor',
                    '-c:a','aac','-b:a','192k','-movflags','+faststart',str(out/(name+'.m4a'))],check=True)
