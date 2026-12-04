// the one tool: enter values, get score and result
const IDS=['name','sym','price','epst','sector','date','eps','roe','roce','de','icov','sales','profit','prom','pledge','pe','ipe','epsg','ev','pb','cfo','np','oi','pbt','inv1','inv2','npa','roa','aud','asm','spike',...Object.keys(CHOICES).map(k=>'c_'+k)];
let last,cur={known:[],note:''};
// company list: selecting a company sets its sector
const label=c=>c[1]+' ('+c[0]+')';
const BY=new Map();COMPANIES.forEach(c=>{BY.set(label(c).toLowerCase(),c);BY.set(c[1].toLowerCase(),c)});COMPANIES.forEach(c=>BY.set(c[0].toLowerCase(),c));
const SERIES={BE:'Series BE (trade-to-trade): trading restrictions apply. Check on NSE.',BZ:'Series BZ: compliance restrictions. Be very careful and check on NSE.',SM:'SME stock: large lot size and low liquidity.',ST:'SME trade-to-trade stock: higher risk.',SZ:'SME with compliance restrictions: be very careful.'};
// sector: NSE industry first, then a guess from the name; the user's own change always wins
const GUESS=[['it',/software|softech|infotech|info ?(systems|solutions|soft)|\bfoods?\b|dairy|beverages|breweries|distiller|\bsugars?\b|biscuit|\btea\b|coffee|consumer products/i],
 ['cyc',/steels?\b|ispat|\bmetals?\b|metalic|\balloys?\b|\bmining\b|\bminerals?\b|\biron\b|alumin|\bcopper\b|\bzinc\b|ferro|petro|\boil\b|refiner|\bcoal\b/i,/engine|casting|tubes|fertili/i],
 ['power',/\bpower\b|\benergy\b|\binfra(structure|build|projects?|tech)?\b|constructions?\b|buildcon|telecom/i,/equipment|electrical|engineer|industr|motors|mobility|exchange|finance|investment|agency|solar|photovoltaic/i]];
