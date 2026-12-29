import contentModel from '../dist/content-model.js';
import {guideDetail,guideAction} from './guide-details.mjs';
import {albumIds,albumIndex,galleryGroups,renderAlbums} from './photo-albums.mjs';
import {familyPlans,familyRates} from './family-plans.mjs';
import {photoViewerScript,photoViewerMarkup} from './photo-viewer.mjs';
import {musicHead,musicPlayer,musicCredit} from './site-music.mjs';
import {reportConnect,metricsHead} from './report-config.mjs';
import {guestAssistantHead,renderGuestAssistant,guestWhatsAppHref} from './guest-assistant.mjs';
export {guestAssistantHead};
export const guestAssistant = data => renderGuestAssistant(data,phoneHref,escapeHtml);
export const origin='https://www.gulplajhotel.com';
export const hotelEmail='gulplajhotel@gmail.com';
// Verified on 26 December 2026 in the Ministry's public facility register:
// GÜL PLAJ OTELİ, Erdek/Balıkesir, Turizm İşletmesi Belgesi 180.
export const tourismCertificateNumber='180';
export const tourismCertificateText = (language='tr') => language === 'en'
  ? 'Tourism Operation Certificate No: '+tourismCertificateNumber
  : 'Turizm İşletmesi Belge No: '+tourismCertificateNumber;
export function tourismCertificateMarkup(language='tr'){
  return '<p class="tourism-certificate">'+escapeHtml(tourismCertificateText(language))+'</p>';
}

