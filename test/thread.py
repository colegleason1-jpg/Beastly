"""Touch the sun, draw a new path, reset and run the five-step contract."""
import os
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(e))
    page.set_default_timeout(18000)
    page.goto(os.getenv('TEST_URL','http://127.0.0.1:3000/'))
    page.get_by_role('button',name='Play Red Thread').tap()
    frame=page.frame_locator('#stage iframe')
    frame.locator('#sun').tap()
    expect(frame.locator('#note')).to_contain_text('flight path')
    area=frame.locator('#world').bounding_box()
    page.mouse.move(area['x']+32,area['y']+250)
    page.mouse.down()
    page.mouse.move(area['x']+235,area['y']+360,steps=14)
    page.mouse.up()
    expect(frame.locator('#note')).to_contain_text('another path')
    frame.locator('#reset').tap()
    expect(frame.locator('#note')).to_have_text('Touch the sun')
    page.get_by_role('button',name='Checks',exact=True).tap()
    page.click('#launch')
    expect(page.locator('#result')).to_contain_text('Passed · 5 steps',timeout=15000)
    assert not errors,errors
    print('Red Thread touch, flight path and checks passed.')
    b.close()
