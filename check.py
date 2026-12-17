import sys,time,requests,io,wave
sys.path.insert(0,'.vendor')
from PIL import Image
from pypdf import PdfReader
base='http://127.0.0.1:8000/api/jobs'
def job(g,i,data=[],**args):
    r=requests.post(base,headers={'X-Nexora':'1'},data=dict(g=g,i=i,**args),files=[('file',('test',d)) for d in data])
    r.raise_for_status()
    u=base+'/'+r.json()['id']
    while True:
        j=requests.get(u).json()
        if j['status']!='running':break
        time.sleep(.3)
    print(g,i,j,flush=True)
    if j['status']=='done':return requests.get(u+'?download').content
    return b''
if __name__=='__main__':
    s=io.BytesIO()
    Image.new('RGB',(100,80),'red').save(s,'PNG')
    png=s.getvalue()
    resized=job(2,13,[png],a='50')
    pdf=job(1,1,[png])
    merged=job(1,15,[pdf,pdf])
    qr=job(8,0,text='Nexora')
    doc=job(3,7,text='Hello')
    txt=job(3,1,[doc])
    wav=io.BytesIO()
    with wave.open(wav,'wb') as w:
        w.setparams((1,2,8000,0,'NONE','NONE'))
        w.writeframes(bytes(16000))
    mp3=job(5,0,[wav.getvalue()])
    assert not job(1,7,[b'invalid'])
    assert Image.open(io.BytesIO(resized)).size==(50,40)
    assert len(PdfReader(io.BytesIO(merged)).pages)==2
    Image.open(io.BytesIO(qr)).verify()
    assert txt==b'Hello' and len(mp3)>100
