"""Build the offline Asteria survey before running."""
from playwright.sync_api import sync_playwright, expect
from pathlib import Path
import json
import tempfile

with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    p = browser.new_page(offline=True, reduced_motion='reduce')
    p.set_default_timeout(45000)
    errors = []
    p.on('pageerror',lambda error: errors.append(str(error)))
    p.set_content(Path('dist/Asteria.html').read_text())
    get = p.locator
    expect(get('#time')).to_have_text('Tick 6,000')
    assert not errors, errors
    for w, h in [(1320,845),(390,844),(320,750)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(450)
        print(w,get('#census').inner_text())
        if w!=320:
            p.screenshot(path=f'dist/Asteria-{w}.png',full_page=True)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    get('#evolve').click()
    expect(get('#results')).to_contain_text('321 of 1,658')
    get('#cost').select_option('1')
    expect(get('#results')).to_contain_text('325 of 1,645')
    p.screenshot(path='dist/Asteria-inheritance.png')
    assert get('#descent').evaluate('d=>d.scrollWidth<=d.clientWidth')
    get('#leave').click()
    get('#compare').click()
    expect(get('#report')).to_contain_text('5 of 12')
    p.get_by_role('button',name='Select planet 02').click()
    expect(get('#tag')).to_contain_text('1426')
    get('#visit').click()
    expect(get('#tick')).to_contain_text('6,000')
    get('#journal').click()
    expect(get('#content')).to_contain_text('1195')
    get('#planet #close').click()
    get('#back').click()
    with p.expect_download() as d:
        get('#save').click()
    path = Path(tmp)/'worlds.json'
    d.value.save_as(path)
    saved = json.loads(path.read_text())
    assert len(saved['worlds'])==12
    get('#new').click()
    expect(get('#start')).to_have_text('Pause galaxy')
    p.wait_for_timeout(1200)
    get('#start').click()
    print('New galaxy',get('#time').text_content())
    assert get('#time').text_content()!='Tick 0'
    get('#evolve').click()
    expect(get('#results')).to_contain_text('Separate simulations',timeout=65000)
    get('#leave').click()
    get('#list').select_option('0')
    expect(get('#time')).to_have_text('Tick 6,000')
    get('#file').set_input_files(path)
    expect(get('#list option')).to_have_count(3)
    get('#start').click()
    p.wait_for_timeout(750)
    get('#start').click()
    with p.expect_download() as d:
        get('#export').click()
    d.value.save_as(path)
    world = json.loads(path.read_text())['world']
    assert world['seed']==417 and world['time']>6000
    get('#file').set_input_files(path)
    expect(get('#status')).to_contain_text('Could not read')
    assert not errors,errors
    print('Offline survey, visit, new galaxy, save, load and fork passed')
    browser.close()
