/* विद्यार्थी माहिती संकलन. No libraries, no network calls: everything stays in this browser. ES2017 so that old phones can run it. */
(function(){
'use strict';
const $=id=>document.getElementById(id),esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const F=['name','cls','div','roll','dob','mob','blood','addr'],PAGE=40;
const NO='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 70 90"><path fill="#bfe3fb" d="M0 0h70v90H0z"/><circle cx="35" cy="36" r="15" fill="#143d94"/><path d="M8 90a27 30 0 0 1 54 0z" fill="#143d94"/></svg>');
const now=new Date(),Y=now.getFullYear()-(now.getMonth()<5?1:0);
let set={sname:'',saddr:'',dsg:2,col:Card.COL[0],ori:'l',year:Y+'-'+String(Y+1).slice(2)},list=[],cur={},curSrc=null,full=null,queue=false,shown=PAGE,draftT,toastT,busy=false;
const mem={};   /* photos, only when the browser refuses storage */
const nid=()=>Date.now()+'-'+Math.random().toString(36).slice(2,9);
const klass=s=>[s.cls,s.div].filter(Boolean).join(' - ');
const cmp=(a,b)=>klass(a).localeCompare(klass(b),'mr',{numeric:true})||String(a.roll).localeCompare(String(b.roll),'mr',{numeric:true});
const lone=()=>list.filter(s=>!s.ph);

function toast(m,undo){$('tm').textContent=m;$('tu').hidden=!undo;$('tu').onclick=()=>{if(undo)undo();$('toast').hidden=true};$('toast').hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{$('toast').hidden=true},undo?9000:4000)}

/* storage: st = details + small thumbnail, ph = full photo, kv = settings and draft */
let dbp;
function open(){if(!dbp)dbp=new Promise((ok,no)=>{const q=indexedDB.open('icard-collect',2);
  q.onupgradeneeded=e=>{const d=q.result,t=q.transaction;if(e.oldVersion<1){d.createObjectStore('st',{keyPath:'id'});d.createObjectStore('kv')}
    if(e.oldVersion<2){d.createObjectStore('ph');if(e.oldVersion===1)t.objectStore('st').openCursor().onsuccess=ev=>{const c=ev.target.result;if(!c)return;const v=c.value;if(v.src){t.objectStore('ph').put(v.src,v.id);delete v.src;v.ph=1;c.update(v)}c.continue()}}};
  q.onsuccess=()=>{q.result.onversionchange=()=>q.result.close();ok(q.result)};q.onerror=()=>no(q.error);q.onblocked=()=>no(new Error('blocked'))});return dbp}
async function tx(stores,mode,f){const d=await open();return new Promise((ok,no)=>{const t=d.transaction(stores,mode);let q=null;try{q=f(t)}catch(e){no(e);return}t.oncomplete=()=>ok(q?q.result:undefined);t.onerror=t.onabort=()=>no(t.error)})}
let warned=false;
function lost(){if(!warned){warned=true;toast('फोनमध्ये माहिती जतन होत नाही. जागा रिकामी करा, आणि ॲप बंद करण्यापूर्वी फाइल पाठवा.')}}
function put(s,src){if(src)mem[s.id]=src;return tx(['st','ph'],'readwrite',t=>{t.objectStore('st').put(s);if(src)t.objectStore('ph').put(src,s.id)}).then(()=>{delete mem[s.id];return true},()=>{lost();return false})}
function del(id){delete mem[id];return tx(['st','ph'],'readwrite',t=>{t.objectStore('st').delete(id);t.objectStore('ph').delete(id)}).catch(lost)}
function kv(k,v){return tx(['kv'],'readwrite',t=>{t.objectStore('kv').put(v,k)}).catch(lost)}
function photo(id){return mem[id]?Promise.resolve(mem[id]):tx(['ph'],'readonly',t=>t.objectStore('ph').get(id)).catch(()=>null)}
const draft=()=>{clearTimeout(draftT);draftT=setTimeout(()=>kv('draft',{c:cur,p:curSrc}),400)};

