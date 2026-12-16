import sys,os,json,zipfile,io,subprocess,re,math
from pathlib import Path
sys.path[:0]=[str(Path(x).resolve()) for x in ['.vendor','.deps','.libs']]
os.chdir(sys.argv[1])
g,i,n,opt=json.loads(Path('config').read_text())
inputs=[Path(f'in{j}') for j in range(n)]
a=opt.get('a','')
b=opt.get('b','')
text=opt.get('text','')
def progress(j,total):Path('progress').write_text(f'{j} / {total}')
def result(ext,data):
    Path('result.'+ext).write_bytes(data.encode() if isinstance(data,str) else data)
def pack(files):
    if len(files)==1:files[0].rename('result'+files[0].suffix)
    elif files:
        with zipfile.ZipFile('result.zip','w') as z:
            for f in files:z.write(f)
    else:raise ValueError()
def image(path):
    from PIL import Image,ImageOps
    im=Image.open(path,formats=['JPEG','PNG','WEBP','BMP','TIFF','GIF','AVIF','ICO'])
    if im.width*im.height>24000000:raise ValueError()
    return ImageOps.exif_transpose(im)
def rgb(im,color='white'):
    from PIL import Image
    layer=im.convert('RGBA')
    bg=Image.new('RGB',im.size,color)
    bg.paste(layer,mask=layer.getchannel('A'))
    return bg
