/* ---------- data files: one record per line, fields split by | ---------- */
const rows=i=>$('d-'+i).textContent.trim().split('\n').map(l=>l.split('|'));
const SIMPLE=Object.fromEntries(rows('simple').map(([k,a,b])=>[k,[a,b]]));
const WORDS=rows('words').map(([t,al,plain,tech,l])=>({t,al:al?al.split(', '):[],plain,tech,l}));
const TITLE={};for(const[m]of MODS)for(const l of lessons(m))TITLE[l.id]=l.t;
const EDGES=rows('links').map(([a,b,r])=>({a,b,r}));
/* case chains: one entry per concept used in a case */
const CHAIN={};{const md=$('src-c').textContent.split(/^## /m).slice(1);md.forEach((s,i)=>{const c='c-'+(i+1);
  for(const l of s.match(/```chain\n([\s\S]*?)```/)[1].trim().split('\n')){const[k,r]=l.split('|');(CHAIN[k]??=[]).some(x=>x.c===c)||CHAIN[k].push({c,r})}})}
const LINKS=[...EDGES,...Object.entries(CHAIN).flatMap(([k,v])=>v.map(({c,r})=>({a:k,b:c,r,cs:1})))];
const modOf=k=>k.split('-')[0],modName=k=>MODS.find(m=>m[0]===modOf(k))[1];
const esc2=s=>esc(s).replace(/"/g,'&quot;');

/* ---------- tap a word, tap again to close ---------- */
const WMAP={};for(const w of WORDS)for(const n of[w.t,...w.al])WMAP[n.toLowerCase()]=w;
const AMBIG=new Set(['short','return','returns']);
const WRE=new RegExp('(?<![\\p{L}\\d-])('+Object.keys(WMAP).filter(k=>!AMBIG.has(k)).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?![\\p{L}\\d-])','giu');
function markWords(root){
  const seen=new Set(),w=document.createTreeWalker(root,4,n=>n.parentElement.closest('a,button,code,pre,h1,h2,h3,.katex,summary,th,.viz,.conn')?2:1),nodes=[];
  while(w.nextNode())nodes.push(w.currentNode);
  for(const n of nodes){let last=0,frag=null;const s=n.data;
    for(const m of s.matchAll(WRE)){const d=WMAP[m[0].toLowerCase()];if(seen.has(d)||/^capital$/i.test(m[0])&&/^ (markets?|asset)/i.test(s.slice(m.index+m[0].length)))continue;seen.add(d);
      frag??=document.createDocumentFragment();frag.append(s.slice(last,m.index));
      const b=document.createElement('span');b.className='w';b.tabIndex=0;b.setAttribute('role','button');b.setAttribute('aria-expanded','false');b.dataset.w=d.t;b.textContent=m[0];frag.append(b);last=m.index+m[0].length}
    if(frag){frag.append(s.slice(last));n.replaceWith(frag)}}
}
const pop=$('pop');let popFor=null;
function closePop(){if(popFor){popFor.setAttribute('aria-expanded','false');popFor=null}pop.hidden=true}
function openPop(el){
  const same=popFor===el;closePop();if(same)return;
  const w=WMAP[el.dataset.w.toLowerCase()];popFor=el;el.setAttribute('aria-expanded','true');
  pop.innerHTML=`<b>${esc(w.t)}</b><p>${esc(w.plain)}</p><p class="tech"><span>Precisely:</span> ${esc(w.tech)}</p><a href="#${w.l}">Lesson: ${esc(TITLE[w.l])}</a>`;
  pop.hidden=false;const r=el.getClientRects()[0],W=document.documentElement.clientWidth,pw=pop.offsetWidth,ph=pop.offsetHeight;
  const below=r.bottom+ph+12<innerHeight||r.top<ph+12;
  pop.style.left=Math.max(12,Math.min(r.left,W-pw-12))+scrollX+'px';pop.style.top=(below?r.bottom+8:r.top-ph-8)+scrollY+'px';
}
document.addEventListener('click',e=>{const w=e.target.closest('.w');if(w)openPop(w);else if(!e.target.closest('#pop')||e.target.closest('#pop a'))closePop()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&popFor){const f=popFor;closePop();f.focus()}
  if((e.key==='Enter'||e.key===' ')&&e.target.classList?.contains('w')){e.preventDefault();openPop(e.target)}});

