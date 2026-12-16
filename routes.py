import sys
sys.path.insert(0,'.vendor')
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',headless=True)
    p=browser.new_page(viewport={'width':390,'height':844})
    errors=[]
    p.on('pageerror',lambda e:errors.append((p.url,str(e))))
    p.goto('http://127.0.0.1:8000/')
    p.wait_for_selector('.search')
    p.locator('.search').click()
    links=p.locator('dialog a').evaluate_all('a=>a.map(x=>x.href)')
    print(len(links),flush=True)
    for link in links:
        p.goto(link)
        try:
            p.wait_for_selector('#work button,#work input,#work textarea',state='attached',timeout=2500)
            if p.evaluate('document.documentElement.scrollWidth>innerWidth'):errors.append((link,'wide'))
        except Exception:errors.append((link,'no controls'))
    p.evaluate('navigator.serviceWorker.ready')
    p.context.set_offline(True)
    p.goto('http://127.0.0.1:8000/word-guess')
    p.wait_for_selector('form input')
    print(errors)
    browser.close()
    assert not errors