export const homeTitle='Gülplaj Otel Erdek | Denize Sıfır Aile Oteli · Resmî Site';
export const instagram='https://www.instagram.com/gulplajotel/';
export const policy="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'"+reportConnect+"; frame-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; upgrade-insecure-requests";
export const escapeHtml=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export const jsonForHtml=value=>JSON.stringify(value).replace(/[<>&\u2028\u2029]/g,char=>'\\u'+char.charCodeAt(0).toString(16).padStart(4,'0'));
export const absolute=path=>new URL(path,origin+'/').href;
export const phoneHref=phone=>{const digits=phone.replace(/\D/g,'');return 'tel:'+(digits.startsWith('0')?'+90'+digits.slice(1):'+'+digits);};
export function phoneLinks(data,className=''){
  const attrs=className?` class="${className}"`:'';
  return [data.phone,data.phone2].filter(Boolean).map(phone=>`<a${attrs} href="${escapeHtml(phoneHref(phone))}">${escapeHtml(phone)}</a>`).join('');
}
export function bookingWhatsAppLink(data) {
  const whatsApp = data.phone2 ? guestWhatsAppHref(phoneHref(data.phone2).slice(4)) : '';
  const message = [
    'Merhaba, Gülplaj Hotel için fiyat ve oda müsaitliği öğrenmek istiyorum.',
    '',
    'Giriş tarihi:',
    'Çıkış tarihi:',
    'Yetişkin sayısı:',
    'Çocuk sayısı ve yaşları (varsa):',
    'Kaynak: Gülplaj Hotel web sitesi'
  ].join('\n');
  const attrs = whatsApp ? ` href="${whatsApp}?text=${encodeURIComponent(message)}" target="_blank" rel="noopener noreferrer"` : ' hidden';
  return `<a class="button booking-whatsapp"${attrs}>WhatsApp’tan fiyat ve müsaitlik sor</a>`;
}
function hotelPin(mapsUrl) {
  // Use the listing pin, since the map camera position can differ from the property.
  const pin = mapsUrl?.match(/^https:\/\/www\.google\.com\/maps\/place\/[^?#]*!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)(?:!|$)/);
  if(!pin || Math.abs(Number(pin[1]))>90 || Math.abs(Number(pin[2]))>180)return null;
  return {latitude:Number(pin[1]),longitude:Number(pin[2])};
}
export function directionsUrl(data, mapsUrl, stop, travelMode) {
  const pin=hotelPin(mapsUrl);
  const hotel = pin ? pin.latitude + ',' + pin.longitude : 'Gülplaj Hotel, ' + data.address.replace(/\n/g,', ');
  const base='https://www.google.com/maps/dir/?api=1';
  if(!stop)return base+'&destination='+encodeURIComponent(hotel);
  return base+'&origin='+encodeURIComponent(hotel)+'&destination='+encodeURIComponent(stop)+'&travelmode='+encodeURIComponent(travelMode);
}

export const hotelEmailLink = () => `<a class="hotel-email" href="mailto:${hotelEmail}">${hotelEmail}</a>`;
const sourceHosts=new Set(['balikesir.bel.tr','balikesir.ktb.gov.tr','www.kulturportali.gov.tr','www.balikesirulasim.com.tr','www.ido.com.tr','muze.gov.tr','www.gmka.gov.tr','bandirma.bel.tr','www.kgm.gov.tr','isletme.otoyolas.com.tr','marmararoro.com','www.1915canakkale.com']);
export {galleryGroups};
export function validateSeoPages(pages,photoKeys){
  if(!Array.isArray(pages)||!pages.length)throw Error('Missing information pages');
  const slugs=new Set();
  for(const page of pages){
    if(!/^[a-z]+(?:-[a-z]+)*$/.test(page.slug)||slugs.has(page.slug))throw Error('Invalid or duplicate page slug');
    slugs.add(page.slug);
  }
  const targets=new Set(['/#galeri','/#rezervasyon','/#konum','/rezervasyon/',...pages.map(p=>'/'+p.slug+'/')]);
  const text=value=>typeof value==='string'&&value.trim()&&value.length<=3000;
  for(const page of pages){
    for(const key of ['title','description','heading','intro','label','eyebrow'])if(!text(page[key]))throw Error('Missing page field: '+key);
    if(!photoKeys.includes(page.photoKey)||!Array.isArray(page.sections)||!page.sections.length)throw Error('Invalid detail page');
    const ids=new Set(['icerik','page-contents','contact','room-gallery','guest-questions','official-sources','rota-secimi','room-summary',...albumIds]);
    for(const section of page.sections){
      if(!/^[a-z]+(?:-[a-z]+)*$/.test(section.id)||ids.has(section.id))throw Error('Invalid or duplicate section ID');
      ids.add(section.id);
      if(!text(section.heading)||!Array.isArray(section.paragraphs)||!section.paragraphs.length||!section.paragraphs.every(text))throw Error('Invalid section content');
      if(section.links!==undefined&&(!Array.isArray(section.links)||section.links.length>4))throw Error('Invalid section links');
      for(const link of section.links||[])if(!text(link.label)||!targets.has(link.target))throw Error('Invalid contextual link');
    }
    for(const source of page.sources||[]){
      const url=new URL(source.url);
      if(!text(source.label)||url.protocol!=='https:'||!sourceHosts.has(url.hostname)||url.username||url.password||url.port)throw Error('Unverified source URL');
    }
  }
  return pages;
}
const imageFor=(data,key)=>data.gallery.find(photo=>photo.src===data[key]);
export const roomPhotos=data=>{
  const rooms=data.gallery.filter(p=>p.category==='rooms'&&p.src!==data.roomPhoto);
  const balcony=rooms.find(p=>p.src.includes('balcony'));
  const selected=balcony?[balcony,...rooms.filter(p=>p!==balcony)]:rooms;
  return [...selected.slice(0,4),...data.gallery.filter(p=>p.category==='bathrooms').slice(0,2)];
};
function replaceOne(html,pattern,render){
  let count=0;const result=html.replace(pattern,(...args)=>{count++;return render(...args);});
  if(count!==1)throw Error('Expected one static content insertion point: '+pattern);
  return result;
}

export function renderStaticContent(html,data){
  const e=escapeHtml;
  for(const [id,title,accent] of [['hero-title',data.heroTitle,data.heroAccent],['booking-title',data.bookingTitle,data.bookingAccent]]){
    html=replaceOne(html,new RegExp(`(<h[12] id="${id}">)[\\s\\S]*?(</h[12]>)`),(_all,open,close)=>open+e(title)+'<br><em>'+e(accent)+'</em>'+close);
  }
  html=replaceOne(html,/(<p class="hero-description">)[\s\S]*?<\/p>/,(_all,open)=>open+e(data.heroDescription)+'</p>');
  html=replaceOne(html,/(<div class="intro-copy">)<p>[\s\S]*?<\/p><p>[\s\S]*?<\/p>/,(_all,open)=>open+'<p>'+e(data.aboutText)+'</p><p>'+e(data.aboutSecond)+'</p>');
  html=replaceOne(html,/(<div class="room-copy">[\s\S]*?<h3>)[\s\S]*?<\/h3><p>[\s\S]*?<\/p>/,(_all,open)=>open+e(data.roomTitle)+'</h3><p>'+e(data.roomDescription)+'</p>');
  html=replaceOne(html,/(<div class="reservation-heading">[\s\S]*?<\/h2>\s*<p>)[\s\S]*?<\/p>/,(_all,open)=>open+e(data.bookingIntro)+'</p>');
  html=replaceOne(html,/<p class="address">[\s\S]*?<\/p>/,()=>'<p class="address">'+e(data.address).replace(/\n/g,'<br>')+'</p>');
  html=replaceOne(html,/<div class="hotel-hours">[\s\S]*?<\/div><\/div>/,()=>`<div class="hotel-hours"><div><span>Odaya giriş</span><strong>${e(data.checkIn.replace(':','.'))}’ten itibaren</strong></div><div><span>Odadan çıkış</span><strong>En geç ${e(data.checkOut.replace(':','.'))}</strong></div></div>`);
  html=replaceOne(html,/<div class="faq-list">[\s\S]*?<\/div>/,()=>'<div class="faq-list">'+faqHtml(data)+'</div>');
  html=html.replace(/<a\b([^>]*?)href="tel:[^"]*"([^>]*)>([\s\S]*?)<\/a>/g,(_all,before,after,text)=>{
    const secondary=before.includes('data-phone="phone2"')||after.includes('data-phone="phone2"');
    const phone=secondary?data.phone2:data.phone;
    const attrs=before.replace(/\s+hidden\b/g,'').trimEnd();
    return `<a${attrs}${phone?'':' hidden'} href="${phone?e(phoneHref(phone)):'tel:'}"${after}>${text==='Oteli ara'?text:e(phone||'')}</a>`;
  });
  html=html.replace(/<a class="button booking-whatsapp"[^>]*>[\s\S]*?<\/a>/,()=>bookingWhatsAppLink(data));
  // Rebuild safely: the home page is both a source and generated output.
  html=html.replace(/\s*<p class="tourism-certificate">[^<]*<\/p>/g,'');
  html=replaceOne(html,/(<p class="hero-description">[\s\S]*?<\/p>)/,(_all,description)=>description+'\n        '+tourismCertificateMarkup());
  html=replaceOne(html,/(<div class="quote-foot">)/,(_all,heading)=>heading+'\n          '+tourismCertificateMarkup());

  return html;
}

