// one place to wipe everything entered or selected; the theme and your agreement to the terms stay
(()=>{const slot=document.getElementById('resetslot');if(!slot)return;
 const make=(t,c,x)=>{const e=document.createElement(t);e.className=c;if(x)e.textContent=x;return e};
 const b=make('button','reset','Reset all my data');b.type='button';b.id='resetall';
 const m=make('p','small mute');m.id='resetmsg';m.setAttribute('role','status');
 try{if(sessionStorage.getItem('src-reset')){sessionStorage.removeItem('src-reset');m.textContent='All your data was reset.'}}catch(e){}
 b.onclick=()=>{if(!confirm('Reset all your data?\n\nThis deletes History, your unfinished check, remembered company figures, sector changes and the buy plan. You cannot undo this. To keep a copy, use "Download backup" first.'))return;
  window.wiped=true;
  try{['src-history','src-saved','src-draft','src-figures','src-plan','src-sectors'].forEach(k=>localStorage.removeItem(k));sessionStorage.setItem('src-reset','1')}catch(e){m.textContent='Could not reset. Your browser blocked storage.';return}
  history.replaceState(null,'',location.pathname);location.reload()};
 slot.replaceWith(b);b.closest('.toolbar').after(m)})();