/* ---------- reading level ---------- */
const LEVELS=[['both','Both'],['plain','Plain words'],['full','Full detail']];
let level=load('qf-level','both');
const levelBar=()=>`<div class="seg" role="group" aria-label="Reading level">${LEVELS.map(([k,t])=>`<button type="button" data-level="${k}" aria-pressed="${k===level}">${t}</button>`).join('')}</div>`;
document.body.dataset.level=level;
document.addEventListener('click',e=>{const b=e.target.closest('[data-level]');if(!b||b===document.body)return;
  const top=[...document.querySelectorAll('.les')].find(s=>s.getBoundingClientRect().bottom>80),y=top?.getBoundingClientRect().top;
  level=b.dataset.level;save('qf-level',level);document.body.dataset.level=level;
  document.querySelectorAll('[data-level][aria-pressed]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.level===level));
  if(top&&y<0)scrollBy(0,top.getBoundingClientRect().top-y)});

/* ---------- how a lesson connects ---------- */
const item=(k,r)=>`<li><a href="#${k}">${esc(TITLE[k])}</a><span>${esc(r)}</span></li>`;
function conn(k){
  const up=EDGES.filter(e=>e.b===k),down=EDGES.filter(e=>e.a===k),cs=CHAIN[k]||[];
  if(!up.length&&!down.length&&!cs.length)return'';
  const col=(t,l)=>l.length?`<div><h3>${t}</h3><ul>${l.join('')}</ul></div>`:'';
  return`<div class="conn">${col('Builds on',up.map(e=>item(e.a,e.r)))}${col('Leads to',down.map(e=>item(e.b,e.r)))}${col('Seen in real cases',cs.map(e=>item(e.c,e.r)))}</div><p class="tomap"><a href="#map-${k}">See this on the concept map</a></p>`;
}
const lessonHTML=(id,s,k)=>{const nl=s.indexOf('\n'),sm=SIMPLE[k.id];
  return`<section class="les${sm?' has':''}" id="${k.id}">${render('## '+k.t)}${sm?`<div class="simple"><h3>In plain words</h3><p>${esc(sm[0])}</p><h3>In real life</h3><p>${esc(sm[1])}</p></div>`:''}<div class="full">${render(s.slice(nl+1))}</div>${id==='c'?'':conn(k.id)}<label class="done"><input type="checkbox" id="done-${k.id}" data-k="${k.id}"${done[k.id]?' checked':''}>${id==='c'?'I can retell this chain without notes':'I can do this without notes'}</label></section>`};
const chainHTML=c=>`<ol class="chain">${c.trim().split('\n').map(l=>{const[k,r]=l.split('|');return`<li><a href="#${k}">${esc(TITLE[k])}</a><span>${esc(r)}</span></li>`}).join('')}</ol>`;

/* ---------- concept map ---------- */
const NODES=Object.keys(TITLE).filter(k=>LINKS.some(e=>e.a===k||e.b===k));
const optList=sel=>MODS.map(([m,t])=>`<optgroup label="${t}">${NODES.filter(k=>modOf(k)===m).map(k=>`<option value="${k}"${k===sel?' selected':''}>${esc(TITLE[k])}</option>`).join('')}</optgroup>`).join('');
let focus='m3-1',from='p-3',to='m6-8';
function mapPage(k){
  if(TITLE[k]&&NODES.includes(k))focus=k;
  $('page').innerHTML=`<header><h1>How the ideas connect</h1><p class="lead">Each dot is a lesson or a real case. Lines show which ideas depend on each other. Tap a dot, or choose from the list. A filled dot is one you have ticked off. Around the ring: P is primers, 1 to 6 are the modules, E is electives and C is case studies.</p></header>
  <label class="pick">Concept <select id="pick">${optList(focus)}</select></label>
  <div class="mapgrid"><svg id="ring" role="group" aria-label="Network of lessons and cases"></svg><div id="side"></div></div>
  <section class="path"><h2>Find the link between two ideas</h2><p class="lead">Choose any two. The shortest chain between them appears below.</p>
  <div class="picks"><label class="pick">From <select id="from">${optList(from)}</select></label><label class="pick">To <select id="to">${optList(to)}</select></label></div><div id="route" aria-live="polite"></div></section>`;
  side();ring();route();
  $('pick').onchange=e=>location.hash='map-'+e.target.value;
  $('from').onchange=e=>{from=e.target.value;route()};$('to').onchange=e=>{to=e.target.value;route()};
}
function side(){const isCase=focus[0]==='c'&&focus[1]==='-';
  const go=(k,r)=>`<li><a href="#map-${k}">${esc(TITLE[k])}</a><span>${esc(r)}</span></li>`,col=(t,l)=>l.length?`<h3>${t}</h3><ul>${l.join('')}</ul>`:'';
  $('side').innerHTML=`<small>${modName(focus)}</small><h2>${esc(TITLE[focus])}</h2>${SIMPLE[focus]?`<p>${esc(SIMPLE[focus][0])}</p>`:''}<p><a href="#${focus}">Open the ${isCase?'case':'lesson'}</a></p>
  <div class="conn">${isCase?`<div>${col('Concepts in this case',LINKS.filter(e=>e.b===focus).map(e=>go(e.a,e.r)))}</div>`:`<div>${col('Builds on',EDGES.filter(e=>e.b===focus).map(e=>go(e.a,e.r)))}</div><div>${col('Leads to',EDGES.filter(e=>e.a===focus).map(e=>go(e.b,e.r)))}</div><div>${col('Seen in real cases',(CHAIN[focus]||[]).map(e=>go(e.c,e.r)))}</div>`}</div>`;
}
function ring(){
  const svg=$('ring');if(!svg||!svg.clientWidth)return;const W=svg.clientWidth,H=W;svg.style.height=H+'px';
  const R=W/2-34,n=NODES.length+MODS.length*2.2,P={},lab=[];let i=0;
  for(const[m]of MODS){const ks=NODES.filter(k=>modOf(k)===m),a0=i;for(const k of ks){const a=(i++/n)*2*Math.PI-Math.PI/2;P[k]=[W/2+R*Math.cos(a),H/2+R*Math.sin(a)]}
    const a=((a0+i-1)/2/n)*2*Math.PI-Math.PI/2;lab.push([W/2+(R+20)*Math.cos(a),H/2+(R+20)*Math.sin(a)+5,{p:'P',e:'E',c:'C'}[m]||m[1]]);i+=2.2}
  const near=new Set(LINKS.flatMap(e=>e.a===focus?[e.b]:e.b===focus?[e.a]:[]));
  const curve=(e,c)=>{const[a,b]=[P[e.a],P[e.b]],q=t=>(a[t]+b[t])/2*.35+(t?H:W)/2*.65;return`<path class="${c}" d="M${a}Q${q(0)} ${q(1)} ${b}"/>`};
  const on=e=>e.a===focus||e.b===focus;
  svg.innerHTML=LINKS.filter(e=>!on(e)).map(e=>curve(e,'e')).join('')+LINKS.filter(on).map(e=>curve(e,'e on')).join('')
   +lab.map(([x,y,t])=>`<text x="${x}" y="${y}" text-anchor="middle">${t}</text>`).join('')
   +NODES.map(k=>`<a href="#map-${k}" aria-label="${esc2(TITLE[k])}"><title>${esc(TITLE[k])}</title><circle class="hit" cx="${P[k][0]}" cy="${P[k][1]}" r="11"/><circle class="n${k===focus?' me':near.has(k)?' near':''}${done[k]?' ok':''}" cx="${P[k][0]}" cy="${P[k][1]}" r="${k===focus?8:near.has(k)?6:4.5}"/></a>`).join('');
}
function route(){
  const prev={[from]:null},q=[from];while(q.length&&!(to in prev)){const k=q.shift();for(const e of LINKS){const o=e.a===k?e.b:e.b===k?e.a:0;if(o&&!(o in prev)){prev[o]=[k,e];q.push(o)}}}
  const steps=[];for(let k=to;prev[k];k=prev[k][0])steps.unshift([k,prev[k][1]]);
  $('route').innerHTML=from===to?'<p>Choose two different ideas.</p>':!(to in prev)?'<p>These two are not linked yet.</p>':`<ol class="chain"><li><a href="#${from}">${esc(TITLE[from])}</a><span>Start here</span></li>${steps.map(([k,e])=>`<li><a href="#${k}">${esc(TITLE[k])}</a><span>${esc(e.cs?`${e.b===k?'':'in the case above: '}${e.r}`:`${TITLE[e.a]} → ${TITLE[e.b]}: ${e.r}`)}</span></li>`).join('')}</ol>`;
}

/* ---------- dictionary ---------- */
function wordsPage(){
  $('page').innerHTML=`<header><h1>Words</h1><p class="lead">Every dotted word in the lessons, in plain words and precisely.</p></header><label class="pick">Search <input id="q" type="search" autocomplete="off"></label><div id="wl"></div>`;
  const list=()=>{const q=$('q').value.trim().toLowerCase(),l=WORDS.filter(w=>!q||[w.t,...w.al,w.plain].join(' ').toLowerCase().includes(q)).sort((a,b)=>a.t.localeCompare(b.t));
    $('wl').innerHTML=l.length?`<dl>${l.map(w=>`<div><dt>${esc(w.t)}</dt><dd>${esc(w.plain)}<br><span>${esc(w.tech)}</span><br><a href="#${w.l}">${esc(TITLE[w.l])}</a></dd></div>`).join('')}</dl>`:'<p>No word matches. Try a shorter search.</p>'};
  $('q').oninput=list;list();
}

/* ---------- interactive charts ---------- */
const lin=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n),phi=x=>Math.exp(-x*x/2)/2.5066282746;
const inv=p=>{let a=-8,b=8;for(let i=0;i<45;i++){const m=(a+b)/2;cdf(m)<p?a=m:b=m}return(a+b)/2};
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647,norms=(s,n)=>{const r=rng(s);return Array.from({length:n},()=>Math.sqrt(-2*Math.log(r()))*Math.cos(2*Math.PI*r()))};
const nice=(lo,hi,n)=>{const s0=(hi-lo)/n,p=10**Math.floor(Math.log10(s0)),s=[1,2,5,10].find(k=>k*p>=s0)*p,o=[];for(let v=Math.ceil(lo/s-1e-9)*s;v<=hi+s*1e-6;v+=s)o.push(+v.toFixed(10));return o};
const bs=(S,K,v,T,r=.05)=>{if(T<=0)return[Math.max(S-K,0),S>K?1:0];const q=v*Math.sqrt(T),d=(Math.log(S/K)+(r+v*v/2)*T)/q;return[S*cdf(d)-K*Math.exp(-r*T)*cdf(d-q),cdf(d)]};
const COL=['--s1','--s2'];
/* line chart. o={x,series:[{n,y}],yr,xl,yl,fx,fy,pts,vline} */
function lines(box,o){
  const W=box.querySelector('svg').clientWidth,H=270,L=52,Rr=20,Tp=28,B=44,x0=o.x[0],x1=o.x.at(-1),fx=o.fx||(v=>+v.toFixed(2)),fy=o.fy||fx;
  const X=v=>L+(v-x0)/(x1-x0)*(W-L-Rr),[y0,y1]=o.yr,Y=v=>H-B-(Math.max(y0,Math.min(y1,v))-y0)/(y1-y0)*(H-B-Tp);
  const s=box.querySelector('svg');s.style.height=H+'px';
  s.innerHTML=nice(y0,y1,4).map(v=>`<path class="grid" d="M${L} ${Y(v)}H${W-Rr}"/><text x="${L-7}" y="${Y(v)+5}" text-anchor="end">${fy(v)}</text>`).join('')
  +nice(x0,x1,W<480?4:7).map(v=>`<text x="${X(v)}" y="${H-24}" text-anchor="middle">${fx(v)}</text>`).join('')
  +`<text x="${(L+W-Rr)/2}" y="${H-4}" text-anchor="middle">${o.xl}</text><text x="0" y="15">${o.yl}</text>`
  +(o.vline!=null?`<path class="vl" d="M${X(o.vline)} ${Tp}V${H-B}"/>`:'')
  +(o.pts||[]).map(([a,b])=>`<circle class="pt" cx="${X(a)}" cy="${Y(b)}" r="4"/>`).join('')
  +o.series.map((q,i)=>`<path fill="none" stroke="var(${COL[i]})" stroke-width="2" stroke-linejoin="round"${i?' stroke-dasharray="7 4"':''} d="M${q.y.map((v,j)=>X(q.px?q.px[j]:o.x[j]).toFixed(1)+' '+Y(v).toFixed(1)).join('L')}"/>`).join('')+'<g class="cross"></g>';
  const tab=box.querySelector('.tab');if(tab){const st=Math.max(1,Math.round((o.x.length-1)/8)),id=o.x.map((_,i)=>i).filter(i=>i%st===0);
    tab.innerHTML=`<table><tr><th>${o.series[0].px?'Point':o.xl}</th>${o.series.map(q=>`<th>${q.n}</th>`).join('')}</tr>${id.map(i=>`<tr><td>${fx(o.series[0].px?o.series[0].px[i]:o.x[i])}</td>${o.series.map(q=>`<td>${fy(q.y[i])}</td>`).join('')}</tr>`).join('')}</table>`}
  const c=s.querySelector('.cross');
  s.onpointermove=s.onpointerdown=e=>{const r=s.getBoundingClientRect(),mx=e.clientX-r.left,q0=o.series[0];let j=0,bd=1e9;(q0.px||o.x).forEach((v,i)=>{const d=Math.abs(X(v)-mx);if(d<bd){bd=d;j=i}});
    const xx=(q0.px||o.x)[j],t=[`${o.xs||o.xl}: ${fx(xx)}`,...o.series.map(q=>`${o.series.length>1?q.n:o.ys||'Value'}: ${fy(q.y[j])}`)],w=Math.max(...t.map(a=>a.length))*7.3+16,px=X(xx),tx=px+w+12>W?Math.max(0,px-w-10):px+10;
    c.innerHTML=`<path d="M${px} ${Tp}V${H-B}"/>${o.series.map((q,i)=>`<circle cx="${px}" cy="${Y(q.y[j])}" r="5" fill="var(${COL[i]})"/>`).join('')}<rect x="${tx}" y="${Tp}" width="${w}" height="${t.length*19+10}"/>${t.map((a,i)=>`<text x="${tx+8}" y="${Tp+19+i*19}">${a}</text>`).join('')}`};
  s.onpointerleave=()=>c.innerHTML='';
}
function dots(svg,pts,o){const W=svg.clientWidth,H=W;svg.style.height=H+'px';const f=v=>(v-o.lo)/(o.hi-o.lo)*W;
  svg.innerHTML=`<rect class="frame" x=".5" y=".5" width="${W-1}" height="${H-1}"/>`+pts.map(([a,b])=>{const c=o.hot&&a<o.hot&&b<o.hot;return`<circle cx="${f(a).toFixed(1)}" cy="${(H-f(b)).toFixed(1)}" r="${c?3.2:o.r||1.6}" fill="var(${c?'--s1':o.dim?'--soft':'--s2'})"/>`}).join('')+(o.hot?`<path class="vl" d="M${f(o.hot)} ${H}V${H-f(o.hot)}H0"/>`:'')}
