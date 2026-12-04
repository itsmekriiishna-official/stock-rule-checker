// rules and calculations
// predefined answers: used when the exact value is not typed. [key, label, status or status by sector]
const power=(yes,no)=>s=>s==='power'?yes:no;
const CHOICES={
 roce:['ROCE',[['a','15% or more','pass'],['b','Below 15%','fail']]],
 roe:['ROE',[['a','15% or more','pass'],['b','Below 15%','fail']]],
 pe:['P/E vs industry',[['a','At or below industry','pass'],['b','Above industry','warn'],['c','No profit','fail']]],
 sales:['Sales growth 5Y',[['a','Above 15%','pass'],['b','10% to 15%','fail'],['c','Below 10%','fail']]],
 profit:['Profit growth 5Y',[['a','Above 15%','pass'],['b','10% to 15%','fail'],['c','Below 10%','fail']]],
 oi:['Other income',[['a','30% of profit before tax or less','pass'],['b','More than 30%','warn']]],
 de:['Debt / Equity',[['a','Below 1','pass'],['b','1 to 2',power('pass','fail')],['c','2 or more','fail']]],
 icov:['Interest cover',[['a','4 times or more, or no debt','pass'],['b','1.5 to 4 times','warn'],['c','Below 1.5 times','fail']]],
 cfo:['Cash flow',[['a','Positive, close to profit','pass'],['b','Less than half of profit','warn'],['c','Zero or negative','fail']]],
 inv:['Inventory days',[['a','Steady or lower','pass'],['b','Up more than 25%','warn']]],
 prom:['Promoter holding',[['a','Above 50%','pass'],['b','40% to 50%','pass'],['c','25% to 40%','warn'],['d','Below 25%','fail']]],
 pledge:['Pledge',[['a','No pledge','pass'],['b','Up to 5%','pass'],['c','Above 5%','fail']]],
 peg:['PEG',[['a','Below 1','pass'],['b','1 to 1.5','warn'],['c','Above 1.5','fail']]],
 ev:['EV / EBITDA',[['a','Below 10','pass'],['b','10 to 15',power('fail','pass')],['c','15 to 20',power('fail','warn')],['d','Above 20','fail']]],
 pb:['P/B',[['a','Below 1.5','warn'],['b','1.5 to 2.5','pass'],['c','Above 2.5','warn']]]
};
const num=v=>{const s=String(v??'').replace(/[,%₹\s]/g,'');return s===''||!isFinite(Number(s))?null:Number(s)};
const f=n=>(Math.round(n*100)/100).toString();
const cagr=(a,b,y)=>a>0&&b>0&&y>0?(Math.pow(b/a,1/y)-1)*100:null;

