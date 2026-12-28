"""Teach a red dot to move. Confirm the animation survives export and a viewport change."""
import os
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    page=b.new_page(viewport={'width':390,'height':844},reduced_motion='no-preference')
    errors=[]
    page.on('pageerror',lambda e:errors.append(e))
    page.set_default_timeout(12000)
    page.goto(os.getenv('TEST_URL','http://127.0.0.1:3000/'))
    if page.locator('#engine').is_visible():
        page.click('#engine')
        page.click('text=Manual editor')
    page.fill('#prompt','A red dot')
    page.click('.send')
    html="""<!doctype html><body style="background:#eee"><button id="go" style="position:absolute;top:10%;left:10%;width:100px;height:60px"><span>Ring</span></button><div id="red" style="position:absolute;inset:0;margin:auto;background:red;border-radius:50%;width:90px;height:90px"></div></body>"""
    page.fill('#source',html)
    page.get_by_role('button',name='Preview',exact=True).click()
    page.click('#launch')
    dot=page.frame_locator('iframe').locator('#red')
    expect(dot).to_be_visible()
    page.click('#expand')
    page.click('#draw')
    def drag(fx,fy,dx,dy):
        r=page.locator('#thread').bounding_box()
        x=r['x']+r['width']*fx
        y=r['y']+r['height']*fy
        page.mouse.move(x,y)
        page.mouse.down()
        page.mouse.move(x+dx,y+dy,steps=9)
        page.mouse.up()
    drag(.77,.71,55,30)
    expect(page.locator('#result')).to_contain_text('background')
    drag(.5,.5,89,-75)
    expect(page.locator('#keep')).to_be_visible()
    expect(dot).to_be_visible()
    assert dot.evaluate("e=>e.getAnimations().length")==1
    page.click('#keep')
    expect(page.locator('h2')).to_contain_text('motion')
    expect(dot).to_be_visible()
    with page.expect_download() as dl:
        page.click('#download')
    code=dl.value.path().read_text()
    assert 'hand-drawn motion' in code
    other=b.new_page(viewport={'width':800,'height':600})
    other.set_content(code)
    lo,hi=other.locator('#red').evaluate("""e=>{
      const a=e.getAnimations()[0]
      a.pause()
      a.currentTime=0
      const x=e.getBoundingClientRect().x
      a.currentTime=a.effect.getTiming().duration
      return [x,e.getBoundingClientRect().x]
    }""")
    assert 165 < hi-lo < 230, (lo,hi)
    page.click('summary')
    page.click('details a')
    expect(page.locator('#source')).to_have_value(html)
    page.get_by_role('button',name='Preview',exact=True).click()
    page.click('#launch')
    expect(dot).to_be_visible()
    page.click('#expand')
    page.click('#draw')
    drag(.5,.5,85,-120)
    page.click('#when')
    trigger=page.frame_locator('iframe').locator('#go')
    box=trigger.bounding_box()
    page.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2)
    expect(page.locator('#result')).to_contain_text('Tap it again')
    assert dot.evaluate("e=>e.getAnimations().length")==0
    trigger.click()
    assert dot.evaluate("e=>e.getAnimations()[0].effect.getTiming().iterations")==2
    page.click('#when')
    expect(page.locator('#when')).to_have_text('Set trigger')
    page.click('#when')
    box=trigger.bounding_box()
    page.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2)
    page.click('#keep')
    expect(page.locator('h2')).to_contain_text('motion')
    expect(trigger).to_be_visible()
    assert dot.evaluate("e=>e.getAnimations().length")==0
    with page.expect_download() as dl:
        page.click('#download')
    replay=b.new_page()
    replay.set_content(dl.value.path().read_text())
    actor=replay.locator('#red')
    assert actor.evaluate("e=>e.getAnimations().length")==0
    replay.locator('#go').press('Enter')
    assert actor.evaluate("e=>e.getAnimations()[0].effect.getTiming().iterations")==2
    replay.locator('#go').click()
    assert actor.evaluate("e=>e.getAnimations().length")==1
    actor.evaluate("e=>e.getAnimations()[0].finish()")
    assert actor.evaluate("e=>e.getAnimations().length")==0
    print('Triggered movement, loop switch, native keyboard, exported replay and retrigger passed.')
    assert not errors,errors
    print('Hand-drawn fork, responsive standalone animation, parent preservation passed.')
    b.close()
