import os
from pathlib import Path
from playwright.sync_api import sync_playwright,expect

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM","/usr/bin/chromium"))
    errors=[]
    for full in (False,True):
        p=b.new_page(offline=True,reduced_motion='reduce')
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(60000)
        p.set_content(Path('dist/'+('Athanor' if full else 'Pneuma')+'.html').read_text())
        if full:
            p.locator('a[href="#pneuma"]').click()
        get=p.locator
        get('#night').click()
        expect(get('#span')).to_contain_text('Dreaming')
        if not full:
            for width in (320,390,1220):
                p.set_viewport_size({'width':width,'height':900})
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
                if width!=320:
                    p.screenshot(path='dist/Pneuma-'+str(width)+'.png',full_page=True)
        get('#child').click()
        expect(get('#song')).to_contain_text('Inherited')
        get('#rule').select_option('culture')
        get('#shift').click()
        get('#run').click()
        expect(get('#result')).to_contain_text('Since beat 36')
        with p.expect_download() as d:
            get('#save').click()
        assert d.value.path().read_bytes()[:4]==b'MThd'
        if full:
            get('#plant').click()
            expect(get('#day')).to_have_text('12',timeout=30000)
        p.close()
    b.close()
    assert not errors,errors
    print('Pocket, dreams, inheritance, twin, MIDI and forest passed')
