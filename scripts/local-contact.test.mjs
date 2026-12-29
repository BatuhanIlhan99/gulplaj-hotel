import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {origin,localContact,homeContact,renderDetailPage,phoneHref,directionsUrl,structuredData} from './seo-core.mjs';

const read=name=>fs.readFileSync(name,'utf8');
const data=JSON.parse(read('dist/site-content.json'));
const maps=JSON.parse(read('dist/reviews.json')).sourceUrl;
const pages=JSON.parse(read('content/seo-pages.json'));
const page=pages.find(x=>x.slug==='konum-ulasim');
const render=model=>renderDetailPage(model,page,pages,maps,JSON.parse(read('dist/photo-renditions.json')));
const urls=markup=>Array.from(markup.matchAll(/href="([^"]+)"/g),m=>new URL(m[1].replaceAll('&amp;','&'),origin+'/konum-ulasim/'));

test('Public contact paths work without JS, match the managed phones and use the actual Google pin',()=>{
  const home=read('dist/index.html'),guide=read('dist/konum-ulasim/index.html');
  assert(home.includes(homeContact(data,maps)));
  assert(guide.includes(localContact(data,maps)));
  assert.equal(guide.split('id="contact"').length,2);
  assert(guide.indexOf('id="contact"')<guide.indexOf('id="page-contents"'));
  for(const content of [localContact(data,maps,true),localContact(data,maps)]){
    const links=urls(content);
    assert.deepEqual(links.filter(u=>u.protocol==='tel:').map(u=>u.href),[data.phone,data.phone2].filter(Boolean).map(phoneHref));
    assert.equal(links.find(u=>u.hostname==='www.google.com')?.href,directionsUrl(data,maps));
    assert.equal(links.find(u=>u.hostname==='wa.me')?.pathname,'/'+phoneHref(data.phone2).slice(5));
    assert(!content.includes('hotelrunner.com'));
    assert(!/<iframe|onclick=|<script/.test(content));
  }
  const actions=urls(guide).filter(u=>u.pathname==='/rezervasyon/');
  assert(actions.length>=4);
  for(const url of actions){
    assert.equal(url.origin,origin);
    assert.equal(url.hash,'#stay-request');
    assert.deepEqual(Object.fromEntries(url.searchParams),{paket:'ikisi',kaynak:'iletisim'});
  }
  assert(read('dist/rezervasyon/index.html').includes('href="../konum-ulasim/"'));
});

test('Contact results follow number changes, escape addresses and never invent a WhatsApp number',()=>{
  const updated={...data,phone2:'+90 555 555 00 11',address:'<Sahil> & Otel\nErdek'};
  const html=localContact(updated,null);
  assert(!html.includes('<Sahil>')&&html.includes('&lt;Sahil&gt; &amp; Otel<br>Erdek'));
  assert(html.includes('wa.me/905555550011?'));
  assert(html.includes('tel:+905555550011'));
  assert(!html.includes(phoneHref(data.phone2)));
  for(const phone2 of ['',data.phone]){
    const next=localContact({...updated,phone2},maps);
    assert(!next.includes('wa.me/'));
    assert(next.includes(phoneHref(data.phone)));
  }
  assert(!homeContact({...data,phone2:''},maps).includes('href="tel:"'));
  const json=structuredData({...data,phone2:''},page,maps)['@graph'];
  assert(!('contactPoint' in json[0]));
});

test('The arrival page and its search preview use the same current, removable facade photo',()=>{
  const key='general-entrance-jolly-17.jpg';
  const removed={...data,gallery:data.gallery.filter(p=>!p.original.endsWith('/'+key))};
  for(const model of [data,removed]){
    const html=render(model);
    const hero=html.split('<section class="guide-hero">')[1].split('</section>')[0];
    const graph=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])['@graph'];
    const web=graph.find(i=>i['@type']==='WebPage'),hotel=graph.find(i=>i['@type']==='Hotel');
    const photo=model.gallery.find(p=>hero.includes('src="../'+p.src+'"'));
    assert(photo);
    assert.equal(web.primaryImageOfPage.url,origin+'/'+photo.original);
    assert.equal(web.mainEntity['@id'],hotel['@id']);
    assert.equal(web.additionalType,'https://schema.org/ContactPage');
    assert.equal(hotel.contactPoint[0].url,origin+'/rezervasyon/');
    assert.equal(hotel.contactPoint[0].telephone,phoneHref(data.phone2).slice(4));
    assert(hotel.sameAs.includes('https://www.instagram.com/gulplajotel/'));
    assert(hotel.sameAs.includes('https://www.facebook.com/gulplaj1965/'));
    if(model===removed)assert(!html.includes(key));
  }
});

test('Family and parking terms match the hotel rules in the guides, quote and assistant',()=>{
  for(const file of ['index.html','odalar/index.html','rezervasyon/index.html','sik-sorulan-sorular/index.html','balikesir-deniz-tatili/index.html','konum-ulasim/index.html']){
    const html=read('dist/'+file);
    assert(html.includes('Her odada 0–6 yaş arası bir çocuk ücretsiz konaklar.'),file);
    assert(!html.includes('0–6 yaş ücretsiz'),file);
    assert(html.includes('7–12 yaş')&&html.includes('13 yaş ve üzeri'),file);
    assert(html.includes('Otelin kendi otoparkı tesis içindedir'),file);
  }
  const en=read('dist/en/index.html');
  assert(en.includes('One child aged 0–6 per room stays free.'));
  assert(en.includes('On-site parking is free'));
});

test('Pet information, the optional quote checkbox and translated pages follow the hotel setting',async()=>{
  const {renderBookingPage}=await import('./booking-page.mjs');
  const {englishPage}=await import('./english-page.mjs');
  const {guestAssistant,faqHtml}=await import('./seo-core.mjs');
  const renditions=JSON.parse(read('dist/photo-renditions.json'));
  for(const on of [true,false]){
    const subject={...data,petsStayFree:on};
    const en=englishPage(subject,maps,renditions);
    const booking=renderBookingPage(subject);
    const hotel=structuredData(subject,page,maps)['@graph'].find(p=>p['@type']==='Hotel');
    assert.equal(hotel.petsAllowed,on?true:undefined);
    assert.equal(hotel.amenityFeature.some(x=>x.name==='Evcil hayvanlar için ek ücret yok'),on);
    for(const html of [guestAssistant(subject),faqHtml(subject),booking])assert.equal(html.includes('Ek ücret almıyoruz.'),on);
    for(const html of [booking,en])assert.equal(html.includes('type="checkbox" name="pet"'),on);
    assert.equal(en.includes('Pets are welcome at no extra charge.'),on);
    assert(!en.includes('name="pet" checked')&&!booking.includes('name="pet" checked'));
    assert(booking.includes('name="bedding"'));
  }
});

test('No rendered hotel page points at the old redirected domain',()=>{
  for(const file of ['index.html','en/index.html','rezervasyon/index.html',...pages.map(p=>p.slug+'/index.html')]){
    assert.doesNotMatch(read('dist/'+file),/hotelgulplaj\.com/i,file);
  }
});
