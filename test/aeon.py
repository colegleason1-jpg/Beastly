from pathlib import Path
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=browser.new_page(offline=True,reduced_motion='reduce')
    p.set_default_timeout(45000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_content(Path('dist/Aeon.html').read_text())
    get=p.locator
    get('#skip').click()
    expect(get('#time')).to_have_text('Tick 3,000')
    get('#events button').last.click()
    expect(get('#time')).to_have_text('Tick 976')
    for width in [320,390,1200]:
        p.set_viewport_size({'width':width,'height':840})
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        if width!=320:p.screenshot(path=f'dist/Aeon-{width}.png',full_page=True)
    get('#fork').click()
    get('#fold').uncheck()
    get('#step').click()
    expect(get('#report')).to_contain_text('original')
    get('#back').click()
    expect(get('#fold')).to_be_checked()
    expect(get('#time')).to_have_text('Tick 976')
    get('#reset').click()
    expect(get('#events button')).to_have_count(0)
    p.set_content(Path('dist/Athanor.html').read_text())
    get('a[href="#aeon"]').click()
    expect(get('#time')).to_have_text('Tick 0',timeout=25000)
    assert not errors,errors
    browser.close()
    print('Aeon offline, layout, timeline, fork and editor passed')
