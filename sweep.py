from check import *
import imageio_ffmpeg,subprocess,tempfile,pathlib
bad=[]
def test(g,i,data=[],a='',b='',text='Test'):
    r=job(g,i,data,a=a,b=b,text=text)
    if not r:bad.append((g,i))
    return r
s=io.BytesIO()
Image.new('RGB',(120,120),'blue').save(s,'PNG')
im=s.getvalue()
pdf=test(1,8,[b'Hello world'])
for i in [4,5,6,7,14,16,17,19,20,21,22,23,24,29,30]:
    test(1,i,[pdf],{17:'1',19:'1',20:'90'}.get(i,'Test'))
test(1,28,[test(1,27,[pdf],'abc')],'abc')
for i in range(35):
    if i in [9,10,29,33]:continue
    test(2,i,[im],{13:'100',14:'70',15:'0,0,60,80',16:'90',19:'#ffffff'}.get(i,'2'))
xlsx=test(3,10,[b'A,B\n1,2'])
for i in [9,11,16,17,18]:test(3,i,[xlsx])
for i in [21,22,33,34]:test(3,i)
for i in [6,7,18,21,25]:test(7,i,text='{"name":"ok"}')
test(8,2)
with tempfile.TemporaryDirectory() as d:
    p=pathlib.Path(d)/'test.mp4'
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-f','lavfi','-i','color=size=320x240:duration=2','-f','lavfi','-i','sine=duration=2',str(p)],check=True)
    video=p.read_bytes()
for i in [0,1,2,3,4,6,8,10,11,12,13,14]:
    r=test(4,i,[video],{2:'160,120',3:'160'}.get(i,'1'),'1')
    if i==10:audio=r
for i in [0,1,2,3,4,5,7,8,9,10,12,13,14]:test(5,i,[audio],'1','1')
print('Failed',bad)
assert not bad