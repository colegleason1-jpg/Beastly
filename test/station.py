"""Exercise the actual packaged Linux runtime, launcher and read-only observer."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.error import HTTPError, URLError
from urllib.request import urlopen, Request
import json
import os
import socket
import subprocess
import tarfile
import tempfile
import time

with tempfile.TemporaryDirectory() as tmp:
    with tarfile.open('dist/Cronus-Linux-x64.tar.gz') as archive:
        archive.extractall(tmp, filter='data')
    app = Path(tmp) / 'Cronus'
    root = Path(tmp) / 'test saves'
    with socket.socket() as sock:
        sock.bind(('127.0.0.1', 0))
        port = sock.getsockname()[1]
    url = f'http://127.0.0.1:{port}/'
    env = dict(os.environ, CRONUS_PORT=str(port), CRONUS_HOME=str(root),
               CRONUS_IMPORT=str(app / 'examples/Cronus-Before.json'), CRONUS_RATE='12')
    cmd = ['bash', 'station/start.sh']
    def snapshot():
        with urlopen(url+'snapshot.json', timeout=10) as r:
            return json.load(r)['world']['time'], int(r.headers['X-Saved'])

    def launch():
        proc = subprocess.Popen(cmd, env=env, cwd=app, stdout=subprocess.PIPE,
                                stderr=subprocess.STDOUT, text=True)
        try:
            for _ in range(180):
                if proc.poll() is not None:
                    raise AssertionError(proc.stdout.read())
                try:
                    _, saved = snapshot()
                    return proc, saved
                except URLError:
                    time.sleep(0.1)
            raise TimeoutError('Station unavailable')
        except BaseException:
            proc.terminate()
            proc.wait()
            raise

    def stop(proc):
        proc.terminate()
        out, _ = proc.communicate(timeout=20)
        assert proc.returncode == 0, out
        print(out.strip())

    def tick(path):
        return json.loads(path.read_text())['world']['time']

    proc, start = launch()
    try:
        assert start == 4437
        assert subprocess.run(cmd, cwd=app, env={**env,'CRONUS_PORT':'4174'},
                              capture_output=True,timeout=10).returncode != 0
        for req in [Request(url+'snapshot.json',method='POST'), Request(url+'other')]:
            try:
                urlopen(req)
                raise AssertionError('Unexpected response')
            except HTTPError as e:
                assert e.code == 404
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
            page = browser.new_page()
            errors = []
            page.on('pageerror', lambda err:errors.append(str(err)))
            page.goto(url,timeout=60000)
            page.get_by_text('Station saved',exact=False).wait_for(timeout=45000)
            pause = page.locator('#pause')
            pause.click()
            assert pause.text_content() == 'Live view'
            seen = page.locator('#tick').text_content()
            page.wait_for_timeout(1350)
            assert seen == page.locator('#tick').text_content()
            pause.click()
            page.wait_for_timeout(1700)
            assert seen != page.locator('#tick').text_content()
            assert not errors, errors
            browser.close()
        previous,_ = snapshot()
        time.sleep(1.2)
        assert snapshot()[0] > previous
    finally:
        stop(proc)
    latest = max(root.glob('world-*.json'),key=tick)
    assert tick(latest) > previous
    proc, saved = launch()
    try:
        assert saved == tick(latest)
        time.sleep(1)
    finally:
        stop(proc)
    first, second = sorted(root.glob('world-*.json'),key=tick)
    assert tick(first) < tick(second)
    keep = tick(first)
    second.write_text('incomplete')
    proc, saved = launch()
    try:
        assert saved == keep
    finally:
        stop(proc)
    first.write_text('unreadable')
    second.write_text('incomplete')
    failed = subprocess.run(cmd,env=env,cwd=app,capture_output=True,timeout=12)
    assert failed.returncode != 0 and b'checkpoints unreadable' in failed.stderr
    assert first.read_text() == 'unreadable'
    assert len(list(root.glob('day-*.json'))) == 1
    print('Kit launch, lock, browser, independent time, restart, rollback and refusal passed')
