// home: one clear next action, then how it works, then recent results
(()=>{
const box=$('tools'),list=load(),k=draft();
const link=(cls,text,href)=>{const a=el('a',cls,text);a.href=href;return a};
const hero=el('section','hero'),title=el('h2','',k?'Continue: '+(k.d.name||'your check'):'Check a stock'),
 sub=el('p','',k?'Your answers are saved. Pick up where you stopped.':'Pick a company, answer the checks, and see if it passes your rules.'),
 row=el('div','row'),main=link('btn heromain',k?'Continue check':'Start a check','tool.html');
row.append(main);
if(k){const fresh=link('btn herosub','Start a new one','tool.html');fresh.onclick=()=>dropDraft();row.append(fresh)}
hero.append(title,sub,row);box.append(hero);
if(list.length){const sec=el('section','recent'),head=el('div','sechead'),ul=el('ul');
 head.append(el('h2','','Recent results'),link('link','See all history','history.html'));
 list.slice(0,3).forEach(m=>{const r=evaluate(m.d,m.known),li=el('li'),a=link('','','tool.html#id='+m.id),t=el('span','');
  t.append(el('b','',m.d.name),el('small','',m.at?new Date(m.at).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):(m.d.date||'')));
  a.append(t,el('span','num',pct(r.score)),el('span','chip '+r.v[0],SHORT[r.v[0]]));li.append(a);ul.append(li)});
 sec.append(head,ul);box.append(sec)}
const how=el('section','steps'),ol=el('ol');
[['Pick a company','Search any NSE name or symbol.'],['Fill the numbers','Tap an answer or type the number.'],['Read the result','Any failed check means do not buy.']].forEach(([t,d])=>{const li=el('li'),w=el('span','');w.append(el('b','',t),el('small','',d));li.append(w);ol.append(li)});
how.append(el('h2','','How it works'),ol);box.append(how);
})();
