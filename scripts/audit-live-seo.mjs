// Read-only audit of the deployed site. Run from the repository root with Node 22+.
// An optional output filename records the result; no credentials or cookies are used.
import fs from 'node:fs';
import contentModel from '../dist/content-model.js';
import {origin,phoneHref,homeTitle,escapeHtml} from './seo-core.mjs';

const pages=JSON.parse(fs.readFileSync('content/seo-pages.json','utf8'));
const paths=['/','/en/',...pages.map(p=>'/'+p.slug+'/')];
const checks=[];
const check=(scope,name,passed,detail='')=>checks.push({scope,name,passed:Boolean(passed),...(detail?{detail}: {})});
const decode=s=>s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
const requests=new Map();
async function get(url){
  if(!requests.has(url))requests.set(url,(async()=>{
    try{
      const response=await fetch(url,{signal:AbortSignal.timeout(20000),headers:{'User-Agent':'GulplajSiteAudit/1.0'}});
      return {status:response.status,url:response.url,redirected:response.redirected,headers:response.headers,body:await response.text()};
    }catch(error){return {status:0,url,body:'',headers:new Headers(),error:error.message};}
  })());
  return requests.get(url);
}
async function batch(items,fn){
  for(let i=0;i<items.length;i+=4)await Promise.all(items.slice(i,i+4).map(fn));
}
const contentResponse=await get(origin+'/site-content.json');
let data;
try{
  const candidate=JSON.parse(contentResponse.body);
  if(Array.isArray(candidate.gallery)&&['phone','address','checkIn','checkOut'].every(key=>typeof candidate[key]==='string'))data=candidate;
}catch{}
check('/site-content.json','Published managed content is readable',contentResponse.status===200&&Array.isArray(data?.gallery));
const titles=new Set(),descriptions=new Set();
await batch(paths,async route=>{
  const response=await get(origin+route),html=response.body;
  check(route,'HTTP 200',response.status===200,response.error||String(response.status));
  check(route,'Final address uses canonical HTTPS URL',response.url===origin+route);
  const canonicals=[...html.matchAll(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/g)];
  check(route,'One matching canonical',canonicals.length===1&&decode(canonicals[0][1])===origin+route);
  const title=html.match(/<title>([\s\S]*?)<\/title>/)?.[1];
  const description=html.match(/<meta\b[^>]*name="description"[^>]*content="([^"]+)"/)?.[1];
  check(route,'Unique nonempty title',title?.trim()&&!titles.has(title));titles.add(title);
  check(route,'Unique nonempty search description',description?.trim()&&!descriptions.has(description));descriptions.add(description);
  check(route,'Exactly one H1',[...html.matchAll(/<h1\b/g)].length===1);
  check(route,'No accidental noindex',!/<meta\b[^>]*name="robots"[^>]*content="[^"]*noindex/i.test(html)&&!/noindex/i.test(response.headers.get('x-robots-tag')||''));
  let graph;
  try{
    const blocks=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    if(blocks.length===1)graph=JSON.parse(blocks[0][1])['@graph'];
    if(!Array.isArray(graph))graph=undefined;
  }catch{}
  const hotel=graph?.find(item=>item['@type']==='Hotel');
  check(route,'No reference to redirected former domain',!/hotelgulplaj\.com/i.test(html));
  const pets=data?.petsStayFree===true;
  const petCopy=route==='/en/'?'Pets are welcome at no extra charge.':contentModel.petFaq.answer;
  check(route,'Pet terms match published setting, guest copy and hotel markup',
    hotel&&hotel.petsAllowed===(pets?true:undefined)&&html.includes(petCopy)===pets&&
    (!['/','/en/'].includes(route)||html.includes('name="pet"')===pets));
  check(route,'Hotel and page structured data resolve',hotel&&graph?.some(item=>item['@type']==='WebPage'&&item.url===origin+route));
  const webPage=graph?.find(item=>item['@type']==='WebPage');
  for(const [key,text,value] of [['title',title,webPage?.name],['description',description,webPage?.description]]){
    check(route,'Search and share '+key+' agree with the page',text&&decode(text)===value&&
      ['property="og:','name="twitter:'].every(prefix=>html.includes('<meta '+prefix+key+'" content="'+text+'">')));
  }
  const regional=['/balikesir-deniz-tatili/','/bandirma-erdek-ulasim/','/erdek-hafta-sonu/'];
  if(route==='/'){
    const nav=html.split('id="erdek"')[1]?.split('</nav>')[0]||'';
    check(route,'Planning links cover the regional guides',regional.every(path=>nav.includes('href=".'+path+'"')));
  }
  if(regional.includes(route)){
    const guide=pages.find(item=>'/'+item.slug+'/'===route);
    const article=html.split('<article>')[1]?.split('</article>')[0]||'';
    check(route,'Current regional heading, title and description',webPage?.name===guide.title&&webPage?.description===guide.description&&html.includes('<h1>'+escapeHtml(guide.heading)+'</h1>'));
    check(route,'Regional sections and official source links',guide.sections.every(s=>article.includes('id="'+s.id+'"'))&&guide.sources.every(s=>article.includes('href="'+escapeHtml(s.url)+'"')));
    const legs=[...article.matchAll(/href="https:\/\/www\.google\.com\/maps\/dir\/\?([^"]+)"/g)].map(m=>new URLSearchParams(decode(m[1])));
    const stop=hotel?.geo?hotel.geo.latitude+','+hotel.geo.longitude:'';
    const inbound=legs.filter(p=>p.get('destination')===stop&&p.get('origin'));
    const outbound=legs.filter(p=>p.get('origin')===stop&&p.get('destination'));
    const count=route===regional[0]?1:route===regional[1]?3:5;
    check(route,'Distinct arrival routes end at the hotel',stop&&inbound.length===count&&new Set(inbound.map(p=>p.get('origin'))).size===count);
    if(route===regional[1]){
      check(route,'Bandırma return journeys reverse the two driving routes',outbound.length===2&&inbound.filter(p=>p.get('travelmode')==='driving').length===2&&inbound.filter(p=>p.get('travelmode')==='driving').every(p=>outbound.some(q=>q.get('destination')===p.get('origin'))));
    }else{
      check(route,'Two-plan quote is available from the article',article.includes('href="../rezervasyon/?paket=ikisi#stay-request"'));
    }
    if(route===regional[2]){
      const menu=html.split('id="rota-secimi"')[1]?.split('</nav>')[0]||'';
      check(route,'Every city can be reached from the first screen',['istanbul','bursa','kocaeli','tekirdag'].every(id=>menu.includes('href="#'+id+'"')&&article.includes('id="'+id+'"')));
    }
  }
  if(route==='/'){
    check(route,'Official title and managed description on home',webPage?.name===homeTitle&&webPage?.description===data?.metaDescription);
    check(route,'Direct link from home to the Erdek guide',html.split('<aside class="direct-benefits"')[1]?.split('</aside>')[0]?.includes('href="./erdek-konaklama/"'));
  }else if(route==='/erdek-konaklama/'){
    const guide=pages.find(item=>item.slug==='erdek-konaklama');
    check(route,'Current Erdek comparison heading and search text',webPage?.name===guide.title&&webPage?.description===guide.description&&html.includes('<h1>'+escapeHtml(guide.heading)+'</h1>'));
    const areas=html.split('<dl class="coast-choice">')[1]?.split('</dl>')[0]||'';
    check(route,'Three locations and two outbound routes',/Çuğra sahili[\s\S]*Erdek Limanı çevresi[\s\S]*Ocaklar/.test(areas)&&['walking','driving'].every(mode=>areas.includes('travelmode='+mode+'"')));
    const plans=html.split('<div class="stay-comparison">')[1]?.split('</nav>')[0]||'';
    check(route,'Three family presets point to the on-site two-package enquiry',['','aile=2-1&amp;','aile=2-2&amp;'].every(code=>plans.includes('href="../rezervasyon/?'+code+'paket=ikisi#stay-request"')));
  }else if(route!=='/en/'&&pages.find(p=>'/'+p.slug+'/'===route)?.sections.some(section=>section.links?.some(link=>link.target==='/erdek-konaklama/'))){
    const article=html.split('<article>')[1]?.split('</article>')[0];
    check(route,'Contextual path to the Erdek comparison',article?.includes('href="../erdek-konaklama/"'));
  }
  const cover=html.match(/<img\b[^>]*\bfetchpriority="high"[^>]*>/)?.[0]||'';
  const src=cover.match(/\ssrc="(?:\.\.?\/)([^"]+)"/)?.[1];
  const rendered=data?.gallery.find(p=>p?.src===src);
  const primary=webPage?.primaryImageOfPage;
  const alt=cover.match(/\salt="([^"]+)"/)?.[1];
  check(route,'Primary image matches the visible cover',rendered&&primary?.url===origin+'/'+rendered.original&&
    primary?.contentUrl===primary?.url&&primary?.thumbnailUrl===origin+'/'+src&&alt&&primary?.description===decode(alt));
  check(route,'Link previews share the displayed photograph',rendered&&['property="og:image"','name="twitter:image"'].every(key=>
    html.includes('<meta '+key+' content="'+origin+'/'+rendered.original+'">')));
  if(route!=='/'){
    const breadcrumb=graph?.find(item=>item['@type']==='BreadcrumbList');
    const trail=breadcrumb?.itemListElement;
    check(route,'Named breadcrumb path links to this canonical',Array.isArray(trail)&&trail.length===2&&
      webPage?.breadcrumb?.['@id']===breadcrumb?.['@id']&&trail.every((step,i)=>step?.position===i+1&&
      typeof step.name==='string'&&step.name.trim()&&step.item===origin+(i?route:'/')));
  }
  if(route==='/'||route==='/en/'){
    const head=html.split('</head>')[0];
    check(route,'Reciprocal alternate languages in head',['tr','en','x-default'].every(language=>
      head.includes('<link rel="alternate" hreflang="'+language+'" href="'+origin+(language==='en'?'/en/':'/')+'">')));
  }
  check(route,'Hotel location matches the map destination',hotel?.geo?.['@type']==='GeoCoordinates'&&
    Number.isFinite(hotel.geo.latitude)&&Number.isFinite(hotel.geo.longitude)&&
    hotel.hasMap?.includes?.('!3d'+hotel.geo.latitude+'!4d'+hotel.geo.longitude+'!'));
  if(data&&hotel){
    check(route,'Phone matches published hotel content',hotel.telephone===phoneHref(data.phone).slice(4));
    check(route,'Address matches published hotel content',hotel.address?.streetAddress===data.address.split('\n')[0]);
    check(route,'Check-in and check-out match published content',hotel.checkinTime===data.checkIn+':00'&&hotel.checkoutTime===data.checkOut+':00');
  }
  if(route==='/')check(route,'Google ownership verification preserved',/name="google-site-verification" content="[^\"]+"/.test(html));
  else if(route==='/en/')check(route,'English page links back to Turkish and quotes',html.includes('hreflang="tr"')&&html.includes('id="quote"'));
  else check(route,'Information navigation rendered in HTML',html.includes('id="page-contents"'));
  if(route==='/fotograflar/'&&data){
    const list=graph?.find(item=>item['@type']==='WebPage')?.mainEntity;
    check(route,'Visible photo cards match managed gallery',[...html.matchAll(/<figure><a href=/g)].length===data.gallery.length);
    check(route,'Image list matches managed gallery',list?.numberOfItems===data.gallery.length&&list?.itemListElement?.length===data.gallery.length);
    const images=new Map(list?.itemListElement?.map?.(entry=>[entry?.item?.contentUrl,entry?.item]));
    check(route,'Photo metadata follows edited captions and descriptions',data.gallery.every(p=>{
      const item=images.get(origin+'/'+p.original);
      return item?.caption===p.title&&item?.description===p.alt&&item?.thumbnailUrl===origin+'/'+p.src;
    }));
    check(route,'All active albums have working in-page links',data.gallery.every(({category})=>
      html.includes('id="photos-'+category+'"')&&html.includes('href="#photos-'+category+'"')));
  }
});
await batch(['/admin/','/hotelrunner-search.html','/rezervasyon/'],async route=>{
  const response=await get(origin+route);
  if(route==='/rezervasyon/'){
    check(route,'No reference to redirected former domain',!/hotelgulplaj\.com/i.test(response.body));
    check(route,'Pet option reflects published policy',response.body.includes('name="pet"')===(data?.petsStayFree===true));
  }
  check(route,'Utility page is reachable and excluded from indexing',response.status===200&&/<meta\b[^>]*name="robots"[^>]*content="[^"]*noindex/i.test(response.body));
});
const missing=await get(origin+'/_seo-audit-missing-page/');
check('404','Unknown URL returns a real 404',missing.status===404,String(missing.status));
check('404','Error page has noindex',/<meta\b[^>]*name="robots"[^>]*content="[^"]*noindex/i.test(missing.body));
const sitemap=await get(origin+'/sitemap.xml');
const locations=[...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>decode(m[1]));
check('sitemap','Exactly the expected canonical information pages',sitemap.status===200&&JSON.stringify([...locations].sort())===JSON.stringify(paths.map(p=>origin+p).sort()));
const robots=await get(origin+'/robots.txt');
check('robots','Robots references canonical sitemap',robots.status===200&&robots.body.includes('Sitemap: '+origin+'/sitemap.xml'));
check('robots','No site-wide robots exclusion',!/^Disallow:\s*\/\*?\s*$/mi.test(robots.body));
await batch(['http://www.gulplajhotel.com/','https://gulplajhotel.com/','https://batuhanilhan99.github.io/gulplaj-hotel/'],async url=>{
  const response=await get(url);
  check(url,'Alternate address redirects to the HTTPS home page',response.status===200&&response.redirected&&response.url===origin+'/',response.url);
});
checks.sort((a,b)=>(a.scope+' '+a.name).localeCompare(b.scope+' '+b.name));
const failed=checks.filter(item=>!item.passed);
const report={checkedAt:new Date().toISOString(),site:origin,informationPages:paths.length,requests:requests.size,passed:checks.length-failed.length,failed:failed.length,checks,limitations:['HTTP and HTML checks do not prove Google indexing or ranking.','This audit does not create reservations or test payment transactions.']};
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({site:origin,informationPages:paths.length,passed:report.passed,failed:report.failed,failures:failed},null,2));
process.exitCode=failed.length?1:0;