const pc=v=>Math.round(v*100)+'%',pc1=v=>(v*100).toFixed(1)+'%',int=v=>Math.round(v);
/* each: title, say (what to try), knobs [id,label,min,max,step,value,format], draw(values,box) -> sentence */
const VIZ={
option:{t:'An option before and at expiry',say:'Shorten the time and watch the curve sink onto the payoff.',k:[['v','Volatility',5,60,1,20,v=>v+'%'],['T','Months left',0,24,1,12,int]],
  d(p,b){const x=lin(50,150,60);lines(b,{x,yr:[0,60],xl:'Share price',yl:'Option value',series:[{n:'Value now',y:x.map(s=>bs(s,100,p.v/100,p.T/12)[0])},{n:'Payoff at expiry',y:x.map(s=>Math.max(s-100,0))}]});return`Strike 100, rate 5%. At a share price of 100 this call is worth ${bs(100,100,p.v/100,p.T/12)[0].toFixed(2)}.`}},
delta:{t:'Delta sharpens as expiry nears',say:'Move to one week. The curve becomes a step: that steepness is gamma.',k:[['T','Weeks left',1,52,1,26,int]],
  d(p,b){const x=lin(70,130,60);lines(b,{x,yr:[0,1],xl:'Share price',yl:'Delta',ys:'Delta',series:[{n:'Delta',y:x.map(s=>bs(s,100,.2,p.T/52)[1])}]});const g=bs(101,100,.2,p.T/52)[1]-bs(100,100,.2,p.T/52)[1];return`Near the strike, a 1 point rise in the share changes delta by ${g.toFixed(3)}. So you must trade that much of a share to stay hedged.`}},
frontier:{t:'Two assets, one curve',say:'Lower the correlation. The curve bends left: less risk for the same return.',k:[['c','Correlation',-100,100,5,20,v=>(v/100).toFixed(2)]],
  d(p,b){const w=lin(0,1,50),r=w.map(a=>.03+a*.05),s=w.map(a=>Math.sqrt((a*.2)**2+((1-a)*.08)**2+2*a*(1-a)*.2*.08*p.c/100)),m=s.indexOf(Math.min(...s));lines(b,{x:lin(0,.22,50),yr:[.02,.09],xl:'Risk (volatility)',yl:'Expected return',ys:'Return',xs:'Risk',fx:pc1,fy:pc1,series:[{n:'Mix',px:s,y:r}]});return`Bonds: 3% return, 8% risk. Shares: 8% return, 20% risk. The lowest risk is ${pc1(s[m])}, with ${pc(w[m])} in shares.`}},
shrink:{t:'How much should you trust the data?',say:'Raise the volatility, or become surer of your prior, and see how long the data needs.',k:[['v','Volatility',5,40,1,18,v=>v+'%'],['s','Doubt about your prior',1,8,.5,2,v=>v+'%']],
  d(p,b){const x=lin(0,60,60),f=T=>T/p.v**2/(T/p.v**2+1/p.s**2);lines(b,{x,yr:[0,1],xl:'Years of data',yl:'Weight on the data',ys:'Weight',fy:pc,fx:int,series:[{n:'Weight',y:x.map(f)}]});return`You need ${(p.v/p.s)**2<1?'less than a year':'about '+Math.round((p.v/p.s)**2)+' years'} before data and prior count equally.`}},
tail:{t:'Same volatility, different tails',say:'Move the confidence level into the far tail and compare the two losses.',k:[['a','Confidence',90,99.9,.1,99,v=>v.toFixed(1)+'%']],
  d(p,b){const T3=x=>.5+(x/Math.sqrt(3)/(1+x*x/3)+Math.atan(x/Math.sqrt(3)))/Math.PI,q=1/Math.sqrt(3),a=p.a/100;let l=0,h=200;for(let i=0;i<60;i++){const m=(l+h)/2;T3(m)<a?l=m:h=m}const vt=l*q,vn=inv(a),x=lin(1,7,60),f3=y=>2/(Math.PI*Math.sqrt(3)*(1+y*y/3)**2);
   lines(b,{x,yr:[0,.25],vline:Math.min(7,vt),xl:'Loss, in standard deviations',xs:'Loss',yl:'How likely',fy:v=>+v.toFixed(3),series:[{n:'Fat tail',y:x.map(v=>f3(v/q)/q)},{n:'Bell curve',y:x.map(phi)}]});return`VaR is ${vn.toFixed(2)} for the bell curve and ${vt.toFixed(2)} for the fat tail (Student t, 3 degrees of freedom; vertical line). Near 98% the two agree. Further out, the fat tail is far worse.`}},
garch:{t:'Volatility that remembers',say:'Raise the memory and calm and wild periods grow longer.',k:[['al','Reaction to shocks (α)',1,20,1,9,v=>(v/100).toFixed(2)],['be','Memory (β)',50,97,1,88,v=>(v/100).toFixed(2)]],
  d(p,b){const z=norms(5,500),al=p.al/100,be=Math.min(p.be/100,.995-al),lr=1,y=[];let v=lr;for(const e of z){y.push(Math.sqrt(v*252));v=lr*(1-al-be)+al*v*e*e+be*v}const x=lin(0,499,499);lines(b,{x,yr:[0,Math.max(40,...y)*1.05],xl:'Trading day (simulated)',xs:'Day',yl:'Volatility, % a year',ys:'Volatility',fx:int,fy:int,series:[{n:'Volatility',y}]});return`Long-run level 16%. Half-life of a shock, in days: ${Math.max(1,Math.round(Math.log(.5)/Math.log(al+be)))}.${be<p.be/100?' Memory is capped here so that volatility stays stable.':''}`}},
gap:{t:'What a rate rise does to a bank',say:'Make the assets longer, then see how small a rise wipes out the equity.',k:[['a','Duration of assets',1,8,.5,5,v=>v+' years'],['l','Duration of deposits',0,4,.5,2,v=>v+' years']],
  d(p,b){const x=lin(0,.05,50),g=p.a-.9*p.l;lines(b,{x,yr:[-10,20],xl:'Rise in interest rates',xs:'Rise',yl:'Equity left (started at 10)',ys:'Equity',fx:pc1,fy:v=>+v.toFixed(1),series:[{n:'Equity',y:x.map(d=>10-g*100*d)}]});return`Assets 100, deposits 90, equity 10. Duration gap ${g.toFixed(2)}. ${g>0?`Equity reaches zero after a rise of about ${pc1(10/g/100)}.`:'This bank gains when rates rise and loses when they fall.'}`}},
bond:{t:'Price against yield',say:'Lengthen the bond. The line steepens (duration) and bends more (convexity).',k:[['n','Years to maturity',1,30,1,10,int],['c','Coupon',0,8,.5,4,v=>v+'%']],
  d(p,b){const P=y=>{let s=0;for(let i=1;i<=p.n;i++)s+=p.c/(1+y)**i;return s+100/(1+y)**p.n},y0=.04,D=-(P(y0+1e-4)-P(y0-1e-4))/2e-4/P(y0),x=lin(0,.1,50),y=x.map(P);lines(b,{x,yr:[0,Math.max(150,...y)],xl:'Yield',yl:'Bond price',fx:pc,fy:v=>+v.toFixed(1),series:[{n:'True price',y},{n:'Duration estimate',y:x.map(v=>P(y0)*(1-D*(v-y0)))}]});return`At a 4% yield the modified duration is ${D.toFixed(1)}. A rise of one point costs about ${D.toFixed(1)}% by duration, and ${((1-P(.05)/P(.04))*100).toFixed(1)}% exactly.`}},
overfit:{t:'Fitting the pattern, or the noise?',say:'Raise the flexibility past 4 and watch the error on new data.',k:[['d','Flexibility (polynomial degree)',1,12,1,3,int]],
  d(p,b){const f=x=>Math.sin(2.6*x),e=norms(29,54),X=lin(-1,1,13),Y=X.map((x,i)=>f(x)+.3*e[i]),n=p.d+1,B=x=>{const o=[1,x];while(o.length<n)o.push(2*x*o.at(-1)-o.at(-2));return o.slice(0,n)};
   const A=Array.from({length:n},()=>Array(n+1).fill(0));X.forEach((x,i)=>{const q=B(x);for(let r=0;r<n;r++){for(let c=0;c<n;c++)A[r][c]+=q[r]*q[c];A[r][n]+=q[r]*Y[i]}});
   for(let i=0;i<n;i++){let m=i;for(let r=i;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[m][i]))m=r;[A[i],A[m]]=[A[m],A[i]];for(let r=0;r<n;r++)if(r!==i){const k=A[r][i]/A[i][i];for(let c=i;c<=n;c++)A[r][c]-=k*A[i][c]}}
   const w=A.map((r,i)=>r[n]/r[i]),g=x=>B(x).reduce((s,q,i)=>s+q*w[i],0),xs=lin(-1,1,80),xn=lin(-.97,.97,39),rm=(a,b)=>Math.sqrt(a.reduce((s,v,i)=>s+(v-b[i])**2,0)/a.length);
   lines(b,{x:xs,yr:[-2,2],xl:'Input',yl:'Output',pts:X.map((x,i)=>[x,Y[i]]),series:[{n:'Model',y:xs.map(g)},{n:'Truth',y:xs.map(f)}]});return`Error on the 14 points it learned from: ${rm(X.map(g),Y).toFixed(2)}. Error on 40 new points: ${rm(xn.map(g),xn.map((x,i)=>f(x)+.3*e[14+i])).toFixed(2)}. Simulated data.`}},
