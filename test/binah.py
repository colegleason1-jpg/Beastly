"""Export a living page, plant its offspring, and recover a forest from a film."""
from pathlib import Path
import base64
import os
import tempfile

from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw, tempfile.TemporaryDirectory() as folder:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'))
    errors = []
    expect.set_options(timeout=18000)

    def page(online=False):
        p = browser.new_page(offline=not online, has_touch=True, reduced_motion='reduce',
                             viewport={'width':390, 'height':844})
        p.set_default_timeout(22000)
        p.on('pageerror', lambda e: errors.append(str(e)))
        if not online:
            p.on('request',lambda r: errors.append(r.url[:120]) if r.url.startswith('http') else None)
        return p

    def download(p, label):
        item = p.get_by_role("link", name=label, exact=True)
        with p.expect_download() as event:
            item.click()
        return event.value.path().read_bytes()

    def shot(p, kind):
        if os.getenv('SHOT_DIR'):
            p.screenshot(path=str(Path(os.environ['SHOT_DIR'])/('Binah-'+kind+'.png')),
                         full_page=not p.locator('dialog[open]').count())

    def load(p, file, day):
        p.locator('#file').set_input_files(file)
        expect(p.locator("dialog[open]")).to_have_count(0, timeout=28000)
        expect(p.locator('#day')).to_have_text(str(day))
        assert 'Could not' not in p.locator('#hint').inner_text(), file

    def layout(p):
        for width in [320,390,810,900,1200,390]:
            p.set_viewport_size({'width':width,'height':844})
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'), width
            if width==1200:
                shot(p,'desktop')

    def checkpoint(p):
        p.locator('#keep').click()
        data=download(p, 'Seed')
        html=download(p, 'Live page')
        assert len(data)==144
        assert len(html)<60000
        p.locator('#close').click()
        return data,html.decode()

    p=page()
    p.set_content(Path('dist/Binah.html').read_text())
    expect(p.locator('#play')).to_have_text('Play')
    layout(p)
    shot(p,'mobile')
    p.locator('#twins').click()
    expect(p.locator('#report')).to_contain_text('55 of 96 chords')
    shot(p,'skies')
    p.locator('#hear').click()
    expect(p.locator('#hear')).to_have_text('Stop')
    p.locator('#testFire').click()
    expect(p.locator('#metric')).to_have_text('Living canopy')
    p.locator('#mix').click()
    expect(p.locator('#hear')).to_have_text('Hear duet')
    p.locator('#adopt').click()
    expect(p.locator('#day')).to_have_text('108')
    p.locator('#undo').click()
    expect(p.locator('#day')).to_have_text('12')
    p.locator('#burn').click()
    expect(p.locator('#dead')).to_have_text('7')
    expect(p.locator('#focus')).to_contain_text("ash")
    shot(p,'fire')
    p.locator('#next').click()
    p.locator('#skip').click()
    before,html=checkpoint(p)
    parent=page()
    parent.set_content(html)
    expect(parent.locator('#day')).to_have_text('61')
    parent.locator('#next').click()
    p.locator('#next').click()
    after,html2=checkpoint(parent)
    assert before!=after and after==checkpoint(p)[0]
    parent.close()
    child=page()
    child.set_content(html2)
    assert checkpoint(child)[0]==after
    child.close()
    print('Phone, fork, fire, undo and three generations of live HTML passed.',flush=True)
    box=p.locator('#land').bounding_box()
    p.mouse.move(box['x']+65,box['y']+60)
    p.mouse.down()
    p.mouse.move(box['x']+205,box['y']+195,steps=12)
    p.mouse.up()
    expect(p.locator('#day')).to_have_text('0')
    p.locator('#audio').click()
    expect(p.locator('#day')).not_to_have_text('0')
    p.locator('#land').tap(position={'x':55,'y':162})
    expect(p.locator('#play')).to_have_text('Play')
    p.locator('#undo').click()
    p.locator('#keep').click()
    print_file=Path(folder)/'print.png'
    print_file.write_bytes(download(p,'Print'))
    p.locator('#close').click()
    p.locator('#skip').click()
    load(p, print_file, 62)
    assert checkpoint(p)[0]==after
    resized=p.evaluate("""async url=>{
        const image=new Image()
        image.src=url
        await image.decode()
        const c=document.createElement('canvas')
        c.width=c.height=670
        c.getContext('2d').drawImage(image,0,0,670,670)
        return c.toDataURL('image/jpeg',.91).split(',')[1]
    }""",'data:image/png;base64,'+base64.b64encode(print_file.read_bytes()).decode())
    jpg=Path(folder)/'small.jpg'
    jpg.write_bytes(base64.b64decode(resized))
    load(p,jpg,62)
    assert checkpoint(p)[0]==after
    corrupt=Path(folder)/'bad.bin'
    corrupt.write_bytes(after[:31])
    p.locator('#file').set_input_files(corrupt)
    expect(p.locator('#hint')).to_contain_text('Could not read')
    assert checkpoint(p)[0]==after
    print('Gestures, sound, saved print, resized JPEG and damaged file handling passed.',flush=True)
    if os.getenv('BINAH_FILM'):
        for ext in ['bin','png','mp4']:
            load(p,'dist/Binah.'+ext,96)
            p.locator('#keep').click()
            assert download(p,'Seed')==Path('dist/Binah.bin').read_bytes()
            assert download(p,'MIDI')==Path('dist/Binah.mid').read_bytes()
            p.locator('#close').click()
            print(ext,'restored dawn 96, identical seed and MIDI.',flush=True)
        load(p,'dist/Anima.png',0)
        expect(p.locator('#hint')).to_contain_text('song')
    p.close()
    for address in [None]+([os.environ['TEST_URL']] if os.getenv('TEST_URL') else []):
        p=page(bool(address))
        if address:
            p.goto(address.split('#')[0]+'#hermes')
        else:
            p.set_content(Path('dist/Athanor.html').read_text())
            p.locator('.hermes-link[href="#hermes"]').click()
        p.get_by_text('Living forest',exact=True).click()
        p.locator('#run').click()
        p.get_by_text('Continue Binah',exact=True).click()
        expect(p.locator('#day')).to_have_text('96')
        assert len(checkpoint(p)[0])==144
        p.locator('#send').click()
        expect(p.locator('#pond')).to_be_visible()
        p.locator('#forest').click()
        expect(p.locator('#day')).to_have_text('12')
        print('Hermes → Binah → Anima → Binah passed in',address or 'offline Athanor',flush=True)
        p.close()
    assert not errors, errors
    browser.close()