const auto=c=>{if(c[3])return[c[3],'nse'];const g=GUESS.find(x=>x[1].test(c[1])&&!(x[2]&&x[2].test(c[1])));return g?[g[0],'name']:['gen','none']};
const mine=()=>{try{return JSON.parse(localStorage.getItem('src-sectors'))||{}}catch(e){return{}}};
function remember(sym,v){const m=mine();if(v)m[sym]=v;else delete m[sym];try{localStorage.setItem('src-sectors',JSON.stringify(m))}catch(e){}}
const NOTE={nse:'From NSE industry data',name:'Guessed from the company name. Please check.',none:'Sector unknown, so General is selected. Change it if wrong.'};
function info(){
 const c=COMPANIES.find(x=>x[0]===$('sym').value),p=$('coinfo');p.hidden=!c;
 const au=c&&auto(c),changed=c&&$('sector').value!==au[0];
 $('secmsg').textContent=!c?'':changed?'changed by you':NOTE[au[1]];
 if(!c)return;
 const a=el('a','link','Open on Screener');a.href='https://www.screener.in/company/'+encodeURIComponent(c[0])+'/';
 const fin=c[2]==='Financial Services'&&c[3]!=='bank'?' Finance company: the ROCE and Debt/Equity rules may not suit it.':'';
 p.replaceChildren([c[0],c[2]].filter(Boolean).join(' · ')+'. '+(SERIES[c[5]]||'')+fin+' ',a);
 if(changed){const b=el('button','','Use automatic sector');b.type='button';b.id='autosec';b.onclick=()=>{remember(c[0]);$('sector').value=au[0];info();render()};p.append(' ',b)}
}
function select(c){
 const switched=$('sym').value&&$('sym').value!==c[0];
 if(switched){sid=null;fill({d:{date:today()}})}
 $('name').value=c[1];$('sym').value=c[0];$('sector').value=mine()[c[0]]||auto(c)[0];
 cur={known:[],note:''};info();render();
 if(typeof recall==='function'){$('figmsg').textContent='';recall(c[0])}
}
const match=full=>{const v=$('name').value.trim().toLowerCase(),c=BY.get(v);return c&&(!full||v===label(c).toLowerCase())?c:null};
const read=()=>{$('eps').value=[...document.querySelectorAll('.ey')].map(e=>e.value.trim()).join(', ').replace(/^(, )+|(, )+$/g,'').replace(/^, $/,'');const d={};IDS.forEach(i=>d[i]=$(i).value);d.noprom=$('noprom').checked;return d};
// which ready answer a typed value falls under (same limits as the rules in engine.js)
function matched(d){const m={},n=v=>num(v),set=(k,v)=>{if(v)m['c_'+k]=v},one=(k,v,fn)=>{if(v!==null)set(k,fn(v))},two=(k,a,b,fn)=>{if(a!==null&&b!==null)set(k,fn(a,b))};
 one('roce',n(d.roce),x=>x>=15?'a':'b');one('roe',n(d.roe),x=>x>=15?'a':'b');
 const band=x=>x>15?'a':x>=10?'b':'c';one('sales',n(d.sales),band);one('profit',n(d.profit),band);
 two('oi',n(d.oi),n(d.pbt),(o,t)=>t>0?(o/t*100>30?'b':'a'):'');
 one('icov',n(d.icov),x=>x>=4?'a':x>=1.5?'b':'c');
 one('de',n(d.de),x=>x<0?'':x<1?'a':x<2?'b':'c');
 two('cfo',n(d.cfo),n(d.np),(c,p)=>c<=0||p<=0?'c':c<p/2?'b':'a');
 two('inv',n(d.inv1),n(d.inv2),(a,b)=>b>a*1.25?'b':'a');
 one('prom',n(d.prom),x=>x<0||x>100?'':x>50?'a':x>=40?'b':x>=25?'c':'d');
 one('pledge',n(d.pledge),x=>x<0||x>100?'':x===0?'a':x<=5?'b':'c');
 const pe=n(d.pe),ipe=n(d.ipe);if(pe!==null&&ipe!==null)set('pe',pe<=0?'c':pe<=ipe?'a':'b');
 const parts=String(d.eps||'').split(',').map(x=>x.trim()),ok=parts.length>=3&&parts.every(x=>x!==''&&isFinite(Number(x))),eps=ok?parts.map(Number):[];
 if(ok)m.epst=eps.every((x,i)=>!i||x>eps[i-1])?'up':'down';
 let g=n(d.epsg);if(g===null&&ok)g=cagr(eps[0],eps[eps.length-1],eps.length-1);
 if(pe!==null&&g!==null&&pe>0&&g>0)set('peg',pe/g<1?'a':pe/g<=1.5?'b':'c');
 one('ev',n(d.ev),x=>x<=0?'':x<10?'a':x<=15?'b':x<=20?'c':'d');
 one('pb',n(d.pb),x=>x<1.5?'a':x<=2.5?'b':'c');
 return m}
