// light / dark: follows the device until you press the button; the choice is remembered
(()=>{const root=document.documentElement,sys=matchMedia('(prefers-color-scheme: dark)');
 let saved='';try{saved=localStorage.getItem('src-theme')||''}catch(e){}
 if(saved==='light'||saved==='dark')root.dataset.theme=saved;
 const now=()=>root.dataset.theme||(sys.matches?'dark':'light');
 const SUN='M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19',MOON='M20 14.5A8.5 8.5 0 019.5 4 8.5 8.5 0 1020 14.5z';
 addEventListener('DOMContentLoaded',()=>{const bar=document.querySelector('nav .wrap');if(!bar)return;
  const b=document.createElement('button'),NS='http://www.w3.org/2000/svg',s=document.createElementNS(NS,'svg'),p=document.createElementNS(NS,'path');
  b.type='button';b.id='theme';s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.append(p);b.append(s);bar.append(b);
  const draw=()=>{const dark=now()==='dark',t='Switch to '+(dark?'light':'dark')+' mode';p.setAttribute('d',dark?SUN:MOON);b.setAttribute('aria-label',t);b.title=t};
  b.onclick=()=>{const t=now()==='dark'?'light':'dark';root.dataset.theme=t;try{localStorage.setItem('src-theme',t)}catch(e){}draw()};
  sys.addEventListener('change',draw);draw()})})();

// keyboard users can jump past the menu
addEventListener('DOMContentLoaded',()=>{const m=document.querySelector('main');if(!m)return;m.id=m.id||'main';m.tabIndex=-1;
 const a=document.createElement('a');a.className='skip';a.href='#'+m.id;a.textContent='Skip to content';a.onclick=e=>{e.preventDefault();m.focus();m.scrollIntoView()};document.body.prepend(a)});