/* photos */
const load=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
function scale(i,max,q){const k=Math.min(1,max/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.naturalWidth*k));c.height=Math.max(1,Math.round(i.naturalHeight*k));c.getContext('2d').drawImage(i,0,0,c.width,c.height);const r=c.toDataURL('image/jpeg',q);c.width=c.height=0;return r}
async function take(e){const f=e.target.files[0],at=cur;e.target.value='';if(!f)return;const u=URL.createObjectURL(f);
  try{const big=scale(await load(u),800,.85);at.th=scale(await load(big),110,.7);at.ph=1;at.z=1;at.x=.5;at.y=.35;if(at===cur){curSrc=big;$('pv').src=big;draft();prev()}}catch(x){toast('हा फोटो उघडता आला नाही. JPG किंवा PNG निवडा.')}finally{URL.revokeObjectURL(u)}}
$('cam').onchange=$('gal').onchange=take;

/* screens: the hash is the screen, so the phone's Back button works */
const TABS=['home','design','add','list','excel','send'];
function go(){const h=location.hash.slice(1),t=TABS.indexOf(h)<0?'home':h;for(const x of TABS)$('p-'+x).hidden=x!==t;
  document.querySelectorAll('nav a').forEach(a=>{const on=a.dataset.t===(t==='excel'?'list':t==='design'?'home':t);a.className=on?'on':'';if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  if(t==='list'){shown=PAGE;rows()}if(t==='design')design();if(t==='add')prev();counts();window.scrollTo(0,0)}
window.addEventListener('hashchange',go);
const to=t=>{if(location.hash==='#'+t)go();else location.hash=t};
function counts(){const n=list.length,no=lone().length;$('n-all').textContent=n;$('n-ph').textContent=n-no;$('n-no').textContent=no;$('resume').hidden=!no;$('resume').textContent=no+' फोटो बाकी, सुरू करा';$('h-school').textContent=set.sname||'ओळखपत्रासाठी माहिती व फोटो';
  $('h-ds').textContent='सध्या: '+Card.DS[set.dsg][0]+', '+(set.ori==='p'?'उभे':'आडवे');$('lc').textContent=n;$('sum').textContent=n?n+' विद्यार्थी'+(no?', त्यापैकी '+no+' फोटो बाकी':', सर्व फोटोंसह'):'अजून कोणी जोडलेले नाही.';$('fq').textContent=queue?no+' बाकी':''}

/* card preview and design */
const DEMO={name:'प्रमोद ऋषिकेश भारती',cls:'5',div:'अ',roll:'12',dob:'14/08/2016',mob:'98XXXXXX55',addr:'नमुना गाव'};
const conf=()=>Object.assign({},set,{sname:set.sname||'आपल्या शाळेचे नाव',saddr:set.saddr||'गाव, तालुका, जिल्हा',auth:'मुख्याध्यापक'});
let prevT;function prev(){clearTimeout(prevT);prevT=setTimeout(()=>{if($('p-add').hidden)return;const src=curSrc||full||cur.th;$('fix').hidden=!src;Card.show($('cv'),Object.assign({},cur,{src:src}),conf(),.6).catch(()=>{})},180)}
$('ds').innerHTML=Object.keys(Card.DS).map(d=>'<button type="button" data-d="'+d+'"><canvas></canvas>'+Card.DS[d][0]+'</button>').join('');
$('col').innerHTML=Card.COL.map((c,i)=>'<button type="button" data-c="'+c+'" aria-label="रंग '+(i+1)+'"></button>').join('');
for(const b of $('col').children)b.style.background='linear-gradient(120deg,'+b.dataset.c+' 60%,'+Card.ACC[b.dataset.c]+' 61%)';
function design(){const mark=(b,on)=>{b.className=on?'on':'';b.setAttribute('aria-pressed',on)};for(const b of $('ori').children)mark(b,b.dataset.o===set.ori);for(const b of $('col').children)mark(b,b.dataset.c===set.col);$('year').value=set.year;$('nologo').hidden=!set.logo;$('nosign').hidden=$('sig').hidden=!set.sign;if(set.sign)$('sigv').src=set.sign;$('signl').textContent=set.sign?'सही बदला':'सहीचा फोटो निवडा';$('logol').textContent=set.logo?'लोगो बदला':'शाळेचा लोगो';
  for(const b of $('ds').children){mark(b,+b.dataset.d===set.dsg);Card.show(b.firstChild,DEMO,Object.assign(conf(),{dsg:+b.dataset.d}),.4).catch(()=>{})}}
const change=()=>{kv('set',set);design();counts()};
$('ori').onclick=e=>{if(e.target.dataset.o){set.ori=e.target.dataset.o;change()}};
$('col').onclick=e=>{if(e.target.dataset.c){set.col=e.target.dataset.c;change()}};
$('ds').onclick=e=>{const b=e.target.closest('button');if(b){set.dsg=+b.dataset.d;change()}};
$('year').oninput=e=>{set.year=e.target.value;kv('set',set)};
$('nologo').onclick=()=>{delete set.logo;change()};
$('nosign').onclick=()=>{const o=set.sign;delete set.sign;change();toast('सही काढली',()=>{set.sign=o;change()})};
/* signature photo -> ink only: paper brightness is measured per cell, so shadows on the paper drop out */
function ink(i){const k=Math.min(1,700/Math.max(i.naturalWidth,i.naturalHeight)),w=Math.max(1,Math.round(i.naturalWidth*k)),h=Math.max(1,Math.round(i.naturalHeight*k)),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(i,0,0,w,h);
  const im=g.getImageData(0,0,w,h),p=im.data,S=40,cw=Math.ceil(w/S),ch=Math.ceil(h/S),bg=[],L=j=>p[j]*.3+p[j+1]*.59+p[j+2]*.11;
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const v=[];for(let b=y*S;b<Math.min(h,y*S+S);b+=2)for(let a=x*S;a<Math.min(w,x*S+S);a+=2)v.push(L((b*w+a)*4));v.sort((m,n)=>m-n);bg.push(Math.max(40,v[Math.floor(v.length*.85)]))}
  const at=(x,y)=>bg[Math.min(ch-1,Math.max(0,y))*cw+Math.min(cw-1,Math.max(0,x))],row=new Uint32Array(h),col=new Uint32Array(w);let n=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const j=(y*w+x)*4,fx=x/S-.5,fy=y/S-.5,x0=Math.floor(fx),y0=Math.floor(fy),u=fx-x0,v=fy-y0,b=(at(x0,y0)*(1-u)+at(x0+1,y0)*u)*(1-v)+(at(x0,y0+1)*(1-u)+at(x0+1,y0+1)*u)*v;
    const t=Math.max(0,Math.min(1,(.84-L(j)/b)/.26));p[j]*=.7;p[j+1]*=.7;p[j+2]*=.8;p[j+3]=Math.round(t*255);if(t>.5){n++;row[y]++;col[x]++}}
  const share=n/(w*h);if(share<.0008||share>.3)return null;g.putImageData(im,0,0);
  const edge=(q)=>{let s=0,e=q.length-1;while(s<e&&q[s]<2)s++;while(e>s&&q[e]<2)e--;return [Math.max(0,s-4),Math.min(q.length,e+5)]},X=edge(col),Y=edge(row),W=X[1]-X[0],H=Y[1]-Y[0];if(W<20||H<8)return null;
  const o=document.createElement('canvas'),z=Math.min(1,480/W);o.width=Math.round(W*z);o.height=Math.max(1,Math.round(H*z));o.getContext('2d').drawImage(c,X[0],Y[0],W,H,0,0,o.width,o.height);return o.toDataURL('image/png')}
