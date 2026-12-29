(()=>{
  'use strict';
  // Public pages already contain all managed content, including the gallery.
  if(new URLSearchParams(location.search).get('admin-preview')!=='1')return;
  let catalog,renditions={};
  const $=s=>document.querySelector(s);
  function heading(selector,first,accent){const el=$(selector),em=document.createElement('em');em.textContent=accent;el.replaceChildren(document.createTextNode(first),document.createElement('br'),em);}
  function applyResolution(img,photo,sizes,images){
    const pair=renditions[photo.src];
    if(pair&&!images[photo.src]&&photo.src!==photo.original){img.sizes=sizes;img.srcset='./'+photo.src+' '+pair.previewWidth+'w, ./'+(pair.screen||photo.original)+' '+(pair.screenWidth||pair.originalWidth)+'w';}
    else{img.removeAttribute('srcset');img.removeAttribute('sizes');}
  }
  function render(raw,images={}){
    const d=window.GulplajContent.validate(raw,catalog);
    const imageUrl=src=>typeof images[src]==='string'&&images[src].startsWith('data:image/webp;base64,')?images[src]:'./'+src;
    heading('#hero-title',d.heroTitle,d.heroAccent);
    $('.hero-description').textContent=d.heroDescription;
    document.querySelector('meta[name="description"]').content=d.metaDescription;
    document.querySelectorAll('.intro-copy>p')[0].textContent=d.aboutText;
    document.querySelectorAll('.intro-copy>p')[1].textContent=d.aboutSecond;
    $('.room-copy h3').textContent=d.roomTitle;$('.room-copy>p').textContent=d.roomDescription;
    $('.address').replaceChildren(...d.address.split('\n').flatMap((line,i)=>i?[document.createElement('br'),document.createTextNode(line)]:[document.createTextNode(line)]));
    document.querySelectorAll('a[href^="tel:"], a[data-phone]').forEach(link=>{
      const phone=d[link.dataset.phone||'phone'];
      link.hidden=!phone;
      if(!phone){link.removeAttribute('href');return;}
      const digits=phone.replace(/\D/g,'');
      link.href='tel:'+(digits.startsWith('0')?'+90'+digits.slice(1):'+'+digits);
      if(!link.closest('.mobile-contact-bar'))link.textContent=phone;
    });
    const chat=$('.local-chat');
    if(chat){
      const mobile=(d.phone2||'').replace(/\D/g,'').replace(/^0/,'90');
      chat.hidden=!/^905\d{9}$/.test(mobile);
      if(chat.hidden)chat.removeAttribute('href');
      else chat.href='https://wa.me/'+mobile+'?text='+encodeURIComponent('Merhaba, Gülplaj Otel’de konaklama hakkında bilgi almak istiyorum.');
    }
    const hours=document.querySelectorAll('.hotel-hours strong');hours[0].textContent=d.checkIn.replace(':','.')+'’ten itibaren';hours[1].textContent='En geç '+d.checkOut.replace(':','.');
    heading('#booking-title',d.bookingTitle,d.bookingAccent);$('.reservation-heading>p:last-child').textContent=d.bookingIntro;
    for(const [key,selector] of [['heroPhoto','.hero-image'],['roomPhoto','.room-photo img'],['bookingPhoto','.reservation-photo img'],['storyPhoto','.story-photo img'],['experiencePhoto','.experience-photo img']]){
      const photo=d.gallery.find(p=>p.src===d[key]);const img=$(selector);img.src=imageUrl(photo.original);applyResolution(img,photo,key==='heroPhoto'?'100vw':key==='storyPhoto'?'(max-width: 800px) 90vw, 86vw':key==='bookingPhoto'?'100vw':'(max-width: 800px) 90vw, 50vw',images);img.alt=photo.alt;img.width=photo.width;img.height=photo.height;if(img.hasAttribute('data-original'))img.dataset.original=imageUrl(photo.original);
    }
    for(const {key:category,photos} of window.GulplajContent.homeAlbums(d.gallery)){
      const panel=$('#'+category+'-gallery');
      panel.replaceChildren(...photos.slice(0,3).map(photo=>{const figure=document.createElement('figure'),button=document.createElement('button'),img=document.createElement('img'),caption=document.createElement('figcaption');figure.className='photo-card';button.type='button';button.className='photo-open';button.setAttribute('aria-label',photo.title+': tam boy görüntüle');img.loading='lazy';img.src=imageUrl(photo.src);applyResolution(img,photo,'(max-width: 480px) 86vw, (max-width: 800px) 45vw, 28vw',images);img.dataset.original=imageUrl(photo.original);img.alt=photo.alt;img.width=photo.width;img.height=photo.height;img.decoding='async';caption.textContent=photo.title;button.append(img);figure.append(button,caption);return figure;}));
      if(!photos.length){const empty=document.createElement('p');empty.textContent='Bu kategoride henüz fotoğraf yok.';panel.append(empty);}
      $('#'+category+'-tab .gallery-count').textContent='('+photos.length+')';
    }
    $('.gallery-note').textContent='Balkondan manzarayı seyredin, avluya uğrayın, sahilde yerinizi seçin.';
    const checks=$('.stay-preferences .stay-checks');
    const currentPet=checks?.querySelector('input[name="pet"]');
    if(currentPet&&!d.petsStayFree){
      currentPet.closest('label').remove();
      checks.dispatchEvent(new Event('change',{bubbles:true}));
    }else if(checks&&!currentPet&&d.petsStayFree){
      const label=document.createElement('label'),input=document.createElement('input');
      input.type='checkbox';input.name='pet';
      label.append(input,window.GulplajContent.petLabel);checks.append(label);
    }
    $('.faq-list').replaceChildren(...window.GulplajContent.guestFaq(d).map(item=>{const el=document.createElement('details'),q=document.createElement('summary'),a=document.createElement('p');el.name='guest-faq';q.textContent=item.question;a.textContent=item.answer;el.append(q,a);return el;}));
  }
  Promise.all([fetch('./site-content.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error();return r.json();}),fetch('./photo-catalog.json').then(r=>r.json()),fetch('./photo-renditions.json?v=screen-1').then(r=>r.json())]).then(([data,photos,sizes])=>{
    renditions=sizes;
    catalog=photos;render(data);
    if(new URLSearchParams(location.search).get('admin-preview')==='1'&&window.parent!==window){
      window.addEventListener('message',event=>{if(event.origin!==location.origin||event.source!==window.parent||event.data?.type!=='gulplaj:preview')return;try{render(event.data.content,event.data.images||{});}catch{/* Leave the previous valid preview visible. */}});
      window.parent.postMessage({type:'gulplaj:preview-ready'},location.origin);
    }
  }).catch(()=>{/* The original HTML remains usable if content cannot be loaded. */});
})();
