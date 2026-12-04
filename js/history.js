// saved results
let list=load();
let only='';
const KIND=[['fail','Do not buy'],['na','Incomplete'],['warn','Caution'],['pass','All passed']];
function filters(){const have=new Set(list.map(m=>evaluate(m.d,m.known).v[0]));if(!have.has(only))only='';
 $('filters').replaceChildren(...(have.size<2?[]:[['','All'],...KIND.filter(k=>have.has(k[0]))].map(([k,l])=>{const b=el('button','',l);b.type='button';b.setAttribute('aria-pressed',only===k);b.onclick=()=>{only=k;draw()};return b})))}
function draw(){filters();
 const q=$('q').value.trim().toLowerCase(),view=list.filter(m=>m.d.name.toLowerCase().includes(q)&&(!only||evaluate(m.d,m.known).v[0]===only));
 $('shown').textContent=view.length+(view.length===1?' result':' results');
 $('list').replaceChildren(...view.map(m=>{const r=evaluate(m.d,m.known),tr=el('tr'),res=el('td'),act=el('td'),box=el('div','row'),o=el('a','btn','Open'),del=el('button','','Remove');
  res.append(el('span','chip '+r.v[0],SHORT[r.v[0]]));o.href='tool.html#id='+m.id;o.setAttribute('aria-label','Open '+m.d.name);
  del.type='button';del.setAttribute('aria-label','Remove '+m.d.name);del.onclick=()=>{if(confirm('Remove the saved result for '+m.d.name+'?')){list=list.filter(x=>x.id!==m.id);keep(list);const k=draft();if(k&&(k.id===m.id||JSON.stringify(k.d)===JSON.stringify(m.d)))dropDraft();draw()}};
  box.append(o,del);act.append(box);
  const when=m.at?new Date(m.at).toLocaleString('en-IN',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):(m.d.date||'–');
  tr.append(el('td','num',when),el('th','',m.d.name),el('td','num',m.d.price||'–'),el('td','num',pct(r.score)),res,act);return tr}));
 if(!view.length){const tr=el('tr'),td=el('td','',list.length?'No saved result matches that name.':'Nothing saved yet. Your checks appear here as you answer.');td.colSpan=6;if(!list.length){const a=el('a','btn main emptybtn','Check a stock');a.href='tool.html';td.append(el('br'),a)}tr.append(td);$('list').append(tr)}
}
$('q').oninput=draw;
$('pickfile').onclick=()=>$('imp').click();
$('exp').onclick=()=>{if(!list.length){$('bmsg').textContent='Nothing to back up yet.';return}const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(list,null,1)],{type:'application/json'}));a.download='stock-checker-backup-'+today()+'.json';a.click();URL.revokeObjectURL(a.href);$('bmsg').textContent='Backup saved to your Downloads folder.'};
$('imp').onchange=async e=>{try{const ok=clean(JSON.parse(await e.target.files[0].text()));if(!ok.length)throw 0;list=[...ok,...list.filter(m=>!ok.some(o=>o.id===m.id))].sort((a,b)=>b.at.localeCompare(a.at));keep(list);draw();$('bmsg').textContent=ok.length+' results restored.'}catch(x){$('bmsg').textContent='Could not read that file. Choose a backup .json file.'}e.target.value=''};
draw();