def images():
    from PIL import Image,ImageOps,ImageFilter,ImageEnhance,ImageDraw,ImageFont
    files=[]
    for j,path in enumerate(inputs):
        im=image(path)
        ext={0:'png',1:'jpg',2:'webp',3:'jpg',4:'png',5:'webp',6:'bmp',7:'tiff',8:'gif',11:'ico',12:'avif',14:'jpg',32:'txt'}.get(i,'png')
        f=Path(f'image{j+1}.'+ext)
        files.append(f)
        if i==13:
            w,h=int(a),int(b or im.height*int(a)/im.width)
            if not 0<w*h<=24000000:raise ValueError()
            im=im.resize((w,h),Image.Resampling.LANCZOS)
        if i==15:
            x,y,w,h=map(int,a.split(','))
            if not (0<=x<x+w<=im.width and 0<=y<y+h<=im.height):raise ValueError()
            im=im.crop((x,y,x+w,y+h))
        if i==16:im=im.rotate(-float(a),expand=True)
        if i==17:im=ImageOps.mirror(im)
        if i in [18,19]:
            im=im.convert('RGBA')
            from PIL import ImageChops
            delta=ImageChops.difference(im.convert('RGB'),Image.new('RGB',im.size,im.getpixel((0,0))[:3])).convert('L')
            im.putalpha(ImageChops.darker(im.getchannel('A'),delta.point(lambda x:255 if x>25 else 0)))
            if i==19:im=rgb(im,a)
        if i==20:im=ImageOps.grayscale(im.convert('RGB'))
        if 21<=i<=23:im=[ImageEnhance.Brightness,ImageEnhance.Contrast,ImageEnhance.Color][i-21](im.convert('RGBA')).enhance(float(a))
        if i==24:im=im.filter(ImageFilter.GaussianBlur(min(100,float(a))))
        if i==25:im=im.filter(ImageFilter.SHARPEN)
        if i in [26,27]:
            im=im.convert('RGB')
            ImageDraw.Draw(im).text((im.width/2,im.height/2),a,anchor='mm',font=ImageFont.load_default(size=max(12,im.width//17)),fill='white',stroke_width=2,stroke_fill='black')
        if i==28:
            canvas=Image.new('RGB',(480*len(inputs),480),'white')
            for k,p in enumerate(inputs):canvas.paste(ImageOps.fit(rgb(image(p)),(480,480)),(480*k,0))
            canvas.save(f)
            break
        if i==30:
            size=max(2,int(a))
            im=im.resize((max(1,im.width//size),max(1,im.height//size))).resize(im.size,0)
        if i==32:
            from PIL.ExifTags import TAGS
            f.write_text(json.dumps({TAGS.get(k,str(k)):str(v) for k,v in im.getexif().items()},indent=2))
            continue
        if i==34:im=ImageOps.fit(im,(413,531))
        if ext in ['jpg','bmp']:im=rgb(im)
        elif ext=='png':im=im.convert('RGBA')
        im.info.clear()
        im.save(f,quality=int(a) if i==14 else 90)
        progress(j+1,n)
    pack(files)
def word(s):
    from docx import Document
    doc=Document()
    for p in s.splitlines():doc.add_paragraph(p)
    doc.save('result.docx')
def pdf():
    from pypdf import PdfReader,PdfWriter
    from reportlab.pdfgen.canvas import Canvas
    if i<4:
        ims=[rgb(image(p)) for p in inputs]
        ims[0].save('result.pdf',save_all=True,append_images=ims[1:])
        return
    if i==8:
        import textwrap
        c=Canvas('result.pdf')
        y=790
        for line in inputs[0].read_text(encoding='utf-8-sig').splitlines():
            for l in textwrap.wrap(line,78) or ['']:
                c.drawString(40,y,l)
                y-=17
                if y<45:c.showPage();y=790
        c.save()
        return
    if i in [4,5,6,29,30]:
        import pypdfium2 as pdfium
        doc=pdfium.PdfDocument(str(inputs[0]))
        files=[]
        for j,page in enumerate(doc):
            scale=min(1.6,2500/max(page.get_size()))
            im=page.render(scale=scale,grayscale=i==30).to_pil().copy()
            if i==30:files.append(im)
            else:
                f=Path(f'page{j+1}.'+{4:'jpg',6:'webp'}.get(i,'png'))
                im.save(f)
                files.append(f)
            progress(j+1,len(doc))
            if i==29:break
        if i==30:files[0].save('result.pdf',save_all=True,append_images=files[1:])
        else:pack(files)
        return
    reader=PdfReader(inputs[0])
    if i==28 and reader.is_encrypted and not reader.decrypt(a):raise ValueError()
    pages=list(reader.pages)
    if i in [7,14]:
        s='\n\n'.join(p.extract_text() for p in pages)
        if not s.strip():raise ValueError()
        return word(s) if i==14 else result('txt',s)
    w=PdfWriter()
    if i==15:
        for f in inputs:w.append(f)
    elif i==16:
        files=[]
        for j,p in enumerate(pages):
            part=PdfWriter()
            part.add_page(p)
            files.append(Path(f'page{j+1}.pdf'))
            part.write(str(files[-1]))
        return pack(files)
    else:
        if i in [17,18,19]:
            idx=[int(v)-1 for v in a.split(',')]
            if any(j<0 or j>=len(pages) for j in idx):raise ValueError()
            pages=[p for j,p in enumerate(pages) if j not in idx] if i==18 else [pages[j] for j in idx]
        if not pages:raise ValueError()
        for j,p in enumerate(pages):
            p=w.add_page(p)
            if i==20:p.rotate(int(a))
            if i==21:p.compress_content_streams()
            if i in [22,23,24,25,26]:
                width,height=map(float,[p.mediabox.width,p.mediabox.height])
                buf=io.BytesIO()
                c=Canvas(buf,pagesize=(width,height))
                if i==23:c.setFillAlpha(.33);c.setFont('Helvetica',38)
                if i in [25,26]:
                    from reportlab.lib.utils import ImageReader
                    c.drawImage(ImageReader(image(inputs[1])),width*.55,height*.1,width*.35,height*.2,preserveAspectRatio=True,mask='auto')
                else:c.drawCentredString(width/2,22 if i==22 else height/2,str(j+1) if i==22 else a)
                c.save()
                p.merge_page(PdfReader(buf).pages[0])
        if i==27:
            if not a:raise ValueError()
            w.encrypt(a,algorithm='AES-256')
    w.write('result.pdf')
def documents():
    import csv,html
    if i in [1,3,5]:
        from docx import Document
        ps=[p.text for p in Document(inputs[0]).paragraphs]
        return result('html',''.join('<p>'+html.escape(p)+'</p>' for p in ps)) if i==3 else result('txt','\n'.join(ps))
    if i==4:
        from html.parser import HTMLParser
        class Reader(HTMLParser):
            def handle_data(self,d):parts.append(d)
        parts=[]
        Reader().feed(inputs[0].read_text(encoding='utf8'))
        return word('\n'.join(parts))
    if i in [2,7]:return word(text if i==7 else inputs[0].read_text(encoding='utf-8-sig'))
    if i in [21,22]:
        from pptx import Presentation
        deck=Presentation()
        for section in text.split('\n\n'):
            slide=deck.slides.add_slide(deck.slide_layouts[1])
            title,_,body=section.partition('\n')
            slide.shapes.title.text=title
            slide.placeholders[1].text=body
        return deck.save('result.pptx')
    import openpyxl
    rows=[]
    for f in inputs:
        if i in [10,14]:r=list(csv.reader(io.StringIO(f.read_text(encoding='utf-8-sig'))))
        elif i in [12,15]:
            obj=json.loads(f.read_text(encoding='utf8'))
            keys=list(obj[0])
            r=[keys]+[[o.get(k) for k in keys] for o in obj]
        else:r=list(openpyxl.load_workbook(f.open('rb'),read_only=True,data_only=True).active.values)
        rows.extend(r[1:] if rows and r[0]==rows[0] else r)
    if i in [11,14]:return result('json',json.dumps([dict(zip(rows[0],r)) for r in rows[1:]],indent=2,default=str))
    if i in [9,15,16]:
        s=io.StringIO()
        csv.writer(s).writerows([["'"+v if isinstance(v,str) and v.startswith(('=','+','-','@')) else v for v in row] for row in rows])
        return result('csv',s.getvalue())
    book=openpyxl.Workbook()
    if i==18:rows=list(dict.fromkeys(rows))
    for row in rows:
        book.active.append(row)
        for cell in book.active[book.active.max_row]:
            if cell.data_type=='f':cell.data_type='s'
    book.save('result.xlsx')
def media():
    import imageio_ffmpeg
    video=g==4
    ext={6:'webm',8:'gif',10:'mp3',12:'jpg',14:'zip'}.get(i,'mp4') if video else {1:'wav',2:'ogg',3:'flac',4:'m4a',12:'png'}.get(i,'mp3')
    args=[imageio_ffmpeg.get_ffmpeg_exe(),'-nostdin','-loglevel','error','-progress','pipe:1','-threads','2','-protocol_whitelist','file,pipe','-format_whitelist','mov,mp4,m4a,3gp,3g2,mj2,matroska,webm,avi,mp3,wav,ogg,flac,gif,aac','-i','in0']
    if (video and i==5) or (not video and i==6):
        if n<2:raise ValueError()
        for j in range(1,n):args+=args[args.index('-protocol_whitelist'):args.index('-i')+1]+[f'in{j}']
        if video:
            tracks=''.join(f'[{j}:v][{j}:a]' for j in range(n))
            args+=['-filter_complex',tracks+f'concat=n={n}:v=1:a=1[v][a]','-map','[v]','-map','[a]']
        else:
            tracks=''.join(f'[{j}:a]' for j in range(n))
            args+=['-filter_complex',tracks+f'concat=n={n}:v=0:a=1[a]','-map','[a]']
    if (video and i==1) or (not video and i in [5,14]):args+=['-ss',str(float(a)),'-t',str(float(b))]
    if video:
        if i==0:args+=['-crf','31']
        if i==2:args+=['-vf','crop=%d:%d'%tuple(map(int,a.split(',')))]
        if i==3:args+=['-vf',f'scale={int(a)}:-2']
        if i==4:args+=['-vf','transpose=1']
        if i==8:args+=['-vf','fps=10,scale=480:-2']
        if i==11:args+=['-an']
        if i==12:args+=['-ss',str(float(a)),'-frames:v','1']
        if i==13:args+=['-vf',f'setpts=PTS/{float(a)}','-af',f'atempo={float(a)}']
        if i==14:args+=['-vf',f'fps=1/{max(1,int(a))}','-frames:v','100']
    else:
        if i!=12:args+=['-vn']
        if i==7:args+=['-b:a','80k']
        if i==8:args+=['-af',f'volume={float(a)}']
        if i==9:args+=['-af',f'atempo={float(a)}']
        if i==10:args+=['-af','afade=t=in:d=2,areverse,afade=t=in:d=2,areverse']
        if i==12:args+=['-filter_complex','showwavespic=s=900x240:colors=violet','-frames:v','1']
        if i==13:args+=['-metadata','title='+a]
    args+=['-threads','2','-fs','150000000','frame%03d.jpg' if ext=='zip' else 'result.'+ext]
    with subprocess.Popen(args,stdout=subprocess.PIPE) as proc:
        import threading
        def cancel_media():
            while proc.poll() is None:
                if Path('cancel').exists():
                    proc.kill()
                    return
                try:proc.wait(timeout=.1)
                except subprocess.TimeoutExpired:pass
        threading.Thread(target=cancel_media,daemon=True).start()
        for line in proc.stdout:
            if line.startswith(b'out_time='):Path('progress').write_text(line.decode()[9:17])
        if proc.wait():raise ValueError()
    if ext=='zip':pack(sorted(Path('.').glob('frame*.jpg')))
def special():
    if g==8:
        if i==0:
            import qrcode
            qrcode.make(text).save('result.png')
        elif i==1:
            import cv2,numpy
            payload,_,_=cv2.QRCodeDetector().detectAndDecode(numpy.array(image(inputs[0]).convert('RGB'))[:,:,::-1])
            if not payload:raise ValueError()
            result('txt',payload)
        elif i==2:
            from reportlab.graphics.barcode import createBarcodeDrawing
            createBarcodeDrawing('Code128',value=text,humanReadable=True).save(formats=['pdf'],outDir='.',fnRoot='result')
        else:raise ValueError()
    elif g==3 or i==25:
        import markdown
        result('html',markdown.markdown(text))
    elif i in [6,7]:
        import yaml
        if i==6:
            if any(isinstance(t,yaml.tokens.AliasToken) for t in yaml.scan(text)):raise ValueError()
            result('json',json.dumps(yaml.safe_load(text),indent=2,default=str))
        else:result('yaml',yaml.safe_dump(json.loads(text)))
    elif i==18:
        import jsbeautifier
        result('txt',jsbeautifier.beautify(text))
    elif i==21:
        import sqlparse
        result('txt',sqlparse.format(text,reindent=True,keyword_case='upper'))
    else:raise ValueError()
try:
    if os.name!='nt':
        import resource
        resource.setrlimit(resource.RLIMIT_FSIZE,(180000000,180000000))
    for f in inputs:
        if zipfile.is_zipfile(f):
            with zipfile.ZipFile(f) as z:
                if len(z.infolist())>3000 or sum(x.file_size for x in z.infolist())>100000000:raise ValueError()
    if g==3 and i>=33:special()
    else:{1:pdf,2:images,3:documents,4:media,5:media,7:special,8:special}[g]()
    if not next(Path('.').glob('result.*')).stat().st_size:raise ValueError()
except Exception as e:
    Path('error').write_text(type(e).__name__+': check input format, options, password and file limits.')
    sys.exit(1)
