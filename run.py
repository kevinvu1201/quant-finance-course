"""Run python blocks from src/*.md in parallel; cache printed output by code hash in cache.json, write outputs.json."""
import re,subprocess,sys,json,glob,os,time,hashlib
from concurrent.futures import ThreadPoolExecutor
cache=json.load(open('cache.json')) if os.path.exists('cache.json') else {}
jobs=[(f"{f[4:-3]}-{i}",c) for f in sorted(glob.glob('src/*.md'))
      for i,c in enumerate(re.findall(r'```python\n(.*?)```',open(f).read(),re.S))]
h=lambda c:hashlib.sha256(c.encode()).hexdigest()
def go(j):
    k,c=j
    if h(c) in cache: return
    t=time.time()
    try: r=subprocess.run([sys.executable,'-c',c],capture_output=True,text=True,timeout=100)
    except subprocess.TimeoutExpired: print('TIMEOUT',k); return
    print(f'== {k} {time.time()-t:.1f}s rc={r.returncode}\n{r.stdout}{r.stderr[-500:]}')
    if r.returncode==0: cache[h(c)]=r.stdout.rstrip()
with ThreadPoolExecutor(4) as ex: list(ex.map(go,jobs))
json.dump(cache,open('cache.json','w'),indent=1)
missing=[k for k,c in jobs if h(c) not in cache]; print(len(jobs),'blocks; missing',missing)
json.dump({k:cache.get(h(c),'') for k,c in jobs},open('outputs.json','w'),indent=1)
