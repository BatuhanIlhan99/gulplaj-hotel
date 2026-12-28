(() => {
  'use strict';
  const track=document.getElementById('reviews-track');
  if(!track)return;
  const cards=Array.from(track.children);
  if(cards.length<2)return;
  const controls=document.querySelector('.review-controls');
  const pause=document.getElementById('review-pause');
  const position=document.getElementById('review-position');
  const mobile=matchMedia('(max-width:640px)');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let index=0,paused=reduced.matches,visible=false,timer;
  function x(i){return cards[i].offsetLeft-cards[0].offsetLeft}
  function sync(){
    index=cards.reduce((best,card,i)=>Math.abs(x(i)-track.scrollLeft)<Math.abs(x(best)-track.scrollLeft)?i:best,0);
    position.textContent=(index+1)+' / '+cards.length;
  }
  function move(step){
    index=(index+step+cards.length)%cards.length;
    track.scrollTo({left:x(index),behavior:reduced.matches?'instant':'smooth'});
  }
  function schedule(){
    clearInterval(timer);
    if(mobile.matches&&!paused&&visible&&!document.hidden){
      timer=setInterval(()=>move(1),9000);
    }
  }
  function update(){
    controls.hidden=!mobile.matches;
    track.tabIndex=mobile.matches?0:-1;
    pause.textContent=paused?'Oynat':'Durdur';
    pause.setAttribute('aria-label',paused?'Otomatik geçişi başlat':'Otomatik geçişi durdur');
    position.setAttribute('aria-live',paused?'polite':'off');
    sync();schedule();
  }
  function stop(){if(!paused){paused=true;update()}}
  document.getElementById('review-prev').addEventListener('click',()=>{stop();move(-1)});
  document.getElementById('review-next').addEventListener('click',()=>{stop();move(1)});
  pause.addEventListener('click',()=>{paused=!paused;update()});
  track.addEventListener('scroll',sync,{passive:true});
  track.addEventListener('pointerdown',stop,{passive:true});
  track.addEventListener('focusin',stop);
  track.addEventListener('keydown',ev=>{
    if(mobile.matches&&['ArrowRight','ArrowLeft'].includes(ev.key)){
      ev.preventDefault();stop();move(ev.key==='ArrowRight'?1:-1);
    }
  });
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting&&entry.intersectionRatio>=.6;
      schedule();
    },{threshold:[0,.6]}).observe(track);
  }else paused=true;
  document.addEventListener('visibilitychange',schedule);
  mobile.addEventListener('change',update);
  reduced.addEventListener('change',()=>{if(reduced.matches)stop()});
  update();
})();
