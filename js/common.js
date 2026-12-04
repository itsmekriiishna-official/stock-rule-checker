// shared helpers, saved history, terms popup
const $=id=>document.getElementById(id);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const LABEL={pass:'✓ Pass',warn:'! Caution',fail:'✕ Fail',na:'? Not answered'},ORDER={fail:0,warn:1,na:2,pass:3};
const SHORT={pass:'✓ All passed',warn:'! Caution',na:'? Incomplete',fail:'✕ Do not buy'};
const pct=n=>(n>0?'+':n<0?'−':'')+Math.abs(n)+'%';
const today=()=>{const t=new Date();return new Date(t-t.getTimezoneOffset()*60000).toISOString().slice(0,10)};
const age=v=>{const t=Date.parse(v);return isNaN(t)?null:Math.floor((Date.parse(today())-t)/86400000)};
const old=v=>{const a=age(v);return a===null?'Add the date of the figures':a>7?'These figures are '+a+' days old. Please update them.':''};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const clean=j=>(Array.isArray(j)?j:[]).filter(m=>m&&m.d&&typeof m.d.name==='string'&&m.d.name.trim()).map(m=>({id:/^[a-z0-9]+$/.test(m.id)?m.id:uid(),at:typeof m.at==='string'?m.at:'',d:m.d,known:Array.isArray(m.known)?m.known.filter(Array.isArray):[],note:typeof m.note==='string'?m.note:''}));
const load=()=>{try{const h=localStorage.getItem('src-history');if(h!==null)return clean(JSON.parse(h));const o=clean(JSON.parse(localStorage.getItem('src-saved')));if(o.length)localStorage.setItem('src-history',JSON.stringify(o));return o}catch(e){return[]}};
// entries of the check you are working on, kept until you start a new one
const DRAFT='src-draft';
const draft=()=>{try{const k=JSON.parse(localStorage.getItem(DRAFT));return k&&k.d?k:null}catch(e){return null}};
const dropDraft=()=>{try{localStorage.removeItem(DRAFT)}catch(e){}};
const keep=list=>{try{localStorage.setItem('src-history',JSON.stringify(list));return true}catch(e){return false}};
(()=>{let ok=false;try{ok=localStorage.getItem('src-terms')==='1'}catch(e){}
 const agree=()=>{try{localStorage.setItem('src-terms','1')}catch(e){}};
 if(location.hash==='#agreed'){agree();history.replaceState(null,'',location.pathname);return}
 if(ok)return;
 const g=el('dialog');g.id='gate';g.lang='en';g.setAttribute('aria-labelledby','gt');
 g.innerHTML='<div class="stack16"><h2 id="gt">Before you use this tool</h2><ul><li>It gives a rule score, not financial advice or a return forecast.</li><li>Nothing here is 100% sure. You can lose money.</li><li>You are responsible for your own decisions. The maker is not responsible for any loss.</li><li>Your entries stay in your browser.</li></ul><div class="row"><button type="button" class="main" id="agree">I agree</button></div><p class="small"><a class="link" href="terms.html">Read Terms &amp; Conditions</a> · <a class="link" href="privacy.html">Read Privacy Policy</a></p></div>';
 document.body.append(g);g.addEventListener('cancel',e=>e.preventDefault());
 g.querySelector('#agree').onclick=()=>{agree();g.close()};g.showModal()})();
