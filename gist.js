/* ---------- the same progress through a private GitHub Gist (web app and offline file) ----------
   Pull, merge by newest change per lesson, push only if the Gist lacks something. The token stays on this device. */
const GFILE='quant-finance-progress.json',GFORMAT='quant-finance-progress';
let gist=load('qf-gist',{token:'',id:'',last:0}),gRun=null,gTimer=null;
const saveGist=o=>{gist={...gist,...o};save('qf-gist',gist)};
async function gh(path,init={}){
  const r=await fetch('https://api.github.com'+path,{cache:'no-store',...init,headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+gist.token,...(init.body?{'Content-Type':'application/json'}:{})}});
  if(!r.ok)throw Object.assign(new Error(r.status===401?'GitHub did not accept the token. Check that it is complete and has not expired.':r.status===403||r.status===404?'GitHub refused. Check that the token has the gist permission.':`GitHub answered with error ${r.status}. Try again later.`),{status:r.status});
  return r.json();
}
async function findGist(){for(let p=1;p<=10;p++){const l=await gh('/gists?per_page=100&page='+p),g=l.find(g=>g.files?.[GFILE]);if(g)return g.id;if(l.length<100)break}return''}
async function gistSync(){
  let id=gist.id,theirs={},got=0;
  if(!id)id=await findGist();
  if(id){
    let g;try{g=await gh('/gists/'+id)}catch(e){if(e.status!==404||!gist.id)throw e;id=await findGist();g=id&&await gh('/gists/'+id)}
    const f=g&&g.files?.[GFILE];
    if(f){let d;try{d=JSON.parse(f.content)}catch{}if(d?.format!==GFORMAT||typeof d.ticks!=='object')throw new Error('The Gist does not hold progress from this course, so nothing was changed.');theirs=d.ticks||{};got=merge(theirs)}
  }
  const lacks=Object.entries(log).some(([k,e])=>okEntry(k,e)&&newer(e,theirs[k]));
  if(lacks||!id){const files={[GFILE]:{content:JSON.stringify({format:GFORMAT,version:1,ticks:{...theirs,...log}})}};
    id=(id?await gh('/gists/'+id,{method:'PATCH',body:JSON.stringify({files})}):await gh('/gists',{method:'POST',body:JSON.stringify({description:'Quant finance course: progress',public:false,files})})).id}
  saveGist({id,last:Date.now()});flush();return got;
}
function gistNow(){
  if(syncState==='claude'||!gist.token)return Promise.resolve();
  clearTimeout(gTimer);gTimer=null;
  if(!navigator.onLine){setSync('late');return Promise.resolve()}
  return gRun??=(setSync('save'),gistSync().then(n=>{setSync('gist');return n},e=>{setSync('gerr',e instanceof TypeError?'GitHub cannot be reached right now. Ticks are safe on this device.':e.message);throw e}).finally(()=>gRun=null));
}
const quiet=()=>gistNow().catch(()=>{});
const gistSoon=()=>{if(gist.token){clearTimeout(gTimer);gTimer=setTimeout(quiet,1e4)}};
function gistStart(){ /* called when this copy is not running inside Claude */
  $('gist-box').hidden=false;$('gist-token').value=gist.token;$('gist-off').hidden=!gist.token;
  $('gist-go').onclick=async()=>{const t=$('gist-token').value.trim();if(!t)return $('gist-msg').textContent='Paste your token first.';
    if(t!==gist.token)saveGist({token:t,id:''});$('gist-go').disabled=true;$('gist-msg').textContent='Syncing…';
    try{const n=await gistNow();$('gist-msg').textContent=navigator.onLine?`Synced. ${n||0} lesson${n===1?'':'s'} updated from your other devices.`:'You are offline. It will sync when you are back online.';$('gist-off').hidden=false}catch(e){$('gist-msg').textContent=e instanceof TypeError?'GitHub cannot be reached right now. Your ticks are safe on this device.':e.message}
    $('gist-go').disabled=false};
  $('gist-off').onclick=()=>{saveGist({token:'',id:'',last:0});$('gist-token').value='';$('gist-off').hidden=true;$('gist-msg').textContent='Sync is off on this device. Your ticks and your Gist are kept.';setSync('local')};
  addEventListener('online',quiet);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){if(gTimer)quiet()}else if(Date.now()-gist.last>6e4)quiet()});
  quiet();
}

/* ---------- installable web app: only when served as a site, with a manifest ---------- */
if(document.querySelector('link[rel=manifest]')&&'serviceWorker'in navigator){
  const app=matchMedia('(display-mode: standalone)').matches||navigator.standalone;let ask=null,asked=false;
  const ios=/iPhone|iPad/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  $('install').hidden=!!app;
  $('install-how').textContent=ios?'In Safari, tap Share, then Add to Home Screen.':'Use the button if you see it. Otherwise open your browser’s menu and choose Install.';
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;$('install-go').hidden=false});
  $('install-go').onclick=async()=>{await ask?.prompt();ask=null;$('install-go').hidden=true};
  addEventListener('appinstalled',()=>$('install').hidden=true);
  navigator.storage?.persist?.().catch(()=>{});
  const offer=w=>{$('update').hidden=false;$('update-go').onclick=()=>{asked=true;w.postMessage('SKIP_WAITING')}};
  navigator.serviceWorker.register('sw.js').then(r=>{if(r.waiting&&navigator.serviceWorker.controller)offer(r.waiting);
    r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)offer(w)})});
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')r.update().catch(()=>{})})}).catch(()=>{});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(asked)location.reload()});
}
