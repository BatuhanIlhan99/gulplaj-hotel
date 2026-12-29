import {familyPlans,familyRates} from './family-plans.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {englishPage} from './english-page.mjs';
import {dateStrip,dayAtGulplaj} from './stay-planning.mjs';
import {renderBookingPage} from './booking-page.mjs';
import {photoViewerMarkup} from './photo-viewer.mjs';
import {musicHead,musicPlayer,musicCredit} from './site-music.mjs';
import {renderPrivacyPage} from './privacy-page.mjs';
import {prepareReportConfig,reportConnect,metricsHead} from './report-config.mjs';
import {createRequire} from 'node:module';
import {origin,phoneHref,policy,escapeHtml as e,absolute,applyMetadata,renderStaticContent,renderDetailPage,validateSeoPages,guestAssistantHead,guestAssistant,homeContact,hotelEmailLink} from './seo-core.mjs';
const require=createRequire(import.meta.url);
const model=require('../dist/content-model.js');
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const data=model.validate(read('dist/site-content.json'),read('dist/photo-catalog.json'));
const pages=read('content/seo-pages.json'),renditions=read('dist/photo-renditions.json');
const mapsUrl=read('dist/reviews.json').sourceUrl;
prepareReportConfig();
validateSeoPages(pages,model.photoKeys);
let html=renderStaticContent(fs.readFileSync('dist/index.html','utf8'),data);
html=applyMetadata(html,data,mapsUrl);
for(const [name,markup] of [['FAMILY',familyRates+familyPlans('./')],['DATE-STRIP',dateStrip(data,phoneHref)],['GULPLAJ-DAY',dayAtGulplaj(data,renditions)]]){
  const marker=new RegExp('<!-- '+name+':START -->[\\s\\S]*?<!-- '+name+':END -->');
  if(!marker.test(html))throw Error('Missing guest planning marker: '+name);
  html=html.replace(marker,()=>'<!-- '+name+':START -->'+markup+'<!-- '+name+':END -->');
}
const homeLocation=/<section id="konum"[^>]*>[\s\S]*?<\/section>/;
if(!homeLocation.test(html))throw Error('Missing home contact section');
html=html.replace(homeLocation,()=>homeContact(data,mapsUrl));
html=html.replace(/<a class="hotel-email"[^>]*>[^<]*<\/a>/g,hotelEmailLink);
html=html.replace(/\s*<!-- METRICS:START -->[\s\S]*?<!-- METRICS:END -->/g,'');
html=html.replace(/<!-- ASSISTANT:(?:HEAD|BODY) -->[\s\S]*?<!-- ASSISTANT:END -->\n?/g,'');
html=html.replace('</head>',()=>`<!-- METRICS:START -->${metricsHead('./')}${guestAssistantHead('./')}${musicHead('./')}<!-- METRICS:END -->\n</head>`);
html=html.replace(/connect-src 'self'[^;]*/,"connect-src 'self'"+reportConnect);
html=html.replace('GÜLPLAJ’A HOŞ GELDİNİZ','ERDEK’TE DENİZE SIFIR GÜLPLAJ HOTEL');
const links=pages.map(page=>`<a href="./${page.slug}/">${e(page.label)} <span aria-hidden="true">↗</span></a>`).join('');
const planning=`<!-- PLANNING:START --><section id="erdek" class="planning-links section-pad" aria-labelledby="planning-title"><div><p class="eyebrow">KONAKLAMADAN ÖNCE</p><h2 id="planning-title">Erdek tatilinizi planlayın</h2></div><nav aria-label="Konaklama rehberi">${links}</nav></section><!-- PLANNING:END -->`;
if(html.includes('<!-- PLANNING:START -->'))html=html.replace(/<!-- PLANNING:START -->[\s\S]*?<!-- PLANNING:END -->/,()=>planning);
else html=html.replace('  </main>',()=> '    '+planning+'\n  </main>');
html=html.replace(/href="\.\/seo-pages\.css(?:\?[^"]*)?"/, 'href="./seo-pages.css?v=11"');
if(!html.includes('seo-pages.css'))html=html.replace('</head>','  <link rel="stylesheet" href="./seo-pages.css?v=11">\n</head>');
html=html.replace('</body>',()=>`<!-- ASSISTANT:BODY -->${guestAssistant(data)}<!-- ASSISTANT:END -->\n</body>`);
html=html.replace(/<dialog id="photo-viewer"[\s\S]*?<\/dialog>/,()=>photoViewerMarkup);
html=html.replace(/<div class="site-music">[\s\S]*?<\/div>/,()=>musicPlayer('./'));
html=html.replace(/<span class="music-credit">[\s\S]*?<\/span>/,()=>musicCredit);
fs.writeFileSync('dist/index.html',html);
for(const page of pages){fs.mkdirSync(path.join('dist',page.slug),{recursive:true});fs.writeFileSync(path.join('dist',page.slug,'index.html'),renderDetailPage(data,page,pages,mapsUrl,renditions));}
fs.mkdirSync('dist/rezervasyon',{recursive:true});fs.writeFileSync('dist/rezervasyon/index.html',renderBookingPage(data));
fs.mkdirSync('dist/gizlilik',{recursive:true});fs.writeFileSync('dist/gizlilik/index.html',renderPrivacyPage());
fs.mkdirSync('dist/en',{recursive:true});fs.writeFileSync('dist/en/index.html',englishPage(data,mapsUrl,renditions));
// Map each page to the managed originals behind its rendered images, including the balcony frame.
const locations=['','en/',...pages.map(p=>p.slug+'/')].map(route=>{
  const source=fs.readFileSync(path.join('dist',route,'index.html'),'utf8');
  const localImages=new Set([...source.matchAll(/<img\b[^>]*>/g)].flatMap(([tag])=>
    [...tag.matchAll(/\s(?:src|data-balcony)="(?:\.\.?\/)(assets\/[^"]+)"/g)].map(m=>m[1])
  ));
  const images=data.gallery.filter(p=>localImages.has(p.src)||localImages.has(p.original)).map(p=>p.original);
  return {url:absolute(route),images};
});
fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+locations.map(({url,images})=>`  <url><loc>${e(url)}</loc>${[...new Set(images)].map(src=>`<image:image><image:loc>${e(absolute(src))}</image:loc></image:image>`).join('')}</url>`).join('\n')+'\n</urlset>\n');
fs.writeFileSync('dist/robots.txt',`User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
fs.writeFileSync('dist/404.html',`<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="robots" content="noindex,follow"><title>Sayfa bulunamadı | Gülplaj Hotel</title><link rel="stylesheet" href="${origin}/styles.css?v=brand-1"><link rel="stylesheet" href="${origin}/seo-pages.css"></head><body class="guide-body"><main class="not-found"><a class="wordmark" href="${origin}/"><img class="brand-logo" src="${origin}/assets/gulplaj-logo.svg" width="367" height="354" alt="Gülplaj Hotel" decoding="async"></a><h1>Bu sayfayı bulamadık.</h1><p>Ana sayfaya dönün veya aşağıdaki bağlantılardan devam edin.</p><a class="button" href="${origin}/">Ana sayfaya dön</a><nav aria-label="Yardımcı bağlantılar">${pages.map(p=>`<a href="${absolute(p.slug+'/')}">${e(p.label)}</a>`).join('')}</nav></main></body></html>\n`);
console.log('Built static text, metadata, Hotel schema, '+pages.length+' detail pages, XML sitemap, robots.txt and 404.');
