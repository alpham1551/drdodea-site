// The desktop: windows, taskbar, menu, folder. Words come from words.js, icons from icons.js.
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)],esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const el=h=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstChild},touch=matchMedia('(pointer:coarse)').matches,small=()=>matchMedia('(max-width:700px),(pointer:coarse) and (max-height:500px)').matches; // a phone, upright or on its side: the same rule stands in style.css
const BASE=document.documentElement.dataset.experiences,APPS=Object.entries(WORDS.experiences).map(([id,a])=>({id,t:a.name,k:(a.name+' '+a.find).toLowerCase(),ic:I[id]||I.pic})).sort((a,b)=>a.t.localeCompare(b.t,'en',{numeric:true}));
document.title=WORDS.tab;
const stage=$('#stage');stage.innerHTML=`<div class="desk"><div class="icons"></div></div><div class="menu" role="menu" hidden><div class="side"><i>${esc(WORDS.menuTitle)}</i></div><div class="items"><div class="ls"></div><div class="sep"></div><label class="sr"><span>${esc(WORDS.search)}</span><input class="in" type="text" autocomplete="off" spellcheck="false" enterkeyhint="go"></label></div></div><div class="task"><button class="btn start" aria-haspopup="menu" aria-expanded="false">${I.ad}<span>${esc(WORDS.button)}</span></button><div class="tasks"></div><div class="clock"></div></div>`;
const desk=$('.desk'),tasks=$('.tasks'),start=$('.start'),menu=$('.menu'),box=$('.menu input'),ls=$('.ls'),wins=new Map;let z=10,running=null;

// ---------- clock
const tick=()=>$('.clock').textContent=new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});tick();setInterval(tick,1000);

// ---------- windows
const shown=()=>[...wins.values()].filter(o=>!o.el.classList.contains('min')).sort((a,b)=>b.el.style.zIndex-a.el.style.zIndex);
function focus(w){for(const o of wins.values()){o.el.classList.toggle('act',o===w);o.tb.classList.toggle('on',o===w)}if(w){w.el.classList.remove('min');w.el.style.zIndex=++z}}
function close(id){const w=wins.get(id);if(!w)return;w.el.remove();w.tb.remove();wins.delete(id);if(running===id)running=null;focus(shown()[0])}
// lock = an experience: always fills the screen, only X works
function open({id,t,ic,html,w=0,h=0,menu:m,stat,lock}){
 if(wins.has(id)){focus(wins.get(id));return wins.get(id)}
 const W=desk.clientWidth,H=desk.clientHeight;w=Math.min(w,W-8);h=Math.min(h,H-8);
 const e=el(`<section class="win ${lock?'lock':''}" role="dialog" aria-label="${esc(t)}"><div class="bar">${ic}<b>${esc(t)}</b><button class="btn" data-a="min" aria-label="Minimize" ${lock?'aria-disabled="true" tabindex="-1"':''}>${I.mn}</button><button class="btn" data-a="max" aria-label="Maximize" ${lock?'aria-disabled="true" tabindex="-1"':''}>${I.mx}</button><button class="btn" data-a="x" aria-label="Close">${I.x}</button></div>${m?`<div class="mb" aria-hidden="true">${m.map(q=>`<span><u>${esc(q[0]||'')}</u>${esc(q.slice(1))}</span>`).join('')}</div>`:''}<div class="body in">${html}</div>${stat?`<div class="stat">${stat.map(q=>`<span>${esc(q)}</span>`).join('')}</div>`:''}<i class="grip"></i></section>`);
 const bar=$('.bar',e),tb=el(`<button class="btn">${ic}<span>${esc(t)}</span></button>`),o={id,el:e,tb,body:$('.body',e)};
 Object.assign(e.style,{width:w+'px',height:h+'px',left:Math.round(Math.max(4,Math.min(W*.3,W-w-4)))+'px',top:Math.round(Math.max(4,Math.min(H*.08,H-h-4)))+'px'});desk.append(e);tasks.append(tb);wins.set(id,o);
 let back='';const full=()=>{const on=e.classList.toggle('max'),q=e.style.zIndex;if(on){back=e.style.cssText;Object.assign(e.style,{left:0,top:0,width:'100%',height:'100%'})}else{e.style.cssText=back;e.style.zIndex=q}},min=()=>{e.classList.add('min');focus(shown()[0])};
 tb.onclick=()=>!lock&&e.classList.contains('act')?min():focus(o);
 e.addEventListener('pointerdown',()=>{menuOff();focus(o)});
 bar.onclick=v=>{const a=v.target.closest('button')?.dataset.a;if(a==='x')close(id);else if(!lock&&a==='min')min();else if(!lock&&a==='max')full()};
 bar.ondblclick=v=>{if(!lock&&!v.target.closest('button'))full()};
 const drag=(g,move)=>g.addEventListener('pointerdown',v=>{if(v.target.closest('button')||e.classList.contains('max'))return;g.setPointerCapture(v.pointerId);const s={x:e.offsetLeft,y:e.offsetTop,w:e.offsetWidth,h:e.offsetHeight},m=q=>move(q.clientX-v.clientX,q.clientY-v.clientY,s),up=()=>g.removeEventListener('pointermove',m);g.addEventListener('pointermove',m);g.addEventListener('pointerup',up,{once:true});g.addEventListener('pointercancel',up,{once:true})});
 drag(bar,(x,y,s)=>{e.style.left=Math.max(60-s.w,Math.min(desk.clientWidth-60,s.x+x))+'px';e.style.top=Math.max(0,Math.min(desk.clientHeight-24,s.y+y))+'px'});
 drag($('.grip',e),(x,y,s)=>{e.style.width=Math.max(240,s.w+x)+'px';e.style.height=Math.max(140,s.h+y)+'px'});
 if(lock||small())full();focus(o);return o}

