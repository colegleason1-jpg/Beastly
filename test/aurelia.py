"""Exercise the new instrument through the actual sandbox, including expansion and reduced motion."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    page = b.new_page(viewport={'width':1280,'height':860},reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda e: errors.append(e))
    page.set_default_timeout(18000)
    def capture(name):
        if os.getenv('SHOT_DIR'):
            page.screenshot(path=str(Path(os.getenv('SHOT_DIR')) / (name+'.png')))
    def button(name):
        page.get_by_role('button',name=name,exact=True).click()
    page.goto(os.getenv('TEST_URL','http://127.0.0.1:3000/'))
    page.wait_for_load_state('networkidle')
    capture('home')
    for w in (320,390,800):
        page.set_viewport_size({'width':w,'height':844})
        capture('start'+str(w))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.set_viewport_size({'width':1280,'height':860})
    page.fill('#prompt','This brief survives a detour.')
    button('Play Aurelia')
    frame = page.frame_locator('#stage iframe')
    expect(frame.locator('#pause')).to_have_attribute('aria-label','Play')
    capture('embedded')
    button('Expand')
    frame.locator('#sound').click()
    expect(frame.locator('#sound')).to_have_attribute('aria-pressed','true')
    frame.locator('#disturb').click()
    expect(frame.locator('#caption')).to_contain_text('1 impulse')
    frame.locator('#brown').click()
    expect(frame.locator('#formula')).to_contain_text('Brown')
    frame.locator('#pink').click()
    frame.locator('canvas').click()
    expect(frame.locator('#caption')).to_contain_text('2 impulses')
    frame.locator('#pause').click()
    capture('expanded')
    page.set_viewport_size({'width':390,'height':844})
    expect(frame.locator('canvas')).to_have_attribute('width','372')
    capture('aurelia-mobile')
    button('Collapse')
    expect(frame.locator('#caption')).to_contain_text('2 impulses')
    frame.locator('#reset').click()
    expect(frame.locator('#power')).to_have_text('0%')
    button('Checks')
    button('Run checks')
    expect(page.locator('#result')).to_contain_text('Passed · 9 steps',timeout=15000)
    page.click('nav a[href="#forge"]')
    expect(page.locator('#prompt')).to_have_value('This brief survives a detour.')
    assert not errors,errors
    print('Aurelia, sound, mobile, expanded preview, 9 checks and draft preservation passed')
    b.close()