sobol:{t:'Random points against Sobol points',say:'Add points. The left keeps its gaps and clumps.',two:['Random','Sobol'],k:[['n','Points',16,1024,16,256,int]],
  d(p,b){const r=rng(77),[a,c]=b.querySelectorAll('.pan svg'),R=[],S=[],V1=[],V2=[];for(let j=0,m=1;j<30;j++){V1.push((1<<(29-j))>>>0);V2.push((m<<(29-j))>>>0);m=(2*m)^m}
   let x=0,y=0;for(let i=0;i<p.n;i++){R.push([r(),r()]);S.push([x/2**30,y/2**30]);const j=31-Math.clz32(~i&-~i);x^=V1[j];y^=V2[j]}
   dots(a,R,{lo:0,hi:1,r:2.2});dots(c,S,{lo:0,hi:1,r:2.2});const er=P=>Math.abs(P.reduce((s,[u,v])=>s+(u*u+v*v<1),0)/P.length*4-Math.PI);return`Estimating π by counting points inside a quarter circle, the error is ${er(R).toFixed(3)} with random points and ${er(S).toFixed(3)} with Sobol points.`}},
copula:{t:'Same correlation, different disasters',say:'All three share the same Kendall’s tau. Count the orange days, when both assets have one of their worst 5%.',two:['Gaussian','Student t','Clayton'],k:[['t','Kendall’s tau',5,80,5,35,v=>(v/100).toFixed(2)]],
  d(p,b){const n=1500,z=norms(3,n*5),r=rng(91),t=p.t/100,rho=Math.sin(Math.PI*t/2),th=2*t/(1-t),G=[],T=[],C=[],s3=Math.sqrt(3),F=x=>.5+(x/s3/(1+x*x/3)+Math.atan(x/s3))/Math.PI,cl=u=>inv(Math.min(1-1e-9,Math.max(1e-9,u)));
   for(let i=0;i<n;i++){const a=z[5*i],c=rho*a+Math.sqrt(1-rho*rho)*z[5*i+1],w=Math.sqrt(3/(z[5*i+2]**2+z[5*i+3]**2+z[5*i+4]**2)),u=r(),v=r();G.push([a,c]);T.push([cl(F(a*w)),cl(F(c*w))]);C.push([cl(u),cl(((v**(-th/(1+th))-1)*u**-th+1)**(-1/th))])}
   const k=-1.645,ct=P=>P.filter(([a,c])=>a<k&&c<k).length;b.querySelectorAll('.pan svg').forEach((s,i)=>dots(s,[G,T,C][i],{lo:-3.8,hi:3.8,hot:k,dim:1}));return`Joint crash days out of ${n} simulated: Gaussian ${ct(G)}, Student t ${ct(T)}, Clayton ${ct(C)}. Unrelated assets would give about ${(n*.0025).toFixed(0)}.`}}
};
const vizHTML=n=>{const v=VIZ[n];return`<figure class="viz" data-viz="${n}"><h3>${v.t}</h3><p>${v.say}</p><div class="knobs">${v.k.map(([id,l,a,b,s,val])=>`<label><span>${l}</span><output></output><input type="range" data-id="${id}" min="${a}" max="${b}" step="${s}" value="${val}" aria-label="${l}"></label>`).join('')}</div>${v.two?`<div class="pans">${v.two.map(t=>`<div class="pan"><b>${t}</b><svg role="img" aria-label="${t}: scatter of simulated points"></svg></div>`).join('')}</div>`:`<svg role="img" aria-label="${v.t}"></svg><div class="key"></div>`}<figcaption aria-live="polite"></figcaption>${v.two?'':'<details><summary>Show the numbers</summary><div class="tab scroll"></div></details>'}</figure>`};
const vro=new ResizeObserver(es=>requestAnimationFrame(()=>es.forEach(e=>e.target.go?.()))) /* next frame: drawing changes the figure's height */;
function vizInit(root){root.querySelectorAll('.viz').forEach(b=>{const v=VIZ[b.dataset.viz],ins=[...b.querySelectorAll('input')];let lastW=0;
  const go=()=>{if(!b.clientWidth)return;const p={};ins.forEach((i,j)=>{p[i.dataset.id]=+i.value;i.parentElement.querySelector('output').textContent=v.k[j][6](+i.value)});b.querySelector('figcaption').textContent=v.d.call(v,p,v.two?b:b)};
  b.go=()=>{if(b.clientWidth!==lastW){lastW=b.clientWidth;go()}};ins.forEach(i=>i.oninput=go);
  const key=b.querySelector('.key');vro.observe(b);
  if(key){const names={option:['Value now','Payoff at expiry'],tail:['Fat tail','Bell curve'],bond:['True price','Duration estimate'],overfit:['Model','Truth']}[b.dataset.viz];if(names)key.innerHTML=names.map((n,i)=>`<span class="k${i}">${n}</span>`).join('')+(b.dataset.viz==='overfit'?'<span class="kd">Data it learned from</span>':'')}})}
