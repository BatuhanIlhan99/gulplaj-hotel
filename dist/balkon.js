(() => {
  'use strict';
  const hero = document.querySelector('.guest-home .hero');
  if (!hero || new URLSearchParams(location.search).get('admin-preview')==='1') return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const content = hero.querySelector('.hero-content');
  const room = hero.querySelector('.hero-image');
  if (!room?.dataset.balcony) return;
  const stage = document.createElement('div');
  stage.className = 'balcony-tour';
  const prompt = document.createElement('button');
  prompt.className = 'balcony-prompt';
  prompt.type = 'button';
  prompt.textContent = 'Balkona çık';
  const invitation = document.createElement('div');
  invitation.className = 'balcony-invitation';
  invitation.innerHTML = '<p>İki sandalye, bir deniz,<br><em>uzayıp giden sohbetler.</em></p><a href="#tarih-planla">Tarihlerinizi seçin ↓</a>';

  const balcony = new Image();
  balcony.className='tour-image tour-balcony';
  balcony.alt=room.dataset.balconyAlt;
  balcony.decoding='async';
  balcony.fetchPriority='low';
  let ready=false,requested=false;
  function prepare(){
    if(requested || !range || motion.matches) return;
    requested=true;
    balcony.sizes='100vw';
    balcony.srcset=room.dataset.balcony+' 960w, '+room.dataset.screen+' 1600w';
    balcony.src=room.dataset.balcony;
    balcony.decode().then(()=>{
      ready=true;
      previous=-1;
      paint();
    }).catch(()=>{
      stage.classList.remove('walk');
      prompt.hidden=true;
      resize();
    });
  }
  const clamp = n=>Math.min(1,Math.max(0,n));
  function ease(n) {
    const t = clamp(n);
    return t*t*(3-2*t);
  }
  let range = 0;
  let scheduled = false;
  let previous = -1;
  function paint() {
    scheduled = false;
    const bounds = stage.getBoundingClientRect();
    const progress = range ? clamp(-bounds.top/range) : 0;
    if (progress>0 && !requested && bounds.bottom>0) prepare();
    if (previous===progress) return;
    previous = progress;
    // A stopped scroll should always settle on one clear photograph.
    const throughDoor = ready && progress >= .46 ? 1 : 0;
    const fade = throughDoor;
    const arrive = throughDoor;
    room.style.transform = 'scale('+(1+ease(progress)*.93)+')';
    balcony.style.opacity = throughDoor;
    balcony.style.transform = 'scale('+(1+.15*ease(progress))+')';
    content.style.opacity = 1-fade;
    content.style.transform = 'translateY('+(-fade*38)+'px)';
    content.inert = fade>.85;
    invitation.style.opacity = arrive;
    invitation.inert = arrive<.35;
    invitation.style.transform = 'translateY('+((1-arrive)*18)+'px)';
    prompt.style.opacity = 1-fade;
    prompt.inert = fade>.85;
    hero.style.setProperty('--arrival',throughDoor);
  }
  function onScroll() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(paint);
    }
  }
  function resize() {
    range = Math.max(0,stage.offsetHeight-hero.offsetHeight);
    previous = -1;
    paint();
  }
  function activate() {
    stage.classList.toggle('walk',!motion.matches && !prompt.hidden);
    resize();
  }
  prompt.addEventListener('click',()=>{
    prepare();
    const destination = stage.getBoundingClientRect().top+scrollY+range;
    window.scrollTo({top:destination,behavior:'smooth'});
  });
  hero.before(stage);
  stage.append(hero);
  room.classList.add('tour-room');
  room.after(balcony);
  hero.append(invitation,prompt);
  activate();
  new ResizeObserver(resize).observe(hero);
  motion.addEventListener('change',activate);
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',resize);
  prompt.addEventListener('pointerdown',prepare,{passive:true});
  hero.addEventListener('touchstart',prepare,{passive:true});
  // Wait for the cover before fetching the second frame. On metered connections wait for intent.
  if(!navigator.connection?.saveData && !/2g/.test(navigator.connection?.effectiveType||'')){
    room.decode().then(()=>{if(stage.getBoundingClientRect().bottom>0)prepare()}).catch(()=>{});
  }
})();