function render(){
 const d=read(),bank=d.sector==='bank';
 document.querySelectorAll('[data-not]').forEach(e=>e.hidden=bank);
 document.querySelectorAll('[data-only]').forEach(e=>e.hidden=!bank);
 document.querySelectorAll('.pm').forEach(e=>e.hidden=d.noprom);
 // a typed number picks the matching answer by itself; a tapped answer is used when nothing is typed
 const typed=matched(d);
 document.querySelectorAll('.opts button[data-for]').forEach(b=>{const k=b.dataset.for,auto_=typed[k]===b.dataset.v;b.setAttribute('aria-pressed',typed[k]?auto_:$(k).value===b.dataset.v);b.toggleAttribute('data-auto',auto_)});
 document.querySelectorAll('[data-sector]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sector===d.sector));
 ['prom','pledge'].forEach(i=>{const x=num(d[i]);x!==null&&(x<0||x>100)?$(i).setAttribute('aria-invalid','true'):$(i).removeAttribute('aria-invalid')});
 last={d,...evaluate(d,cur.known)};
 const nt=[cur.note,d.name?old(d.date):''].filter(Boolean).join(' · ');$('note').textContent=nt;$('note').hidden=!nt;
 $('score').textContent=pct(last.score);
 const v=$('verdict'),ln=el('span','',last.line);ln.id='line';const mk=el('span','vmark');mk.append(svg({pass:'pass',warn:'warn',fail:'fail',na:'pen'}[last.v[0]]));const vt=el('span','vtext');vt.append(el('strong','',last.v[1]),ln);v.replaceChildren(mk,vt);
 // the whole summary takes the colour of the decision
 $('summary').className='summary '+last.v[0];
 const c=last.c;
 const item=r=>{const li=el('li'),t=el('div');t.append(el('b','',r.rule),el('div','small',r.text));li.append(el('span','chip '+r.s,LABEL[r.s]),t);return li};
 const sorted=[...last.out].sort((x,y)=>ORDER[x.s]-ORDER[y.s]),top=sorted.filter(r=>r.s==='fail'||r.s==='warn'),rest=sorted.filter(r=>r.s==='na'||r.s==='pass');
 // three problems are enough to act on; the others open on request, so the card stays short
 const extra=top.slice(3);
 $('res').replaceChildren(...top.slice(0,3).map(item));$('res').hidden=!top.length;
 $('rest').replaceChildren(...extra.concat(rest).map(item));$('more').hidden=!(extra.length+rest.length);$('more').querySelector('summary').textContent=[extra.length&&extra.length+' more '+(extra.length>1?'problems':'problem'),c.pass&&c.pass+' passed',c.na&&c.na+' to do'].filter(Boolean).join(' · ');
 // the answer next to every question, icons that follow the sector, and step counts
 document.querySelectorAll('.q').forEach(q=>{const r=last.out.find(o=>o.rule===q.dataset.rule),s=q.querySelector('.state'),done=r&&r.s!=='na';s.className='state'+(done?' chip '+r.s:'');s.textContent=done?LABEL[r.s]:'';
  });
 Object.values(CHOICES).forEach(([rule,list])=>list.forEach(o=>{if(typeof o[2]!=='function')return;const q=document.querySelector('.q[data-rule="'+rule+'"]'),b=q&&q.querySelector('.opts button[data-v="'+o[0]+'"]');if(b){b.dataset.s=o[2](d.sector)}}));
 document.querySelectorAll('.step').forEach(s=>{const q=[...s.querySelectorAll('.q')].filter(x=>!x.hidden),n=q.filter(x=>x.querySelector('.state').textContent).length,i=+s.dataset.step,all=q.length?n===q.length:!!d.name;const tab=document.querySelector('.stepper button[data-go="'+i+'"]');s.classList.toggle('done',all);tab.classList.toggle('done',all);
  // section colour: any fail red, else any warning orange, green only when every check passed, nothing before that
  const rules=q.map(x=>x.dataset.rule);if(i===1)rules.push('ROE vs ROCE');if(i===3&&d.noprom)rules.push('Promoter and pledge');
  const got=last.out.filter(r=>r.s!=='na'&&rules.includes(r.rule)).map(r=>r.s),tone=got.includes('fail')?'fail':got.includes('warn')?'warn':got.length&&all?'pass':'';
  tab.dataset.tone=tone;tab.querySelector('.mark').replaceChildren(...(tone?[el('span','sr',{pass:'All checks passed',warn:'Has a warning',fail:'Has a failed check'}[tone])]:[]))});
 const total=last.out.length,done=total-c.na;
 const KINDS=[['pass','Pass'],['warn','Caution'],['fail','Fail'],['na','To do']];
 $('split').replaceChildren(...KINDS.slice(0,3).filter(k=>c[k[0]]).map(([k])=>{const i=el('i',k);i.style.flexGrow=c[k];return i}),...(c.na?[Object.assign(el('i','rest'),{})]:[]));
 if(c.na)$('split').lastChild.style.flexGrow=c.na;
 $('tally').replaceChildren(...KINDS.filter(k=>c[k[0]]).map(([k,l])=>{const li=el('li',k);li.append(el('b','',String(c[k])),el('span','',l));return li}));
 $('summary').toggleAttribute('data-empty',!done);
 $('peek').textContent=last.v[1]+' · '+pct(last.score)+' ▾';$('peek').className=last.v[0];
 if(!done){$('more').hidden=true;v.querySelector('strong').textContent='No result yet';$('line').textContent='Answer any check to start.'}
 $('msg').textContent='';
}
function fill(m){cur={known:m.known||[],note:m.note||''};const o=m.d;IDS.forEach(i=>$(i).value=o[i]??'');String(o.eps||'').split(',').map(x=>x.trim()).slice(-5).concat('','','','','').slice(0,5).forEach((v,i)=>$('e'+(i+1)).value=v);if(!o.sector)$('sector').value='gen';$('noprom').checked=!!o.noprom;if(o.pledges==='none'){$('c_pledge').value='a';$('pledges')&&($('pledges').value='')}closeList();document.querySelectorAll('.q').forEach(q=>q.classList.remove('typing'));info();render();show(0)}
const blank=()=>{fill({d:{date:today()}})};
// typing a value replaces the picked answer; picking an answer replaces the typed value
$('form').addEventListener('input',ev=>{const t=ev.target;
 if(t.id==='name'){if(cur.known.length)cur={known:[],note:''};suggest()}
 const q=t.closest('.q');if(q&&t.value.trim()){const h=q.querySelector('input[type=hidden]:not(#eps)');if(h)h.value=''}
 render()});
$('form').addEventListener('click',ev=>{const b=ev.target.closest('.opts button[data-for]');if(!b||b.hasAttribute('data-auto'))return;
 const h=$(b.dataset.for),q=b.closest('.q'),on=h.value!==b.dataset.v;h.value=on?b.dataset.v:'';
 if(on){q.querySelectorAll('input:not([type=hidden])').forEach(i=>{if(i.id!=='epsg')i.value=''});q.classList.remove('typing')}
 if(on&&b.dataset.for==='c_peg')$('epsg').value='';
 cur.known=cur.known.filter(k=>k[0]!==q.dataset.rule);render()});
// company suggestions: only the best 20 are drawn, so typing stays fast
let hits=[],at=-1;
function closeList(){$('sug').hidden=true;$('sug').replaceChildren();$('name').setAttribute('aria-expanded','false');$('name').removeAttribute('aria-activedescendant');hits=[];at=-1}
function suggest(){const v=$('name').value.trim().toLowerCase();if(!v)return closeList();
 const a=[],b=[],c=[];for(const x of COMPANIES){const s=x[0].toLowerCase(),n=x[1].toLowerCase();if(s===v)a.unshift(x);else if(s.startsWith(v)||n.startsWith(v))b.push(x);else if(n.includes(v))c.push(x)}
 hits=[...a,...b,...c].slice(0,20);at=-1;
 $('sug').replaceChildren(...(hits.length?hits.map((x,i)=>{const li=el('li');li.id='s'+i;li.setAttribute('role','option');const own=mine()[x[0]],au=auto(x),sec=SECTORS.find(y=>y[0]===(own||au[0])),info=el('span','');info.append(el('b','',x[1]),el('small','',x[0]+' · '+x[4]+' · '+sec[1]+(own||au[1]==='nse'?'':' (check)')));li.append(svg(sec[2]),info);li.onpointerdown=ev=>ev.preventDefault();li.onclick=()=>{select(x);closeList();picked(x)};return li}):[el('li','empty','Not in the NSE list. You can still use the name you typed.')]));
 $('sug').hidden=false;$('name').setAttribute('aria-expanded','true')}
$('name').addEventListener('keydown',ev=>{if(ev.key==='Escape')return closeList();if(!hits.length)return;
 if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){ev.preventDefault();at=(at+(ev.key==='ArrowDown'?1:at<0?0:-1)+hits.length)%hits.length;[...$('sug').children].forEach((li,i)=>li.setAttribute('aria-selected',i===at));$('name').setAttribute('aria-activedescendant','s'+at);$('s'+at).scrollIntoView({block:'nearest'})}
 else if(ev.key==='Enter'){ev.preventDefault();const x=hits[at<0?0:at];select(x);closeList();picked(x)}});