export function faqHtml(data){return contentModel.guestFaq(data).map(item=>`<details name="guest-faq"><summary>${escapeHtml(item.question)}</summary><p>${escapeHtml(item.answer)}</p></details>`).join('');}

export function structuredData(data,page,mapsUrl,cover){
  const pin=hotelPin(mapsUrl);
  const english=page?.slug==='en';
  if(page&&!page.label?.trim())throw Error('Missing breadcrumb name for '+page.slug);
  const amenities=english?['Air conditioning','Private bathroom','Restaurant','Wi-Fi in common areas','Free on-site parking for guests','Free beach loungers and umbrellas']:['Klima','Özel banyo','Restoran','Ortak alanlarda Wi-Fi','Tesis içinde ücretsiz misafir otoparkı','Misafirlere ücretsiz şezlong ve şemsiye'];
  if(data.petsStayFree===true)amenities.push(english?'Pets stay free of charge':'Evcil hayvanlar için ek ücret yok');
  const photo=cover||imageFor(data,page?.photoKey||'heroPhoto');
  const url=page?absolute(page.slug+'/'):origin+'/';
  const graph=[{
    '@type':'Hotel','@id':origin+'/#hotel',name:'Gülplaj Hotel',alternateName:'Gülplaj Otel',url:origin+'/',
    logo:absolute('assets/gulplaj-logo.svg'),sameAs:[instagram,'https://www.facebook.com/gulplaj1965/'],
    ...(pin?{geo:{'@type':'GeoCoordinates',...pin}}:{}),
    identifier:{'@type':'PropertyValue',name:english?'Tourism Operation Certificate':'Turizm İşletmesi Belge No',value:tourismCertificateNumber},
    description:english?page.description:data.metaDescription,telephone:phoneHref(data.phone).slice(4),email:hotelEmail,
    ...(data.phone2?{contactPoint:[{'@type':'ContactPoint',contactType:'reservations',telephone:phoneHref(data.phone2).slice(4),email:hotelEmail,url:absolute('rezervasyon/')}]}:{}),
    address:{'@type':'PostalAddress',streetAddress:data.address.split('\n')[0],addressLocality:'Erdek',addressRegion:'Balıkesir',postalCode:'10500',addressCountry:'TR'},
    image:[...new Set(['heroPhoto','roomPhoto','storyPhoto'].map(key=>absolute(imageFor(data,key).original)))],
    checkinTime:data.checkIn+':00',checkoutTime:data.checkOut+':00',hasMap:mapsUrl,
    ...(data.petsStayFree===true?{petsAllowed:true}:{}),
    amenityFeature:amenities.map(name=>({'@type':'LocationFeatureSpecification',name,value:true}))
  },{'@type':'WebSite','@id':origin+'/#website',url:origin+'/',name:'Gülplaj Hotel',alternateName:['Gülplaj Otel','Gulplaj Hotel'],inLanguage:['tr-TR','en'],publisher:{'@id':origin+'/#hotel'}},
  {'@type':'WebPage','@id':url+'#webpage',url,name:page?.title||homeTitle,description:page?.description||data.metaDescription,inLanguage:english?'en':'tr-TR',isPartOf:{'@id':origin+'/#website'},about:{'@id':origin+'/#hotel'},primaryImageOfPage:{'@type':'ImageObject',url:absolute(photo.original),contentUrl:absolute(photo.original),thumbnailUrl:absolute(photo.src),description:page?.photoAlt||photo.alt,width:photo.width,height:photo.height},...(page?{breadcrumb:{'@id':url+'#breadcrumb'}}:{mainEntity:{'@id':origin+'/#hotel'}})}];
  if(page)graph.push({'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:[{'@type':'ListItem',position:1,name:english?'Home':'Ana sayfa',item:origin+'/'},{'@type':'ListItem',position:2,name:page.label,item:url}]});
  if(page?.slug==='konum-ulasim'){
    const contactPage=graph.find(item=>item['@type']==='WebPage');
    contactPage.additionalType='https://schema.org/ContactPage';
    contactPage.mainEntity={'@id':origin+'/#hotel'};
  }
  if(page?.slug==='fotograflar')graph.find(item=>item['@type']==='WebPage').mainEntity={
    '@type':'ItemList',name:'Gülplaj Hotel fotoğrafları',numberOfItems:data.gallery.length,
    itemListElement:galleryGroups(data).flatMap(group=>group.photos).map((p,index)=>({'@type':'ListItem',position:index+1,item:{'@type':'ImageObject',contentUrl:absolute(p.original),thumbnailUrl:absolute(p.src),name:p.title,caption:p.title,description:p.alt,width:p.width,height:p.height}}))
  };
  return {'@context':'https://schema.org','@graph':graph};
}

export function metadata(data,page,mapsUrl,cover){
  const e=escapeHtml,url=page?absolute(page.slug+'/'):origin+'/',title=page?.title||homeTitle,description=page?.description||data.metaDescription,photo=cover||imageFor(data,page?.photoKey||'heroPhoto');
  return `<title>${e(title)}</title>
  <meta name="description" content="${e(description)}">
  <link rel="canonical" href="${url}">${!page || page.slug==='en'?`
  <link rel="alternate" hreflang="tr" href="${origin}/">
  <link rel="alternate" hreflang="en" href="${origin}/en/">
  <link rel="alternate" hreflang="x-default" href="${origin}/">`:''}
  <meta name="robots" content="index,follow,max-image-preview:large">
  <meta property="og:locale" content="${page?.slug==='en'?'en_US':'tr_TR'}"><meta property="og:type" content="website">
  <meta property="og:site_name" content="Gülplaj Hotel"><meta property="og:title" content="${e(title)}">
  <meta property="og:description" content="${e(description)}"><meta property="og:url" content="${url}">
  <meta property="og:image" content="${e(absolute(photo.original))}"><meta property="og:image:alt" content="${e(page?.photoAlt||photo.alt)}">
  <meta property="og:image:width" content="${photo.width}"><meta property="og:image:height" content="${photo.height}">
  <meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(title)}">
  <meta name="twitter:description" content="${e(description)}"><meta name="twitter:image" content="${e(absolute(photo.original))}">
  <meta name="twitter:image:alt" content="${e(page?.photoAlt||photo.alt)}">
  <script type="application/ld+json">${jsonForHtml(structuredData(data,page,mapsUrl,photo))}</script>`;
}

export function applyMetadata(html,data,mapsUrl){
  // The balcony tour can start in a different room from the default hotel image.
  const frame=html.match(/<img\b[^>]*class="hero-image"[^>]*\bdata-original="\.\/([^"]+)"/)?.[1];
  const visibleCover=data.gallery.find(p=>p.original===frame);
  html=html.replace(/\s*<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/g,'')
    .replace(/\s*<title>[\s\S]*?<\/title>/g,'').replace(/\s*<meta name="description"[^>]*>/g,'');
  if(!html.includes('</head>'))throw Error('Missing document head');
  // A function replacement keeps editor text such as $&, $` and $' literal.
  return html.replace('</head>',()=> '  <!-- SEO:START -->\n  '+metadata(data,null,mapsUrl,visibleCover)+'\n  <!-- SEO:END -->\n</head>');
}

export function imageHtml(photo,prefix,renditions,{hero=false,sizes='(max-width:760px) 92vw, 60vw'}={}){
  const e=escapeHtml,pair=renditions[photo.src];
  return `<img src="${prefix}${e(photo.src)}"${pair&&photo.src!==photo.original?` srcset="${prefix}${e(photo.src)} ${pair.previewWidth}w, ${prefix}${e(pair.screen||photo.original)} ${pair.screenWidth||pair.originalWidth}w" sizes="${e(sizes)}"`:''} alt="${e(photo.alt)}" width="${photo.width}" height="${photo.height}" ${hero?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;
}

// The public profile and this card use the same hotel pin and reservation phone.
const localQuote='../rezervasyon/?paket=ikisi&amp;kaynak=iletisim#stay-request';
const contactIcons={
  pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  chat:'<path d="M21 11.5a9 9 0 0 1-9 9 10 10 0 0 1-4.2-1L3 21l1.4-4.8a9 9 0 1 1 16.6-4.7Z"/><path d="M8 8.5c0 3 4.2 7 7.7 7l1.1-1.8-2.9-1.5-.9 1a9.2 9.2 0 0 1-3-3L11 9l-1.4-2.5Z"/>'
};
const smallIcon=key=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">'+contactIcons[key]+'</svg>';
export function localContact(data,mapsUrl,home=false){
  const e=escapeHtml;
  const base=data.phone2?guestWhatsAppHref(phoneHref(data.phone2).slice(4)):'';
  const question=encodeURIComponent('Merhaba, Gülplaj Otel’de konaklama hakkında bilgi almak istiyorum.');
  const call=(number,extra='')=>`<a${extra} href="${e(phoneHref(number))}">${e(number)}</a>`;
  const chat=base?`<a class="local-chat" href="${base}?text=${question}" target="_blank" rel="noopener noreferrer">${smallIcon('chat')}WhatsApp’tan yaz</a>`:'';
  return `<div class="local-contact"${home?'':' id="contact"'}>
    <address><p class="address">${e(data.address).replace(/\n/g,'<br>')}</p></address>
    <div class="local-actions">
      <a class="local-route" data-hotel-directions href="${e(directionsUrl(data,mapsUrl))}" target="_blank" rel="noopener noreferrer" aria-label="Yol tarifi al · Google Haritalar">${smallIcon('pin')}Yol tarifi al</a>
      ${chat}
    </div>
    <div class="local-phones">${call(data.phone,' class="location-phone"')}${data.phone2?call(data.phone2,' data-phone="phone2"'):''}</div>
    ${hotelEmailLink()}
    ${home?'<a class="local-more" href="./konum-ulasim/">Otogardan, limandan veya araçla geliş <span aria-hidden="true">→</span></a>':'<a class="local-more" href="'+localQuote+'">Oda kahvaltı ve yarım pansiyon fiyatı sor <span aria-hidden="true">→</span></a>'}
  </div>`;
}

export function homeContact(data,mapsUrl){
  return `<section id="konum" class="location section-pad" aria-labelledby="location-heading">
    <div class="local-intro"><p class="eyebrow">GÜLPLAJ OTEL · ERDEK</p>
      <h2 id="location-heading">Çuğra sahilinde <em>buluşalım.</em></h2>
      <p>Tarihlerinizi ve kişi sayısını bize yazın. Oda kahvaltı ve yarım pansiyon için ayrı ayrı fiyat alın.</p>
      <a class="button local-quote" href="./rezervasyon/?paket=ikisi&amp;kaynak=iletisim#stay-request">İki paket için fiyat sor <span aria-hidden="true">→</span></a>
    </div>
    <div class="local-info">${localContact(data,mapsUrl,true)}
      <p class="local-parking">Tesis içindeki otopark misafirlerimize ücretsiz.</p>
      <a class="registry-link" href="https://www.ktb.gov.tr/genel/searchhotelgenel.aspx?lang=tr" target="_blank" rel="noopener noreferrer">Bakanlık kayıtlarında tesis arayın ↗</a>
    </div>
  </section>`;
}

export function renderDetailPage(data,page,pages,mapsUrl,renditions){
  const e=escapeHtml,local=page.slug==='konum-ulasim';
  // If an administrator removes the facade, use the current managed cover.
  const facade=local&&data.gallery.find(item=>item.original.endsWith('/general-entrance-jolly-17.jpg'));
  const photo=facade||imageFor(data,page.photoKey);
  const hasMusic=page.slug==='odalar';
  const nav=pages.map(p=>`<a href="../${p.slug}/"${p.slug===page.slug?' aria-current="page"':''}>${e(p.label)}</a>`).join('');
  const priorities=page.slug==='odalar'?['cocukla-konaklama','oda-olanaklari','konaklama-paketi','oda-secimi']:[];
  const orderedSections=priorities.length?[...page.sections].sort((a,b)=>(priorities.includes(a.id)?priorities.indexOf(a.id):99)-(priorities.includes(b.id)?priorities.indexOf(b.id):99)):page.sections;
  const sectionNav=['odalar','fotograflar','konum-ulasim','erdek-gezi-rehberi'].map(slug=>pages.find(item=>item.slug===slug)).filter(Boolean).map(p=>`<a href="../${p.slug}/"${p.slug===page.slug?' aria-current="page"':''}>${e(p.label)}</a>`).join('');
  const renderPhoto=p=>`<figure>${imageHtml(p,'../',renditions,{sizes:'(max-width:560px) 90vw, (max-width:900px) 42vw, 340px'})}<figcaption>${e(p.title)}</figcaption></figure>`;
  const fromHotel=(stop,mode)=>e(directionsUrl(data,mapsUrl,stop,mode));
  const sectionDetail=id=>guideDetail(data,id,renderPhoto,e(directionsUrl(data,mapsUrl)),fromHotel,{checkIn:e(data.checkIn),checkOut:e(data.checkOut)});
  const sections=orderedSections.map(section=>`<section id="${e(section.id)}" class="guide-section"><h2>${e(section.heading)}</h2>${section.paragraphs.map(p=>`<p>${e(p)}</p>`).join('')}${sectionDetail(section.id)}${page.slug==='odalar'&&section.id==='cocukla-konaklama'?familyRates+familyPlans('../'):''}${section.links?.length?`<nav class="guide-section-links" aria-label="${e(section.heading)}: ilgili bilgiler">${section.links.map(link=>`<a href="..${e(link.target)}">${e(link.label)} <span aria-hidden="true">↗</span></a>`).join('')}</nav>`:''}</section>`).join('');
  const roomSummary=page.slug==='odalar'?`<section id="room-summary" class="guide-section"><h2>${e(data.roomTitle)}</h2><p>${e(data.roomDescription)}</p><dl class="guide-facts"><div><dt>Standart kapasite</dt><dd>2 kişi</dd></div><div><dt>Ek yatakla</dt><dd>Müsaitse 3 kişi</dd></div><div><dt>Manzara</dt><dd>Deniz manzarası</dd></div></dl><div class="guide-room-confirm"><h3>Odanızda neler var?</h3><p>Özel banyonuzda havlu ve saç kurutma makinesi hazır. Tüm odalarda klima, TV ve eşya dolabı bulunur.</p></div><p><strong>Giriş:</strong> ${e(data.checkIn)}’ten itibaren · <strong>Çıkış:</strong> En geç ${e(data.checkOut)}</p><a class="text-link" href="../rezervasyon/">Fiyat ve müsaitlik sorun ↗</a></section>`:'';
  const roomExtras=page.slug==='odalar'?`<section id="room-gallery" class="guide-section"><p class="eyebrow">ODANIZDAN KARELER</p><h2>Odadan balkona, ayrıntılara yakından bakın.</h2><div class="guide-gallery" data-photo-gallery>${roomPhotos(data).map(p=>`<figure><a href="../${e(p.original)}" data-photo-open aria-haspopup="dialog">${imageHtml(p,'../',renditions)}</a><figcaption>${e(p.title)}</figcaption></figure>`).join('')}</div><a class="text-link" href="../fotograflar/">Tüm otel fotoğrafları</a></section>`:'';
  const faq=page.slug==='sik-sorulan-sorular'?`<section id="guest-questions" class="guide-section guide-faq"><h2>Konaklamayla ilgili temel bilgiler</h2>${faqHtml(data)}</section>`:'';
  const contact=local?localContact(data,mapsUrl):'';
  const quoteHref=local?localQuote:'../rezervasyon/';
  const sources=page.sources?`<section id="official-sources" class="guide-section guide-sources"><h2>Resmî kaynaklar ve güncel bilgiler</h2><ul>${page.sources.map(s=>`<li><a href="${e(s.url)}" target="_blank" rel="noopener noreferrer">${e(s.label)} ↗</a></li>`).join('')}</ul></section>`:'';
  const groups=page.slug==='fotograflar'?galleryGroups(data):[];
  const photoGallery=renderAlbums(groups,p=>imageHtml(p,'../',renditions,{sizes:'(max-width:600px) 90vw, (max-width:1000px) 44vw, 360px'}),e);
  const contents=[...(contact?[{id:'contact',label:'Adres, telefon ve yol tarifi'}]:[]),...(roomSummary?[{id:'room-summary',label:'Standart oda ve kişi kapasitesi'}]:[]),...(faq?[{id:'guest-questions',label:'Konaklama soruları ve yanıtları'}]:[]),...orderedSections.map(s=>({id:s.id,label:s.heading})),...(roomExtras?[{id:'room-gallery',label:'Gerçek oda fotoğrafları'}]:[]),...(sources?[{id:'official-sources',label:'Resmî kaynaklar'}]:[])];
  const galleryIndex=groups.length?albumIndex(groups,page.sections,e):'';
  const contentsNav=galleryIndex?'':`<nav id="page-contents" class="guide-contents" aria-label="Bu sayfada"><p class="eyebrow">BU SAYFADA</p><ul>${contents.map(item=>`<li><a href="#${item.id}">${e(item.label)}</a></li>`).join('')}</ul></nav>`;
  return `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="referrer" content="strict-origin-when-cross-origin"><meta name="theme-color" content="#143b4a">
${metadata(data,page,mapsUrl,photo)}
<link rel="icon" href="../favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="../styles.css?v=brand-2"><link rel="stylesheet" href="../seo-pages.css?v=11">${page.slug==='erdek-hafta-sonu'?'<link rel="stylesheet" href="../hafta-sonu.css?v=1">':''}${groups.length?'<link rel="stylesheet" href="../albums.css?v=1">':''}<link rel="stylesheet" href="../booking-section.css?v=phone-5">${local?'<link rel="stylesheet" href="../iletisim.css?v=1">':''}${metricsHead('../')}${guestAssistantHead('../')}${roomExtras||groups.length?photoViewerScript('../'):''}${hasMusic?musicHead('../'):''}${roomSummary?'<link rel="stylesheet" href="../aile.css?v=2">':''}</head>
<body class="guide-body${local?' location-page':''}${roomSummary?' rooms-page':''}${groups.length?' guide-photos-page':''}"><a class="skip-link" href="#icerik">İçeriğe geç</a>
<header class="guide-header"><a class="wordmark" href="../" aria-label="Gülplaj Hotel ana sayfa"><img class="brand-logo" src="../assets/gulplaj-logo.svg" width="367" height="354" alt="Gülplaj Hotel" decoding="async"></a><nav aria-label="Ana menü">${sectionNav}</nav><a class="button" href="${quoteHref}">Teklif al</a></header>
<main id="icerik"><nav class="guide-breadcrumb" aria-label="İçerik yolu"><a href="../">Ana sayfa</a><span aria-hidden="true">/</span><span aria-current="page">${e(page.label)}</span></nav>
<section class="guide-hero"><div><p class="eyebrow">${e(page.eyebrow)}</p><h1>${e(page.heading)}</h1><p class="guide-intro">${e(page.intro)}</p>${contact||galleryIndex||guideAction(page.slug)}${roomSummary?'<a class="family-jump" href="#cocukla-konaklama">Ailem için oda seçeyim ↓</a><a class="family-jump" href="#room-gallery">Oda fotoğrafları ↓</a>':''}${tourismCertificateMarkup()}</div><figure>${imageHtml(photo,'../',renditions,{hero:true})}<figcaption>${e(photo.title)}</figcaption></figure></section>
<div class="guide-layout"><article>${roomSummary?'<details class="room-index-nav"><summary>Oda bilgileri ve fotoğraflar</summary>'+contentsNav+'</details>':['konum-ulasim','cugra-plaji','yarim-pansiyon','erdek-konaklama','balikesir-deniz-tatili','bandirma-erdek-ulasim','erdek-hafta-sonu'].includes(page.slug)?'<details class="guide-jump"><summary>Bu sayfada</summary>'+contentsNav+'</details>':contentsNav}${roomSummary}${faq}${photoGallery}${sections}${roomExtras}${sources}</article><aside class="guide-aside"><p class="eyebrow">KONAKLAMANIZI PLANLAYIN</p><h2>Erdek’te görüşmek üzere.</h2><p>Giriş: <strong>${e(data.checkIn)}</strong><br>Çıkış: <strong>${e(data.checkOut)}</strong></p><p>Konaklama tarihlerinize göre fiyat ve müsaitlik sorun.</p><a class="button" href="${quoteHref}">Fiyat ve müsaitlik sor</a><div class="contact-numbers">${phoneLinks(data)}</div></aside></div>
<nav class="guide-related" aria-label="Diğer konaklama bilgileri"><h2>Tatilinizin diğer ayrıntıları</h2>${nav}</nav></main>
<footer class="guide-footer"><a class="wordmark" href="../"><img class="brand-logo" src="../assets/gulplaj-logo.svg" width="367" height="354" alt="Gülplaj Hotel" decoding="async"></a><div><p>${e(data.address).replace(/\n/g,'<br>')}</p><div class="contact-numbers">${phoneLinks(data)}</div>${hotelEmailLink()}<a class="official-social" href="${instagram}" target="_blank" rel="noopener noreferrer">Instagram · @gulplajotel ↗</a></div><div><a href="${quoteHref}">Konaklamanızı planlayın ↗</a><br><a href="../gizlilik/">Gizlilik ve ölçüm</a>${hasMusic?`<p>${musicCredit}</p>`:''}</div></footer>
<nav class="mobile-contact-bar" aria-label="Hızlı iletişim"><a href="${e(phoneHref(data.phone))}">Oteli ara</a><a href="${quoteHref}">Fiyat sor</a></nav>${guestAssistant(data)}${roomExtras||groups.length?photoViewerMarkup:''}${hasMusic?musicPlayer('../'):''}</body></html>\n`;
}
