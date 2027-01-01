import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {origin,homeTitle,escapeHtml,renderStaticContent,structuredData,metadata,renderDetailPage,applyMetadata,validateSeoPages,directionsUrl,galleryGroups} from './seo-core.mjs';
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const data=read('dist/site-content.json'),pages=read('content/seo-pages.json'),renditions=read('dist/photo-renditions.json'),mapsUrl=read('dist/reviews.json').sourceUrl;
const main=fs.readFileSync('dist/index.html','utf8');
const documents=[{url:origin+'/',file:'dist/index.html'},...pages.map(page=>({url:origin+'/'+page.slug+'/',file:'dist/'+page.slug+'/index.html'}))];
const blocks=html=>[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
const decode=html=>html.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');

test('All public pages have unique titles, canonicals, descriptions, H1s and connected structured data',()=>{
  const titles=new Set(),descriptions=new Set();
  for(const {url,file} of documents){
    const html=fs.readFileSync(file,'utf8');
    assert.equal([...html.matchAll(/<h1\b/g)].length,1,file);
    assert.equal([...html.matchAll(/rel="canonical"/g)].length,1);
    assert(html.includes(`rel="canonical" href="${url}"`));
    assert(!/content="noindex/.test(html));
    const title=html.match(/<title>(.*?)<\/title>/)?.[1],description=html.match(/name="description" content="([^"]+)"/)?.[1];
    assert(title&&description);assert(!titles.has(title));assert(!descriptions.has(description));titles.add(title);descriptions.add(description);
    assert(html.includes(`property="og:url" content="${url}"`));
    const json=blocks(html);assert.equal(json.length,1);
    const graph=json[0]['@graph'];
    assert.equal(graph.find(item=>item['@type']==='WebPage').url,url);
    const hotel=graph.find(item=>item['@type']==='Hotel');
    const sourceDigits=data.phone.replace(/\D/g,'');
    assert.equal(hotel.telephone,sourceDigits.startsWith('0')?'+90'+sourceDigits.slice(1):'+'+sourceDigits);assert.equal(hotel.address.addressLocality,'Erdek');
    assert(!('aggregateRating' in hotel)&&!('starRating' in hotel)&&!('priceRange' in hotel)&&!('offers' in hotel));
    if(url!==origin+'/')assert.equal(graph.find(item=>item['@type']==='BreadcrumbList').itemListElement[1].item,url);
  }
});

test('Sitemap includes exactly the canonical public routes and only existing images',()=>{
  const xml=fs.readFileSync('dist/sitemap.xml','utf8');
  const locations=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>decode(m[1]));
  assert.deepEqual(locations,[documents[0].url,origin+'/en/',...documents.slice(1).map(d=>d.url)]);assert.equal(new Set(locations).size,documents.length+1);
  assert(!xml.includes('<lastmod>'),'Do not manufacture freshness timestamps');
  for(const [,src] of xml.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)){
    const url=new URL(decode(src));assert.equal(url.origin,origin);assert(fs.statSync(path.join('dist',decodeURIComponent(url.pathname))).isFile());
  }
  const robots=fs.readFileSync('dist/robots.txt','utf8');assert(robots.includes('Sitemap: '+origin+'/sitemap.xml'));
  assert(!robots.includes('Disallow: /admin'),'Allow crawlers to read the admin noindex directive');
});