$('name').addEventListener('blur',()=>{closeList();const c=match(false);if(c){if(c[0]!==$('sym').value)select(c);return}const s=COMPANIES.find(x=>x[0]===$('sym').value);if(s&&s[1]!==$('name').value){$('sym').value='';info();render()}});
// sections: pick a card on top, finish a section, or press Tab past its last control
let later;
const controls=s=>[...s.querySelectorAll('.body input:not([type=hidden]),.body select,.body textarea,.body button,.body summary,.body a[href]')].filter(e=>!e.disabled&&e.getClientRects().length);
function advance(i){clearTimeout(later);if(i<STEPS.length)show(i,true);else{$('result').scrollIntoView({block:'start'});$('save').focus({preventScroll:true})}}
const soon=i=>{clearTimeout(later);later=setTimeout(()=>advance(i),450)};
$('form').addEventListener('click',ev=>{const b=ev.target.closest('[data-go],[data-next],[data-back]');if(!b)return;clearTimeout(later);
 if(b.dataset.go!==undefined)show(+b.dataset.go);else advance(+(b.dataset.next??b.dataset.back))});
// an answer that completes a section opens the next one (typing never jumps while you type)
let wasDone=false;
$('form').addEventListener('click',ev=>{const s=ev.target.closest('.step');wasDone=!!s&&s.classList.contains('done')},true);
$('form').addEventListener('click',ev=>{const b=ev.target.closest('.opts button[data-for]');if(!b)return;clearTimeout(later);const s=b.closest('.step');if(!wasDone&&s.classList.contains('done')&&b.getAttribute('aria-pressed')==='true')soon(+s.dataset.step+1)});
$('form').addEventListener('keydown',ev=>{const t=ev.target,s=t.closest('.step.on');if(!s||!t.closest('.body'))return;const list=controls(s),i=+s.dataset.step;
 if(ev.key==='Tab'){clearTimeout(later);if(!ev.shiftKey&&t===list[list.length-1]&&(i<STEPS.length-1||$('save').checkVisibility({visibilityProperty:true}))){ev.preventDefault();advance(i+1)}}
 else if(ev.key==='Enter'&&t.matches('input:not([type=checkbox]):not([role=combobox])')){ev.preventDefault();const k=list.indexOf(t);if(k<list.length-1)list[k+1].focus();else advance(i+1)}});
