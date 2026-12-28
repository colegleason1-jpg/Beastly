"""Play a city, change its score, recover it from the glass and run its exported program."""
from pathlib import Path
import os
import subprocess
import tempfile
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw, tempfile.TemporaryDirectory() as folder:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    p=b.new_page(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_default_timeout(20000)
    expect.set_options(timeout=18000)
    p.goto(os.getenv('TEST_URL','http://127.0.0.1:3000/'))
    get=p.frame_locator('#stage iframe').locator
    def file(selector):
        with p.expect_download() as save:
            p.click(selector)
        path=Path(folder)/save.value.suggested_filename
        save.value.save_as(path)
        return path
    def launch(name):
        p.locator('nav a[href="#forge"]').click()
        p.get_by_role('button',name='Play '+name,exact=True).tap()
    launch('Amphion')
    expect(get('#bays')).to_have_text('4 bays')
    p.click('#expand')
    get('#sound').tap()
    expect(get('#sound')).to_have_attribute('aria-pressed','true')
    get('#walk').tap()
    for _ in range(4):
        get('#city').tap()
    expect(get('#bridge')).to_have_value('1')
    get('#map').tap()
    get('#plus').tap()
    expect(get('#bays')).to_have_text('6 bays')
    get('#undo').tap()
    expect(get('#bays')).to_have_text('5 bays')
    get('#cut').tap()
    expect(get('#stats')).to_contain_text('9 bridges')
    get('#undo').tap()
    box=get('#city').bounding_box()
    x,y=box['x'],box['y']
    w,h=box['width'],box['height']
    p.mouse.move(x+w*.5,y+h*.82)
    p.mouse.down()
    p.mouse.move(x+w*.5,y+h*.39,steps=7)
    p.mouse.up()
    expect(get('#stats')).to_contain_text('11 bridges')
    get('#rose').tap()
    expect(get('#rose-view svg')).to_be_visible()
    get('#rose-view').press('ArrowRight')
    expect(get('#hint')).to_contain_text('Step 1 · D3')
    get('#code').tap()
    expect(get('#program')).to_contain_text('export function play')
    get('#keep').tap()
    svg=file('#save-rose')
    mid=file('#save-midi').read_bytes()
    program=file('#save-js')
    assert subprocess.check_output(['node',str(program)])==svg.read_bytes()
    p.click('#save-city')
    expect(get('#stats')).to_contain_text('11 bridges')
    offline=b.new_page(viewport={'width':360,'height':680},reduced_motion='reduce')
    offline.on('pageerror',lambda e:errors.append(str(e)))
    offline.set_content(file('#download').read_text())
    offline.click('#cut')
    expect(offline.locator('#stats')).to_contain_text('10 bridges')
    offline.click('#rose')
    offline.locator('#art').set_input_files(svg)
    expect(offline.locator('#stats')).to_contain_text('11 bridges')
    offline.click('#keep')
    with offline.expect_download() as restored:
        offline.click('#midi')
    assert restored.value.path().read_bytes()==mid
    with offline.expect_download() as living:
        offline.click('#html')
    offline.goto('about:blank')
    offline.set_content(living.value.path().read_text())
    expect(offline.locator('#stats')).to_contain_text('11 bridges')
    offline.close()
    print('Walk, sound, drag, undo, city fork, executable export and recovery from glass passed.',flush=True)
    p.get_by_role('button',name='Checks',exact=True).click()
    p.click('#launch')
    expect(p.locator('#result')).to_contain_text('Passed · 7 steps')
    p.get_by_role('button',name='Preview',exact=True).click()
    p.click('#launch')
    get('#cut').click()
    get('#rose').click()
    get('#art').set_input_files(svg)
    expect(get('#stats')).to_contain_text('11 bridges')
    get('#keep').click()
    p.click('#to-vesper')
    expect(get('#count')).to_have_text('11 threads')
    get('#save').click()
    assert file('#save-midi').read_bytes()==mid
    p.click('#to-city')
    expect(get('#stats')).to_contain_text('11 bridges')
    launch('Physis')
    get('#keep').click()
    first=file('#save-midi').read_bytes()
    p.click('#to-city')
    expect(get('#stats')).to_contain_text('10 bridges')
    get('#keep').click()
    assert file('#save-midi').read_bytes()==first
    assert not errors,errors
    print('Checks, Vesper round trip and first Physis tree to city with identical MIDI passed.',flush=True)
    b.close()
