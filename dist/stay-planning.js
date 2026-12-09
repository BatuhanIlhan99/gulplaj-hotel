(() => {
  'use strict';
  const section=document.getElementById('tarih-planla');
  if(!section)return;
  const form=section.querySelector('form');
  const a=form.elements.namedItem('arrival'),d=form.elements.namedItem('departure');
  const format=date=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  const today=format(new Date());
  a.min=today;
  function constrain(){
    const [y,m,day]=(a.value>=today?a.value:today).split('-').map(Number);
    d.min=format(new Date(y,m-1,day+1,12));
    d.setCustomValidity(d.value&&d.value<d.min?'Çıkış tarihi girişten sonra olmalı.':'');
  }
  a.addEventListener('input',constrain);d.addEventListener('input',constrain);
  form.addEventListener('submit',event=>{
    event.preventDefault();constrain();
    if(!form.reportValidity())return;
    const target=new URL('./rezervasyon/',location.href);
    // The fragment keeps the chosen dates on the guest’s device.
    target.hash=new URLSearchParams({giris:a.value,cikis:d.value}).toString();
    location.assign(target);
  });
  constrain();section.hidden=false;
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>document.body.classList.toggle('quick-dates-in-view',entry.intersectionRatio>=.24),{threshold:[0,.24]}).observe(section);
  }
})();

(() => {
  'use strict';
  const track=document.getElementById('gulplaj-day-track');
  const controls=document.querySelector('.gulplaj-day-controls');
  if(!track||!controls)return;
  const cards=Array.from(track.children);
  if(cards.length<2)return;
  const prev=controls.querySelector('[data-day-prev]');
  const next=controls.querySelector('[data-day-next]');
  const status=controls.querySelector('.gulplaj-day-step');
  const narrow=matchMedia('(max-width:700px)');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let selected=0,timer,target=null;
  function update(){
    if(!narrow.matches)return;
    const left=track.getBoundingClientRect().left;
    const distance=card=>Math.abs(card.getBoundingClientRect().left-left);
    selected=cards.reduce((best,card,i)=>distance(card)<distance(cards[best])?i:best,0);
    prev.setAttribute('aria-disabled',String(selected===0));
    next.setAttribute('aria-disabled',String(selected===cards.length-1));
    status.textContent='Bölüm '+(selected+1)+' / '+cards.length;
  }
  function go(index){
    if(!narrow.matches||index<0||index>=cards.length)return;
    target=index;
    const left=cards[index].getBoundingClientRect().left-track.getBoundingClientRect().left+track.scrollLeft;
    track.scrollTo({left,behavior:reduced.matches?'instant':'smooth'});
  }
  function sync(){
    controls.hidden=!narrow.matches;
    if(narrow.matches){
      track.tabIndex=0;
      track.setAttribute('role','region');
      track.setAttribute('aria-label','Gülplaj’da bir gün: kaydırmalı bölümler');
      update();
    } else {
      track.removeAttribute('tabindex');
      track.removeAttribute('role');
      track.removeAttribute('aria-label');
      target=null;
    }
  }
  prev.addEventListener('click',()=>go((target??selected)-1));
  next.addEventListener('click',()=>go((target??selected)+1));
  track.addEventListener('scroll',()=>{
    clearTimeout(timer);timer=setTimeout(()=>{target=null;update();},120);
  },{passive:true});
  track.addEventListener('pointerdown',()=>{target=null;},{passive:true});
  track.addEventListener('keydown',event=>{
    if(event.target!==track||!narrow.matches)return;
    const keys={ArrowLeft:(target??selected)-1,ArrowRight:(target??selected)+1,Home:0,End:cards.length-1};
    if(!Object.hasOwn(keys,event.key))return;
    event.preventDefault();go(keys[event.key]);
  });
  narrow.addEventListener('change',sync);
  sync();
})();