// a company with an exchange sector needs no check, so move on
const picked=c=>{if(auto(c)[1]==='nse')soon(1)};
// beside the form the result stays in view; when it is taller than the window it moves with the page first, so nothing is trapped
const place=()=>{$('result').style.top=Math.min(88,innerHeight-$('result').offsetHeight-16)+'px'};
new ResizeObserver(place).observe($('result'));addEventListener('resize',place);
$('peek').onclick=()=>$('result').scrollIntoView({block:'start'});
new IntersectionObserver(x=>$('peek').classList.toggle('away',x[0].isIntersecting)).observe($('result'));
$('sector').addEventListener('input',()=>{const c=COMPANIES.find(x=>x[0]===$('sym').value);if(c)remember(c[0],$('sector').value===auto(c)[0]?'':$('sector').value);info();render()});
$('form').addEventListener('submit',e=>e.preventDefault());
$('form').addEventListener('click',ev=>{const b=ev.target.closest('[data-sector]');if(!b)return;$('sector').value=b.dataset.sector;$('sector').dispatchEvent(new Event('input',{bubbles:true}))});
$('clear').onclick=()=>{history.replaceState(null,'',location.pathname);blank();scrollTo(0,0);$('name').focus()};
$('save').onclick=()=>{if(!last.d.name.trim()){$('msg').textContent='Pick a company first.';show(0);$('name').focus();return}
 const list=load(),auto_=sid&&list.find(m=>m.id===sid),prev=list.find(m=>m.d.name===last.d.name);
 if(!auto_&&prev&&same(prev.d,last.d)){$('msg').textContent='Already saved.';return}
 const id=sid||uid(),ok=keep([{id,at:new Date().toISOString(),d:last.d,known:cur.known,note:cur.note},...list.filter(m=>m.id!==id)]);
 // this record is now final: later changes start a new one
 if(ok){sid=null;touched=false;store()}
 $('msg').textContent=ok?'Saved. Find it in History.':'Could not save. Your browser blocked storage.'};
