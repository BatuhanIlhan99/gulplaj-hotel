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
  assert(html.includes('7–12 yaş')&&html.includes('0–6 yaş ücretsiz'));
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
