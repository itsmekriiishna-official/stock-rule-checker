// slow-changing figures are remembered per company in this browser.
// Prices, valuation ratios and warning signs change often, so they are never reused.
const FIGS=['sales','profit','roe','roce','de','icov','cfo','np','oi','pbt','inv1','inv2','prom','pledge','eps','epst','npa','roa'];
const FIGC=['sales','profit','roe','roce','de','icov','cfo','oi','inv','prom','pledge'].map(k=>'c_'+k);
const FIGKEY='src-figures';
const figures=()=>{try{return JSON.parse(localStorage.getItem(FIGKEY))||{}}catch(e){return{}}};
const niceDate=v=>{const t=new Date(v);return isNaN(t)?v:t.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})};
function saveFigures(){if(window.wiped)return;const d=read(),c=COMPANIES.find(x=>x[0]===d.sym);if(!c||d.name!==c[1])return;
 const keepD={};[...FIGS,...FIGC].forEach(i=>{if(d[i])keepD[i]=d[i]});if(d.noprom)keepD.noprom=true;if(!Object.keys(keepD).length)return;
 const all=figures(),was=all[d.sym];if(was&&JSON.stringify(was.d)===JSON.stringify(keepD))return;
 all[d.sym]={d:keepD,at:d.date||today()};try{localStorage.setItem(FIGKEY,JSON.stringify(all))}catch(e){}}
function recall(sym){const m=figures()[sym];if(!m)return false;
 [...FIGS,...FIGC].forEach(i=>{if(m.d[i]&&!$(i).value)$(i).value=m.d[i]});
 String(m.d.eps||'').split(',').map(x=>x.trim()).slice(-5).forEach((v,i)=>{if(!$('e'+(i+1)).value)$('e'+(i+1)).value=v});
 if(m.d.noprom)$('noprom').checked=true;
 $('date').value=m.at;render();
 const old_=age(m.at)>90;$('figmsg').textContent='Filled from your figures of '+niceDate(m.at)+'.'+(old_?' That is over 3 months old. Check for newer results.':'');return true}

(()=>{const m=el('p','small');m.id='figmsg';m.setAttribute('role','status');$('name').closest('.combo').after(m);
 let t;const later=()=>{clearTimeout(t);t=setTimeout(()=>{if(document.activeElement!==$('name'))saveFigures()},60)};
 ['input','click','focusout'].forEach(e=>$('form').addEventListener(e,later));
 $('clear').addEventListener('click',()=>m.textContent='');
})();