test('Official home page and Erdek comparison guide serve different search needs',()=>{
  const guide=fs.readFileSync('dist/erdek-konaklama/index.html','utf8');
  assert.match(main,/<title>Gülplaj Otel Erdek [^<]*Resmî Site<\/title>/);
  const benefits=main.split('<aside class="direct-benefits"')[1].split('</aside>')[0];
  assert(benefits.includes('href="./erdek-konaklama/"'));
  for(const html of [main,guide]){
    const web=blocks(html)[0]['@graph'].find(node=>node['@type']==='WebPage');
    assert.equal(decode(html.match(/<title>([^<]+)<\/title>/)[1]),web.name);
    assert.equal(decode(html.match(/name="description" content="([^"]+)"/)[1]),web.description);
    assert.equal(decode(html.match(/property="og:title" content="([^"]+)"/)[1]),web.name);
    assert.equal(decode(html.match(/property="og:description" content="([^"]+)"/)[1]),web.description);
    assert(!html.includes('<main data-nosnippet'));
    assert.match(html,/<div class="guest-assistant" data-nosnippet>/);
  }
  assert.match(main,/<div class="stay-fields" data-nosnippet>/);
  assert.match(guide,/<h1>Erdek’te nerede kalınır\?<\/h1>/);
  assert.match(guide,/<dl class="coast-choice">[\s\S]*<dt>Çuğra sahili<\/dt>[\s\S]*<dt>Erdek Limanı çevresi<\/dt>[\s\S]*<dt>Ocaklar<\/dt>/);
  assert(guide.includes('https://balikesir.ktb.gov.tr/TR-90608/kiyi-turizmi.html'));
  assert(guide.includes('https://www.balikesirulasim.com.tr/sayfa/terminaller'));
  assert(!/₺|\d+ TL\b/.test(guide));
  for(const slug of ['odalar','fotograflar','cugra-plaji','konum-ulasim','yarim-pansiyon','balikesir-deniz-tatili','erdek-gezi-rehberi','sik-sorulan-sorular']){
    const article=fs.readFileSync('dist/'+slug+'/index.html','utf8').split('<article>')[1].split('</article>')[0];
    assert(article.includes('href="../erdek-konaklama/"'),slug);
  }
});

test('Comparison links carry only meal choice and optional room preset to our request form',()=>{
  const guide=fs.readFileSync('dist/erdek-konaklama/index.html','utf8');
  const options=guide.split('<div class="stay-comparison">')[1].split('</nav>')[0];
  const urls=[...options.matchAll(/href="([^"]+)"/g)].map(m=>new URL(decode(m[1]),origin+'/erdek-konaklama/'));
  assert.deepEqual(urls.map(u=>u.searchParams.get('aile')),[null,'2-1','2-2']);
  for(const url of urls){
    assert.equal(url.origin,origin);
    assert.equal(url.pathname,'/rezervasyon/');
    assert.equal(url.hash,'#stay-request');
    assert.equal(url.searchParams.get('paket'),'ikisi');
    assert([...url.searchParams.keys()].every(key=>['paket','aile'].includes(key)));
  }
});

test('Search intent targets resolve to indexable information pages with useful navigation',()=>{
  const intent=read('content/search-intent.json');
  const known=new Set(documents.map(d=>new URL(d.url).pathname));
  for(const group of intent.groups){assert(known.has(group.target));assert(group.queries.length>0);}
  const guide=fs.readFileSync('dist/erdek-konaklama/index.html','utf8');
  assert(guide.includes('Erdek otelleri arasında seçim yaparken'));
  assert(guide.includes('Gülplaj Otel’de konaklamayı'));
  for(const route of ['odalar','konum-ulasim','erdek-gezi-rehberi'])assert(guide.includes(`href="../${route}/"`));
  assert(main.includes('href="./erdek-konaklama/"'));
});

test('Information pages expose working section navigation and contextual next steps without JavaScript',()=>{
  for(const page of pages){
    const html=fs.readFileSync('dist/'+page.slug+'/index.html','utf8');
    const contents=html.match(/<nav id="page-contents"[\s\S]*?<\/nav>/)?.[0];assert(contents);
    for(const section of page.sections){
      assert(contents.includes(`href="#${section.id}"`));
      assert(html.includes(`id="${section.id}"`));
      for(const link of section.links||[])assert(html.includes(`href="..${link.target}"`));
    }
    const sources=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
    assert(sources.every(src=>/^\.\.\/(report-config|visitor-metrics|guest-assistant|photo-viewer|site-music)\.js\?v=[a-f0-9]+$/.test(src)),'Information pages only add optional enhancements; navigation remains in HTML');
  }
});

test('Editorial validation rejects duplicate anchors, malformed text and unexpected link destinations',()=>{
  const photoKeys=['roomPhoto','storyPhoto','experiencePhoto','bookingPhoto','heroPhoto'];
  assert.equal(validateSeoPages(pages,photoKeys),pages);
  for(const change of [
    p=>p[0].sections[0].id='room-summary',
    p=>p[0].sections[1].id=p[0].sections[0].id,
    p=>p[0].sections[0].id='x" onclick="alert(1)',
    p=>p[0].sections[0].paragraphs=[null],
    p=>p[0].sections[0].links=[{label:'Oda',target:'javascript:alert(1)'}],
    p=>p[0].sections[0].links=[{label:'Oda',target:'/missing/'}],
    p=>p[0].sources=[{label:'Kaynak',url:'https://www.balikesirulasim.com.tr.evil.example/'}],
    p=>p[0].sources=[{label:'Kaynak',url:'https://secret@www.balikesirulasim.com.tr/'}]
  ]){const changed=structuredClone(pages);change(changed);assert.throws(()=>validateSeoPages(changed,photoKeys));}
  const attack='<img src=x onerror=alert(1)>';
  const changed=structuredClone(pages[0]);changed.sections[0].heading=attack;changed.sections[0].links=[{target:'/odalar/',label:attack}];
  const html=renderDetailPage(data,changed,pages,mapsUrl,renditions);
  assert(!html.includes(attack));assert(html.includes(escapeHtml(attack)));
});

test('Directions use the current hotel address and room facts and answers follow managed content',()=>{
  const updated={...data,address:'Yeni Sokak & Sahil\nErdek, Balıkesir',checkIn:'15:30',checkOut:'10:30'};
  const destination=new URL(directionsUrl(updated));
  assert.equal(destination.origin,'https://www.google.com');assert.equal(destination.pathname,'/maps/dir/');
  assert.equal(destination.searchParams.get('api'),'1');assert.equal(destination.searchParams.get('destination'),'Gülplaj Hotel, Yeni Sokak & Sahil, Erdek, Balıkesir');
  const contact=renderDetailPage(updated,pages.find(p=>p.slug==='konum-ulasim'),pages,mapsUrl,renditions);
  const pin=new URL(directionsUrl(updated,mapsUrl));
  assert.equal(pin.searchParams.get('destination'),'40.4036239,27.7881534');
  assert(contact.includes(escapeHtml(pin.href)));
  assert(main.includes(escapeHtml(pin.href)));
  const rooms=renderDetailPage(updated,pages.find(p=>p.slug==='odalar'),pages,mapsUrl,renditions);
  assert(rooms.includes('15:30’ten itibaren')&&rooms.includes('En geç 10:30'));
  const faq=fs.readFileSync('dist/sik-sorulan-sorular/index.html','utf8');
  for(const item of data.faq)for(const html of [main,faq])assert(html.includes(escapeHtml(item.question))&&html.includes(escapeHtml(item.answer)));
});

test('Every local public link, fragment, stylesheet and image resolves within dist',()=>{
  const root=path.resolve('dist');
  for(const {file} of documents){
    const html=fs.readFileSync(file,'utf8'),ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
    for(const [,raw] of html.matchAll(/\b(?:src|href|data-original)="([^"]+)"/g)){
      const value=decode(raw);if(/^[a-z]+:|^\/\//i.test(value))continue;
      if(value==='#')continue;
      const [pathname,fragment]=value.split('#');
      let target=pathname?path.resolve(path.dirname(file),pathname.split('?')[0]):path.resolve(file);
      assert(target===root||target.startsWith(root+path.sep));assert(fs.existsSync(target),'Missing '+target);
      if(fs.statSync(target).isDirectory())target=path.join(target,'index.html');
      assert(fs.statSync(target).isFile());
      if(fragment)assert(fs.readFileSync(target,'utf8').includes(`id="${fragment}"`),'Missing fragment '+value);
    }
    for(const [,alt] of html.matchAll(/<img\b[^>]*\balt="([^"]*)"/g))if(file!=='dist/index.html')assert(alt.trim());
  }
});

test('Photo page renders every managed image with caption, original link and matching structured data and sitemap',()=>{
  const html=fs.readFileSync('dist/fotograflar/index.html','utf8');
  const figures=[...html.matchAll(/<figure><a href="([^"]+)"[^>]*>[\s\S]*?<\/figure>/g)];
  assert.equal(figures.length,data.gallery.length);
  const graph=blocks(html)[0]['@graph'];
  const list=graph.find(item=>item['@type']==='WebPage').mainEntity;
  assert.equal(list.numberOfItems,data.gallery.length);
  const byUrl=new Map(list.itemListElement.map(entry=>[entry.item.contentUrl,entry.item]));
  for(const photo of data.gallery){
    const figure=figures.find(m=>m[1]==='../'+photo.original)?.[0];assert(figure);
    assert(figure.includes('<h3>'+escapeHtml(photo.title)+'</h3>'));
    assert(figure.includes('alt="'+escapeHtml(photo.alt)+'"'));
    assert(figure.includes('loading="lazy"'));assert(!figure.includes(' hidden'));
    const item=byUrl.get(origin+'/'+photo.original);
    assert.equal(item.caption,photo.title);
    assert.equal(item.description,photo.alt);
    assert.equal(item.thumbnailUrl,origin+'/'+photo.src);
  }
  const xml=fs.readFileSync('dist/sitemap.xml','utf8');
  const entry=xml.match(/<url><loc>https:\/\/www\.gulplajhotel\.com\/fotograflar\/<\/loc>[\s\S]*?<\/url>/)?.[0];assert(entry);
  assert.equal([...entry.matchAll(/<image:loc>/g)].length,new Set(data.gallery.map(p=>p.original)).size);
  assert(main.includes('href="./fotograflar/"'));
});

test('Managed photo removal and edited captions update the photo page and schema without stale items',()=>{
  const page=pages.find(p=>p.slug==='fotograflar');
  const removed=data.gallery.filter(p=>p.category==='bathrooms');
  const gallery=structuredClone(data.gallery.filter(p=>p.category!=='bathrooms'));
  gallery[0].title='<img src=x onerror=alert(1)> $&';gallery[0].alt='Yeni açıklama </script> & ayrıntı';
  const updated={...data,gallery};
  const html=renderDetailPage(updated,page,pages,mapsUrl,renditions);
  assert(!html.includes('id="photos-bathrooms"'));assert(!html.includes('href="#photos-bathrooms"'));
  for(const p of removed)assert(!html.includes(p.original));
  assert(html.includes(escapeHtml(gallery[0].title)));assert(!html.includes(gallery[0].title));
  const graph=blocks(html)[0]['@graph'];const list=graph.find(item=>item['@type']==='WebPage').mainEntity;
  assert.equal(list.numberOfItems,gallery.length);
  const edited=list.itemListElement.find(({item})=>item.contentUrl===origin+'/'+gallery[0].original).item;
  assert.equal(edited.caption,gallery[0].title);assert.equal(edited.description,gallery[0].alt);
  assert.deepEqual(graph.find(item=>item['@type']==='WebSite').alternateName,['Gülplaj Otel','Gulplaj Hotel']);
});

test('Visible homepage cover, image description and both preview tags follow the first frame or a custom cover',()=>{
  for(const photo of [data.gallery.find(p=>p.src===data.storyPhoto),data.gallery.find(p=>p.src===data.heroPhoto)]){
    const frame=main.replace(/(<img class="hero-image"[^>]*data-original="\.\/)[^"]+/,(_,prefix)=>prefix+photo.original);
    const html=applyMetadata(frame,data,mapsUrl);
    const primary=blocks(html)[0]['@graph'].find(i=>i['@type']==='WebPage').primaryImageOfPage;
    assert.equal(primary.url,origin+'/'+photo.original);assert.equal(primary.description,photo.alt);
    for(const key of ['property="og:image"','name="twitter:image"'])assert(html.includes(key+' content="'+primary.url+'"'));
  }
});

test('Every managed category can be reached without JavaScript, follows the photo order and hides empty links',()=>{
  const galleryPage=pages.find(p=>p.slug==='fotograflar');
  const albums=galleryGroups(data);
  const galleryHtml=renderDetailPage(data,galleryPage,pages,mapsUrl,renditions);
  const list=blocks(galleryHtml)[0]['@graph'].find(i=>i['@type']==='WebPage').mainEntity;
  assert.deepEqual(albums.flatMap(a=>a.photos.map(p=>origin+'/'+p.original)),list.itemListElement.map(i=>i.item.contentUrl));
  assert.equal(albums.flatMap(a=>a.photos).length,data.gallery.length);
  for(const album of albums){
    const anchor='photos-'+album.key;
    assert(galleryHtml.includes('href="#'+anchor+'"'));
    assert(galleryHtml.includes('id="'+anchor+'"'));
    const remaining=data.gallery.filter(p=>p.category!==album.key);
    if(!remaining.length)continue;
    const changed={...data,gallery:remaining};
    for(const key of ['roomPhoto','heroPhoto','experiencePhoto','storyPhoto','bookingPhoto']){
      if(!remaining.some(p=>p.src===changed[key]))changed[key]=remaining[0].src;
    }
    for(const page of pages){
      const html=renderDetailPage(changed,page,pages,mapsUrl,renditions);
      assert(!html.includes('#'+anchor+'"'),page.slug+' links to a removed album');
      assert(!html.includes('id="'+anchor+'"'));
    }
  }
});

test('Admin updates reach static HTML, schema and detail pages without JavaScript',()=>{
  const updated={...data,heroTitle:'Güncellenmiş ana başlık',heroAccent:'Yeni bir mola',metaDescription:'Güncel otel açıklaması',phone:'0266 835 12 34',address:'Güncel adres\nErdek, Balıkesir',checkIn:'15:30',checkOut:'10:30',aboutText:'Yeni otel tanıtımı',aboutSecond:'Yeni ikinci paragraf',roomTitle:'Yeni oda adı',roomDescription:'Güncel oda açıklaması',bookingTitle:'Yeni rezervasyon başlığı',bookingAccent:'yeni vurgu',bookingIntro:'Yeni rezervasyon tanıtımı',faq:[{question:'Güncel soru?',answer:'Güncel yanıt.'}]};
  const html=renderStaticContent(main,updated);
  for(const field of ['heroTitle','heroAccent','aboutText','aboutSecond','roomTitle','roomDescription','bookingIntro','phone'])assert(html.includes(updated[field]),field);
  assert(html.includes('Güncel soru?')&&html.includes('Güncel yanıt.'));assert(html.includes('15.30’ten itibaren'));assert(html.includes('tel:+902668351234'));
  const json=structuredData(updated,null,mapsUrl);assert.equal(json['@graph'][0].telephone,'+902668351234');assert.equal(json['@graph'][0].checkinTime,'15:30:00');
  assert(metadata(updated,null,mapsUrl).includes(updated.metaDescription));
  assert(renderDetailPage(updated,pages.find(p=>p.slug==='konum-ulasim'),pages,mapsUrl,renditions).includes('Güncel adres<br>Erdek, Balıkesir'));
  assert(renderDetailPage(updated,pages.find(p=>p.slug==='sik-sorulan-sorular'),pages,mapsUrl,renditions).includes('Güncel yanıt.'));
});

test('HTML and JSON-LD escape malicious editor text without weakening CSP',()=>{
  const attack='</script><script src="https://example.com/x.js"></script><img src=x onerror=alert(1)> & $1';
  const updated={...data,heroTitle:attack,metaDescription:attack,aboutText:attack,faq:[{question:attack,answer:attack}]};
  const html=renderStaticContent(main,updated);assert(html.includes(escapeHtml(attack)));assert.equal((html.match(/<script\b/g)||[]).length,(main.match(/<script\b/g)||[]).length);
  const head=metadata(updated,null,mapsUrl);assert(!head.includes(attack));
  const json=blocks(head);assert.equal(json[0]['@graph'][0].description,attack);
  assert.equal((head.match(/<script\b/g)||[]).length,1);assert(!head.includes('unsafe-inline'));
});

test('Repeated metadata builds preserve literal replacement tokens and do not duplicate tags',()=>{
  const description='$& $` '+"$'"+' </script><img src=x onerror=alert(1)>';
  const changed={...data,metaDescription:description};
  const once=applyMetadata(main,changed,mapsUrl),twice=applyMetadata(once,changed,mapsUrl);
  assert.equal(twice,once);
  assert.equal(blocks(twice)[0]['@graph'][0].description,description);
  assert.equal((twice.match(/<title>/g)||[]).length,1);
  assert.equal((twice.match(/rel="canonical"/g)||[]).length,1);
  assert.equal((twice.match(/<\/head>/g)||[]).length,1);
  assert.equal((twice.match(/name="google-site-verification"/g)||[]).length,1,'Ownership verification survives future admin publications');
});

test('Admin, embedded search and real 404 stay out of indexing',()=>{
  for(const file of ['dist/admin/index.html','dist/hotelrunner-search.html','dist/404.html'])assert(/name="robots" content="noindex/.test(fs.readFileSync(file,'utf8')),file);
  const html=fs.readFileSync('dist/404.html','utf8');assert(!/http-equiv="refresh"|location\./.test(html));
  assert(main.includes(homeTitle));
});

test('Turkish and English quote forms have room count and an unsent review',()=>{
  for(const [file,label,notice] of [
    ['dist/index.html','Talebinizi kontrol edin','Mesaj henüz gönderilmedi.'],
    ['dist/rezervasyon/index.html','Talebinizi kontrol edin','Mesaj henüz gönderilmedi.'],
    ['dist/en/index.html','Review your enquiry','Nothing has been sent yet.']
  ]){
    const html=fs.readFileSync(file,'utf8');
    assert.match(html,/<select name="rooms" aria-describedby="stay-room-error">/);
    assert(html.includes('data-fix-rooms')&&html.includes('data-edit-stay'));
    assert(html.includes('id="stay-date-error"'));
    assert.match(html,/<section class="stay-review" aria-labelledby="stay-review-title" hidden>/);
    assert(html.includes(label)&&html.includes(notice));
    assert.match(html,/<a class="button stay-send" target="_blank" rel="noopener noreferrer">/);
  }
});

test('English page exposes the quote action before the responsive hotel photograph',()=>{
  const html=fs.readFileSync('dist/en/index.html','utf8'),hero=html.match(/<section class="booking-contact-card english-hero">[\s\S]+?<\/section>/)?.[0];
  assert(hero);
  assert(hero.indexOf('href="#quote"')>=0&&hero.indexOf('href="#quote"')<hero.indexOf('<img '));
  assert.match(hero,/<img [^>]+srcset="[^"]+"[^>]+fetchpriority="high"/);
  assert.match(html,/<a class="button booking-whatsapp" href="https:\/\/wa\.me\/905\d{9}\?/);
});

test('Guest flow puts rooms, packages and a photo selection before practical details',()=>{
  const home=fs.readFileSync('dist/index.html','utf8');
  const expected=['rezervasyon','odalar','aile','plaj','deneyim','yorumlar','galeri','otel','olanaklar','konum','sorular'];
  const actual=[...home.matchAll(/<section id="([^"]+)"/g)].map(m=>m[1]).filter(id=>expected.includes(id));
  assert.deepEqual(actual,expected);
  const gallery=home.slice(home.indexOf('<section id="galeri"'),home.indexOf('</section>',home.indexOf('<section id="galeri"')));
  assert((gallery.match(/class="photo-open"/g)||[]).length<=12);
  assert(gallery.includes('href="./fotograflar/"'));
  const rooms=fs.readFileSync('dist/odalar/index.html','utf8');
  assert(rooms.indexOf('<section id="konaklama-paketi"')<rooms.indexOf('<section id="room-gallery"'));
  const quote=fs.readFileSync('dist/rezervasyon/index.html','utf8');
  assert(quote.indexOf('class="quote-steps"')<quote.indexOf('id="stay-request"'));
  const en=fs.readFileSync('dist/en/index.html','utf8');
  assert(en.indexOf('id="quote"')<en.indexOf('Rooms, meals and arrival'));
});

test('Direct stay planning is visibly separate from booking and preserves real navigation',()=>{
  const home=fs.readFileSync('dist/index.html','utf8');
  const frags=['id="tarih-planla"','id="odalar"','id="gulplaj-day-title"','id="olanaklar"'].map(k=>home.indexOf(k));
  assert(frags.every((index,i)=>index>=0&&(!i||index>frags[i-1])));
  assert(home.includes('WhatsApp mesajını hazırla')&&home.includes('Bu bir fiyat talebidir.'));
  assert.equal(home.split('id="stay-request"').length,2);
  for(const key of ['arrival','departure','adults','children','rooms','meal'])assert(home.includes('name="'+key+'"'));
  assert(home.includes('href="./rezervasyon/?paket=bb"')&&home.includes('href="./rezervasyon/?paket=hb"'));
  assert(home.includes('./stay-planning.js?v=3'));
  for(const page of ['dist/en/index.html','dist/rezervasyon/index.html'])assert(fs.readFileSync(page,'utf8').includes('data-stay-prefill hidden'));
});

test('Balıkesir provincial guide links to Erdek without changing quote indexing policy',()=>{
  const guide=fs.readFileSync('dist/balikesir-deniz-tatili/index.html','utf8');
  const home=fs.readFileSync('dist/index.html','utf8');
  assert(guide.includes('Gülplaj Hotel, Erdek’in Çuğra sahilinde yer alır.'));
  assert(guide.includes('https://balikesir.ktb.gov.tr/TR-90608/kiyi-turizmi.html'));
  assert(home.includes('href="./balikesir-deniz-tatili/"'));
  assert(fs.readFileSync('dist/sitemap.xml','utf8').includes('<loc>'+origin+'/balikesir-deniz-tatili/</loc>'));
  assert(fs.readFileSync('dist/rezervasyon/index.html','utf8').includes('content="noindex,follow"'));
  const js=fs.readFileSync('dist/stay-request.js','utf8');
  assert(js.includes('Kaynak: Gülplaj Hotel web sitesi')&&js.includes('Source: Gülplaj Hotel website'));
});


test('Homepage has a real photo story between packages and the gallery, with progressive controls',()=>{
  const home=fs.readFileSync('dist/index.html','utf8');
  assert(home.indexOf('id="deneyim"')<home.indexOf('id="gulplajda-bir-gun"'));
  assert(home.indexOf('id="gulplajda-bir-gun"')<home.indexOf('id="galeri"'));
  const day=home.split('<!-- GULPLAJ-DAY:START -->')[1].split('<!-- GULPLAJ-DAY:END -->')[0];
  assert.equal((day.match(/<article>/g)||[]).length,3);
  assert.match(day,/general-beach-jolly-11\.jpg/);
  assert.match(day,/class="gulplaj-day-controls" hidden/);
  assert.equal((day.match(/aria-controls="gulplaj-day-track"/g)||[]).length,2);
  assert.match(day,/href="\.\/rezervasyon\/\?paket=hb"/);
  assert.doesNotMatch(day,/<video|autoplay/);
  assert.match(home,/class="room-quick-facts"/);
});


test('Erdek and Balıkesir search pages help guests compare beach access and meal plans accurately',()=>{
  const erdek=fs.readFileSync('dist/erdek-konaklama/index.html','utf8');
  const balikesir=fs.readFileSync('dist/balikesir-deniz-tatili/index.html','utf8');
  assert(erdek.includes('Erdek Otelleri İçin Konum ve Fiyat Rehberi'));
  assert(erdek.includes('Otelimizde yüzme havuzu bulunmaz'));
  assert(erdek.includes('vergiler dahil toplam konaklama bedeli'));
  assert(balikesir.includes('tesiste havuz yoktur'));
  assert(main.includes('href="./erdek-konaklama/">Erdek otelleri ve konaklama rehberi'));
  assert(main.includes('Gülplaj Hotel’de havuz var mı?'));
});


test('Verified tourism certificate number is visible HTML on every hotel promotion and reservation page',()=>{
  for(const {file} of [...documents,{file:'dist/rezervasyon/index.html'},{file:'dist/hotelrunner-search.html'}]){
    const html=fs.readFileSync(file,'utf8');
    const expected=file==='dist/index.html'?2:1;
    assert.equal([...html.matchAll(/<p class="tourism-certificate">Turizm İşletmesi Belge No: 180<\/p>/g)].length,expected,file);
  }
  const en=fs.readFileSync('dist/en/index.html','utf8');
  assert.equal([...en.matchAll(/<p class="tourism-certificate">Tourism Operation Certificate No: 180<\/p>/g)].length,2);
  const rebuilt=renderStaticContent(main,data);
  assert.equal([...rebuilt.matchAll(/<p class="tourism-certificate">Turizm İşletmesi Belge No: 180<\/p>/g)].length,2);
});

test('Quotes require complete confirmed dates, terms and exact child pricing',async()=>{
 const {default:quote}=await import('../dist/stay-prices.js');
 const period={from:'2028-06-01',until:'2028-07-01',meal:'bb',double:120000,extra:30000,payment:'test',cancellation:'test'};
 const rate=(ages,periods=[period],end='2028-06-03',rooms=1)=>quote(periods,'2028-06-01',end,'bb',2,ages,rooms);
 for(const [age,expected] of [[0,120000],[6,120000],[7,135000],[12,135000],[13,150000],[17,150000]]){
  const lines=rate([age]);
  assert.deepEqual(lines.map(r=>r.price),[expected,expected]);
 }
 for(const invalid of [[],[period,period],[{...period,payment:''}],[{...period,cancellation:''}],[{...period,until:'2028-06-02'}],[{...period,meal:'hb'}]])assert.equal(rate([],invalid),null);
 assert.equal(rate([6,7]),null);
 assert.equal(rate([],[period],'2028-06-02',2),null);
 assert.equal(rate([],[period],'2028-06-01'),null);
 assert.equal(rate([7],[{...period,extra:30001}]),null);
});

test('Direct contact has an on-page quote, room preferences and a visible availability note',()=>{
 const home=fs.readFileSync('dist/index.html','utf8');
 const hero=home.split('<div class="hero-content">')[1].split('<div class="hero-bottom">')[0];
 assert.match(hero,/class="coast-perks"/);
 assert.equal((hero.match(/<li>/g)||[]).length,4);
 assert.match(hero,/href="#tarih-planla">Otelden teklif al/);
 assert.equal((home.match(/class="direct-benefits"/g)||[]).length,1);
 for(const path of ['dist/index.html','dist/rezervasyon/index.html','dist/en/index.html']){
  const html=fs.readFileSync(path,'utf8');
  const form=html.split('<form id="stay-request"')[1].split('</form>')[0];
  assert.match(form,/name="bedding"/);
  assert.match(form,/type="checkbox" name="balcony"/);
  assert.match(form,/type="checkbox" name="cot"/);
  assert.match(form,/müsaitliği size yazılı olarak bildirir|subject to availability/);
 }
});

test('Family options link to editable quotes without collecting ages in URLs',()=>{
  for(const page of ['dist/index.html','dist/odalar/index.html']){
    const html=fs.readFileSync(page,'utf8');
    for(const [key,layout] of [['2-1','1 oda · 1 ek yatak'],['2-2','2 oda · Ek yataksız'],['2-3','2 oda · 1 ek yatak']]){
      assert(html.includes('rezervasyon/?aile='+key+'#stay-request"'));
      assert(html.includes(layout));
    }
    assert(html.includes('0–6 yaş')&&html.includes('7–12 yaş')&&html.includes('13 yaş ve üzeri'));
  }
  for(const file of ['dist/index.html','dist/en/index.html','dist/rezervasyon/index.html']){
    const html=fs.readFileSync(file,'utf8');
    assert(html.includes('data-age-note')&&html.includes('data-switch-plan')&&html.includes('name="nearby"'));
  }
});
test('Room gallery avoids duplicate hero and prioritises available balcony photos',()=>{
  const room=pages.find(p=>p.slug==='odalar');
  const html=renderDetailPage(data,room,pages,mapsUrl,renditions).split('id="room-gallery"')[1].split('</section>')[0];
  const featured=data.gallery.find(p=>p.src===data.roomPhoto);
  assert(!html.includes(featured.original));
  const balcony=data.gallery.find(p=>p.category==='rooms'&&p.src!==data.roomPhoto&&p.src.includes('balcony'));
  if(balcony)assert(html.includes(balcony.original));
});

test('Four pages each contain four distinct Google quotes, with the original links and overall score',()=>{
  const data=read('dist/reviews.json'),home=fs.readFileSync('dist/index.html','utf8');
  const section=home.split('<!-- guest-reviews:start -->')[1].split('<!-- guest-reviews:end -->')[0];
  const cards=section.match(/<article class="guest-review"[^]*?<\/article>/g);
  assert.equal(cards.length,16);
  assert.equal(cards.length,data.reviews.length);
  for(const field of ['author','reviewId','sourceUrl','excerpt']){
    assert.equal(new Set(data.reviews.map(r=>r[field])).size,16,field);
  }
  const sheets=section.split('<div class="reviews-sheet"').slice(1);
  assert.equal(sheets.length,4);
  sheets.forEach((sheet,i)=>{
    assert(sheet.startsWith(' id="yorum-sayfasi-'+(i+1)+'"'));
    assert(section.includes('aria-controls="yorum-sayfasi-'+(i+1)+'"'));
    assert(sheet.includes('src="./'+data.pagePhotos[i]+'"')&&sheet.includes('loading="lazy"'));
    assert.equal((sheet.match(/<article class="guest-review"/g)||[]).length,4);
    for(const card of cards.slice(i*4,i*4+4)) assert(sheet.includes(card));
  });
  assert.doesNotMatch(section,/özet|review-topic|review-summary/i);
  assert(section.includes(escapeHtml(data.selection)));
  assert.equal((section.match(/class="review-page"/g)||[]).length,4);
  for (const id of ['review-prev','review-next','review-pause','review-position','review-back','review-forward','review-range']) assert(section.includes('id="'+id+'"'));
  cards.forEach((card,i)=>{
    const review=data.reviews[i];
    assert.equal(review.rating,5);
    assert.match(review.sourceUrl,/^https:\/\/maps\.app\.goo\.gl\/[A-Za-z0-9]+$/);
    assert(!('summary' in review));
    assert(card.includes('<strong>'+escapeHtml(review.author)+'</strong>'));
    assert(card.includes('<blockquote cite="'+review.sourceUrl+'">“'+escapeHtml(review.excerpt)+'”</blockquote>'));
    assert(card.includes('href="'+review.sourceUrl+'" target="_blank" rel="noopener noreferrer"'));
    assert(card.includes('★★★★★</span>5/5'));
    assert(card.includes('id="yorum-'+(i+1)+'"'));
  });
  assert(section.includes('<time datetime="'+data.checkedAt+'">'));
  assert(section.includes('href="'+escapeHtml(data.sourceUrl)+'"'));
  assert(section.includes('href="'+escapeHtml(data.reviewRequestUrl)+'"'));
  assert(home.includes('Google '+String(data.rating).replace('.',',')+'/5 · '+data.reviewCount+' değerlendirme'));
  assert(home.includes('https://turkiyeturizmansiklopedisi.com/erdek-gulplaj-otel'));
  assert(home.includes('https://www.ktb.gov.tr/genel/searchhotelgenel.aspx?lang=tr'));
});
test('Booking information can be read before sending a message',()=>{
 for(const file of ['dist/index.html','dist/rezervasyon/index.html','dist/en/index.html']){
  const html=fs.readFileSync(file,'utf8');
  const note=html.split('<details class="stay-trust">')[1].split('</details>')[0];
  assert(note.includes('WhatsApp'));
  assert(note.includes('#kosullar'));
  assert.match(note,/yazılı rezervasyon onayını|written booking confirmation/);
  assert.match(note,/Kart bilgilerinizi|Never send card details/);
 }
});

test('Public pages use screen-sized photographs and defer offscreen gallery photos',()=>{
  const processed=Object.values(renditions).filter(pair=>pair.screen);
  assert(processed.length>0);
  for(const {screen,screenWidth} of processed){
    assert.match(screen,/^assets\/screen\/[a-z0-9/-]+\.webp$/);
    assert(screenWidth<=1600);
    assert(fs.statSync(path.join('dist',screen)).size>0);
  }
  for(const {file} of [...documents,{file:'dist/en/index.html'}]){
    const html=fs.readFileSync(file,'utf8');
    for(const [tag] of html.matchAll(/<img [^>]*srcset="[^"]+"[^>]*>/g)){
      assert.match(tag,/loading="lazy"|fetchpriority="high"/);
      for(const [,width] of tag.matchAll(/ (\d+)w/g))assert(Number(width)<=1600,file+' requests a full-size original');
    }
  }
  assert.equal((main.match(/<img [^>]*fetchpriority="high"/g)||[]).length,1);
  assert(main.includes('data-original='));
});

test('Public gallery is static and only the admin preview needs runtime content rendering',()=>{
  const source=fs.readFileSync('dist/content-renderer.js','utf8');
  const gate=source.indexOf("get('admin-preview')!=='1'");
  assert(gate!==-1 && gate<source.indexOf("fetch('./site-content.json'"));
  assert(source.indexOf("img.loading='lazy'")<source.indexOf("img.src=imageUrl(photo.src)"));
  assert.match(main,/class="mobile-menu-quote" href="#tarih-planla"/);
});

test('English and Turkish home pages declare reciprocal languages in head and localized names',()=>{
  for(const [path,locale] of [['','tr-TR'],['en/','en']]){
    const html=fs.readFileSync('dist/'+path+'index.html','utf8');
    const head=html.split('</head>')[0];
    const alternates=[...head.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)];
    assert.deepEqual(alternates.map(m=>[m[1],m[2]]),[['tr',origin+'/'],['en',origin+'/en/'],['x-default',origin+'/']]);
    const graph=blocks(html)[0]['@graph'];
    const wp=graph.find(o=>o['@type']==='WebPage');
    assert.equal(wp.inLanguage,locale);
    assert.equal(wp.url,origin+'/'+path);
    assert.deepEqual(graph.find(o=>o['@type']==='WebSite').inLanguage,['tr-TR','en']);
  }
  assert.throws(()=>structuredData(data,{slug:'en',photoKey:'heroPhoto',label:' '},mapsUrl),/breadcrumb/);
});

test('Breadcrumbs match visible trails, have names and point to the right canonical on every detail page',()=>{
  for(const path of ['en',...pages.map(p=>p.slug)]){
    const html=fs.readFileSync('dist/'+path+'/index.html','utf8');
    const graph=blocks(html)[0]['@graph'];
    const crumbs=graph.find(o=>o['@type']==='BreadcrumbList');
    const visible=html.match(/<nav [^>]*class="(?:guide-breadcrumb|english-path)"[^>]*>(.*?)<\/nav>/)[1];
    assert.equal(crumbs['@id'],graph.find(o=>o['@type']==='WebPage').breadcrumb['@id']);
    assert.equal(crumbs.itemListElement.length,2);
    crumbs.itemListElement.forEach((c,i)=>{
      assert.equal(c.position,i+1);
      assert.equal(c.item,i?origin+'/'+path+'/':origin+'/');
      assert(c.name.trim()&&decode(visible).includes(c.name));
    });
  }
});

test('Hotel entity uses the property pin, public identity and confirmed facilities',()=>{
  for(const {file} of [...documents,{file:'dist/en/index.html'}]){
    const html=fs.readFileSync(file,'utf8');
    const hotel=blocks(html)[0]['@graph'].find(o=>o['@type']==='Hotel');
    assert.equal(hotel.geo.latitude+','+hotel.geo.longitude,new URL(directionsUrl(data,mapsUrl)).searchParams.get('destination'));
    assert.equal(hotel.identifier.value,'180');
    assert.equal(hotel.sameAs[0],'https://www.instagram.com/gulplajotel/');
    assert(hotel.amenityFeature.some(a=>/otopark|parking/.test(a.name)));
    assert(!hotel.offers&&!hotel.priceRange&&!hotel.aggregateRating);
  }
  const other=structuredData(data,null,'https://example.com/!3d0!4d0!');
  assert.equal(other['@graph'][0].geo,undefined);
});

test('Meal and beach guides are linked in context, and the meal comparison requests no payment',()=>{
  for(const slug of ['cugra-plaji','yarim-pansiyon']){
    assert(main.split('<!-- PLANNING:START -->')[0].includes('href="./'+slug+'/"'));
    const guide=fs.readFileSync('dist/erdek-konaklama/index.html','utf8');
    assert(guide.split('<article>')[1].split('</article>')[0].includes('href="../'+slug+'/"'));
  }
  const meals=fs.readFileSync('dist/yarim-pansiyon/index.html','utf8');
  for(const code of ['bb','hb','ikisi'])assert(meals.includes('href="../rezervasyon/?paket='+code+'#stay-request"'));
  assert(meals.includes('scope="row">Akşam yemeği</th><td>Hariç</td><td><strong>Dahil'));
  assert(!meals.includes('₺'));
  const coast=pages.find(p=>p.slug==='cugra-plaji');
  const removed='assets/exterior/general-entrance-jolly-17.jpg';
  const changed={...data,gallery:data.gallery.filter(p=>p.original!==removed)};
  assert(!renderDetailPage(changed,coast,pages,mapsUrl,renditions).includes('general-entrance-jolly-17'));
});

test('Sitemap images are the originals of photographs actually rendered on that page',()=>{
  const map=fs.readFileSync('dist/sitemap.xml','utf8');
  for(const {url,file} of [...documents,{file:'dist/en/index.html',url:origin+'/en/'}]){
    const block=map.split('<loc>'+url+'</loc>')[1].split('</url>')[0];
    const html=fs.readFileSync(file,'utf8');
    const list=[...block.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(m=>m[1]);
    assert(list.length>0&&list.length===new Set(list).size);
    for(const image of data.gallery){
      const shown=html.includes('/'+image.src+'"')||html.includes('/'+image.src+' 960w');
      assert.equal(list.includes(origin+'/'+image.original),shown,file+' '+image.src);
    }
  }
});

test('Guest routes start at the official hotel pin and use specific destinations',()=>{
  const route=pages.find(p=>p.slug==='erdek-konaklama');
  for(const maps of [mapsUrl,null]){
    const html=renderDetailPage(data,route,pages,maps,renditions);
    const locations=html.split('<dl class="coast-choice">')[1].split('</dl>')[0];
    const routes=[...locations.matchAll(/href="(https:[^"]+)"/g)].map(m=>new URL(decode(m[1])));
    assert.equal(routes.length,2);
    const hotel=new URL(directionsUrl(data,maps)).searchParams.get('destination');
    assert.deepEqual(routes.map(r=>r.searchParams.get('travelmode')),['walking','driving']);
    assert(routes[0].searchParams.get('destination').includes('Erdek Feribot İskelesi'));
    assert(routes[1].searchParams.get('destination').includes('Ocaklar Halk Plajı'));
    for(const url of routes){
      assert.equal(url.origin+url.pathname,'https://www.google.com/maps/dir/');
      assert.equal(url.searchParams.get('api'),'1');
      assert.equal(url.searchParams.get('origin'),hotel);
    }
  }
});

test('Routes from Erdek’s bus station and ferry pier share the hotel’s exact destination',()=>{
  const html=fs.readFileSync('dist/konum-ulasim/index.html','utf8');
  const routes=html.split('class="arrival-routes"')[1].split('</nav>')[0];
  const links=[...routes.matchAll(/href="([^"]+)"/g)].map(m=>new URL(decode(m[1])));
  assert.equal(links.length,2);
  assert(new Set(links.map(l=>l.searchParams.get('origin'))).size===2);
  for(const url of links){
    assert.equal(url.origin,'https://www.google.com');
    assert.equal(url.searchParams.get('destination'),new URL(directionsUrl(data,mapsUrl)).searchParams.get('destination'));
    assert(url.searchParams.get('origin').includes('Erdek'));
  }
});