// ---------- one experience at a time. Closing removes its page, which also stops sound, camera and microphone
function launch(a){
 menuOff();if(running===a.id)return focus(wins.get(a.id));if(running)close(running);running=a.id;
 const w=open({id:a.id,t:a.t,ic:a.ic,lock:true,html:`<div class="wait">${esc(WORDS.loading)}</div>`}),f=el(`<iframe title="${esc(a.t)}" allow="${a.src?'autoplay; encrypted-media; fullscreen':'camera; microphone; autoplay; fullscreen'}" referrerpolicy="strict-origin-when-cross-origin"></iframe>`);
 f.onload=()=>{$('.wait',w.body)?.remove();f.focus();const d=f.contentDocument;if(!d)return;
  d.addEventListener('pointerdown',()=>{menuOff();focus(w)},true);
  d.addEventListener('click',v=>{const l=v.target.closest?.('a[href]');if(!l)return;const h=l.getAttribute('href');if(h==='/'){v.preventDefault();close(a.id)}else if(/^https?:/.test(h)){v.preventDefault();window.open(h,'_blank','noopener')}},true)};
 f.src=a.src||`${BASE}${a.id}/`;w.body.append(f)}

// ---------- secrets: looks like a text file, plays a video from YouTube. Nothing is loaded from YouTube before it is opened
const secrets=()=>launch({id:'secrets',t:WORDS.secretsTitle,ic:I.doc,src:`https://www.youtube-nocookie.com/embed/${encodeURIComponent(WORDS.secretsVideo)}?autoplay=1&playsinline=1&rel=0`});
addEventListener('blur',menuOff);

// ---------- posters: posters/list.json is written by publish.py from the posters folder
const named=f=>{const s=f.replace(/^\d+-/,'').replace(/-/g,' ');return WORDS.posters[f]||s[0].toUpperCase()+s.slice(1)};
const load=()=>fetch('posters/list.json').then(r=>{if(!r.ok)throw r;return r.json()}).then(l=>l.map(f=>({f,t:named(f)})).sort((a,b)=>a.t.localeCompare(b.t,'en',{numeric:true})));
const icon=(pic,t,go)=>{const b=el(`<button class="ic">${pic}<span>${esc(t)}</span></button>`);b.onclick=()=>{$$('.sel',b.parentNode).forEach(q=>q.classList.remove('sel'));b.classList.add('sel');if(touch)go()};b.ondblclick=()=>{if(!touch)go()};b.onkeydown=v=>{if(v.key==='Enter'){v.preventDefault();go()}};return b};
// an even width keeps the pixel letters sharp when centred
const even=e=>$$('.ic span',e).forEach(s=>{s.style.width='';if(s.offsetHeight<30)s.style.width=2*Math.ceil(s.getBoundingClientRect().width/2)+'px'});
function poster(p){const w=open({id:'poster '+p.f,t:p.t,ic:I.pic,w:Math.min(620,desk.clientWidth*.6),h:desk.clientHeight*.94,html:`<img src="posters/${p.f}.webp" alt="${esc(p.t)}">`});w.body.classList.add('poster','fit');w.body.onclick=()=>w.body.classList.toggle('fit')}
async function folder(){
 if(wins.has('posters'))return focus(wins.get('posters'));
 const w=open({id:'posters',t:WORDS.postersTitle,ic:I.folder,w:690,h:640,menu:WORDS.postersMenu,stat:['',''],html:'<div class="files"></div>'}),files=$('.files',w.body);
 try{const l=await load();for(const p of l)files.append(icon(`<img src="posters/${p.f}-small.webp" alt="">`,p.t,()=>poster(p)));$('.stat span',w.el).textContent=WORDS.postersCount.replace('{n}',l.length);even(files)}
 catch{files.append(el(`<div class="none">${esc(WORDS.postersError)}</div>`))}}

