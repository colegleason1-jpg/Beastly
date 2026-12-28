"""Run a deliberately broken counter through the local revision loop."""
import os
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'))
    page = b.new_page()
    page.goto(os.getenv('TEST_URL', 'http://127.0.0.1:3000/'))
    def button(name):
        page.get_by_role('button', name=name, exact=True).click()
    expect(page.locator('#state')).to_have_text('Local engine', timeout=60000)
    page.click('#engine')
    page.click('text=Manual editor')
    page.fill('#prompt','A broken counter')
    page.click('.send')
    original = """<!doctype html><html><title>Counter</title><body>
    <span id="count">0</span>
    <button id="add">+</button>
    <button id="reset" onclick="document.getElementById('count').textContent=0">Reset</button>
    </body></html>"""
    page.fill('#source',original)
    button('Checks')
    checks = 'equals #count | 0\nclick #add\nequals #count | 1\nclick #add\nequals #count | 2\nclick #reset\nequals #count | 0'
    page.fill('#steps',checks)
    button('Run checks')
    expect(page.locator('#result')).to_contain_text('Failed')
    button('Fork')
    button('Repair failed check with Qwen')
    prompt = page.input_value('#prompt')
    assert 'Failed' in prompt and 'Click the element with id add' in prompt
    print(prompt,flush=True)
    page.click('.send')
    expect(page.locator('.worktitle')).to_contain_text('Draft',timeout=600000)
    print(page.input_value('#source'),flush=True)
    button('Checks')
    expect(page.locator('#steps')).to_have_value(checks)
    button('Run checks')
    expect(page.locator('#result')).to_contain_text('Passed',timeout=15000)
    print(page.inner_text('#result'),flush=True)
    page.click('summary')
    page.click('details a')
    expect(page.locator('#source')).to_have_value(original)
    b.close()
