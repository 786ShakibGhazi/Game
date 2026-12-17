import sys
sys.path[:0]=['.vendor','.deps','.libs']
from flask import Flask,request,send_file,send_from_directory,abort,jsonify
from pathlib import Path
import tempfile,subprocess,threading,time,secrets,json,shutil,os
import ipaddress,socket,re
from urllib.parse import urlparse,urljoin
import requests
app=Flask(__name__)
app.config.update(MAX_CONTENT_LENGTH=100*1024**2,MAX_FORM_PARTS=30)
catalog=json.loads(Path('static/catalog.json').read_text())
app.config['TRUSTED_HOSTS']=os.getenv('TRUSTED_HOSTS','localhost,127.0.0.1').split(',')
jobs={}
from collections import deque
requests_seen=deque()
@app.before_request
def throttle():
    if request.method=='POST':
        with lock:
            now=time.monotonic()
            while requests_seen and requests_seen[0]<now-60:requests_seen.popleft()
            if len(requests_seen)>=120:return 'Retry in a minute',429
            requests_seen.append(now)

limit=threading.BoundedSemaphore(3)
lock=threading.Lock()
@app.after_request
def headers(r):
    r.headers.update({'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' blob: data:; media-src 'self' blob:; connect-src 'self' https: http:; object-src 'none'; frame-ancestors 'self'; base-uri 'none'"})
    if request.path.startswith('/api'):r.headers['Cache-Control']='no-store'
    return r

def monitor(token,d,p):
    try:p.wait(timeout=150)
    except subprocess.TimeoutExpired:
        stop(p)
        p.wait()
    finally:limit.release()
    time.sleep(300)
    with lock:jobs.pop(token,None)
    shutil.rmtree(d,ignore_errors=True)

def stop(p):
    if p.poll() is None:
        if os.name=='nt':
            if getattr(p,'media',False):
                (p.directory/'cancel').touch()
                try:p.wait(timeout=.7)
                except subprocess.TimeoutExpired:pass
            if p.poll() is None:p.kill()
        else:
            import signal
            os.killpg(p.pid,signal.SIGKILL)
        p.wait(timeout=3)

@app.post('/api/download')
def download_from_link():
    if request.headers.get('X-Nexora')!='1' or request.headers.get('Sec-Fetch-Site','same-origin')!='same-origin':abort(403)
    u=request.get_json(silent=True)
    if not isinstance(u,dict) or not isinstance(u.get('url'),str):abort(400)
    def public_url(value):
        parsed=urlparse(value)
        if parsed.scheme!='https' or parsed.username or parsed.password or not parsed.hostname:
            abort(400)
        if not re.fullmatch(r'([a-z0-9-]+\.)+[a-z]{2,}',parsed.hostname,re.I) or parsed.hostname.lower().endswith(('.local','.internal','.localhost')):
            abort(400)
        try:
            addresses={info[4][0] for info in socket.getaddrinfo(parsed.hostname,443,type=socket.SOCK_STREAM)}
            if not addresses or any(not ipaddress.ip_address(address).is_global for address in addresses):
                abort(400)
        except (socket.gaierror,ValueError):
            abort(400)
        return parsed

    current=u['url']
    response=None
    for _ in range(5):
        parsed=public_url(current)
        try:
            response=requests.get(current,allow_redirects=False,timeout=(10,30),stream=True,headers={'User-Agent':'NexoraHub/1.0','Accept':'*/*'})
        except requests.RequestException:
            abort(502)
        if response.status_code in (301,302,303,307,308):
            location=response.headers.get('Location')
            response.close()
            if not location:
                abort(502)
            current=urljoin(current,location)
            continue
        break
    else:
        if response:response.close()
        abort(508)
    content_type=response.headers.get('Content-Type','').split(';')[0].strip().lower()
    if content_type in ('text/html','application/xhtml+xml') or not content_type:
        response.close()
        supported_hosts=('instagram.com','www.instagram.com','youtube.com','www.youtube.com','youtu.be','tiktok.com','www.tiktok.com','facebook.com','www.facebook.com','x.com','twitter.com','www.twitter.com','vimeo.com','www.vimeo.com','reddit.com','www.reddit.com')
        if parsed.hostname.lower() not in supported_hosts:
            abort(415)
        try:
            import yt_dlp
            import imageio_ffmpeg
            d=Path(tempfile.mkdtemp())
            resolver_url=current
            if parsed.hostname.lower() in ('instagram.com','www.instagram.com'):
                instagram_match=re.search(r'/((?:reel|p|tv)/[^/?#]+)',parsed.path)
                if instagram_match:
                    resolver_url=f"https://www.instagram.com/{instagram_match.group(1)}/embed/captioned/"
            opts={
                'outtmpl':str(d/'media.%(ext)s'),
                'noplaylist':True,
                'max_filesize':50*1024*1024,
                'format':'best[ext=mp4][vcodec!=none][acodec!=none]/best[ext=mp4]/best',
                'ffmpeg_location':str(Path(imageio_ffmpeg.get_ffmpeg_exe()).parent),
                'merge_output_format':'mp4',
                'quiet':True,
                'no_warnings':True,
                'socket_timeout':30,
                'http_headers':{'User-Agent':'Mozilla/5.0'}
            }
            try:
                with yt_dlp.YoutubeDL(opts) as ydl:
                    info=ydl.extract_info(resolver_url,download=True)
                    filename=ydl.prepare_filename(info)
            except Exception as public_error:
                cookie_error=None
                try:
                    opts['cookiesfrombrowser']=('edge',)
                    with yt_dlp.YoutubeDL(opts) as ydl:
                        info=ydl.extract_info(resolver_url,download=True)
                        filename=ydl.prepare_filename(info)
                except Exception as exc:
                    cookie_error=exc
                    raise cookie_error
            file=Path(filename)
            if not file.exists():
                candidates=list(d.glob('media.*'))
                if not candidates:raise ValueError('No downloaded media')
                file=candidates[0]
            data=file.read_bytes()
            shutil.rmtree(d,ignore_errors=True)
        except Exception as exc:
            shutil.rmtree(d,ignore_errors=True) if 'd' in locals() else None
            message=str(exc).lower()
            if 'login' in message or 'private' in message or 'sign in' in message:
                abort(403)
            abort(422)
        if len(data)>50*1024*1024:
            abort(413)
        ext=file.suffix.lower().lstrip('.') or 'mp4'
        instagram_match=re.search(r'/((?:reel|p|tv)/[^/?#]+)',parsed.path)
        name=(instagram_match.group(1).replace('/','-') if instagram_match else re.sub(r'[^a-zA-Z0-9._-]+','-',file.name))
        if not name.lower().endswith('.'+ext):
            name=name+'.'+ext
        return data,200,{
            'Content-Type':'video/'+('mp4' if ext=='mp4' else 'webm' if ext=='webm' else ext),
            'Content-Length':str(len(data)),
            'Content-Disposition':f'attachment; filename="{name}"',
            'Cache-Control':'no-store'
        }
    if not response.ok:
        response.close()
        abort(response.status_code)
    allowed_type=re.fullmatch(r'(image/(jpeg|png|webp|gif|bmp|x-icon)|video/(mp4|webm|mpeg|x-m4v)|audio/(mpeg|wav|x-wav|ogg|mp4)|application/(pdf|zip|x-zip-compressed|octet-stream|x-pdf|x-7z-compressed))',content_type,re.I)
    if not allowed_type:
        response.close()
        abort(415)
    content_length=response.headers.get('Content-Length')
    if content_length:
        try:
            if int(content_length)>50*1024*1024:
                response.close()
                abort(413)
        except ValueError:
            pass
    data=response.raw.read(50*1024*1024+1,decode_content=True)
    response.close()
    if len(data)>50*1024*1024:
        abort(413)
    if not data:
        abort(502)
    ext=content_type.split('/')[1]
    if ext in ('octet-stream','x-pdf','x-zip-compressed','x-wav','x-m4v'):
        ext_map={'octet-stream':'bin','x-pdf':'pdf','x-zip-compressed':'zip','x-wav':'wav','x-m4v':'mp4'}
        ext=ext_map[ext]
    url_name=parsed.path.rstrip('/').split('/')[-1]
    if '.' in url_name:
        url_ext=url_name.rsplit('.',1)[1].lower()
        if re.fullmatch(r'[a-z0-9]{1,10}',url_ext):
            ext=url_ext
    name=url_name.rsplit('.',1)[0] or 'file'
    name=name+'.'+ext
    name=re.sub(r'[^a-zA-Z0-9._-]+','-',name)
    return data,200,{
        'Content-Type':content_type,
        'Content-Length':str(len(data)),
        'Content-Disposition':f'attachment; filename="{name}"',
        'Cache-Control':'no-store'
    }

@app.post('/api/jobs')
def create():
    if request.headers.get('X-Nexora')!='1' or request.headers.get('Sec-Fetch-Site','same-origin')!='same-origin':abort(403)
    files=request.files.getlist('file')
    try:g,i=int(request.form['g']),int(request.form['i'])
    except ValueError:abort(400)
    if g not in [1,2,3,4,5,7,8] or not 0<=i<len(list(catalog.values())[g]):abort(400)
    if not limit.acquire(False):return 'Workers busy. Retry shortly.',429
    d=Path(tempfile.mkdtemp())
    try:
        for j,f in enumerate(files):f.save(d/f'in{j}')
        (d/'config').write_text(json.dumps([g,i,len(files),request.form.to_dict()]))
        p=subprocess.Popen([sys.executable,'worker.py',str(d)],start_new_session=True)
        p.media=g in [4,5]
        p.directory=d
    except Exception:
        limit.release()
        shutil.rmtree(d,ignore_errors=True)
        raise
    token=secrets.token_hex(24)
    with lock:jobs[token]=(d,p)
    threading.Thread(target=monitor,args=(token,d,p),daemon=True).start()
    return jsonify(id=token)

@app.route('/api/jobs/<token>',methods=['GET','DELETE'])
def status(token):
    with lock:
        if token not in jobs:abort(404)
        d,p=jobs[token]
    if request.method=='DELETE':
        stop(p)
        return '',204
    if p.poll() is None:
        return jsonify(status='running',progress=(d/'progress').read_text() if (d/'progress').exists() else '')
    if p.returncode:return jsonify(status='failed',error=(d/'error').read_text() if (d/'error').exists() else 'Processing stopped or timed out.')
    result=next(d.glob('result.*'))
    if 'download' in request.args:return send_file(result,as_attachment=True)
    return jsonify(status='done',file=result.name,size=result.stat().st_size)

@app.get('/sw.js')
def sw():return send_file('static/sw.js')
@app.get('/openapi.json')
def api():return send_file('openapi.json')
@app.get('/sitemap.xml')
def sitemap():
    import re
    from xml.sax.saxutils import escape
    disabled=json.loads(Path('static/unavailable.json').read_text())
    pages=set(catalog)|{'About','Privacy','Terms','Contact',''}
    for k,group in enumerate(catalog.values()):
        pages.update(t for i,t in enumerate(group) if i not in disabled[k])
    urls=[request.host_url+re.sub('[^a-z0-9]+','-',name.lower()) for name in sorted(pages)]
    return '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+escape(u)+'</loc></url>' for u in urls)+'</urlset>',200,{'Content-Type':'application/xml'}
@app.get('/robots.txt')
def robots():return 'User-agent: *\nDisallow: /api/\n',200,{'Content-Type':'text/plain'}
@app.get('/assets/<path:filename>')
def react_asset(filename):return send_from_directory('dist/assets',filename)
@app.get('/')
@app.get('/<page>')
def index(page=''):
    react=Path('dist/index.html')
    if not react.exists():
        return 'React build missing. Run npm run build first.',503
    return send_file(str(react))
if __name__=='__main__':
    from waitress import serve
    serve(app,host=os.getenv('HOST','127.0.0.1'),port=int(os.getenv('PORT',8000)),max_request_body_size=104857600)
