// a short, step by step form: one step on screen, an icon for every question
const make=(tag,props={},...kids)=>{const e=document.createElement(tag);Object.entries(props).forEach(([k,v])=>k==='text'?e.textContent=v:e.setAttribute(k,v));e.append(...kids);return e};
const PATH={building:'M4 21V5l8-2v18M12 8h8v13M2 21h20M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2',chart:'M4 20V10M10 20V4M16 20v-7M22 20H2',wallet:'M3 7h16a2 2 0 012 2v10H3zM3 7V5h13v2M16 14h2',people:'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 4a4 4 0 010 7M18 15c3 1 4 3 4 6',tag:'M3 12V4h8l10 10-8 8zM8 8h.01',shield:'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4',
percent:'M19 5L5 19M7 5a2 2 0 100 4 2 2 0 000-4zM17 15a2 2 0 100 4 2 2 0 000-4z',factory:'M4 20V9l6 4V9l6 4V4h4v16z',scale:'M12 4v16M6 8h12M6 8l-3 6h6zM18 8l-3 6h6zM8 20h8',growth:'M3 17l6-6 4 4 8-9M15 6h6v6',coin:'M12 3a9 9 0 100 18 9 9 0 000-18zM9 8h7M9 11h7M10 8c5 0 5 6 0 6l5 4',plus:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8v8M8 12h8',cash:'M3 6h18v12H3zM12 9a3 3 0 100 6 3 3 0 000-6z',box:'M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10',lock:'M6 11h12v9H6zM9 11V8a3 3 0 016 0v3',gauge:'M4 18a8 8 0 1116 0M12 18l4-6',book:'M4 5h7v15H4zM13 5h7v15h-7z',layers:'M12 3l9 5-9 5-9-5zM3 14l9 5 9-5',doc:'M6 3h9l4 4v14H6zM9 12h7M9 16h7',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7zM12 9a3 3 0 100 6 3 3 0 000-6z',pulse:'M3 12h4l3-8 4 16 3-8h4',bank:'M3 9l9-5 9 5H3zM6 12v6M10 12v6M14 12v6M18 12v6M3 21h18',
down:'M6 9l6 6 6-6',case:'M4 8h16v12H4zM9 8V5h6v3M4 13h16',screen:'M3 5h18v11H3zM8 20h8M12 16v4',bolt:'M13 2L5 14h6l-1 8 9-13h-6z',gear:'M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',pass:'M5 12l5 5 9-10',warn:'M12 5v9M12 18h.01',fail:'M6 6l12 12M18 6L6 18',pen:'M4 20h4L19 9l-4-4L4 16zM14 6l4 4'};
const svg=n=>{const NS='http://www.w3.org/2000/svg',s=document.createElementNS(NS,'svg'),p=document.createElementNS(NS,'path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');s.setAttribute('class','i');p.setAttribute('d',PATH[n]);s.append(p);return s};
const SHORT_IN={roce:'ROCE %',roe:'ROE %',sales:'Growth %',profit:'Growth %',oi:'Other income ₹ Cr',pbt:'Profit before tax ₹ Cr',de:'Ratio',icov:'Times',cfo:'Cash flow ₹ Cr',np:'Net profit ₹ Cr',inv1:'Older days',inv2:'Latest days',prom:'Holding %',pledge:'Pledged %',pe:'Stock P/E',ipe:'Industry P/E',epsg:'Growth %',ev:'EV/EBITDA',pb:'P/B',price:'Price ₹'};
const box=(id,label)=>make('label',{},make('span',{class:'lt',text:label}),make('input',{id,inputmode:'decimal',placeholder:SHORT_IN[id]||label,title:label}));
const hidden=id=>make('input',{type:'hidden',id});
const YESNO=[['ok','No problem','pass'],['bad','Problem','fail']];
// one question: icon, short title and rule, tap an answer; typing the exact value is optional
function question({key,rule,title,help,icon,options,inputs=[],only,not,cls,body}){
 const q=make('div',{class:'q'+(cls?' '+cls:''),'data-rule':rule,role:'group','aria-label':title});
 if(only)q.dataset.only=only;if(not)q.dataset.not=not;
 q.append(make('div',{class:'qhead'},make('span',{class:'qico'},svg(icon)),make('span',{class:'qtext'},make('b',{text:title}),...(help?[make('small',{text:help})]:[])),make('span',{class:'state'})));
 const o=make('div',{class:'opts'}),seg=make('div',{class:'seg'});o.append(seg);
 options.forEach(([v,l,s])=>seg.append(make('button',{type:'button','data-for':key,'data-v':v,'data-s':typeof s==='string'?s:'','aria-pressed':'false'},l)));
 const f=body||(inputs.length?make('div',{class:'fields'},...inputs.map(x=>box(...x))):null);
 if(f){f.classList.add('exact');if(body||inputs.length>1)f.classList.add('multi')}
 q.append(o,hidden(key));if(f)q.append(f);return q}