// ---------- instructions
const guide=()=>open({id:'instructions',t:WORDS.instructionsTitle,ic:I.doc,w:560,h:490,menu:WORDS.instructionsMenu,stat:WORDS.instructionsBar,html:`<div class="pad"><h1>${esc(WORDS.heading)}</h1><p>${esc(WORDS.intro)}</p><ol>${WORDS.steps.map(s=>`<li><b>${esc(s.bold)}</b> ${esc(s.text)}</li>`).join('')}</ol><p>${esc(WORDS.outro)}</p></div>`});

// ---------- menu and search
function list(){const q=box.value.trim().toLowerCase(),r=APPS.filter(a=>a.k.includes(q));ls.innerHTML='';for(const a of r){const b=el(`<button class="mi" role="menuitem">${a.ic}<span>${esc(a.t)}</span></button>`);b.onclick=()=>launch(a);ls.append(b)}if(!r.length)ls.append(el(`<div class="none">${esc(WORDS.nothingFound)}</div>`))}
function menuOff(){menu.hidden=true;start.classList.remove('on');start.setAttribute('aria-expanded','false')}
function menuOn(){menu.hidden=false;start.classList.add('on');start.setAttribute('aria-expanded','true');box.value='';list();if(touch)ls.firstChild.focus();else box.focus({preventScroll:true})}
start.onclick=()=>menu.hidden?menuOn():menuOff();box.oninput=list;
menu.onkeydown=v=>{const m=$$('.mi',menu),i=m.indexOf(document.activeElement);if(v.key==='Escape'){menuOff();start.focus()}else if(/^Arrow(Up|Down)$/.test(v.key)&&m.length){v.preventDefault();const up=v.key==='ArrowUp';m[i<0?(up?m.length-1:0):(i+(up?-1:1)+m.length)%m.length].focus()}else if(v.key==='Enter'&&document.activeElement===box){v.preventDefault();$('.mi',menu)?.click()}};
desk.addEventListener('pointerdown',v=>{if(v.target===desk||v.target.classList.contains('icons')){menuOff();focus();$$('.icons .sel').forEach(q=>q.classList.remove('sel'))}});

$('.icons').append(icon(I.folder,WORDS.postersIcon,folder),icon(I.doc,WORDS.secretsIcon,secrets),...APPS.map(a=>icon(a.ic,a.t,()=>launch(a))));
// phones and tablets: every icon is on the screen, on any size. Upright 3 columns, on its side 3 rows, so 15 icons are 3 x 5 or 5 x 3.
// The pictures grow and shrink with the screen. One margin for all four sides, measured on what the eye sees: the frames of the pictures and the letters of the last title
const letters=b=>{const g=document.createRange();g.selectNodeContents($('span',b));return Math.max(...[...g.getClientRects()].map(c=>c.width))}; // width of the longest line of a title
function arrange(){
 const box=$('.icons'),l=[...box.children],W=desk.clientWidth,H=desk.clientHeight,on=touch||small();box.classList.toggle('fit',on);if(!on){box.removeAttribute('style');even(desk);return}
 const wide=W>H,many=Math.max(2,Math.ceil(l.length/3)),cols=wide?many:3,rows=wide?3:many;
 box.style.cssText=`--t:${Math.floor(Math.min(wide?200:100,W/cols-2))}px`;even(desk);
 const h=l.map(b=>$('span',b).offsetHeight),T=Math.max(...h),last=Math.max(...h.filter((_,i)=>i%rows===rows-1||rows>l.length)),least=Math.max(10,Math.min(W,H)*.045);
 const rim=5/96; // the empty edge inside every picture. Between picture and title 5, under the letters 4, between two rows at least 3
 const p=Math.floor(Math.max(36,Math.min(192,W/cols*.732,(H-2*least-(rows-1)*(T+8)-last-1)/(rows-rim)))),R=p*rim,foot=p-R+1+last;
 // on a low screen the pictures are small and a title can be wider than its picture: then the side margin counts from the title
 const side=Math.max(p-2*R,...l.filter((_,i)=>i<rows||i>=rows*(cols-1)).map(letters)),m=Math.min((W-cols*side)/(cols+1),(H-foot-(rows-1)*(p+T+8))/2),x=m+(side-p)/2,gap=(W-2*x-cols*p)/(cols-1);
 box.style.cssText+=`;--p:${p}px;padding:${m-R}px ${x}px;column-gap:${gap}px;grid-template-rows:repeat(${rows},${(H-2*m-foot)/(rows-1)}px)`}
addEventListener('resize',arrange);
document.fonts.load('14px D14').finally(arrange);guide();