function evaluate(d,known=[]){
 const out=[],bank=d.sector==='bank';
 const add=(rule,s,text)=>out.push({rule,s,text});
 const need=(rule,vals,fn)=>vals.some(v=>v===null)?add(rule,'na','Not answered yet.'):fn(...vals);
 const parts=String(d.eps||'').split(',').map(s=>s.trim());while(parts.length&&!parts[0])parts.shift();while(parts.length&&!parts[parts.length-1])parts.pop();
 const gap=parts.includes(''),raw=gap?[]:parts,eps=raw.map(Number);
 if(d.epst)add('EPS rising',d.epst==='up'?'pass':'fail','Your answer: '+(d.epst==='up'?'rose every year.':'did not rise every year.'));
 else if(raw.length<3||eps.some(x=>!isFinite(x)))add('EPS rising','na',gap?'Fill the missing year in the EPS list.':'Enter at least 3 years of EPS.');
 else{const up=eps.every((x,i)=>!i||x>eps[i-1]);add('EPS rising',up?'pass':'fail',eps.join(' → ')+(up?'. Rose every year.':'. Did not rise every year.'))}
 const min=(rule,v,lim)=>need(rule,[v],x=>add(rule,x>=lim?'pass':'fail',x+'%. Needs '+lim+'% or more.'));
 min('ROE',num(d.roe),15);
 if(!bank){
  min('ROCE',num(d.roce),15);
  const a=num(d.roe),b=num(d.roce);if(a!==null&&b!==null&&a-b>10)add('ROE vs ROCE','warn','ROE is much higher than ROCE. Borrowing may be lifting profit.');
  const lim=d.sector==='power'?2:1;
  need('Debt / Equity',[num(d.de)],x=>add('Debt / Equity',x>=0&&x<lim?'pass':'fail',x<0?'Equity is negative.':x+'. Must be below '+lim+'.'));
  need('Interest cover',[num(d.icov)],x=>add('Interest cover',x>=4?'pass':x>=1.5?'warn':'fail',x+' times. '+(x>=4?'Interest is easy to pay.':x>=1.5?'Little room if profit falls.':'Profit barely covers interest, or does not.')));
 }
 const gr=(rule,v)=>need(rule,[v],x=>add(rule,x>15?'pass':'fail',x+'%. Needs more than 15%.'+(x<=15&&x>=10?' Close, but not a pass.':'')));
 gr('Sales growth 5Y',num(d.sales));gr('Profit growth 5Y',num(d.profit));
 if(d.noprom){add('Promoter and pledge','warn','No promoter. Check how the company is run.')}
 else{
  const pctOnly=(rule,v,fn)=>need(rule,[v],x=>x<0||x>100?add(rule,'na','Enter a value from 0 to 100.'):fn(x));
  pctOnly('Promoter holding',num(d.prom),x=>add('Promoter holding',x>=40?'pass':x>=25?'warn':'fail',x+'%. '+(x>50?'Strong.':x>=40?'Good.':x>=25?'Low, be careful.':'Below 25%.')));
  if(d.pledges==='none')add('Pledge','pass','You confirmed there is no pledge.');
  else pctOnly('Pledge',num(d.pledge),x=>add('Pledge',x<=5?'pass':'fail',x+'%. Limit 5%.'));
 }
 const pe=num(d.pe);
 need('P/E vs industry',[pe,num(d.ipe)],(a,b)=>a<=0?add('P/E vs industry','fail','P/E is zero or negative: no profit.'):add('P/E vs industry',a<=b?'pass':'warn',a+' vs industry '+b+'. '+(a<=b?'Not above industry. Still check why it is low.':'Above industry. Only strong growth justifies it.')));
 let g=num(d.epsg),how='entered growth';
 if(g===null&&eps.length>=3){g=cagr(eps[0],eps[eps.length-1],eps.length-1);how=(eps.length-1)+' years EPS CAGR'}
 if(pe!==null&&g===null&&eps.length>=3)add('PEG','na','EPS growth cannot be worked out from a zero or negative year. Type the growth %, or tap an answer.');
 else if(pe===null||g===null)add('PEG','na','Enter P/E, plus EPS growth or 3 years of EPS.');
 else if(g<=0||pe<=0)add('PEG','na','PEG does not work when growth or P/E is zero or negative.');
 else{const p=pe/g;add('PEG',p<1?'pass':p<=1.5?'warn':'fail',f(p)+' ('+how+' '+f(g)+'%). '+(p<1?'Cheap range.':p<=1.5?'Fair range.':'Expensive.'))}
 if(bank){need('P/B',[num(d.pb)],x=>add('P/B',x>=1.5&&x<=2.5?'pass':'warn',x+'. Rule range is 1.5 to 2.5.'))}
 else need('EV / EBITDA',[num(d.ev)],x=>{if(x<=0)return add('EV / EBITDA','warn','Negative value: check EBITDA and EV.');
  if(d.sector==='power')return add('EV / EBITDA',x<10?'pass':'fail',x+'. Power / infra needs below 10.');
  add('EV / EBITDA',x<=15?'pass':x<=20?'warn':'fail',x+'. '+(x<10?'Cheap.':x<=15?'Fair.':x<=20?'Pricey.':'Expensive.'))});
 if(!bank)need('Cash flow',[num(d.cfo),num(d.np)],(c,p)=>add('Cash flow',c<=0||p<=0?'fail':c<p/2?'warn':'pass','Cash flow ₹'+c+' Cr, profit ₹'+p+' Cr.'+(c<=0?' No cash came in.':p<=0?' No profit.':c<p/2?' Less than half of the profit.':'')));
 need('Other income',[num(d.oi),num(d.pbt)],(o,t)=>{if(t<=0)return add('Other income','fail','Profit before tax is not positive.');const s=o/t*100;add('Other income',s>30?'warn':'pass',f(s)+'% of profit before tax.')});
 if(!bank)need('Inventory days',[num(d.inv1),num(d.inv2)],(a,b)=>add('Inventory days',b>a*1.25?'warn':'pass',a+' → '+b+' days.'+(b>a*1.25?' Stock is selling more slowly.':'')));
 const tri=(rule,v)=>add(rule,v==='ok'?'pass':v==='bad'?'fail':'na',v==='ok'?'No problem found.':v==='bad'?'Problem found.':'Not answered yet.');
 if(bank){tri('NPA',d.npa);tri('ROA and CASA',d.roa)}
 tri('Auditor',d.aud);tri('ASM / GSM',d.asm);tri('Price spike',d.spike);
 known.forEach(([rule,s,t])=>{const r={rule,s,text:'Research (1 Dec): '+t},i=out.findIndex(o=>o.rule===rule);if(i<0)out.push(r);else if(out[i].s==='na')out[i]=r});
 Object.entries(CHOICES).forEach(([k,[rule,list]])=>{const o=list.find(x=>x[0]===d['c_'+k]),i=out.findIndex(r=>r.rule===rule);if(o&&i>=0&&out[i].s==='na')out[i]={rule,s:typeof o[2]==='function'?o[2](d.sector):o[2],text:'Your answer: '+o[1]+'.'}});
 const n=k=>out.filter(r=>r.s===k).length,c={pass:n('pass'),warn:n('warn'),fail:n('fail'),na:n('na')};
 const v=c.fail?['fail','Do not buy',c.fail+(c.fail>1?' checks failed.':' check failed.')]:c.na?['na','Wait',c.na+(c.na>1?' checks':' check')+' still to do.']:c.warn?['warn','Caution',c.warn+(c.warn>1?' warnings':' warning')+' to understand.']:['pass','All checks passed','This is not a buy signal. Decide your exit price and maximum loss.'];
 const score=out.length?Math.round((c.pass-c.fail)/out.length*100):0;
 const names=out.filter(r=>r.s==='fail').map(r=>r.rule);
 const line=!c.pass&&!c.warn&&!c.fail?'Answer any check to start.':c.fail?c.fail+(c.fail>1?' checks':' check')+' failed: '+names.slice(0,3).join(', ')+(names.length>3?', and more':'')+'.':c.na?'Answer '+c.na+' more '+(c.na>1?'checks':'check')+' to get a result.':c.warn?'No check failed. Review '+c.warn+(c.warn>1?' warnings':' warning')+' before adding it to your watchlist.':'Add it to your watchlist. The price can still fall, so decide your exit price and maximum loss.';
 return{out,c,v,score,line};
}