const SHORT_L={icov:['4+ or no debt','1.5 to 4','Below 1.5'],roce:['15%+','Below 15%'],roe:['15%+','Below 15%'],pe:['Not above industry','Above industry','No profit'],oi:['30% or less','Above 30%'],cfo:['Close to profit','Less than half','Zero or negative'],inv:['Steady or lower','Up over 25%'],pledge:['No pledge','Up to 5%','Above 5%'],prom:['Above 50%','40–50%','25–40%','Below 25%']};
const R=(k,title,help,icon,inputs,more={})=>question({key:'c_'+k,rule:CHOICES[k][0],title,help,icon,options:CHOICES[k][1].map((x,i)=>[x[0],(SHORT_L[k]||[])[i]||x[1],x[2]]),inputs,...more});
const STEPS=[['building','Company'],['chart','Business'],['wallet','Money'],['people','Owners'],['tag','Price'],['shield','Safety']];
const step=(i,title,where,...kids)=>make('section',{class:'card step','data-step':i,'aria-labelledby':'title'+i},
 make('div',{class:'stephead'},make('span',{class:'qico big'},svg(STEPS[i][0])),make('span',{class:'qtext'},make('h2',{id:'title'+i,text:title}),make('small',{text:where}))),
 make('div',{class:'body'},...kids,make('div',{class:'wizard'},make('button',{type:'button','data-back':i-1,...(i?{}:{disabled:''})},'← Back'),make('button',{type:'button',class:'main','data-next':i+1},i===STEPS.length-1?'See result ↓':'Next →'))));
// sector: one card with an icon for each rule group; the hidden select keeps the value
const SECTORS=[['gen','General','case'],['it','IT / FMCG','screen'],['power','Power / infra','bolt'],['cyc','Metals / cyclical','gear'],['bank','Bank','bank']];
const sectors=make('select',{id:'sector',hidden:''});SECTORS.forEach(([v,l])=>sectors.append(make('option',{value:v,text:l})));
const picker=make('div',{class:'sectors',role:'group','aria-label':'Sector'},...SECTORS.map(([v,l,ic])=>make('button',{type:'button','data-sector':v,'aria-pressed':'false'},svg(ic),make('span',{text:l}))));
const company=make('div',{class:'combo'},
 make('label',{},'Company',make('input',{id:'name',role:'combobox','aria-expanded':'false','aria-controls':'sug','aria-autocomplete':'list',autocomplete:'off',spellcheck:'false',placeholder:'Name or symbol, for example INFY'})),
 make('ul',{id:'sug',role:'listbox',hidden:''}));
