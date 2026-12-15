import {escapeHtml as e,imageHtml} from './seo-core.mjs';

export function dateStrip(){
 return `<section class="date-strip" id="tarih-planla" aria-labelledby="date-strip-title" hidden>
  <div class="date-strip-copy"><p class="eyebrow">DOĞRUDAN OTELE SORUN</p><h2 id="date-strip-title">Hangi tarihlerde geliyorsunuz?</h2><p>Tarih seçimi rezervasyon değildir.</p></div>
  <form class="date-strip-form">
   <label>Giriş tarihi<input name="arrival" type="date" required></label>
   <label>Çıkış tarihi<input name="departure" type="date" required></label>
   <button class="button" type="submit">Tarihlerle devam et</button>
  </form>
 </section>`;
}

export function dayAtGulplaj(data,renditions){
 const beach=data.gallery.find(p=>p.src==='assets/previews/exterior/general-beach-jolly-11.jpg');
 const terrace=data.gallery.find(p=>p.src==='assets/previews/general/general-dining-21.jpg');
 const cards=[
   ['SABAH','Kahvaltıdan önce bir deniz','Havlunuzu omzunuza atın. Çuğra sahili otelin hemen önünde.',beach||data.gallery.find(p=>p.src===data.heroPhoto),'./konum-ulasim/','Sahile nasıl gelinir?'],
   ['ÖĞLEN','Kitabınız kaçıncı sayfada kaldı?','Güneş tam tepedeyken avlunun gölgesinde kaldığınız yerden devam edin.',data.gallery.find(p=>p.src===data.storyPhoto),'./fotograflar/#photos-general','Avluyu fotoğraflarda görün'],
   ['AKŞAM','Sofrada biraz daha kalalım','Palmiyelerin arasından denizi seyrederken günün en güzel anını birbirinize anlatın.',terrace||data.gallery.find(p=>p.src===data.experiencePhoto),'./rezervasyon/?paket=hb','Yarım pansiyon fiyatı iste']
 ];
 return `<section id="gulplajda-bir-gun" class="gulplaj-day section-pad" aria-labelledby="gulplaj-day-title">
  <div class="gulplaj-day-header">
   <div class="gulplaj-day-intro"><p class="eyebrow">ÇUĞRA SAHİLİNDE</p><h2 id="gulplaj-day-title">Gülplaj’da <em>bir gün.</em></h2><p>Bizim buralarda yazın en güzel saatleri böyle geçer.</p></div>
   <a class="text-link gulplaj-day-guide" href="./erdek-gezi-rehberi/">Erdek’i keşfedin <span aria-hidden="true">↗</span></a>
  </div>
  <div class="gulplaj-day-grid" id="gulplaj-day-track">${cards.map(([time,title,description,photo,href,label],i)=>`
   <article><figure>${imageHtml(photo,'./',renditions,{sizes:'(max-width:700px) 76vw, (max-width:1024px) 29vw, 28vw'})}</figure><div class="gulplaj-day-copy"><p class="eyebrow"><span aria-hidden="true">0${i+1}</span>${e(time)}</p><h3>${e(title)}</h3><p>${e(description)}</p><a class="text-link" href="${e(href)}">${e(label)} <span aria-hidden="true">↗</span></a></div></article>`).join('')}
  </div>
  <div class="gulplaj-day-controls" hidden><p class="gulplaj-day-step" aria-live="polite">Bölüm 1 / 3</p><div class="gulplaj-day-arrows">
   <button type="button" aria-label="Önceki bölüm" aria-controls="gulplaj-day-track" aria-disabled="true" data-day-prev><span aria-hidden="true">←</span></button>
   <button type="button" aria-label="Sonraki bölüm" aria-controls="gulplaj-day-track" aria-disabled="false" data-day-next><span aria-hidden="true">→</span></button>
  </div></div>
 </section>`;
}
