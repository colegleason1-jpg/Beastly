"""Run after npm run portable and node scripts/observe-cronus.mjs."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
import os
import tempfile

dist = Path('dist').resolve()
with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'), args=['--no-sandbox'])
    context = browser.new_context(reduced_motion='reduce', offline=True)
    page = context.new_page()
    page.set_default_timeout(45000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    find = page.locator
    for filename, width, height, label in [
        ('Cronus', 1340, 850, 'desktop'),
        ('Cronus', 390, 844, 'mobile'),
        ('Cronus-Silence', 1150, 830, 'crossing'),
    ]:
        page.set_viewport_size(dict(width=width, height=height))
        page.route('https://local.test/'+filename, lambda route: route.fulfill(path=dist/(filename+'.html'), content_type='text/html'))
        page.goto('https://local.test/'+filename)
        assert not errors, errors
        find('#tick').wait_for()
        assert find('#pause').inner_text() == 'Resume'
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.screenshot(path=dist / ('Cronus-'+label+'.png'),full_page=True)
        print(label, find('#tick').inner_text(), find('#headline').inner_text())
        find('#watch').click()
        assert 'Body' in find('#title').inner_text()
        find('#close').click()
        find('#journal').click()
        assert 'First appearances' in find('#content').inner_text()
        find('#close').click()
    assert 'silence' in find('#headline').inner_text()
    find('#keep').click()
    with page.expect_download() as dl:
        page.get_by_text('Save world',exact=True).click()
    saved = Path(tmp) / 'save.json'
    dl.value.save_as(saved)
    assert json.loads(saved.read_text())['world']['time'] == 4504
    with page.expect_download() as dl:
        page.get_by_text('Save picture',exact=True).click()
    assert dl.value.suggested_filename.endswith('.png')
    wrong = Path(tmp) / 'bad.json'
    wrong.write_text('{}')
    find('input[type=file]').set_input_files(wrong)
    page.get_by_text('Could not read',exact=False).wait_for()
    assert '4,504' in find('#tick').inner_text()
    find('input[type=file]').set_input_files(dist / 'Cronus-Before.json')
    page.get_by_text('Tick 4,437',exact=True).wait_for()
    find('#close').click()
    find('#pause').click()
    page.get_by_text('The last body dissolved',exact=True).wait_for()
    find('#pause').click()
    assert find('#bodies').inner_text() == '0'
    assert not errors, errors
    print('Offline controls and reload passed')
    browser.close()