$('sign').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const u=URL.createObjectURL(f);try{const s=ink(await load(u));if(!s){toast('सही स्पष्ट दिसत नाही. कोऱ्या पांढऱ्या कागदावर जवळून फोटो काढा.');return}set.sign=s;change();toast('सही जोडली. वरच्या कार्डांमध्ये तपासा.')}catch(x){toast('हे चित्र उघडता आले नाही.')}finally{URL.revokeObjectURL(u)}};
$('logo').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const u=URL.createObjectURL(f);try{const i=await load(u),k=Math.min(1,300/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*k);c.height=Math.round(i.naturalHeight*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);set.logo=c.toDataURL('image/png');change()}catch(x){toast('हे चित्र उघडता आले नाही.')}finally{URL.revokeObjectURL(u)}};

/* form */
$('chips').innerHTML=[1,2,3,4,5,6,7,8,9,10].map(n=>'<button type="button" data-c="'+n+'">'+n+'</button>').join('');
function chips(){for(const b of $('chips').children){const on=b.dataset.c===String(cur.cls||'');b.className=on?'on':'';b.setAttribute('aria-pressed',on)}}
$('chips').onclick=e=>{const c=e.target.dataset.c;if(c){cur.cls=c;$('f-cls').value=c;chips();draft();prev()}};
function fill(){for(const k of F)$('f-'+k).value=cur[k]||'';$('pv').src=curSrc||cur.th||NO;$('fh').textContent=cur.id?(queue?'फोटो काढा':'माहिती बदला'):'नवीन विद्यार्थी';$('save').textContent=cur.id&&!queue?'बदल जतन करा':'जतन करा व पुढचा';$('err').textContent='';$('r-z').value=cur.z||1;$('r-x').value=cur.x==null?.5:cur.x;$('r-y').value=cur.y==null?.35:cur.y;chips();counts();prev()}
$('form').oninput=e=>{const k=e.target.id.slice(2);if(e.target.id.slice(0,2)==='r-'){cur[k]=+e.target.value;draft();prev();return}if(e.target.id.slice(0,2)!=='f-')return;cur[k]=e.target.value;if(k==='cls')chips();$('err').textContent='';draft();prev()};
function edit(s,q){queue=!!q;cur=Object.assign({},s);curSrc=null;full=null;fill();to('add');const at=cur;if(s.ph)photo(s.id).then(p=>{if(at===cur&&p&&!curSrc){full=p;$('pv').src=p;prev()}})}
$('form').onsubmit=async e=>{e.preventDefault();if(busy)return;for(const k of F)cur[k]=String(cur[k]||'').trim();
  const bad=!cur.name?['name','विद्यार्थ्याचे नाव भरा.']:!cur.cls?['cls','इयत्ता निवडा.']:cur.mob&&!/^[0-9०-९]{10}$/.test(cur.mob.replace(/[\s-]/g,''))?['mob','मोबाईल क्रमांक 10 अंकी असावा, किंवा रिकामा ठेवा.']:null;
  if(bad){$('err').textContent=bad[1];$('f-'+bad[0]).focus();return}
  busy=true;$('save').disabled=true;const s=cur,was=!!s.id,q=queue;if(!was)s.id=nid();const i=list.findIndex(a=>a.id===s.id);if(i<0)list.push(s);else list[i]=s;
  const saved=await put(s,curSrc);busy=false;$('save').disabled=false;if(saved)toast(s.name+' जतन झाले'+(s.ph?'':' (फोटो बाकी)'));
  const nx=q?lone().sort(cmp).find(a=>a.id!==s.id):null;
  if(nx)edit(nx,true);else{queue=false;curSrc=null;full=null;cur={};fill();if(was)to(q?'home':'list')}
  clearTimeout(draftT);kv('draft',{c:cur,p:curSrc});window.scrollTo(0,0)};
