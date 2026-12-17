from check import *
import tempfile,pathlib,subprocess,imageio_ffmpeg
qr=job(8,0,text='Nexora Hub')
assert job(8,1,[qr])==b'Nexora Hub'
pdf=job(1,8,[b'sign here'])
assert job(1,26,[pdf,qr])
assert job(3,4,[b'<p>Hello</p>'])
with tempfile.TemporaryDirectory() as d:
    p=pathlib.Path(d)/'test.mp4'
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-f','lavfi','-i','color=size=320x240:duration=2','-f','lavfi','-i','sine=duration=2',str(p)],check=True)
    video=p.read_bytes()
assert job(4,5,[video,video])
audio=job(4,10,[video])
assert job(5,6,[audio,audio])
assert requests.post(base).status_code==403
