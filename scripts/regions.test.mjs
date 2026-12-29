import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {directionsUrl,renderDetailPage} from './seo-core.mjs';

const json=name=>JSON.parse(fs.readFileSync(name,'utf8'));
const pages=json('content/seo-pages.json'),data=json('dist/site-content.json');
const renditions=json('dist/photo-renditions.json'),maps=json('dist/reviews.json').sourceUrl;
const page=slug=>fs.readFileSync('dist/'+slug+'/index.html','utf8');
const render=(slug,url=maps,model=data)=>renderDetailPage(model,pages.find(p=>p.slug===slug),pages,url,renditions);
const hotel=url=>new URL(directionsUrl(data,url)).searchParams.get('destination');
const mapLinks=html=>[...html.matchAll(/href="(https:\/\/www\.google\.com\/maps\/dir\/[^"]*)"/g)]
  .map(m=>Object.fromEntries(new URL(m[1].replaceAll('&amp;','&')).searchParams));
const bal='balikesir-deniz-tatili',band='bandirma-erdek-ulasim';

test('Province guide covers both coasts and sends families directly to the two-plan form',()=>{
  const html=page(bal);
  assert.match(html,/<dt>Marmara<\/dt>.*Erdek ve Kapıdağ/);
  assert.match(html,/<dt>Ege<\/dt>.*Ayvalık ve Edremit/);
  assert(html.includes('7–12 yaş')&&html.includes('Her odada 0–6 yaş arası bir çocuk ücretsiz konaklar.'));
  assert(html.includes('id="aileyle-deniz-tatili"'));
  for(const query of ['','aile=2-1&amp;','aile=2-2&amp;'])
    assert(html.includes('href="../rezervasyon/?'+query+'paket=ikisi#stay-request"'));
  const trip=mapLinks(html).find(r=>r.origin?.startsWith('Balıkesir Şehirlerarası'));
  assert.equal(trip.destination,hotel(maps));
  assert.equal(trip.travelmode,'driving');
});

test('Bandırma pier and bus terminal are distinct, reversible routes, including fallback without a pin',()=>{
  for(const url of [maps,'']){
    const html=render(band,url);
    const links=mapLinks(html).filter(r=>r.origin);
    assert.equal(links.length,5);
    const [port,bus,walk,returnPort,returnBus]=links;
    assert.match(port.origin,/Bandırma İDO İskelesi/);
    assert.match(bus.origin,/600 Evler.*136\/11/);
    assert.match(walk.origin,/Erdek Otogarı/);
    for(const leg of links){
      assert.equal(leg.api,'1');
      assert.equal(leg.travelmode,leg===walk?'walking':'driving');
    }
    for(const leg of [port,bus,walk])assert.equal(leg.destination,hotel(url));
    for(const [inbound,outbound] of [[port,returnPort],[bus,returnBus]]){
      assert.equal(outbound.origin,hotel(url));
      assert.equal(outbound.destination,inbound.origin);
    }
    assert(html.includes('href="#bandirma-otogar"')&&html.includes('href="#bandirma-iskele"'));
    assert(html.includes('120 numaralı')&&html.includes('https://www.gmka.gov.tr/'));
    assert(html.includes('href="https://www.ido.com.tr/"'));
    assert(html.includes('href="https://www.balikesirulasim.com.tr/otobus"'));
  }
});

test('Regional pages are accessible through related text and cannot restore deleted gallery items',()=>{
  const clean={...data,gallery:data.gallery.filter(p=>!/general-(entrance-jolly-09|beach-jolly-11)/.test(p.original))};
  for(const slug of [bal,band]){
    assert(!/general-(entrance-jolly-09|beach-jolly-11)/.test(render(slug,maps,clean)));
    assert.equal(render(slug),page(slug));
  }
  for(const source of [bal,'konum-ulasim','erdek-gezi-rehberi'])
    assert(page(source).split('</article>')[0].includes('href="../'+band+'/"'));
});

const weekend='erdek-hafta-sonu';
const section=(html,id)=>html.split('<section id="'+id+'"')[1].split('</section>')[0];

test('One crawlable weekend guide supports city selection and distinct driving choices without scripts',()=>{
  const html=page(weekend);
  const menu=html.split('id="rota-secimi"')[1].split('</nav>')[0];
  const towns=['istanbul','bursa','kocaeli','tekirdag'];
  assert.deepEqual([...menu.matchAll(/href="#([a-z]+)"/g)].map(m=>m[1]),towns);
  for(const id of towns){
    const local=section(html,id);
    assert(local.includes('href="#rota-secimi"')&&local.includes('href="#hafta-sonu-plani"'));
    assert(local.includes('class="arrival-routes"'));
    const legs=mapLinks(local);
    assert.equal(legs.length,id==='kocaeli'?2:1);
    for(const leg of legs){
      assert.equal(leg.travelmode,'driving');
      assert.equal(leg.destination,hotel(maps));
      assert.equal(leg.api,'1');
    }
  }
  const [izmit,gebze]=mapLinks(section(html,'kocaeli'));
  assert.match(izmit.origin,/İzmit/);
  assert.match(izmit.waypoints,/Karamürsel/);
  assert.match(gebze.origin,/Gebze/);
  assert.match(gebze.waypoints,/Osmangazi Köprüsü/);
  assert.match(mapLinks(section(html,'tekirdag'))[0].waypoints,/1915 Çanakkale/);
  assert.match(mapLinks(section(html,'istanbul'))[0].waypoints,/Osmangazi/);
  assert.match(section(html,'bursa'),/Karacabey/);
  for(const route of mapLinks(render(weekend,'')))assert.equal(route.destination,hotel(''));
  const canonical=html.match(/<link rel="canonical" href="([^"]+)"/)[1];
  assert.equal(canonical,'https://www.gulplajhotel.com/erdek-hafta-sonu/');
  assert.equal(render(weekend),html);
  assert(!page(band).includes('hafta-sonu.css'));
  for(const slug of [bal,band,'konum-ulasim','erdek-gezi-rehberi'])
    assert(page(slug).split('</article>')[0].includes('href="../'+weekend+'/"'));
});

test('Weekend plans use the managed check-in and checkout, the active gallery and a two-plan quote',()=>{
  const html=render(weekend,maps,{...data,checkIn:'15:10',checkOut:'10:45',
    gallery:data.gallery.filter(p=>!p.original.includes('general-dining-21'))});
  const stays=section(html,'hafta-sonu-plani');
  for(const line of ['<dt>1 gece</dt>','<dt>2 gece</dt>','15:10','10:45'])assert(stays.includes(line));
  assert(!stays.includes('general-dining-21'));
  assert(section(html,'hafta-sonu-fiyati').includes('href="../rezervasyon/?paket=ikisi#stay-request"'));
  const official=new Set(pages.find(p=>p.slug===weekend).sources.map(s=>s.url));
  for(const m of html.split('<article>')[1].split('</article>')[0].matchAll(/href="(https:[^"]+)"/g)){
    const link=decodeURIComponent(m[1].replaceAll('&amp;','&'));
    assert(link.startsWith('https://www.google.com/maps/dir/?api=1')||official.has(link),link);
  }
});