$('clr').onclick=()=>{const o=cur,p=curSrc,q=queue,u=full;cur={};curSrc=null;full=null;queue=false;fill();draft();toast('फॉर्म रिकामा केला',()=>{cur=o;curSrc=p;full=u;queue=q;fill();draft()})};
$('resume').onclick=()=>{const n=lone().sort(cmp)[0];if(n)edit(n,true)};
for(const a of document.querySelectorAll('a[href="#add"]'))a.addEventListener('click',()=>{if(queue){queue=false;cur={};curSrc=null;fill();draft()}});

/* list: 40 rows at a time, thumbnails only */
function rows(){list.sort(cmp);const q=$('q').value.trim().toLowerCase(),v=q?list.filter(s=>(s.name+' '+klass(s)+' '+s.roll).toLowerCase().indexOf(q)>=0):list;
  $('rows').innerHTML=v.slice(0,shown).map(s=>'<li>'+(s.ph?'<img alt="" src="'+esc(s.th||NO)+'">':'<i></i>')+'<div><b>'+esc(s.name)+'</b><small>इ. '+esc(klass(s))+(s.roll?', क्र. '+esc(s.roll):'')+(s.ph?'':' <span class="no">फोटो नाही</span>')+'</small></div><div><button data-e="'+esc(s.id)+'">बदला</button><button data-d="'+esc(s.id)+'">हटवा</button></div></li>').join('')||'<li class="empty">'+(list.length?'या शोधाशी जुळणारे कोणी नाही.':'अजून कोणी जोडलेले नाही.')+'</li>';
  $('more').hidden=v.length<=shown;counts()}
