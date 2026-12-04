// check page: clearer order of actions, and shortcuts from the result to the question behind it
(()=>{
const result=$('result'),next=el('div','nextbox'),count=el('p','small'),go=el('button','main'),how=el('ol','howit');
go.type='button';go.id='nextq';next.append(count,go);$('summary').after(next);
['Pick a company.','Tap an answer or type the number.','Read the result before you buy.'].forEach(t=>how.append(el('li','',t)));$('summary').after(how);
const qFor=rule=>{const r=rule==='ROE vs ROCE'?'ROE':rule==='Promoter and pledge'?null:rule;
 return r?document.querySelector('.q[data-rule="'+r+'"]'):$('noprom').closest('label')};
function jump(rule){const q=qFor(rule);if(!q)return;show(+q.closest('.step').dataset.step);
 q.scrollIntoView({block:'center'});const f=[...q.querySelectorAll('button,input:not([type=hidden])')].find(e=>e.getClientRects().length);if(f)f.focus({preventScroll:true});
 q.classList.remove('flash');void q.offsetWidth;q.classList.add('flash')}
// where to find the numbers: a direct link in each section once a company is picked
const links=[...document.querySelectorAll('.step')].filter(s=>+s.dataset.step>0&&+s.dataset.step<5).map(s=>{const a=el('a','srclink','Open on Screener ↗');a.target='_blank';a.rel='noopener';s.querySelector('.stephead').append(a);return a});
function ux(){
 const out=last.out,left=out.filter(r=>r.s==='na'),done=out.length-left.length,blankForm=!entered(last.d);
 result.classList.toggle('empty',!done);result.classList.toggle('fresh',blankForm);
 // one primary action at a time: answer the next check, then save
 $('save').classList.toggle('main',!!done&&!left.length);
 const first=[...document.querySelectorAll('.step .q')].find(q=>!q.hidden&&left.some(r=>r.rule===q.dataset.rule));
 next.hidden=!done||!first;if(first){count.textContent=done+' of '+out.length+' checks answered';go.textContent='Next: '+first.getAttribute('aria-label')+' →';go.dataset.rule=first.dataset.rule}
 result.querySelectorAll('ul.res li').forEach(li=>{const rule=li.querySelector('b').textContent;li.dataset.rule=rule;li.tabIndex=0;li.setAttribute('role','button');li.title='Go to this check'});
 const sym=$('sym').value;links.forEach(a=>{a.hidden=!sym;if(sym)a.href='https://www.screener.in/company/'+encodeURIComponent(sym)+'/consolidated/'});
}
go.onclick=()=>jump(go.dataset.rule);
result.addEventListener('click',e=>{const li=e.target.closest('ul.res li');if(li)jump(li.dataset.rule)});
result.addEventListener('keydown',e=>{const li=e.target.closest('ul.res li');if(li&&(e.key==='Enter'||e.key===' ')){e.preventDefault();jump(li.dataset.rule)}});
// the buttons say where they lead
document.querySelectorAll('[data-next]').forEach(b=>{const s=STEPS[+b.dataset.next];b.textContent=s?'Next: '+s[1]+' →':'See result ↓'});
const base=render;render=function(){base();ux()};ux();
})();
