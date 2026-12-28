(() => {
  'use strict';
  if (new URLSearchParams(location.search).get('admin-preview') === '1') return;

  const button = document.getElementById('music-toggle');
  const track = document.getElementById('hotel-music');
  const label = button?.querySelector('span');
  const status = document.getElementById('music-status');
  if (!button || !track || !label || !status) return;

  const header=document.querySelector('.site-header,.guide-header');
  if(header)header.insertBefore(button.closest('.site-music'),header.querySelector(':scope > .header-book, :scope > .menu-toggle')||null);

  // Older releases wrote storage without consent, so never restore the old key.
  const storageKey = 'gulplaj-music-playback-v2';
  let optedIn = false;
  let resumeAt = 0;
  let pending = false;
  let attempt = 0;

  function rememberPlayback() {
    const position = track.ended ? 0 : (track.currentTime || resumeAt);
    try { sessionStorage.setItem(storageKey, JSON.stringify({ position, optedIn })); }
    catch { /* Playback works without browser storage. */ }
  }

  function restorePlayback() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
      if (!saved) return;
      optedIn = saved.optedIn === true;
      resumeAt = Number.isFinite(saved.position) && saved.position > 0 ? saved.position : 0;
    } catch { /* Keep the local preference if storage is unavailable. */ }
  }

  function updateButton() {
    label.textContent = track.paused ? 'M\u00fczi\u011fi a\u00e7' : 'M\u00fczi\u011fi durdur';
    button.title=label.textContent;
    button.dataset.playing=String(!track.paused);
  }

  async function start({ explicit = false } = {}) {
    if (pending || (!explicit && !optedIn)) return;
    const current = ++attempt;
    pending = true;
    status.textContent = '';
    try {
      if (!track.hasAttribute('src')) track.src = track.dataset.src;
      if (resumeAt > 0) track.currentTime = resumeAt;
      await track.play();
      if (attempt !== current) return;
      if (explicit) optedIn = true;
      resumeAt = 0;
      rememberPlayback();
    } catch (error) {
      if (attempt !== current) return;
      // When automatic resumption is blocked, only the music button may retry.
      if (error?.name !== 'NotAllowedError' && error?.name !== 'AbortError') {
        status.textContent = 'M\u00fczik y\u00fcklenemedi. Tekrar deneyebilirsiniz.';
        track.removeAttribute('src');
        track.load();
      }
    } finally {
      if (attempt === current) {
        pending = false;
        updateButton();
      }
    }
  }

  track.volume = 0.25;
  for (const event of ['play', 'pause']) track.addEventListener(event, updateButton);
  track.addEventListener('ended', () => {
    optedIn = false;
    resumeAt = 0;
    rememberPlayback();
    updateButton();
  });

  button.addEventListener('click', event => {
    if (!event.isTrusted) return;
    if (!track.paused || pending) {
      ++attempt;
      pending = false;
      optedIn = false;
      track.pause();
      rememberPlayback();
      updateButton();
    } else {
      void start({ explicit: true });
    }
  });

  updateButton();
  button.hidden = false;
  restorePlayback();
  if (optedIn) void start();

  window.addEventListener('pagehide', () => {
    ++attempt;
    pending = false;
    rememberPlayback();
    track.pause();
  });

  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    restorePlayback();
    if (optedIn) void start();
    else updateButton();
  });
})();