let qt;$('q').oninput=()=>{clearTimeout(qt);qt=setTimeout(()=>{shown=PAGE;rows()},150)};$('more').onclick=()=>{shown+=PAGE;rows()};
$('rows').onclick=async e=>{const i=e.target.dataset.e,d=e.target.dataset.d;if(i){edit(list.find(s=>s.id===i));draft()}
  if(d){const s=list.find(a=>a.id===d),p=s.ph?await photo(d):null;list=list.filter(a=>a!==s);del(d);if(cur.id===d){cur={};curSrc=null;full=null;fill();draft()}rows();toast(s.name+' हटवले',()=>{list.push(s);put(s,p);rows()})}};

/* Excel */
$('imp').onclick=async()=>{const add=[];let bad=0;$('paste').value.split(/\r?\n/).filter(l=>l.trim()).forEach((l,i)=>{const c=(l.indexOf('\t')>=0?l.split('\t'):l.split(',')).map(a=>a.trim().replace(/^"|"$/g,''));if(!i&&/नाव|name/i.test(c[0]))return;if(!c[0]||!c[1]){bad++;return}
    const s={id:nid()};['name','cls','div','roll','dob','mob','blood'].forEach((k,j)=>{s[k]=c[j]||''});s.addr=c.slice(7).filter(Boolean).join(', ');add.push(s)});
  if(!add.length){$('perr').textContent=bad?'नाव आणि इयत्ता हे पहिले दोन रकाने आवश्यक आहेत.':'आधी Excel मधील ओळी पेस्ट करा.';return}
  list=list.concat(add);await tx(['st'],'readwrite',t=>{add.forEach(s=>t.objectStore('st').put(s))}).catch(lost);$('perr').textContent=add.length+' विद्यार्थी जोडले.'+(bad?' '+bad+' ओळी सोडल्या: नाव किंवा इयत्ता नाही.':'');if(!bad)$('paste').value='';counts();if(!bad){toast(add.length+' विद्यार्थी जोडले');to('home')}};

/* send: the file is made ahead of the tap, because the share sheet must open during the tap itself */
let made=null;
async function build(){if(!set.sname.trim()){toast('आधी शाळेचे नाव भरा.');to('home');$('sname').focus();return null}if(!list.length){toast('आधी विद्यार्थी जोडा.');to('add');return null}if(!$('ok').checked){toast('परवानगीच्या चौकटीत खूण करा.');return null}
  const parts=['{"app":"icard","school":'+JSON.stringify(set)+',"list":['];let n=0;
  for(const s of list){const o={id:s.id};for(const k of F)o[k]=s[k]||'';if(s.ph){const p=await photo(s.id);if(p){o.src=p;o.z=s.z||1;o.x=s.x==null?.5:s.x;o.y=s.y==null?.35:s.y}else throw new Error('photo')}parts.push((n++?',':'')+JSON.stringify(o))}
  parts.push(']}');const c=Array.from(new Set(list.map(s=>[s.cls,s.div].filter(Boolean).join('-')))),d=new Date();
  const name=('icard '+set.sname.trim().slice(0,30)+' '+(c.length<4?c.join(' '):'sarva')+' '+d.getDate()+'-'+(d.getMonth()+1)).replace(/[^0-9A-Za-z\u0900-\u097F ._-]/g,'').trim()+'.txt';
  return new File(parts,name,{type:'text/plain'})}
async function prep(b){if(busy)return null;busy=true;const t=b.textContent;b.textContent='फाइल तयार होत आहे…';try{return await build()}catch(x){toast('फाइल तयार झाली नाही. पुन्हा प्रयत्न करा.');return null}finally{busy=false;b.textContent=t}}
function down(f){const a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=f.name;document.body.appendChild(a);a.click();document.body.removeChild(a);setTimeout(()=>URL.revokeObjectURL(u),60000);toast('फाइल Downloads मध्ये जतन झाली. ती WhatsApp मध्ये Document म्हणून पाठवा.')}
$('dl').onclick=async()=>{const f=await prep($('dl'));if(f)down(f)};
$('share').onclick=async()=>{let f=made;if(!f){f=await prep($('share'));if(!f)return}
  if(!(navigator.canShare&&navigator.canShare({files:[f]}))){made=null;down(f);return}
  try{await navigator.share({files:[f]});made=null;$('share').textContent='WhatsApp / ईमेलने पाठवा'}catch(x){if(x.name==='NotAllowedError'&&!made){made=f;$('share').textContent='फाइल तयार आहे, पाठवण्यासाठी पुन्हा दाबा'}else if(x.name!=='AbortError'){made=null;down(f)}}};
