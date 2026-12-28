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
