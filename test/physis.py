"""Take a gesture through motion, the tree, a saved copy, the synth and Vesper."""
import os
import json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    p=b.new_page(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_default_timeout(25000)
    expect.set_options(timeout=20000)
    p.goto(os.getenv('TEST_URL','http://127.0.0.1:3000/'))
    assert p.evaluate('document.body.scrollWidth<=innerWidth')
    p.get_by_role('button',name='Play Physis').tap()
    frame=p.frame_locator('#stage iframe')
    get=frame.locator
    expect(get('#play')).to_have_text('Play')
    p.click('#expand')
    expect(get('#generation')).to_have_text('Generation 1')
    get('#sound').tap()
    expect(get('#sound')).to_have_attribute('aria-pressed','true')
    get('#help').tap()
    expect(get('#guide')).to_be_visible()
    get('#close').tap()
    get('#next').tap()
    expect(get('#generation')).to_have_text('Generation 2')
    box=get('#ink').bounding_box()
    def draw(x,y):
        p.mouse.move(box['x']+x*box['width'],box['y']+y*box['height'])
        p.mouse.down()
        for x,y in [(.37,.5),(.61,.43),(.36,.31),(.67,.26)]:
            p.mouse.move(box['x']+x*box['width'],box['y']+y*box['height'],steps=4)
        p.mouse.up()
    draw(.5,.67)
    expect(get('#generation')).to_have_text('Generation 1')
    get('#undo').click()
    expect(get('#generation')).to_have_text('Generation 2')
    draw(.5,.67)
    get('#next').click()
    get('#keep').click()
    with p.expect_download() as svg:
        p.click('#save-print')
    print_source=svg.value.path().read_text()
    assert 'Generation 2' in print_source and '<script' not in print_source
    with p.expect_download() as mid:
        p.click('#save-midi')
    assert mid.value.path().read_bytes()[:4]==b'MThd'
    p.click('#save-tree')
    expect(p.locator('main h2')).to_contain_text('Physis · Generation 2')
    expect(get('#generation')).to_have_text('Generation 2')
    expect(get('#sound')).to_have_attribute('aria-pressed','false')
    with p.expect_download() as living:
        p.click('#download')
    src=living.value.path().read_text()
    off=b.new_page(viewport={'width':910,'height':670},reduced_motion='reduce')
    off.on('pageerror',lambda e:errors.append(str(e)))
    off.set_content(src)
    expect(off.locator('#generation')).to_have_text('Generation 2')
    data=json.loads(off.locator('#physis-seed').text_content())
    assert data['age']==1 and data['mark'][0][1]==500
    off.click('#next')
    off.click('#keep')
    with off.expect_download() as dl:
        off.click('#living')
    off.goto('about:blank')
    off.set_content(dl.value.path().read_text())
    expect(off.locator('#generation')).to_have_text('Generation 3')
    expect(off.locator('#guide')).not_to_be_visible()
    off.click('#restore')
    expect(off.locator('#generation')).to_have_text('Generation 1')
    off.click('#era')
    expect(off.locator('#rhythm')).to_contain_text('steps')
    off.click('#jump')
    expect(off.locator('#generation')).to_have_text('Generation 1001')
    off.click('#undo')
    expect(off.locator('#generation')).to_have_text('Generation 1')
    off.close()
    print('Phone drawing, undo, sound, fork, print, MIDI and standalone re-export passed.',flush=True)
    p.get_by_role('button',name='Checks',exact=True).click()
    p.click('#launch')
    expect(p.locator('#result')).to_contain_text('Passed · 6 steps')
    p.get_by_role('button',name='Preview',exact=True).click()
    p.click('#launch')
    get('#keep').click()
    p.click('#to-vesper')
    expect(get('#count')).to_have_text('10 threads')
    with p.expect_download() as vm:
        get('#save').click()
        p.click('#save-midi')
    assert vm.value.path().read_bytes()==mid.value.path().read_bytes()
    p.click('#close')
    runs=p.evaluate("JSON.parse(localStorage.getItem('athanor:runs'))")
    assert runs[0]['parent']==runs[1]['id'] and runs[1]['code']==src
    print('Checks, tree to Vesper ancestry and byte-identical MIDI passed.',flush=True)
    p.click('#expand')
    p.click('#draw')
    box=p.locator('#thread').bounding_box()
    draw(.5,.55)
    p.click('#grow')
    expect(get('#generation')).to_have_text('Generation 1')
    assert json.loads(get('#physis-seed').text_content())['mark']!=data['mark']
    print('Gesture from an existing canvas to a living tree passed.',flush=True)
    assert not errors,errors
    b.close()
