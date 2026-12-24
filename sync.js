/* ---------- progress that follows you ----------
   log[k]={on,at}: the last change to each tick. Two copies merge by keeping the newer change per lesson. */
const log=load('qf-log',{});for(const k in done)log[k]??={on:1,at:1};
let remote=null,ref=null,exists=false,busy=false,syncState='local',late;
const okEntry=(k,e)=>TITLE[k]&&e&&Number.isFinite(e.at)&&e.at>0&&e.at<Date.now()+864e5;
const newer=(a,b)=>!b||a.at>b.at||(a.at===b.at&&a.on&&!b.on);
function setSync(s,why){syncState=s;const el=$('sync');if(el)el.textContent={
  local:'This copy keeps its ticks on this device only. To share them with your other devices, set up GitHub sync or use a progress code below.',
  wait:'Connecting to your Claude account…',
  ok:'Synced. Your ticks appear on every device where you open this page signed in to the same Claude account.',
  gist:`Synced with your private Gist at ${new Date(gist.last).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}.`,
  gerr:why,
  save:'Saving…',
  late:'Not connected right now. Ticks are safe on this device and will sync when the connection returns.',
  full:'Your account refused the last save. Ticks are safe on this device. Reload the page to try again.'}[s]}
function repaint(ks){save('qf-done',done);save('qf-log',log);if(!ks.length)return;
  for(const k of ks){const b=$('done-'+k);if(b)b.checked=!!done[k];$('view').querySelector(`.toc a[href="#${k}"]`)?.classList.toggle('ok',!!done[k])}
  if(!$('start').hidden){plan();map()}if(!$('page').hidden)ring()}
function merge(ticks){const ch=[];for(const[k,e]of Object.entries(ticks||{}))if(okEntry(k,e)&&newer(e,log[k])){log[k]={on:e.on?1:0,at:e.at};if(!!done[k]!==!!e.on)ch.push(k);if(e.on)done[k]=1;else delete done[k]}repaint(ch);return ch.length}
function tick(k,on){log[k]={on:on?1:0,at:Math.max(Date.now(),(log[k]?.at||0)+1)};if(on)done[k]=1;else delete done[k];save('qf-done',done);save('qf-log',log);flush();gistSoon()}
async function flush(){
  if(!ref||!remote||busy)return;
  const diff=Object.fromEntries(Object.entries(log).filter(([k,e])=>okEntry(k,e)&&newer(e,remote[k])).map(([k,e])=>[k,{...e}]));
  if(!Object.keys(diff).length)return setSync('ok');
  busy=true;setSync('save');let fail=null;
  try{if(exists)await ref.update({ticks:diff});else{await ref.set({ticks:diff});exists=true}Object.assign(remote,diff)}catch(e){fail=e}
  busy=false;
  if(!fail)return flush();
  if(['invalid_argument','quota_exceeded','revoked','not_granted'].includes(fail.code))return setSync('full');
  setSync('late');setTimeout(flush,2e4+Math.random()*1e4);
}
addEventListener('online',flush);
$('code-copy').onclick=async()=>{const c='QF1.'+btoa(JSON.stringify(Object.fromEntries(Object.entries(log).map(([k,e])=>[k,[e.on,e.at]]))));
  $('code').value=c;try{await navigator.clipboard.writeText(c);$('code-msg').textContent='Copied. Paste it into the other copy of the course and choose Add progress.'}catch{$('code').select();$('code-msg').textContent='Your code is in the box. Copy it, then paste it into the other copy.'}};
$('code-add').onclick=()=>{let o;try{const m=$('code').value.trim().match(/^QF1\.([A-Za-z0-9+/=]+)$/);o=Object.fromEntries(Object.entries(JSON.parse(atob(m[1]))).map(([k,[on,at]])=>[k,{on,at}]))}catch{return $('code-msg').textContent='That is not a complete progress code. It starts with QF1. Copy it again and paste all of it.'}
  const n=merge(o);$('code-msg').textContent=n?`Done. ${n} lesson${n>1?'s':''} updated.`:'Nothing to change. This copy is already up to date.';flush();gistSoon()};

//GIST//
(async()=>{
  if(!window.claude?.use){setSync('local');return gistStart()}
  setSync('wait');late=setTimeout(()=>setSync('late'),1e4);
  let db,id;try{const[d,u]=await Promise.all([claude.use('db'),claude.use('user')]);db=d;id=await u?.id()}catch{}
  if(!db||!id){clearTimeout(late);return setSync('local')}
  ref=db.doc(`data/users/${id}/progress`);
  ref.onSnapshot(s=>{
    const t=s.exists?s.data().ticks||{}:{};merge(t);
    if(s.metadata.fromCache||s.metadata.hasPendingWrites)return; /* only a confirmed answer may lead to a save */
    clearTimeout(late);exists=s.exists;remote={...t};flush();
  },()=>{clearTimeout(late);ref=null;setSync('full')});
})();
