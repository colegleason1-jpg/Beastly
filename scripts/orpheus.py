"""Capture two generations and their playable rings."""
import argparse
import base64
import os
from pathlib import Path
import subprocess
import tempfile
import wave
from playwright.sync_api import sync_playwright

options = argparse.ArgumentParser(description=__doc__)
options.add_argument('--echo', action='store_true', help='film the songbird and the tree it grows')
echo = options.parse_args().echo
title = 'Echo' if echo else 'Orpheus'
seconds = 26 if echo else 32
out=Path(os.getenv('SHOT_DIR','dist'))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw, tempfile.TemporaryDirectory() as folder:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    p=browser.new_page(viewport={'width':864,'height':1152},reduced_motion='reduce')
    p.on('pageerror',lambda e:print(str(e),flush=True))
    p.evaluate('window.requestAnimationFrame=()=>1')
    p.set_content(Path('web/spells/orpheus.html').read_text())
    p.evaluate("()=>{document.querySelector('header').hidden=document.querySelector('footer').hidden=true;measure();paint()}")
    p.evaluate('('+Path('scripts',title.lower()+'-film.js').read_text()+')()')
    for key,name in enumerate(['Echo'] if echo else ['Orpheus','Orpheus-child']):
        uri=p.evaluate('i=>prints[i]',key)
        (out/(name+'.png')).write_bytes(base64.b64decode(uri.split(',')[1]))
    video=Path(folder)/'score.mp4'
    pipe=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg',
        '-framerate','24','-i','pipe:0','-c:v','libx264','-preset','veryfast','-threads','2',
        '-g','24','-crf','17','-pix_fmt','yuv420p',str(video)],stdin=subprocess.PIPE)
    for i in range(seconds*24):
        img=p.evaluate('i=>recordFrame(i)',i)
        pipe.stdin.write(base64.b64decode(img))
        if i%96==0:
            print(i,'frames',flush=True)
    pipe.stdin.close()
    if pipe.wait():
        raise RuntimeError('Video encoding failed')
    wav=Path(folder)/'score.wav'
    with wave.open(str(wav),'wb') as file:
        file.setparams((2,2,44100,0,'NONE','NONE'))
        file.writeframes(base64.b64decode(p.evaluate('soundtrack()')))
    browser.close()
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(video),'-i',str(wav),'-c:v','copy',
        '-c:a','aac','-b:a','192k','-movflags','+faststart',str(out/(title+'.mp4'))],check=True)
