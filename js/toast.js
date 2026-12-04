// shows the short status messages as a toast and clears it after a few seconds
(()=>{['msg','bmsg'].forEach(id=>{const e=document.getElementById(id);if(!e)return;let t;
 new MutationObserver(()=>{clearTimeout(t);const on=!!e.textContent.trim();e.classList.remove('toast');if(!on)return;void e.offsetWidth;e.classList.add('toast');t=setTimeout(()=>{e.textContent='';e.classList.remove('toast')},4000)}).observe(e,{childList:true})})})();
