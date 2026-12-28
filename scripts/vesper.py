"""Render the actual Vesper score and synth to a film with Playwright and ffmpeg."""
import base64
import os
from pathlib import Path
import subprocess
import tempfile
import wave
from playwright.sync_api import sync_playwright

fps, seconds = 24, 18
out = Path(os.getenv('SHOT_DIR', 'dist'))
out.mkdir(exist_ok=True, parents=True)
source = Path('web/spells/vesper.html').read_text()
with sync_playwright() as pw, tempfile.TemporaryDirectory() as scratch:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    p = browser.new_page(viewport={'width':1080,'height':780},reduced_motion='no-preference')
    # Drive the simulation with a frame clock so slow rendering never alters the music.
    p.evaluate('window.requestAnimationFrame = () => 0')
    p.set_content(source)
    p.evaluate("""()=>{
        window.notesToPlay=[]
        ring=(i,s=1)=>notesToPlay.push([t,i,s])
        window.pen=(a,b,f,x,y)=>{
          const u=anchors[a],v=anchors[b]
          return [u[0]+(v[0]-u[0])*f+x*sin(PI*f),u[1]+(v[1]-u[1])*f+y*sin(PI*f)]
        }
    }""")
    clip = Path(scratch)/'silent.mp4'
    video = subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg',
        '-framerate',str(fps),'-i','pipe:0','-c:v','libx264','-preset','veryfast','-threads','2',
        '-crf','17','-pix_fmt','yuv420p',str(clip)],stdin=subprocess.PIPE)
    for i in range(fps*seconds):
        data = p.evaluate("""([i,fps])=>{
          advance(1/fps)
          // A branch, then a second bridge bringing the music back around.
          for(const [a,b,start,n,x,y] of [[5,2,108,32,-.18,.26],[2,6,219,40,.22,-.16]]){
            if(i===start)gesture={from:a,dest:b,trail:[]}
            if(i>=start&&i<start+n)gesture.trail.push(pen(a,b,(i-start+1)/n,x,y))
            if(i===start+n)join(a,b,n*1000/fps,gesture.trail)
          }
          paint()
          return canvas.toDataURL('image/jpeg',.96).split(',')[1]
        }""",[i,fps])
        video.stdin.write(base64.b64decode(data))
        if i==70:
            p.screenshot(path=out/'Vesper.png')
        if i%96==0:
            print('Rendered',i,'frames',flush=True)
    video.stdin.close()
    if video.wait():
        raise RuntimeError('Could not encode film')
    audio = p.evaluate("""async seconds=>{
        const ac=new OfflineAudioContext(1,44100*seconds,44100)
        const bus=instrument(ac)
        for(const [time,i,level] of notesToPlay)voice(ac,bus,i,time,level)
        const samples=(await ac.startRendering()).getChannelData(0)
        const bytes=new Uint8Array(Int16Array.from(samples,(x,i)=>Math.max(-32767,Math.min(32767,x*52000*Math.min(1,(samples.length-i)/66150)))).buffer)
        let data=''
        for(let i=0;i<bytes.length;i+=8192)data+=String.fromCharCode(...bytes.slice(i,i+8192))
        return btoa(data)
    }""",seconds)
    print(p.evaluate('notesToPlay.length'),'notes')
    sound = Path(scratch)/'score.wav'
    with wave.open(str(sound),'wb') as file:
        file.setparams((1,2,44100,0,'NONE','NONE'))
        file.writeframes(base64.b64decode(audio))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(clip),'-i',str(sound),'-c:v','copy',
        '-c:a','aac','-b:a','192k','-movflags','+faststart',str(out/'Vesper.mp4')],check=True)
    browser.close()
