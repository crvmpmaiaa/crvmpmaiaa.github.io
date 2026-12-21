const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const header=$('header'), burger=$('.burger'), order=$('#order');
function toggleNav(open){
 header.classList.toggle('expanded',open);
 burger.setAttribute('aria-expanded',open);
}
burger.onclick=()=>toggleNav(!header.classList.contains('expanded'));
document.addEventListener('click',e=>{if(!burger.contains(e.target))toggleNav(false)});
header.addEventListener('focusout',e=>{if(!header.contains(e.relatedTarget))toggleNav(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('expanded')){toggleNav(false);burger.focus()}});
const day=new Intl.DateTimeFormat('en-GB',{weekday:'long',timeZone:'Europe/London'});
all('[data-order]').forEach(b=>b.onclick=()=>{
 const weekday=day.format(new Date());
 $('.hours').textContent=weekday+' hours · 1 pm to '+(weekday==='Monday'?'9:30':weekday==='Sunday'?'9':'10')+' pm';
 order.showModal();
});
order.addEventListener('click',e=>{
 const r=order.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)order.close();
});
const menus=all('.lists section'), cats=$('.menu-categories');
function category(i){
 menus.forEach((m,j)=>{m.hidden=i!==j;cats.children[j].setAttribute('aria-pressed',j===i)});
}
menus.forEach((m,i)=>{
 const b=document.createElement('button'), h=m.querySelector('h3');
 b.textContent=h.textContent;h.hidden=true;b.onclick=()=>category(i);cats.append(b);
});
category(0);
const plates=all('.plate img'),tabs=all('.tabs button'), names=['Jhol Momos','Chicken Momos','Chicken Curry and Rice'];
const desc=[$('.dish p').textContent,'Start with a classic. Chicken wrapped in soft dough, with a dip for each bite.','Tender chicken in a rich, spiced curry. Mix the rice into the sauce to catch every last drop.'];
let pick=0;
function selectDish(n){
 pick=(n+plates.length)%plates.length;
 plates.forEach((img,i)=>{
  img.classList.toggle('current',i===pick);img.setAttribute('aria-hidden',i!==pick);
  tabs[i].setAttribute('aria-pressed',i===pick);
 });
 $('.dish h2').textContent=names[pick];
 $('.dish p').textContent=desc[pick];
 $('.dish strong').textContent=all('.lists li').find(li=>li.firstChild.textContent===names[pick]).lastChild.textContent;
}
tabs.forEach((t,i)=>t.onclick=()=>selectDish(i));
$('.prev').onclick=()=>selectDish(pick-1);
$('.next').onclick=()=>selectDish(pick+1);
let startX;
$('.plate').onpointerdown=e=>{startX=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)};
$('.plate').ondragstart=e=>e.preventDefault();
$('.plate').onpointerup=e=>{if(Math.abs(startX-e.clientX)>36)selectDish(pick+Math.sign(startX-e.clientX))};
$('#picks').onkeydown=e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
  selectDish(pick+(e.key==='ArrowRight'?1:-1));tabs[pick].focus({preventScroll:true});
 }
};
selectDish(0);

