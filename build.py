"""Assemble index.html (online, libraries from cdnjs) and Quant-Finance-Course.html (one file, everything inside)."""
import re,json,base64,sys
out=json.load(open('outputs.json')); parts=[]
for m in ['p','m1','m2','m3','m4','m5','m6','e','c']:
    n=iter(range(99))
    t=re.sub(r'```python\n.*?```',lambda x:x[0]+'\n\n```output\n'+out[f'{m}-{next(n)}']+'\n```',open(f'src/{m}.md').read(),flags=re.S)
    parts.append(f'<script type="text/markdown" id="src-{m}">\n{t}</script>')
for d in ['simple','links','words']: parts.append(f'<script type="text/plain" id="d-{d}">\n{open(f"src/{d}.txt").read()}</script>')
assert '</script' not in ''.join(p[:-9] for p in parts)
html=open('template.html').read().replace('//APP//',open('app.js').read()).replace('//SYNC//',open('sync.js').read()).replace('//GIST//',open('gist.js').read()).replace('<!--LESSONS-->','\n'.join(parts))
open('index.html','w').write(html)
L=sys.argv[1] if len(sys.argv)>1 else 'node_modules'
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
css=open(L+'/katex/dist/katex.min.css').read()
css=re.sub(r'src:url\(fonts/([\w-]+)\.woff2\)[^;}]*',lambda m:f'src:url(data:font/woff2;base64,{b64(L+"/katex/dist/fonts/"+m[1]+".woff2")}) format("woff2")',css); assert 'url(fonts' not in css
font=f'@font-face{{font-family:Geist;font-weight:100 900;src:url(data:font/woff2;base64,{b64(L+"/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2")}) format("woff2")}}'
def sub(pat,new):
    global html; html,n=re.subn(pat,lambda m:new,html); assert n==1,(pat,n)
sub(r'<link rel="stylesheet" href="https://fonts[^>]*>',f'<style>{font}</style>')
sub(r'<link rel="stylesheet" href="https://cdnjs[^>]*>',f'<style>{css}</style>')
for f,p in (('katex.min.js','/katex/dist/katex.min.js'),('marked.min.js','/marked/marked.min.js')):
    js=open(L+p).read(); assert '</script' not in js; sub(rf'<script src="[^"]*{re.escape(f)}"></script>',f'<script>{js}</script>')
lic='\n\n'.join(open(f'licenses/{n}.txt').read() for n in('katex','marked','geist')).replace('--','- -')
html=html.replace('<html lang="en">','<html lang="en">\n<!-- Includes open-source software:\n\n'+lic+'\n-->',1)
open('Quant-Finance-Course.html','w').write(html); print(len(html)//1024,'KB offline')
# dist/: the installable web app, published on the gh-pages branch by deploy.sh
import shutil,hashlib
shutil.rmtree('dist',ignore_errors=True); shutil.copytree('site','dist'); open('dist/.nojekyll','w').close()
head='<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/icon-192.png"><link rel="apple-touch-icon" href="icons/apple-touch-icon.png"><meta name="theme-color" content="#0c0d0e"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Quant Finance"><meta name="apple-mobile-web-app-status-bar-style" content="black">'
assert '<title>' in html; html=html.replace('<title>',head+'\n<title>',1); open('dist/index.html','w').write(html)
v=hashlib.sha256(html.encode()+b''.join(open(f'site/{f}','rb').read() for f in ('sw.js','manifest.webmanifest','icons/icon-512.png'))).hexdigest()[:12]
s=open('site/sw.js').read(); open('dist/sw.js','w').write(s.replace('__VERSION__',v)); print('web app',v)
