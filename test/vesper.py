"""Write a cycle on a phone viewport, fork it and verify the standalone score."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    page = browser.new_page(viewport={'width':390, 'height':844},has_touch=True)
    errors = []
    page.on('pageerror',lambda e: errors.append(e))
    page.set_default_timeout(20000)
    page.goto(os.getenv('TEST_URL','http://127.0.0.1:3000/'))
    def capture(name):
        if os.getenv('SHOT_DIR'):
            page.screenshot(path=str(Path(os.getenv('SHOT_DIR'))/(name+'.png')))
    capture('nighthome')
    page.get_by_role('button',name='Play Vesper').tap()
    frame=page.frame_locator('#stage iframe')
    def get(q):
        return frame.locator(q)
    expect(get('#count')).to_have_text('9 threads',timeout=20000)
    capture('nightstage')
    page.click('#expand')
    get('#sound').tap()
    expect(get('#sound')).to_have_attribute('aria-pressed','true',timeout=15000)
    get('#help').tap()
    get('#all-is').tap()
    expect(get('#count')).to_have_text('10 threads')
    get('#save').tap()
    expect(page.locator('dialog')).to_contain_text('334.00 s')
    page.click('#close')
    get('#undo').tap()
    expect(get('#count')).to_have_text('9 threads')
    get('#clear').tap()
    expect(get('#count')).to_have_text('0 threads')
    def connect(a,b,dx):
        def location(n):
            box=get('#flowers button').nth(n).bounding_box()
            return box['x']+box['width']/2,box['y']+box['height']/2
        x,y=location(a)
        X,Y=location(b)
        page.mouse.move(x,y)
        page.mouse.down()
        page.mouse.move((x+X)/2+dx,(y+Y)/2-60,steps=6)
        page.mouse.move(X,Y,steps=6)
        page.mouse.up()
    connect(0,2,60)
    connect(2,6,-20)
    connect(6,0,40)
    expect(get('#count')).to_have_text('3 threads',timeout=20000)
    get('#cut').tap()
    get('#flowers button').nth(2).tap()
    expect(get('#count')).to_have_text('2 threads')
    get('#undo').tap()
    expect(get('#count')).to_have_text('3 threads',timeout=20000)
    get('#play').tap()
    expect(get('#play')).to_have_attribute('aria-label','Play')
    capture('nightloop')
    get('#save').tap()
    with page.expect_download() as track:
        page.click('#save-midi')
    assert track.value.suggested_filename=='Vesper.mid'
    assert track.value.path().read_bytes().startswith(b'MThd')
    page.click('#save-score')
    expect(page.locator('.worktitle')).to_contain_text('Hand-drawn')
    expect(get('#count')).to_have_text('3 threads',timeout=20000)
    expect(get('#sound')).to_have_attribute('aria-pressed','false')
    with page.expect_download() as dl:
        page.click('#download')
    src=dl.value.path().read_text()
    offline=browser.new_page(viewport={'width':1180,'height':755},reduced_motion='reduce')
    offline.on('pageerror',lambda e:errors.append(e))
    offline.set_content(src)
    expect(offline.locator('#play')).to_have_attribute('aria-label','Play')
    expect(offline.locator('#count')).to_have_text('3 threads')
    data=json.loads(offline.locator('#vesper-score').text_content())
    assert data['start']==6 and [e[:2] for e in data['edges']]==[[0,2],[2,6],[6,0]]
    offline.locator('#flowers button').nth(3).press('Shift+Enter')
    offline.locator('#flowers button').nth(1).press('Shift+Enter')
    expect(offline.locator('#count')).to_have_text('4 threads')
    with offline.expect_download() as dl:
        offline.click('#save')
    replay=browser.new_page()
    replay.set_content(dl.value.path().read_text())
    expect(replay.locator('#flowers button')).to_have_count(8)
    expect(replay.locator('#count')).to_have_text('4 threads')
    page.get_by_role('button',name='Checks',exact=True).click()
    page.click('#launch')
    expect(page.locator('#result')).to_contain_text('Passed · 7 steps',timeout=20000)
    page.click('summary')
    page.click('details a')
    parent_score=page.input_value('#source').split('id="vesper-score">')[1].split('</script>')[0]
    assert len(json.loads(parent_score)['edges'])==9
    assert not errors,errors
    print('Vesper touch, sound, thread cycle, undo, export, keyboard, checks and parent passed.')
    browser.close()
