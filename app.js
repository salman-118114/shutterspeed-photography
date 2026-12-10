(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
/* nav + reveal */
const nav=$('#nav');addEventListener('scroll',()=>nav.classList.toggle('solid',scrollY>60),{passive:true});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
$$('.reveal').forEach(el=>io.observe(el));

/* gallery */
const PHOTOS=[
 ['wed-bride','Weddings','Muhurtham glow'],
 ['pre-ladakh','Pre-Wedding','Ladakh'],
 ['editorial-bridal','Editorial','Bridal editorial'],
 ['wed-garland','Weddings','Garlands'],
 ['maternity','Maternity','Becoming'],
 ['pre-beach','Pre-Wedding','Beach & fog'],
 ['kids','Kids','Little stories'],
 ['wed-thalambralu','Weddings','Thalambralu'],
 ['pre-heritage','Pre-Wedding','Heritage'],
 ['editorial-jewel','Editorial','Jewellery'],
];
const gal=$('#gallery');let cur=[];
function render(f){
  cur=PHOTOS.filter(p=>f==='all'||p[1]===f);
  gal.innerHTML=cur.map((p,i)=>`<figure class="g" data-i="${i}" data-c="${p[1]} · ${p[2]}" style="animation-delay:${i*60}ms"><img src="img/${p[0]}.jpg" alt="${p[1]} — ${p[2]} (sample image)" loading="lazy"></figure>`).join('');
}
render('all');
$('#filters').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;$$('.chip').forEach(c=>c.classList.toggle('on',c===b));render(b.dataset.f)});
/* lightbox */
const lb=$('#lb'),lbI=$('#lbImg'),lbC=$('#lbCap');let li=0;
function show(i){li=(i+cur.length)%cur.length;const p=cur[li];lbI.src='img/'+p[0]+'.jpg';lbI.alt=p[2];lbC.textContent=p[1]+' · '+p[2];lb.classList.add('on');document.body.style.overflow='hidden'}
function hide(){lb.classList.remove('on');document.body.style.overflow=''}
gal.addEventListener('click',e=>{const g=e.target.closest('.g');if(g)show(+g.dataset.i)});
$('.lb-x').onclick=hide;$('.lb-p').onclick=()=>show(li-1);$('.lb-n').onclick=()=>show(li+1);
lb.addEventListener('click',e=>{if(e.target===lb)hide()});
addEventListener('keydown',e=>{if(!lb.classList.contains('on'))return;if(e.key==='Escape')hide();if(e.key==='ArrowRight')show(li+1);if(e.key==='ArrowLeft')show(li-1)});
let tx=0;lb.addEventListener('touchstart',e=>tx=e.touches[0].clientX,{passive:true});lb.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)show(li+(d<0?1:-1))});

/* video facade */
const v=$('#video');v.addEventListener('click',()=>{v.innerHTML=`<iframe src="https://www.youtube.com/embed/${v.dataset.id}?autoplay=1&rel=0" title="Ajay & Roshitha Pre-Wedding Ladakh" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;fullscreen" allowfullscreen></iframe>`},{once:true});

/* instagram strip */
$('#igGrid').innerHTML=['wed-bride','pre-beach','editorial-bridal','maternity','wed-garland','pre-ladakh'].map(n=>`<a href="https://www.instagram.com/shutterspeed_photograhy/" target="_blank" rel="noopener" aria-label="Open Instagram"><img src="img/${n}.jpg" alt="" loading="lazy"></a>`).join('');

