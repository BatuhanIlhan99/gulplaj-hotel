// Generate the static gallery too, so removed images do not flash before JS runs.
import fs from 'node:fs';
import {imageHtml} from './seo-core.mjs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),model=require('../dist/content-model.js');
const catalog=JSON.parse(fs.readFileSync('dist/photo-catalog.json','utf8'));
const content=model.validate(JSON.parse(fs.readFileSync('dist/site-content.json','utf8')),catalog);
const escape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const renditions=JSON.parse(fs.readFileSync('dist/photo-renditions.json','utf8'));
const image=(photo,sizes='(max-width: 480px) 86vw, (max-width: 800px) 45vw, 28vw',hero=false)=>
  imageHtml(photo,'./',renditions,{hero,sizes}).replace('<img ', '<img data-original="./'+escape(photo.original)+'" ');
let html=fs.readFileSync('dist/index.html','utf8');
const start=html.indexOf('<div id="rooms-gallery"'),end=html.indexOf('\n    </section>',start);
if(start<0||end<start)throw new Error('Gallery insertion points not found');
const panels=Object.keys(model.categories).map(category=>{
  const photos=content.gallery.filter(p=>p.category===category);
  html=html.replace(new RegExp(`(id="${category}-tab"[\\s\\S]*?<span class="gallery-count">)\\(\\d+\\)`),`$1(${photos.length})`);
  return `<div id="${category}-gallery" class="photo-grid gallery-panel" role="tabpanel" aria-labelledby="${category}-tab" tabindex="0"${category==='rooms'?'':' hidden'}>`+(photos.length?photos.slice(0,3).map(photo=>`<figure class="photo-card"><button class="photo-open" type="button" aria-label="${escape(photo.title)}: tam boy görüntüle">${image(photo)}</button><figcaption>${escape(photo.title)}</figcaption></figure>`).join(''):'<p>Bu kategoride henüz fotoğraf yok.</p>')+'</div>';
}).join('');
// Re-find the start after count replacements, which may change string length.
const updatedStart=html.indexOf('<div id="rooms-gallery"'),updatedEnd=html.indexOf('\n    </section>',updatedStart);
html=html.slice(0,updatedStart)+panels+'<a class="gallery-index-link" href="./fotograflar/">Tüm fotoğrafları gör</a>'+html.slice(updatedEnd);
html=html.replace(/(<p class="gallery-note">)[\s\S]*?<\/p>/,`$1Balkondan manzarayı seyredin, avluya uğrayın, sahilde yerinizi seçin.</p>`);
const selectors={roomPhoto:'room-photo',bookingPhoto:'reservation-photo',storyPhoto:'story-photo',experiencePhoto:'experience-photo'};
for(const [key,figure] of Object.entries(selectors)){const photo=content.gallery.find(p=>p.src===content[key]);html=html.replace(new RegExp(`(<figure class="${figure}">)<img[^>]*>`),(_all,prefix)=>prefix+image(photo,key==='storyPhoto'?'(max-width: 800px) 90vw, 86vw':key==='bookingPhoto'?'100vw':'(max-width: 800px) 90vw, 50vw'));}
// Render the first frame directly. A custom cover selected in the admin takes precedence.
const cover=content.gallery.find(p=>p.src===content.heroPhoto);
const scene=file=>content.gallery.find(p=>p.src==='assets/previews/rooms/'+file+'.jpg');
const room=scene('room-sea-view-07'),balcony=scene('room-balcony-09');
const tour=cover.src==='assets/previews/general/general-sea-view-23.jpg'&&room&&balcony&&renditions[balcony.src]?.screen;
const frame=image(tour?room:cover,'100vw',true);
const tourAttrs=tour?' data-balcony="./'+escape(balcony.src)+'" data-screen="./'+escape(tour)+'" data-balcony-alt="'+escape(balcony.alt)+'"':'';
html=html.replace(/<img class="hero-image"[^>]*>/,()=>frame.replace('<img ','<img class="hero-image"'+tourAttrs+' '));
html=html.replace(/(<figure class="story-photo">[\s\S]*?<figcaption>)[\s\S]*?<\/figcaption>/,'$1Denizden dönünce avluda buluşalım.</figcaption>');
fs.writeFileSync('dist/index.html',html);
console.log(`Materialized ${content.gallery.length} gallery photographs.`);
