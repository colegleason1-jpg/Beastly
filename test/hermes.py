"""Exercise every deployed specialist on the pocket page with HTTP disabled."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import os

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    p = b.new_page(viewport={'width':390,'height':844}, has_touch=True, reduced_motion="reduce", offline=True)
    p.set_default_timeout(12000)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("request", lambda r: errors.append(r.url[:90]) if r.url.startswith("http") else None)
    p.set_content(Path('dist/Hermes.html').read_text())
    get = p.locator
    for width in [320, 390, 810, 1200, 390]:
        p.set_viewport_size({'width':width,'height':844})
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'), width
    if os.getenv('SHOT_DIR'):
        p.screenshot(path=str(Path(os.environ['SHOT_DIR'])/'Hermes-mobile.png'),full_page=True)
    get("#target").fill("30")
    assert abs(int(get("output").inner_text().split()[1][:-1])-30)<10
    get("#brief").fill("teach me philosophy")
    expect(get("#run")).to_be_disabled()
    options=get('#steps select option').evaluate_all('items=>items.slice(1).map(o=>o.value)')
    assert len(options)==37
    for id in options:
        get('#steps select').select_option(id)
        if id=='echo-audio':
            get('#clip').set_input_files('dist/Echo.wav')
        get("#run").click()
        expect(get("#run")).to_be_enabled(timeout=20000)
        assert not get("#warning").inner_text(), (id, get("#warning").inner_text())
        assert not errors, (id,errors)
        if id=='echo-studio':
            p.get_by_role('button', name='Open Echo').click()
            get('ath-echo #plant').click()
            expect(get('#files a')).to_contain_text('MIDI')
        if id=='amphion':
            with p.expect_download() as dl:
                get('#files a').last.click()
            assert b'export function play' in dl.value.path().read_bytes()
        if get('img').is_visible():
            assert get('img').evaluate('async img=>{await img.decode();return img.naturalWidth>0}'), id
        if get('#listen').inner_text()=='Stop':
            get('#listen').click()
        print(id,flush=True)
    p.get_by_text('Celestial city',exact=True).click()
    get('#run').click()
    expect(get('#result button')).to_have_count(4)
    with p.expect_download() as dl:
        get('#files a').click()
    assert dl.value.path().read_bytes()[:4]==b'MThd'
    assert not errors, errors
    print('37 local adapters, live target, voice studio, SVG, city and MIDI passed.')
    b.close()