window.addEventListener('hashchange',()=>{made=null;$('share').textContent='WhatsApp / ईमेलने पाठवा'});
let wipeT=0;$('wipe').onclick=async()=>{if(!list.length){toast('हटवण्यासाठी माहिती नाही.');return}if(Date.now()-wipeT>6000){wipeT=Date.now();$('wipe').textContent='खात्री असल्यास पुन्हा दाबा, माहिती परत येणार नाही';setTimeout(()=>{$('wipe').textContent='या फोनमधील सर्व माहिती हटवा'},6000);return}
  wipeT=0;const n=list.length;try{await tx(['st','ph','kv'],'readwrite',t=>{t.objectStore('st').clear();t.objectStore('ph').clear();t.objectStore('kv').delete('draft');const c=Object.assign({},set);delete c.sign;t.objectStore('kv').put(c,'set')});delete set.sign}catch(x){toast('माहिती हटवता आली नाही. पुन्हा प्रयत्न करा.');return}clearTimeout(draftT);list=[];for(const k in mem)delete mem[k];cur={};curSrc=null;full=null;queue=false;$('ok').checked=false;fill();toast(n+' विद्यार्थ्यांची माहिती हटवली')};

if(!Card.DS[set.dsg])set.dsg=2;
for(const k of ['sname','saddr'])$(k).oninput=e=>{set[k]=e.target.value;kv('set',set);counts()};

/* updates: reload by itself when nothing is being typed, otherwise offer a button */
const VER=7;let reg=null,had=!!(navigator.serviceWorker&&navigator.serviceWorker.controller),fresh=false;$('ver').textContent='आवृत्ती '+VER;
const idle=()=>!busy&&!curSrc&&!queue&&!cur.id&&!F.some(k=>cur[k]);
if(navigator.serviceWorker){navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had){had=true;return}if(fresh)return;fresh=true;if(idle())location.reload();else{$('upd').textContent='नवीन आवृत्ती आली आहे, सुरू करा';toast('नवीन आवृत्ती आली आहे. जतन केल्यावर मुख्य पानावरून सुरू करा.')}});
  let last=Date.now();document.addEventListener('visibilitychange',()=>{if(document.hidden||!reg)return;if(fresh&&idle())location.reload();else if(Date.now()-last>300000){last=Date.now();reg.update().catch(()=>{})}})}
$('upd').onclick=()=>{if(fresh){location.reload();return}if(!reg){location.reload();return}toast('तपासत आहे…');reg.update().then(r=>{if(!(r.installing||r.waiting))toast('हीच सर्वात नवीन आवृत्ती आहे.')}).catch(()=>toast('तपासण्यासाठी इंटरनेट सुरू करा.'))};

/* install */
let ask=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;$('inst').hidden=false});window.addEventListener('appinstalled',()=>{$('inst').hidden=true;toast('ॲप इन्स्टॉल झाले')});
$('inst').onclick=()=>{if(ask){ask.prompt();ask=null;$('inst').hidden=true}};

(async()=>{fill();go();
  try{const r=await Promise.all([tx(['kv'],'readonly',t=>t.objectStore('kv').get('set')),tx(['st'],'readonly',t=>t.objectStore('st').getAll()),tx(['kv'],'readonly',t=>t.objectStore('kv').get('draft'))]);
    if(r[0]&&!set.sname)set=Object.assign(set,r[0]);$('sname').value=set.sname;$('saddr').value=set.saddr;list=r[1].concat(list);
    const d=r[2];if(d&&!cur.name&&!curSrc){cur=d.c||d;curSrc=d.p||cur.src||null;delete cur.src;if(cur.id&&cur.ph&&!curSrc){const at=cur;photo(cur.id).then(p=>{if(at===cur&&p&&!curSrc){full=p;$('pv').src=p;prev()}})}}fill();go();
    for(const s of list.filter(s=>s.ph&&!s.th)){const p=await photo(s.id);if(p){s.th=scale(await load(p),110,.7);await put(s)}}
  }catch(x){lost()}
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
  if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').then(r=>{reg=r}).catch(()=>{})})();
})();
