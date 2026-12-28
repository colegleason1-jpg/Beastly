"""Render three generations at twice normal speed, with their Vesper voices."""
import base64
import os
from pathlib import Path
import subprocess
import tempfile
import wave
from playwright.sync_api import sync_playwright

fps, seconds = 24, 24
out = Path(os.getenv('SHOT_DIR', 'dist'))
out.mkdir(exist_ok=True, parents=True)
source = Path('web/spells/physis.html').read_text()
with sync_playwright() as pw, tempfile.TemporaryDirectory() as scratch:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    p = browser.new_page(viewport={'width':1136,'height':800}, reduced_motion='reduce')
    p.set_content(source)
    p.screenshot(path=out/'Physis.png')
    blooms=p.evaluate('('+Path('scripts/physis-film.js').read_text()+')()')
    print('Flowers per generation',blooms,flush=True)
    assert min(blooms)>0
    sound = Path(scratch)/'score.wav'
    with wave.open(str(sound),'wb') as file:
        file.setparams((1,2,44100,0,'NONE','NONE'))
        file.writeframes(base64.b64decode(p.evaluate('compose()')))
    video = subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg',
        '-framerate',str(fps),'-i','pipe:0','-i',str(sound),'-c:v','libx264','-preset','veryfast','-threads','2',
        '-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',
        str(out/'Physis.mp4')],stdin=subprocess.PIPE)
    for i in range(fps*seconds):
        data=base64.b64decode(p.evaluate('t=>renderFrame(t)',i/fps))
        video.stdin.write(data)
        if i%144==0:
            print('Rendered',i,'frames',flush=True)
    video.stdin.close()
    if video.wait():
        raise RuntimeError('Could not encode film')
    browser.close()
