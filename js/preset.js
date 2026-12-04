// Ready figures per company. Empty on purpose: add only figures you are allowed to store and show.
// Shape: SYMBOL:{to:'31 Mar 2026',got:'date taken',from:'source name',rs:{sales:[],profit:[],eps:[]},d:{roe:'',...}}
const PRESET={};
(()=>{
const grow=(a,b,y)=>{const g=cagr(a,b,y);return g===null?null:Math.round(g*10)/10};
const span=(list,y)=>list.length>y?grow(list[list.length-1-y],list[list.length-1],y):null;
const base=recall;
recall=function(sym){const had=base(sym),p=PRESET[sym];if(!p)return had;
 const d={...p.d,sales:String(span(p.rs.sales,4)),profit:String(span(p.rs.profit,4))};
 Object.entries(d).forEach(([k,v])=>{if(!$(k).value&&!$('c_'+(k==='inv1'||k==='inv2'?'inv':k))?.value)$(k).value=v});
 p.rs.eps.forEach((v,i)=>{if(!$('e'+(i+1)).value&&!$('epst').value)$('e'+(i+1)).value=v});
 render();
 $('figmsg').textContent=(had?$('figmsg').textContent+' ':'')+'Annual figures to '+p.to+' are filled in. You can change any of them. Source: '+p.from+', taken '+p.got+'.';
 return true};
const block=(step,title)=>{const d=el('details','trend'),s=el('summary','',title),w=el('div','stack16');d.open=true;d.append(s,w);const body=document.querySelector('.step[data-step="'+step+'"] .body');body.insertBefore(d,body.querySelector('.wizard'));return[d,w]};
const table=(head,rows)=>{const t=el('table'),h=el('tr');head.forEach(x=>{const c=el('th','',x);c.scope='col';h.append(c)});const th=el('thead');th.append(h);const b=el('tbody');rows.forEach(r=>{const tr=el('tr'),f=el('th','',r[0]);f.scope='row';tr.append(f,...r.slice(1).map(x=>el('td','num',x)));b.append(tr)});t.append(th,b);return t};
const show=v=>v===null?'–':(v>0?'+':v<0?'−':'')+Math.abs(v)+'%';
const [past,pw]=block(1,'Growth compared: 1, 3 and 4 years');
const [fut,fw]=block(4,'If past growth continues: 3-year price scenarios');
function draw(){
 const p=PRESET[$('sym').value];past.hidden=!p;
 if(p)pw.replaceChildren(table(['Per year','Last year','3 years','4 years'],[['Sales',p.rs.sales],['Profit',p.rs.profit],['EPS',p.rs.eps]].map(([n,l])=>[n,show(span(l,1)),show(span(l,3)),show(span(l,4))])),el('p','small mute','Reported figures to '+p.to+'.'));
 // scenarios come from the EPS boxes, so they follow any change the user makes
 const eps=[1,2,3,4,5].map(i=>num($('e'+i).value)),full=eps.filter(v=>v!==null),ok=full.length>=3&&eps.slice(0,full.length).every(v=>v!==null);
 const rates=ok?[1,Math.min(3,full.length-1),full.length-1].map(y=>span(full,y)).filter(v=>v!==null):[];
 fut.hidden=!rates.length;if(!rates.length)return;
 const lo=Math.min(...rates),hi=Math.max(...rates),after=(g,m)=>Math.round((Math.pow(1+g/100,3)*m-1)*100);
 fw.replaceChildren(el('p','small','EPS grew '+(lo===hi?show(lo):show(lo)+' to '+show(hi))+' a year in the past.'),
  table(['After 3 years, if P/E','Slowest past rate','Fastest past rate'],[['falls by a quarter',.75],['stays the same',1],['rises by a quarter',1.25]].map(([n,m])=>[n,show(after(lo,m)),show(after(hi,m))])),
  el('p','small mute','Arithmetic on past figures, not a prediction. Growth can stop or turn negative, and the price can fall more than shown. Dividends and tax are not included.'));
}
const prev=render;render=function(){prev();draw()};draw();
})();