const eps=make('div',{class:'fields',id:'epsbox'});[1,2,3,4,5].forEach(i=>eps.append(make('label',{},make('span',{class:'lt',text:'EPS year '+i}),make('input',{class:'ey',id:'e'+i,inputmode:'decimal',placeholder:'Year '+i}))));
const years=make('div',{},make('small',{class:'help',text:'Oldest first'}),eps,hidden('eps'));
$('form').append(
 make('div',{class:'stepper',role:'group','aria-label':'Sections'},...STEPS.map(([ic,l],i)=>make('button',{type:'button','data-go':i},make('span',{class:'dot'},svg(ic)),make('span',{text:l}),make('span',{class:'mark'})))),
 step(0,'Pick a company','We pick the sector. Change it if it looks wrong.',company,
  make('div',{class:'sectorbox'},make('b',{text:'Sector'}),make('small',{id:'secmsg'}),picker,sectors),
  make('p',{class:'small',id:'coinfo',hidden:''}),
  make('details',{},make('summary',{text:'Date and price (optional)'}),make('div',{class:'fields'},make('label',{},'Date of the figures',make('input',{id:'date',type:'date'})),box('price','Price ₹'))),hidden('sym')),
 step(1,'Is the business good?','On Screener: top boxes and Profit & Loss',
  R('roce','ROCE','','factory',[['roce','ROCE %']],{not:'bank'}),
  R('roe','ROE','','percent',[['roe','ROE %']]),
  R('sales','Sales growth, 5 years','','growth',[['sales','Sales growth %']]),
  R('profit','Profit growth, 5 years','','coin',[['profit','Profit growth %']]),
  question({key:'epst',rule:'EPS rising',title:'Earnings per share (EPS)',help:'',icon:'chart',options:[['up','Rises every year','pass'],['down','Not every year','fail']],body:years}),
  R('oi','Other income','As a share of profit before tax','plus',[['oi','Other income ₹ Cr'],['pbt','Profit before tax ₹ Cr']])),
 step(2,'Are the finances healthy?','On Screener: Balance Sheet, Cash Flows and Ratios',
  R('de','Debt / Equity','','scale',[['de','Debt / Equity']],{not:'bank'}),
  R('icov','Interest cover','Operating profit divided by interest','coin',[['icov','Interest cover, times']],{not:'bank'}),
  R('cfo','Cash flow, 3 years','Compared with 3-year profit','cash',[['cfo','Cash flow ₹ Cr'],['np','Net profit ₹ Cr']],{not:'bank'}),
  R('inv','Inventory days','Latest compared with older','box',[['inv1','Older'],['inv2','Latest']],{not:'bank'}),
  question({key:'npa',rule:'NPA',title:'Bad loans (NPA)',help:'Level and trend',icon:'bank',options:YESNO,only:'bank'}),
  question({key:'roa',rule:'ROA and CASA',title:'ROA and CASA',help:'Returns and low-cost deposits',icon:'percent',options:YESNO,only:'bank'})),
 step(3,'Who owns it?','On Screener: Shareholding Pattern',
  make('label',{class:'tick'},make('input',{type:'checkbox',id:'noprom'}),'This company has no promoter (like ITC or L&T)'),
  R('prom','Promoter holding','','people',[['prom','Promoter holding %']],{cls:'pm'}),
  R('pledge','Pledged shares','','lock',[['pledge','Pledged %']],{cls:'pm'})),
 step(4,'Is the price fair?','On Screener: top boxes and Peer comparison',
  R('pe','P/E vs industry','','tag',[['pe','Stock P/E'],['ipe','Industry P/E']]),
  R('peg','PEG','P/E divided by EPS growth','gauge',[['epsg','EPS growth % per year']]),
  R('ev','EV / EBITDA','Lower is cheaper','layers',[['ev','EV / EBITDA']],{not:'bank'}),
  R('pb','Price / Book','','book',[['pb','P/B']],{only:'bank'})),
 step(5,'Any warning signs?','In the annual report and on NSE or BSE',
  question({key:'aud',rule:'Auditor',title:'Auditor remarks',help:'Serious remarks or resignation',icon:'doc',options:YESNO}),
  question({key:'asm',rule:'ASM / GSM',title:'Exchange watch list',help:'ASM / GSM',icon:'eye',options:YESNO}),
  question({key:'spike',rule:'Price spike',title:'Sudden price jump',help:'With no clear reason',icon:'pulse',options:YESNO})));
// one section on screen; the cards on top switch between them
function show(i,focus){i=Math.max(0,Math.min(STEPS.length-1,i));
 document.querySelectorAll('.step').forEach(s=>s.classList.toggle('on',+s.dataset.step===i));
 document.querySelectorAll('.stepper button').forEach(b=>+b.dataset.go===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
 if(focus){const top=document.querySelector('.stepper');if(top.getBoundingClientRect().top<70)top.scrollIntoView({block:'start'});
  const f=[...document.querySelectorAll('.step.on .body input:not([type=hidden]),.step.on .body select,.step.on .body .opts button,.step.on .body summary')].find(e=>e.getClientRects().length);if(f)f.focus({preventScroll:true})}}
