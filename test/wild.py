from pathlib import Path
from playwright.sync_api import sync_playwright, expect
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=b.new_page(offline=True,reduced_motion='reduce')
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.set_content(Path('dist/Wild.html').read_text())
    get=p.locator
    get('#jump').click()
    expect(get('#time')).to_contain_text('500')
    summary=get('tbody').inner_text()
    print(get('#memory').inner_text(),flush=True)
    for width in [320,390,1200]:
        p.set_viewport_size({'width':width,'height':900})
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        if width!=320:p.screenshot(path='dist/Wild-'+str(width)+'.png',full_page=True)
    get('select').select_option('3')
    get('#burn').click()
    assert get('tbody').inner_text()!=summary
    get('#back').click()
    assert get('tbody').inner_text()==summary
    get('#new').click()
    expect(get('#stats')).to_contain_text('0 births')
    assert not errors,errors
    b.close()
