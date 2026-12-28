if(navigator.serviceWorker){let had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)location.reload();had=true})}
if(navigator.serviceWorker)navigator.serviceWorker.register('sw.js').catch(()=>{});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
/* ॲप इन्स्टॉल करा बटण: ब्राउझरमध्ये उघडल्यावरच दिसते */
{const $=i=>document.getElementById(i),app=()=>['standalone','fullscreen','minimal-ui'].some(m=>matchMedia('(display-mode:'+m+')').matches)||navigator.standalone===true||document.referrer.startsWith('android-app://io.github.schoolcard_app'),box=$('in-box'),how=$('in-how');let ev=null;
const ses=(k,v)=>{try{return v===undefined?sessionStorage.getItem(k):sessionStorage.setItem(k,v)}catch(e){return null}};
if(app())ses('poshan-app','1');
/* "नंतर" दाबल्यास 3 दिवस दिसत नाही */const late=()=>{try{const t=+localStorage.getItem('poshan-in-no'),d=Date.now()-t;return !!t&&d>=0&&d<2592e5}catch(e){return false}};
const show=()=>{box.hidden=!!(app()||ses('poshan-app')||late())};
const u=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(u),ch=/Chrome\//.test(u)&&!/; wv\)|SamsungBrowser|OPR\/|MiuiBrowser|VivoBrowser|HeyTapBrowser|EdgA|UCBrowser|FBAN|FBAV|Instagram/.test(u),jump=/Android/.test(u)&&!ch;let warned=false;
const steps=()=>{how.innerHTML=ios?'<ol><li>ही लिंक Safari मध्ये उघडा.</li><li>खालचे Share चिन्ह दाबा.</li><li>"Add to Home Screen" दाबा.</li></ol>':'<ol>'+(ch?'':'<li>ही लिंक Chrome मध्ये उघडा: <b>'+location.host+location.pathname+'</b></li>')+'<li>वर उजवीकडे तीन ठिपके दाबा.</li><li>"Add to Home screen" किंवा "Install app" दाबा.</li><li>"Install" दाबा.</li></ol><p>ॲप आधीच इन्स्टॉल असेल तर ते मोबाईलच्या स्क्रीनवर शोधा.</p>';how.hidden=false};
/* दुसऱ्या ब्राउझरमधून हेच पान Chrome मध्ये उघडणे; Chrome नसल्यास पायऱ्या दिसतात */
const toChrome=()=>{if(window.poshanDays&&window.poshanDays(()=>false)>0&&!warned){warned=true;how.innerHTML='<p><b>या ब्राउझरमधील नोंदी Chrome मध्ये आपोआप जाणार नाहीत.</b> आधी सेटिंगमधून बॅकअप घ्या आणि नंतर नवीन ॲपमध्ये "बॅकअपमधून परत आणा" दाबा. बॅकअप घेतला असल्यास बटण पुन्हा दाबा.</p>';return}const back=location.origin+location.pathname+'#install';location.href='intent://'+location.host+location.pathname+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(back)+';end'};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;how.hidden=true;$('in-go').textContent='ॲप इन्स्टॉल करा';show()});
addEventListener('appinstalled',()=>{ev=null;box.hidden=false;$('in-t').textContent='ॲप इन्स्टॉल झाले. आता ही खिडकी बंद करून मोबाईलच्या स्क्रीनवरून ॲप उघडा.';$('in-go').hidden=true;how.hidden=true});
$('in-go').onclick=async()=>{if(!ev){steps();if(jump)toChrome();return}const e=ev;ev=null;try{await e.prompt();const r=await e.userChoice;if(r.outcome!='accepted')steps()}catch(x){steps()}};
$('in-no').onclick=()=>{try{localStorage.setItem('poshan-in-no',Date.now())}catch(e){}box.hidden=true};
if(jump)$('in-go').textContent='Chrome मध्ये उघडा आणि इन्स्टॉल करा';show();const fb=()=>{if(location.hash=='#install'&&!box.hidden)steps()};fb();addEventListener('hashchange',fb)}