const text=r=>[(r.d.name||'No name')+' ('+(r.d.date||'no date')+')',r.v[1]+' - '+r.v[2],'Overall rule score: '+pct(r.score)+' (rules only, not a return forecast)',r.line,...r.out.map(x=>LABEL[x.s]+' | '+x.rule+': '+x.text)].join('\n');
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(text(last));$('msg').textContent='Summary copied.'}catch(e){$('msg').textContent='Could not copy. Select the text and copy it yourself.'}};
/* ---- autosave: everything typed or tapped is kept, and comes back when the page is opened again ---- */
let sid=null,touched=false;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const yearVals=()=>[1,2,3,4,5].map(i=>$('e'+i).value);
const pageNow=()=>+(document.querySelector('.step.on')?.dataset.step||0);
const entered=d=>!!(d.name.trim()||d.noprom||IDS.some(i=>i!=='date'&&i!=='sector'&&d[i]));
function store(){if(window.wiped)return;const d=read();if(!entered(d))return dropDraft();
 try{localStorage.setItem(DRAFT,JSON.stringify({d,ey:yearVals(),known:cur.known,note:cur.note,id:sid,page:pageNow()}))}catch(e){}}
function persist(){if(!touched||window.wiped)return;const d=read(),answered=last.c.pass+last.c.warn+last.c.fail;
 if(location.hash)history.replaceState(null,'',location.pathname);
 // History gets the check as soon as it has a company and one answer (not while the name is being typed)
 if(d.name.trim()&&answered&&document.activeElement!==$('name')){let list=load(),old_=sid&&list.find(m=>m.id===sid);
  if(old_&&old_.d.name!==d.name&&old_.d.sym!==d.sym){sid=null;old_=null}
  if(old_?!same(old_.d,d):!list.some(m=>same(m.d,d))){sid=sid||uid();keep([{id:sid,at:new Date().toISOString(),d,known:cur.known,note:cur.note},...list.filter(m=>m.id!==sid)])}}
 store()}
const open=()=>{sid=null;touched=false;
 const m=load().find(x=>'#id='+x.id===location.hash);
 // an unfinished check keeps updating its own History entry; a finished one stays as it was
 if(m){fill(m);if(evaluate(m.d,m.known).v[0]==='na')sid=m.id;return}
 const k=draft();if(!k)return blank();
 sid=k.id||null;fill(k);(k.ey||[]).forEach((v,i)=>$('e'+(i+1)).value=v);render();show(k.page||0);$('msg').textContent='Your last entries are back.'};
['input','click','keyup','focusout'].forEach(t=>$('form').addEventListener(t,e=>{if(t==='input'||t==='click')touched=true;persist()}));
// the next section can open a moment after the tap, so note it again when leaving
addEventListener('pagehide',()=>{if(touched)store()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&touched)store()});
$('clear').addEventListener('click',()=>{sid=null;touched=false;dropDraft()});
// a refresh starts clean: the entries on screen and the buy plan go; History and remembered company figures stay
if(performance.getEntriesByType('navigation')[0]?.type==='reload'){dropDraft();try{localStorage.removeItem('src-plan')}catch(e){}history.replaceState(null,'',location.pathname)}
addEventListener('hashchange',open);show(0);open();
