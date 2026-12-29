"""Offline listening, intervention, export and continuing each version of the forest."""
import os
import tempfile
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'))
    errors = []
    expect.set_options(timeout=30000)

    def page(online=False):
        p = browser.new_page(viewport={'width': 390, 'height': 844}, has_touch=True,
                             reduced_motion='reduce', offline=not online)
        p.set_default_timeout(45000)
        p.on('pageerror', lambda e: errors.append(str(e)))
        if not online:
            p.on('request', lambda r: errors.append(r.url[:120]) if r.url.startswith('http') else None)
        return p

    def download(selector):
        with p.expect_download() as event:
            get(selector).click()
        return event.value.path().read_bytes()

    def shot(label):
        if os.getenv('SHOT_DIR'):
            p.screenshot(path=str(Path(os.environ['SHOT_DIR'])/('Noesis-'+label+'.png')),full_page=True)

    p = page()
    p.set_content(Path('dist/Noesis.html').read_text())
    get = p.locator
    expect(get('#play')).to_have_text('Play')
    expect(get('#enter')).to_be_hidden()
    get('#step').tap()
    expect(get('#stage')).to_have_text('Probe 2 / 18')
    get('#guide').click()
    expect(get('dialog')).to_be_visible()
    get('#close').click()
    get('#hear').click()
    expect(get('#hear')).to_have_text('Mute')
    expect(get('#stage')).not_to_have_text('Probe 2 / 18')
    get('#hear').click()
    get('#finish').click()
    expect(get('tbody .linked')).to_contain_text('24/30')
    expect(get('tbody .echo')).to_contain_text('9/30')
    expect(get('#opening')).to_contain_text('108')
    for width in [320, 370, 390, 840, 850, 1200]:
        p.set_viewport_size({'width':width,'height':844})
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
        if width==390:
            shot('mobile')
    get('#turn').check()
    expect(get('tbody .linked')).to_contain_text('3/30')
    get('#reconsider').check()
    expect(get('tbody .linked')).to_contain_text('17/30')
    expect(get('tbody .echo')).to_contain_text('22/30')
    expect(get('#comparison')).to_contain_text('frozen 3')
    shot('desktop')
    png=download('#print')
    assert png[:4]==b'\x89PNG' and len(png)>100000
    if os.getenv('SHOT_DIR'):
        (Path(os.environ['SHOT_DIR'])/'Noesis.png').write_bytes(png)
    p.set_viewport_size({'width':390,'height':844})
    seeds=[]
    for future in ['linked','echo','even']:
        get('#future').select_option(future)
        seed=download('#save')
        assert seed[:3]==b'BIN' and len(seed)==144
        seeds.append(seed)
        if future=='even':
            expect(get('#music')).to_be_disabled()
        else:
            notes=download('#music')
            assert notes[:4]==b'MThd'
            if os.getenv('SHOT_DIR'):
                (Path(os.environ['SHOT_DIR'])/('Noesis-'+future+'.mid')).write_bytes(notes)
        if os.getenv('SHOT_DIR'):
            (Path(os.environ['SHOT_DIR'])/('Noesis-'+future+'.bin')).write_bytes(seed)
    assert len(set(seeds))==3
    print('Pocket playback, widths, three futures and MIDI passed.',flush=True)
    get('#illusion').click()
    expect(get('#decision')).to_contain_text('95.2%')
    expect(get('.pair .linked b')).to_have_text('95.5%')
    for key in get('#keys button').all():
        key.click()
    expect(get('#frozen')).to_contain_text('The wind chose')
    get('#reconsider').check()
    expect(get('#decision')).to_contain_text('withdrawn')
    expect(get('#keys button').first).to_be_enabled()
    get('#fresh').click()
    expect(get('#seed')).to_have_text('Trial 24027')
    get('#scrub').fill('12')
    get('#cut').click()
    get('#wind').fill('45')
    expect(get('output')).to_have_text('45%')
    get('#cut').click()
    get('#cut').click()
    expect(get('output')).to_have_text('45%')
    get('.choices button').first.click()
    expect(get('#stage')).to_have_text('Probe 12 / 18')
    get('#finish').click()
    expect(get('#chosen')).to_have_text('West')
    print('False certainty, fixed weather, new trial, target and scrub passed.',flush=True)
    p.close()
    p=page()
    p.set_content(Path('dist/Binah.html').read_text())
    for i,seed in enumerate(seeds):
        f=Path(tmp)/('future'+str(i)+'.bin')
        f.write_bytes(seed)
        p.locator('#file').set_input_files(f)
        expect(p.locator('#day')).to_have_text('156')
        p.locator('#keep').click()
        with p.expect_download() as event:
            p.get_by_role('link',name='Seed',exact=True).click()
        assert event.value.path().read_bytes()==seed
        p.locator('#close').click()
    print('All three heirs read and exported intact in pocket Binah.',flush=True)
    p.close()
    for url in [None]+([os.environ['TEST_URL']] if os.getenv('TEST_URL') else []):
        p=page(bool(url))
        if url:
            p.goto(url.split('#')[0]+'#noesis')
        else:
            p.set_content(Path('dist/Athanor.html').read_text())
            p.locator('a[href="#noesis"]').click()
        get=p.locator
        get('#finish').click()
        get('#future').select_option('echo')
        get('#enter').click()
        expect(get('#day')).to_have_text('156')
        get('#study').click()
        get('#finish').click()
        expect(get('#opening')).to_contain_text('264')
        get('#enter').click()
        expect(get('#day')).to_have_text('312')
        print('Noesis → Binah → Noesis → Binah passed in',url or 'offline Athanor',flush=True)
        p.close()
    assert not errors,errors
    browser.close()
