"""Render the twin gardens, with a machine-readable closing print."""
import base64
import os
from pathlib import Path
import subprocess
import tempfile
import wave
from playwright.sync_api import sync_playwright

out = Path(os.getenv('SHOT_DIR', 'dist'))
out.mkdir(exist_ok=True, parents=True)
bundle = subprocess.check_output([
    'node_modules/.bin/esbuild', 'scripts/anima-film.js', '--bundle', '--format=iife'
], text=True)

with sync_playwright() as pw, tempfile.TemporaryDirectory() as folder:
    b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'))
    p = b.new_page(offline=True)
    p.add_script_tag(content=bundle)
    art, midi = p.evaluate('collectPrint()')
    (out / 'Anima.png').write_bytes(base64.b64decode(art))
    (out / 'Anima.mid').write_bytes(bytes(midi))
    wav = Path(folder) / 'anima.wav'
    with wave.open(str(wav), 'wb') as audio:
        audio.setparams((2, 2, 44100, 0, 'NONE', 'NONE'))
        audio.writeframes(base64.b64decode(p.evaluate('soundtrack()')))
    proc = subprocess.Popen([
        'ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-vcodec', 'mjpeg',
        '-framerate', '24', '-i', 'pipe:0', '-i', str(wav), '-c:v', 'libx264',
        '-preset', 'veryfast', '-threads', '3', '-crf', '17', '-pix_fmt', 'yuv420p',
        '-g', '48', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart',
        str(out / 'Anima.mp4')
    ], stdin=subprocess.PIPE)
    try:
        for i in range(38 * 24):
            if i <= 33 * 24:
                data = base64.b64decode(p.evaluate('recordFrame(' + str(i) + ')'))
            proc.stdin.write(data)
            if i % 96 == 0:
                print(i // 24, 'seconds', flush=True)
    finally:
        proc.stdin.close()
        status = proc.wait()
    assert not status, status
    b.close()
