(() => {
  'use strict';

  const viewer = document.getElementById('photo-viewer');
  if (!viewer || typeof viewer.showModal !== 'function') return;

  const fullImage = document.getElementById('photo-full-image');
  const title = document.getElementById('photo-viewer-title');
  const position = document.getElementById('photo-position');
  const originalLink = document.getElementById('photo-original');
  const previous = document.getElementById('previous-photo');
  const next = document.getElementById('next-photo');
  const triggerSelector = '.photo-open, [data-photo-open]';
  let photos = [];
  let index = 0;
  let opener;

  function showPhoto() {
    const trigger = photos[index];
    const image = trigger.querySelector('img');
    const original = trigger.getAttribute('href') || image.dataset.original || image.currentSrc || image.src;
    // The original remains available via its own download link.
    fullImage.sizes='(max-width:1100px) 96vw, 1100px';
    fullImage.srcset=image.srcset || '';
    fullImage.src=image.srcset ? image.src : original;
    fullImage.alt = image.alt;
    title.textContent = trigger.closest('figure')?.querySelector('figcaption')?.textContent.trim() || image.alt || 'Otel fotoğrafı';
    position.textContent = `${index + 1} / ${photos.length}`;
    originalLink.href = original;
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const trigger = event.target.closest(triggerSelector);
    const group = trigger?.closest('.gallery-panel, [data-photo-gallery]');
    if (!group || !trigger.querySelector('img')) return;
    event.preventDefault();
    opener = trigger;
    photos = [...group.querySelectorAll(triggerSelector)];
    index = photos.indexOf(trigger);
    previous.disabled = next.disabled = photos.length < 2;
    showPhoto();
    viewer.showModal();
  });

  // Horizontal one-finger swipes only. Keep pinch zoom and vertical gestures native.
  let start=null;
  fullImage.addEventListener('touchstart', event=>{
    start=event.touches.length===1?event.touches[0]:null;
  },{passive:true});
  fullImage.addEventListener('touchcancel',()=>{start=null},{passive:true});
  fullImage.addEventListener('touchend',event=>{
    const from=start;
    start=null;
    if(!from || event.touches.length || photos.length<2 || window.visualViewport?.scale>1.01)return;
    const to=event.changedTouches[0];
    const dx=to.clientX-from.clientX,dy=to.clientY-from.clientY;
    if(Math.abs(dx)>=50 && Math.abs(dx)>Math.abs(dy)*1.6)step(dx<0?1:-1);
  },{passive:true});

  function step(direction) {
    index = (index + direction + photos.length) % photos.length;
    showPhoto();
  }

  document.getElementById('close-viewer').addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => opener?.focus({ preventScroll: true }));
  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  viewer.addEventListener('keydown', event => {
    if (photos.length < 2 || !['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
  });
})();