const reduce=matchMedia('(prefers-reduced-motion: reduce)'),poster=$('.poster'),intro=$('.intro'),parcel=$('.parcel'), plate=$('.plate');
const picks=$('#picks'), sky=$('h1'), copy=$('.hero-copy'), valley=$('.mountains'), shadow=$('.shadow');
let updateMomo=()=>{}, stage=1, width, height, size, centre, plateX, plateY, mx=0,my=0;
const desktop=[
 [0,-.274,-.019,.137,-14],[1,.27,-.045,.118,28],[2,-.207,.119,.068,-12],
 [3,.195,.124,.065,-24],[1,-.367,.105,.065,-46],[0,.372,.065,.086,106],
 [3,-.397,-.071,.044,34],[2,.415,-.1,.052,-75]
];
const mobile=[
 [0,-.378,-.101,.197,-12],[1,.37,-.09,.193,18],[2,-.342,.115,.127,-5],
 [3,.344,.104,.123,-20],[1,-.432,.026,.125,-40],[0,.44,.015,.119,119],
 [3,-.24,-.131,.082,12],[2,.19,-.134,.097,-43]
];
const parts=desktop.map(([id],i)=>{
 const el=document.createElement('i');
 el.style.setProperty('--corner',((id%2)*100)+'% '+(id>1?100:0)+'%');
 el.style.setProperty('--period',2.7+i*.19+'s');el.style.setProperty('--delay',-i*.63+'s');
 $('.garnish').append(el);return el;
});
const smooth=(a,b,x)=>{const s=Math.min(1,Math.max(0,(x-a)/(b-a)));return s*s*(3-2*s)};
let scheduled=false;
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(draw)}}
function resize(){
 width=poster.clientWidth;height=poster.clientHeight;stage=intro.clientHeight-height;size=parcel.clientWidth;centre=parcel.offsetTop;
 plateX=plate.offsetLeft+plate.offsetWidth*.51-width/2;
 plateY=plate.offsetTop+plate.offsetHeight*.50-centre;
 schedule();
}
// Focusing a control by keyboard should reveal its whole section.
picks.addEventListener('focusin',()=>{
 if(!reduce.matches&&scrollY<stage-1)picks.scrollIntoView({behavior:'instant'});
});
function draw(){
 scheduled=false;
 const p=reduce.matches||!stage||intro.classList.contains("still")?0:Math.min(1,Math.max(0,scrollY/stage));
 header.classList.toggle('solid',scrollY>35);
 const hidden=p>=.999;
 poster.style.visibility=hidden?'hidden':'visible';
 if(hidden||reduce.matches||!stage){
  plate.style.transform='';plate.style.opacity='';
  picks.style.removeProperty('--enter');
  if(hidden)return;
 }
 const exit=smooth(.69,.97,p), zoom=smooth(0,.48,p), open=zoom-smooth(.54,.72,p), clear=smooth(.02,.33,p);
 const reveal=smooth(.65,.81,p);
 if(stage&&!reduce.matches)plate.style.opacity=smooth(.755,.874,p);
 poster.style.backgroundColor='rgba(255,243,217,'+(1-reveal)+')';
 copy.inert=clear>.9;
 if(stage&&!reduce.matches)picks.style.setProperty('--enter',smooth(.87,1,p));
 poster.style.pointerEvents=exit>.65?'none':'';
 sky.style.transform='translate(-50%,'+(-clear*58)+'%) scale('+(1+clear*.22)+')';
 sky.style.opacity=1-clear;copy.style.opacity=1-clear;
 copy.style.transform='translateY('+(clear*55)+'px)';
 valley.style.opacity=1-smooth(.58,.76,p);
 valley.style.transform='scale('+(1+.28*zoom)+') translateY('+(zoom*36)+'%)';
 shadow.style.opacity=1-zoom;
 // Bring the plate beneath the folded momo, landing it in the centre of the bowl.
 const travel=smooth(.73,1,p), dx=travel*plateX;
 const dy=open*size*.086 + exit*(plateY+stage*(1-p)) - .09*height*Math.sin(exit*Math.PI);
 parcel.style.opacity=1-smooth(.848,.941,p);
 parcel.style.transform='translate(-50%,-50%) translate('+dx+'px,'+dy+'px) scale('+(1+.21*zoom-.94*exit)+')';
 updateMomo(open,3.6*p);
 if(stage&&!reduce.matches)plate.style.transform='translateX('+(dx-plateX)+'px) rotate('+((1-exit)*-18)+'deg) scale('+(1+(1-travel)*.29)+')';
 const narrow=width<721||width/height<=.8;
 parts.forEach((el,i)=>{
  const [,x,y,s,r]=(narrow?mobile:desktop)[i];
  const t=smooth(.04+.022*i,.42+.035*i,p), fly=Math.sin(t*Math.PI), depth=i%2===0?1:-.7;
  const dx=x*width*(1-t)+depth*(mx*(1-t)*18+fly*.11*width);
  const dy=y*height*(1-t)-size*(.51*fly+.11*t)+my*depth*14*(1-t);
  el.style.width=Math.min(s*width,.26*height)+'px';
  el.style.transform='translate(-50%,-50%) translate('+dx+'px,'+dy+'px) rotate('+(r+t*270*depth)+'deg) scale('+(1-smooth(.68,1,t))+')';
 });
}
window.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||reduce.matches||scrollY>stage)return;
 mx=e.clientX/width-.5;my=e.clientY/height-.5;schedule();
});
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',resize);
const observer=new ResizeObserver(resize);
observer.observe(intro);observer.observe(plate);
reduce.addEventListener('change',resize);
resize();
import('./momo.js').then(m=>{updateMomo=m.start(parcel,reduce);resize()}).catch(err=>{
 console.warn('Using the plated momo fallback.',err);
 intro.classList.add('still');
 resize();
 parcel.removeAttribute('tabindex');parcel.setAttribute('aria-label','A plate of momos');
});

// Reuse menu names and prices so the enlarged restaurant photos stay in sync.
const viewer=$('#viewer'), full=$('.full-photo');
const priceByName=new Map(all('.lists li').map(li=>[li.firstChild.textContent,li.lastChild.textContent]));
let photos=[],currentPhoto=0;
function showPhoto(index){
 currentPhoto=(index+photos.length)%photos.length;
 const link=photos[currentPhoto], {group,caption}=link.dataset;
 full.src=link.href;
 full.alt=link.querySelector('img').alt;
 $('#caption').textContent=caption;
 const detail=group==='menu'?priceByName.get(caption):group==='takeaway'?'Takeaway':'';
 $('.photo-meta').textContent=[detail,(currentPhoto+1)+' / '+photos.length].filter(Boolean).join('  ·  ');
}
function openPhoto(link){
 photos=all('.photo').filter(a=>a.dataset.group===link.dataset.group);
 showPhoto(photos.indexOf(link));
 viewer.showModal();
}
all('.photo').forEach(link=>{
 link.setAttribute('aria-haspopup','dialog');
 link.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();openPhoto(link);
 });
});
for(const row of all('.lists li')){
 const label=row.firstChild;
 const link=all('.photo-strip .photo').find(a=>a.dataset.caption===label.textContent);
 if(!link)continue;
 const button=document.createElement('button');
 button.className='dish-photo';
 button.setAttribute('aria-label',link.getAttribute('aria-label'));
 button.setAttribute('aria-haspopup','dialog');
 button.innerHTML='<svg aria-hidden="true"><use href="#camera"/></svg>';
 button.prepend(label.textContent);label.replaceChildren(button);
 button.onclick=()=>openPhoto(link);
}
$('.back').onclick=()=>showPhoto(currentPhoto-1);
$('.forward').onclick=()=>showPhoto(currentPhoto+1);
viewer.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft')showPhoto(currentPhoto-1);
 if(e.key==='ArrowRight')showPhoto(currentPhoto+1);
});
viewer.addEventListener('click',e=>{
 if(e.target===viewer)viewer.close();
});
let photoStart;
full.ondragstart=e=>e.preventDefault();
full.onpointerdown=e=>{photoStart=e.clientX;full.setPointerCapture(e.pointerId)};
full.onpointerup=e=>{
 const distance=photoStart-e.clientX;
 if(Math.abs(distance)>40)showPhoto(currentPhoto+Math.sign(distance));
};