/* booking */
const EVENTS=[['Wedding','💍'],['Pre-Wedding','🌄'],['Wedding + Pre-Wedding Combo','✨'],['Maternity / Portraits','🤍'],['Post-Wedding','🌅'],['Kids / Other','🎀']];
const CITIES=['Vizag','Hyderabad','Vijayawada','Other'];
const S={ev:'',date:null,city:'',name:'',phone:''};let step=1,M=new Date();M.setDate(1);
const today=new Date();today.setHours(0,0,0,0);
const key=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
// sample "booked" dates — deterministic, shown as mock data only
function booked(d){const n=d.getDate()+d.getMonth()*31;const we=d.getDay()===0||d.getDay()===6;return (n*7+d.getMonth()*3)%11===0||(we&&(n*5)%7===1)}
$('#optEvent').innerHTML=EVENTS.map(e=>`<button type="button" class="opt" data-v="${e[0]}"><span class="ic">${e[1]}</span>${e[0]}</button>`).join('');
$('#optCity').innerHTML=CITIES.map(c=>`<button type="button" class="opt" data-v="${c}">${c}</button>`).join('');
$('#steps').innerHTML='<i></i><i></i><i></i><i></i><i></i>';
const pick=(box,k)=>box.addEventListener('click',e=>{const b=e.target.closest('.opt');if(!b)return;$$('#'+box.id+' .opt').forEach(o=>o.classList.toggle('on',o===b));S[k]=b.dataset.v});
pick($('#optEvent'),'ev');pick($('#optCity'),'city');
$$('[data-pick]').forEach(a=>a.addEventListener('click',()=>{S.ev=a.dataset.pick;$$('#optEvent .opt').forEach(o=>o.classList.toggle('on',o.dataset.v===S.ev));go(2)}));
function cal(){
  $('#monthLbl').textContent=M.toLocaleString('en-IN',{month:'long',year:'numeric'});
  const first=M.getDay(),days=new Date(M.getFullYear(),M.getMonth()+1,0).getDate();let h='';
  for(let i=0;i<first;i++)h+='<span class="day empty"></span>';
  for(let d=1;d<=days;d++){const dt=new Date(M.getFullYear(),M.getMonth(),d);let c='free';
    if(dt<=today)c='past';else if(booked(dt))c='booked';
    if(S.date&&key(S.date)===key(dt))c+=' sel';
    h+=`<button type="button" class="day ${c}" data-d="${key(dt)}" ${c.includes('free')||c.includes('sel')?'':'disabled'} aria-label="${dt.toDateString()} ${c.includes('booked')?'booked':''}">${d}</button>`}
  $('#calG').innerHTML=h;
}
$('#calG').addEventListener('click',e=>{const b=e.target.closest('.day');if(!b||b.disabled)return;const [y,m,d]=b.dataset.d.split('-').map(Number);S.date=new Date(y,m-1,d);cal();$('#err2').textContent=''});
$('#prevM').onclick=()=>{const p=new Date(M.getFullYear(),M.getMonth()-1,1);if(p>=new Date(today.getFullYear(),today.getMonth(),1)){M=p;cal()}};
$('#nextM').onclick=()=>{M=new Date(M.getFullYear(),M.getMonth()+1,1);cal()};
const fmt=d=>d.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
function sum(){return `<div><span>Occasion</span><b>${S.ev}</b></div><div><span>Date</span><b>${fmt(S.date)}</b></div><div><span>City</span><b>${S.city}</b></div><div><span>Name</span><b>${S.name}</b></div><div><span>Phone</span><b>${S.phone}</b></div><div><span>Advance</span><b>₹ — (set by studio)</b></div>`}
function go(n){
  step=n;$$('.step').forEach(s=>s.classList.toggle('on',+s.dataset.s===n));
  $$('#steps i').forEach((i,k)=>i.classList.toggle('on',k<Math.min(n,5)));
  $('#backBtn').style.visibility=n>1&&n<6?'visible':'hidden';
  $('#navB').classList.toggle('hide',n>=5);
  $('#nextBtn').textContent=n===4?'Review':'Continue';
  if(n===2)cal();if(n===5)$('#sum').innerHTML=sum();
  $('#booking').scrollIntoView({behavior:'smooth',block:'start'});
}
$('#backBtn').onclick=()=>go(step-1);
$('#nextBtn').onclick=()=>{
  if(step===1){if(!S.ev)return flash('#optEvent');}
  if(step===2){if(!S.date){$('#err2').textContent='Please pick an available date.';return}}
  if(step===3){if(!S.city)return flash('#optCity');}
  if(step===4){S.name=$('#fName').value.trim();S.phone=$('#fPhone').value.trim();
    const dg=S.phone.replace(/\D/g,'');
    if(S.name.length<2||dg.length<10){$('#err4').textContent='Please enter your name and a valid 10-digit phone number.';return}$('#err4').textContent=''}
  go(step+1);
};
function flash(sel){const el=$(sel);el.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:300})}
$('#payBtn').onclick=function(){
  this.disabled=true;this.innerHTML='<span class="spin"></span>Connecting to UPI (demo)…';
  setTimeout(()=>{
    $('#sum2').innerHTML=sum()+`<div><span>Demo ref</span><b>DEMO-${Math.random().toString(36).slice(2,8).toUpperCase()}</b></div>`;
    const msg=`Hi Shutterspeed Photography! I'd like to book ${S.ev} on ${fmt(S.date)} in ${S.city}. Name: ${S.name}, Phone: ${S.phone}. I've held the date with the advance — please confirm availability.`;
    $('#waBtn').href='https://wa.me/919394345677?text='+encodeURIComponent(msg);
    this.disabled=false;this.textContent='Pay ₹ advance to hold your date';go(6);
  },1500);
};
$('#restart').onclick=()=>{S.ev=S.city='';S.date=null;$$('.opt').forEach(o=>o.classList.remove('on'));$('#fName').value=$('#fPhone').value='';go(1)};
go.initial=1;$$('#steps i')[0].classList.add('on');$('#backBtn').style.visibility='hidden';
})();
