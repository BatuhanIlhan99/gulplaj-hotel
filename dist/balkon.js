(() => {
  'use strict';
  const hero = document.querySelector('.guest-home .hero');
  if (!hero) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const content = hero.querySelector('.hero-content');
  const panorama = hero.querySelector('.hero-image');
  const stage = document.createElement('div');
  stage.className = 'balcony-tour';
  const prompt = document.createElement('button');
  prompt.className = 'balcony-prompt';
  prompt.type = 'button';
  prompt.textContent = 'Balkona çık';
  const invitation = document.createElement('div');
  invitation.className = 'balcony-invitation';
  invitation.innerHTML = '<p>İki sandalye, bir deniz,<br><em>uzayıp giden sohbetler.</em></p><a href="#tarih-planla">Tarihlerinizi seçin ↓</a>';

  function scene(name, file, alt) {
    const image = new Image();
    image.className = 'tour-image ' + name;
    image.alt = alt;
    image.sizes = '100vw';
    image.srcset = './assets/previews/rooms/'+file+' 960w, ./assets/rooms/'+file+' 4032w';
    image.src = './assets/previews/rooms/'+file;
    return image;
  }
  const room = scene('tour-room','room-sea-view-07.jpg','Odadan açık balkon kapısına ve Marmara’ya bakış.');
  const balcony = scene('tour-balcony','room-balcony-09.jpg','Balkondaki hasır sandalyelerin arasından Çuğra sahili.');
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
    const progress = range ? clamp(-stage.getBoundingClientRect().top/range) : 0;
    if (previous===progress) return;
    previous = progress;
    // A stopped scroll should always settle on one clear photograph.
    const throughDoor = progress >= .46 ? 1 : 0;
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
    stage.classList.toggle('walk',!motion.matches);
    resize();
  }
  prompt.addEventListener('click',()=>{
    const destination = stage.getBoundingClientRect().top+scrollY+range;
    window.scrollTo({top:destination,behavior:'smooth'});
  });
  Promise.all([room.decode(),balcony.decode()]).then(()=>{
    hero.before(stage);
    stage.append(hero);
    panorama.hidden = true;
    panorama.before(room,balcony);
    hero.append(invitation,prompt);
    activate();
    new ResizeObserver(resize).observe(hero);
    motion.addEventListener('change',activate);
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('resize',resize);
  }).catch(()=>{ /* The terrace photograph remains visible if either scene is missing. */ });
})();
