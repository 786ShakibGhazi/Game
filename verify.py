from check import *
from playwright.sync_api import sync_playwright
r=requests.post(base,headers={'X-Nexora':'1'},data={'g':8,'i':0,'text':'cancel me'})
url=base+'/'+r.json()['id']
assert requests.delete(url).status_code==204
time.sleep(.5)
assert requests.get(url).json()['status']=='failed'
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge')
    p=b.new_page()
    p.set_default_timeout(6000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    def visit(game):
        p.goto('http://127.0.0.1:8000/'+game)
    visit('chess')
    squares=p.locator('.board button')
    squares.nth(52).click()
    squares.nth(36).click()
    assert 'Black' in p.locator('#msg').inner_text()
    visit('tic-tac-toe')
    for j in [0,3,1,4,2]:squares.nth(j).click()
    assert 'wins' in p.locator('#msg').inner_text()
    visit('scientific-calculator')
    p.locator('textarea').fill('sqrt(9)+2^3')
    p.locator('#work button').first.click()
    assert p.locator('pre').inner_text()=='11'
    visit('image-resizer')
    buf=io.BytesIO()
    Image.new('RGB',(640,400),'blue').save(buf,'PNG')
    p.locator('input[type=file]').set_input_files(dict(name='example.png',mimeType='image/png',buffer=buf.getvalue()))
    p.locator('[name=a]').fill('320')
    p.locator('#run').click()
    with p.expect_download(timeout=15000) as download:
        p.locator('#after a').click(timeout=15000)
    assert Image.open(download.value.path()).size==(320,200)
    assert not errors,errors
    b.close()
print('Verified cancellation, game moves, calculator and image download')
