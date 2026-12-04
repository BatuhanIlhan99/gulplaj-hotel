import {escapeHtml as e,imageHtml} from './seo-core.mjs';

export function dateStrip(){
 return `<section class="date-strip" id="tarih-planla" aria-labelledby="date-strip-title" hidden>
  <div class="date-strip-copy"><p class="eyebrow">DOĞRUDAN OTELE SORUN</p><h2 id="date-strip-title">Hangi tarihlerde geliyorsunuz?</h2><p>Tarihleri seçin, fiyat talebine aktaralım. Bu adımda rezervasyon yapılmaz.</p></div>
  <form class="date-strip-form">
   <label>Giriş tarihi<input name="arrival" type="date" required></label>
   <label>Çıkış tarihi<input name="departure" type="date" required></label>
   <button class="button" type="submit">Tarihlerle devam et</button>
  </form>
 </section>`;
}

export function dayAtGulplaj(data,renditions){
 const cards=[
   ['SABAH','Çuğra’da güne başlayın','Otelin önündeki sahilde dolaşın ya da güne deniz kenarında başlayın.','heroPhoto','./konum-ulasim/','Sahile nasıl gelinir?'],
   ['GÜN İÇİNDE','Avluda mola verin','Denizden döndüğünüzde otelin yeşil avlusunda biraz soluklanın.','storyPhoto','./fotograflar/#photos-general','Avluyu fotoğraflarda görün'],
   ['AKŞAM','Denize bakan bir masa','Akşam yemeğini de otelde planlıyorsanız, tarihlerinize yarım pansiyon teklifi isteyin.','experiencePhoto','./rezervasyon/?paket=hb','Yarım pansiyon fiyatı iste']
 ];
 return `<section class="gulplaj-day section-pad" aria-labelledby="gulplaj-day-title">
  <div class="gulplaj-day-intro"><p class="eyebrow">ÇUĞRA SAHİLİNDE</p><h2 id="gulplaj-day-title">Gülplaj’da bir gün</h2><p>Deniz, gölgeli bir avlu ve akşam denize bakan bir sofra.</p></div>
  <div class="gulplaj-day-grid">${cards.map(([time,title,description,key,href,label])=>{
   const photo=data.gallery.find(p=>p.src===data[key]);
   return `<article><figure>${imageHtml(photo,'./',renditions,{sizes:'(max-width:620px) 86vw, (max-width:900px) 45vw, 28vw'})}</figure><div class="gulplaj-day-copy"><p class="eyebrow">${e(time)}</p><h3>${e(title)}</h3><p>${e(description)}</p><a class="text-link" href="${e(href)}">${e(label)}</a></div></article>`;
  }).join('')}</div>
  <a class="text-link" href="./erdek-gezi-rehberi/">Erdek ve Kapıdağ gezi rehberine göz atın</a>
 </section>`;
}
