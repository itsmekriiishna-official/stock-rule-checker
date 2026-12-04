// "Before you buy": sizes the buy from the loss you accept, plus habits to confirm. Not part of the rule score.
(()=>{
const HABITS=[['spare','This money is not needed soon, and my emergency savings are kept aside.'],
 ['own','I read the company filings myself. I am not acting on a tip, rumour or sudden price rise.'],
 ['broker','My broker is SEBI-registered, and I will check the contract note.'],
 ['delivery','Delivery only: no intraday, margin or F&O.'],
 ['spread','This will not put most of my money in one stock or one sector.']];
const KEY='src-plan';let s={money:'',risk:1,buy:'',exit:'',ticks:[],name:''};
try{s=Object.assign(s,JSON.parse(localStorage.getItem(KEY)))}catch(e){}
const keepPlan=()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}};
const rs=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const field=(id,label,hint)=>{const l=el('label'),i=el('input');i.id=id;i.inputMode='decimal';i.placeholder=hint;l.append(label,i);return l};
const box=$('plan'),sum=el('summary','','Before you buy: plan your loss'),body=el('div','stack16'),fields=el('div','fields planfields');
fields.append(field('pmoney','Money you keep for stocks','₹'),field('pbuy','Buy price','₹'),field('pexit','Sell if price falls to','₹'));
const risk=el('div','seg risk');risk.setAttribute('role','group');risk.setAttribute('aria-label','Most you accept to lose on this stock');
[1,2].forEach(n=>{const b=el('button','','Lose at most '+n+'%');b.type='button';b.dataset.risk=n;b.onclick=()=>{s.risk=n;draw()};risk.append(b)});
const out=el('p','planout');out.setAttribute('role','status');
const list=el('ul','habits');
HABITS.forEach(([k,t])=>{const li=el('li'),l=el('label','tick'),c=el('input');c.type='checkbox';c.dataset.k=k;c.onchange=()=>{s.ticks=[...list.querySelectorAll('input:checked')].map(x=>x.dataset.k);keepPlan()};l.append(c,el('span','',t));li.append(l);list.append(li)});
body.append(fields,risk,out,list,
 el('p','small mute','A price can fall past your exit overnight, so the real loss can be bigger. Charges are not included.'),
 el('p','small mute','Tax, FY 2026-27: profit on shares sold within 12 months is taxed at 20%; after 12 months at 12.5% above ₹1.25 lakh a year, plus cess and any surcharge. Check the official rules before filing.'),
 el('p','small mute','SEBI found that over 91% of individual traders lost money in equity derivatives (F&O) in FY 2024-25.'));
box.append(sum,body);
function draw(){
 const money=num(s.money),buy=num(s.buy)??num($('price').value),exit=num(s.exit);
 $('pbuy').placeholder=num($('price').value)!==null?$('price').value:'₹';
 risk.querySelectorAll('button').forEach(b=>{b.setAttribute('aria-pressed',+b.dataset.risk===s.risk);b.dataset.s='pick'});
 let t='Fill the three boxes to see how many shares fit your limit.';
 if(money!==null&&buy!==null&&exit!==null){
  if(money<=0||buy<=0||exit<0)t='Use amounts above zero.';
  else if(exit>=buy)t='The exit price must be below the buy price.';
  else{const limit=money*s.risk/100,n=Math.floor(Math.min(limit/(buy-exit),money/buy));
   t=n<1?'Even 1 share goes past your limit of '+rs(limit)+'. Skip this buy.':'Buy up to '+n.toLocaleString('en-IN')+(n===1?' share':' shares')+' ('+rs(n*buy)+', '+Math.round(n*buy/money*100)+'% of your stock money). If sold at your exit, you lose about '+rs(n*(buy-exit))+'.'+(n*buy>money/2?' Warning: that is more than half your money in one stock.':'')}}
 out.textContent=t}
// the exit price and ticks belong to one company; the money you keep for stocks stays
function sync(){const name=$('name').value.trim();if(name!==s.name){if(s.name){s.buy='';s.exit='';s.ticks=[]}s.name=name}
 $('pmoney').value=s.money;$('pbuy').value=s.buy;$('pexit').value=s.exit;list.querySelectorAll('input').forEach(c=>c.checked=s.ticks.includes(c.dataset.k));draw();keepPlan()}
[['pmoney','money'],['pbuy','buy'],['pexit','exit']].forEach(([id,k])=>$(id).addEventListener('input',e=>{s[k]=e.target.value;draw();keepPlan()}));
$('price').addEventListener('input',draw);
let t;const later=()=>{clearTimeout(t);t=setTimeout(()=>{if($('name').value.trim()!==s.name&&document.activeElement!==$('name'))sync()},50)};
$('form').addEventListener('click',later);$('form').addEventListener('focusout',later);
$('clear').addEventListener('click',()=>{s.buy='';s.exit='';s.ticks=[];s.name='';sync()});
addEventListener('hashchange',sync);
sync();
})();
