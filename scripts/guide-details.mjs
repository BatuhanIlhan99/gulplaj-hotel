// Each filename is resolved against the current admin gallery. Removed photos stay removed.
export function guidePhotos(data,sectionId){
  const groups={
    'otelden-kumsala':['general-entrance-jolly-17','general-exterior-ets-17','general-beach-jolly-11'],
    'aksam-plani':['general-restaurant-jolly-21','general-dining-21'],
    'hafta-sonu-plani':['general-beach-jolly-11','general-dining-21'],
    'cugra-sahil-plani':['general-beach-jolly-11','general-outdoor-seating-jolly-12'],
    'erdek-son-durak':['general-entrance-jolly-09','general-reception-ets-28'],
    'otel-secimi':['general-exterior-ets-17','general-beach-jolly-11']
  };
  return (groups[sectionId]||[]).map(file=>data.gallery.find(p=>p.original.endsWith('/'+file+'.jpg'))).filter(Boolean);
}

const quote=(plan,caption)=>`<a href="../rezervasyon/?paket=${plan}#stay-request">${caption} <span aria-hidden="true">↗</span></a>`;
const ferry='Erdek Feribot İskelesi, Yalı Mahallesi, 15 Temmuz Demokrasi Şehitleri Meydanı, Erdek, Balıkesir';
const ocaklar='Ocaklar Halk Plajı, Ocaklar Mahallesi, Erdek, Balıkesir';
const port='Bandırma İDO İskelesi, Bandırma, Balıkesir';
const busStation='Bandırma Şehirlerarası Otobüs Terminali, 600 Evler Mahallesi, Atatürk Caddesi No 136/11, Bandırma, Balıkesir';
const erdekStation='Erdek Otogarı, Atatürk Mahallesi, Adnan Menderes Caddesi No 23, Erdek, Balıkesir';
const provincialStation='Balıkesir Şehirlerarası Otobüs Terminali, Paşaalanı Mahallesi, Terminal Caddesi No 2/B, Balıkesir';
// Captions and stops are fixed editorial content. The hotel endpoint is supplied by directionsUrl.
const routeLinks=(label,links)=>'<nav class="arrival-routes" aria-label="'+label+'">'+links.map(([name,href])=>
  '<a href="'+href+'" target="_blank" rel="noopener noreferrer">'+name+' <span aria-hidden="true">↗</span></a>'
).join('')+'</nav>';
const toHotel=(directions,origin,mode='driving')=>directions+'&amp;origin='+encodeURIComponent(origin)+(mode?'&amp;travelmode='+encodeURIComponent(mode):'');
const osmangazi='Osmangazi Köprüsü, Türkiye';
const o5='https://isletme.otoyolas.com.tr/gecis-ucreti-hesapla/';
const onRoad='https://www.kgm.gov.tr/Sayfalar/KGM/SiteTr/YolDanisma/GunlukYolDurumuBulteni.aspx';
const cityRoutes={
  istanbul:{name:'İstanbul',hint:'İDO veya köprü',links:[
    ['İDO seferlerini ara','https://www.ido.com.tr/'],
    ['İstanbul → Erdek, araçla','İstanbul, Türkiye',osmangazi],
    ['Osmangazi geçiş ücretini hesapla',o5]
  ]},
  bursa:{name:'Bursa',hint:'Karacabey yolu',links:[
    ['Bursa → Erdek, araçla','Bursa, Türkiye'],
    ['Yol durumuna bak',onRoad]
  ]},
  kocaeli:{name:'Kocaeli',hint:'İzmit ve Gebze',links:[
    ['İzmit → Erdek, körfez kıyısından','İzmit, Kocaeli','D130, Karamürsel, Kocaeli'],
    ['Gebze → Erdek, köprüden','Gebze, Kocaeli',osmangazi],
    ['Köprü ve otoyol ücretlerini hesapla',o5]
  ]},
  tekirdag:{name:'Tekirdağ',hint:'Deniz veya kara',links:[
    ['Erdek RoRo seferlerini incele','https://marmararoro.com/seferlerimiz.html'],
    ['Tekirdağ → Erdek, köprüden','Süleymanpaşa, Tekirdağ','1915 Çanakkale Köprüsü, Çanakkale'],
    ['1915 Çanakkale geçiş ücretini hesapla','https://www.1915canakkale.com/online-islemler/gecis-ucreti-sorgulama']
  ]}
};
const cityMenu=()=>'<nav class="route-menu" id="rota-secimi" aria-label="Çıkış şehrinizi seçin">'+Object.entries(cityRoutes).map(([id,city])=>
  '<a href="#'+id+'"><strong>'+city.name+'</strong><span>'+city.hint+'</span><span aria-hidden="true">↓</span></a>'
).join('')+'</nav><a class="guide-directions weekend-link" href="#hafta-sonu-plani">Bir ve iki gecelik planlara geç ↓</a>';
function cityDirections(id,directions){
  const city=cityRoutes[id];
  const links=city.links.map(([name,stop,via])=>[name,stop.startsWith('https://')?stop:
    toHotel(directions,stop)+(via?'&amp;waypoints='+encodeURIComponent(via):'')]);
  return routeLinks(city.name+' çıkışlı yolculuk',links)+
    '<nav class="route-next" aria-label="'+city.name+' rotasından sonra"><a href="#rota-secimi">↑ Şehir değiştir</a><a href="#hafta-sonu-plani">Tatil planına geç ↓</a></nav>';
}
export function guideDetail(data,sectionId,renderPhoto,directions,fromHotel,times){
  if(Object.hasOwn(cityRoutes,sectionId))return cityDirections(sectionId,directions);
  const photos=guidePhotos(data,sectionId);
  const seeAlbum=(key,label)=>data.gallery.some(p=>p.category===key)?
    '<a class="guide-directions" href="../fotograflar/#photos-'+key+'">'+label+' <span aria-hidden="true">↗</span></a>':'';
  const album=photos.length?`<div class="coast-album coast-album-${photos.length}">${photos.map(renderPhoto).join('')}</div>`:'';
  switch(sectionId){
    case 'hafta-sonu-plani':
      return `<dl class="coast-choice">
        <div><dt>1 gece</dt><dd><strong>Cumartesi giriş, pazar çıkış.</strong> Odanıza yerleştikten sonra Çuğra’da denize girin. Akşam sahilden limana doğru yürüyün. Pazar sabahı kahvaltıdan sonra dönüş yoluna çıkabilirsiniz.</dd></div>
        <div><dt>2 gece</dt><dd><strong>Cuma giriş, pazar çıkış.</strong> Cumartesi sabahı Ocaklar’a uğrayın veya ziyaret koşulları uygunsa Kyzikos’u görün. Öğleden sonra Çuğra’ya dönüp akşamı otelde geçirin.</dd></div>
      </dl>
      <p class="weekend-hours"><strong>Odaya giriş</strong> ${times.checkIn} itibarıyla · <strong>Çıkış</strong> en geç ${times.checkOut}</p>${album}`;
    case 'hafta-sonu-fiyati':
      return `<div class="compare-both"><h3>Aynı tarihlere iki teklif</h3><p>Giriş ve çıkış günlerinizi seçin. Otelden oda kahvaltı ve yarım pansiyon için ayrı ayrı toplam fiyat isteyin. Rezervasyonunuz otelin onayıyla kesinleşir.</p>${quote('ikisi','Hafta sonu fiyatlarını sor')}</div>`;
    case 'marmara-kiyisi':
      return `<dl class="coast-choice">
        <div><dt>Marmara</dt><dd><strong>Erdek ve Kapıdağ.</strong> Bandırma üzerinden gelip aynı tatilde Çuğra’da denize girmek, limana yürümek ve Ocaklar’a uğramak isterseniz bu kıyıyı seçin. <a href="#bandirma-erdek-varis">Erdek’e geliş yollarını görün ↓</a></dd></div>
        <div><dt>Ege</dt><dd><strong>Ayvalık ve Edremit Körfezi.</strong> Tatilinizin odağında Cunda sokakları, Sarımsaklı Plajı veya Akçay varsa o kıyıda konaklamak günlük yolunuzu kısaltır.</dd></div>
      </dl>`;
    case 'bandirma-erdek-varis':
      return routeLinks('Balıkesir merkezden araçla geliş',[['Balıkesir Otogarı → Gülplaj Hotel',toHotel(directions,provincialStation)]]);
    case 'erdek-otel-teklif':
      return `<div class="compare-both"><h3>İki paket için tek seferde fiyat alın</h3><p>Giriş ve çıkış tarihlerinizle kişi sayısını yazın. Mesajınızı WhatsApp’tan gönderdiğinizde resepsiyondan vergiler dahil iki ayrı toplam isteyebilirsiniz.</p>${quote('ikisi','İki paketin fiyatını sor')}</div>`;
    case 'bandirma-iskele':
      return routeLinks('İskeleden araçla geliş ve deniz seferleri',[
        ['Bandırma İskelesi → Gülplaj Hotel',toHotel(directions,port)],
        ['İDO seferlerini kontrol et','https://www.ido.com.tr/'],
        ['120 numaralı hattı BTT’de ara','https://www.balikesirulasim.com.tr/otobus']
      ]);
    case 'bandirma-otogar':
      return routeLinks('Terminalden araçla geliş ve toplu taşıma',[
        ['Bandırma Otogarı → Gülplaj Hotel',toHotel(directions,busStation)],
        ['Balıkesir Toplu Taşıma hatlarını incele','https://www.balikesirulasim.com.tr/otobus']
      ]);
    case 'erdek-son-durak':
      return routeLinks('Erdek Otogarı’ndan yürüyüş',[
        ['Erdek Otogarı → Gülplaj Hotel yürüyüş rotası',toHotel(directions,erdekStation,'walking')]
      ])+album;
    case 'bandirma-donus':
      return routeLinks('Çuğra’dan araçla dönüş',[
        ['Gülplaj Hotel → Bandırma İskelesi',fromHotel(port,'driving')],
        ['Gülplaj Hotel → Bandırma Otogarı',fromHotel(busStation,'driving')]
      ]);
    case 'oda-secimi':return seeAlbum('rooms','Odaları ve balkonları fotoğraflarda görün');
    case 'oda-olanaklari':return seeAlbum('bathrooms','Banyo fotoğraflarını inceleyin');
    case 'plaj-olanaklari':return seeAlbum('beach','Çuğra Plajı fotoğraflarını açın');
    case 'aksam-plani':return album+seeAlbum('dining','Restoranın deniz manzarasını görün');
    case 'varis-plani':return seeAlbum('exterior','Otel girişini fotoğraflarda görün');
    case 'otogar-ve-liman': {
      // Origin addresses are listed by BTT on the terminals page linked below the guide.
      const stations=[
        ['Erdek Otogarı',erdekStation],
        ['Erdek Limanı',ferry]
      ];
      return routeLinks('Haritada başlangıç noktası seçin',stations.map(([name,address])=>[name+' → Gülplaj Hotel',toHotel(directions,address,'')]));
    }
    case 'otelden-kumsala':
      return album+`<a class="guide-directions" href="${directions}" target="_blank" rel="noopener noreferrer">Haritada Gülplaj Hotel’e yol tarifi <span aria-hidden="true">↗</span></a>`;
    case 'ogunler':
      return `<table class="meal-table"><caption>Gülplaj Hotel’de konaklama paketleri</caption>
        <thead><tr><th scope="col">Öğün</th><th scope="col">Oda kahvaltı</th><th scope="col">Yarım pansiyon</th></tr></thead>
        <tbody>
          <tr><th scope="row">Sabah kahvaltısı</th><td>Dahil</td><td>Dahil</td></tr>
          <tr><th scope="row">Öğle yemeği</th><td>Hariç</td><td>Hariç</td></tr>
          <tr><th scope="row">Akşam yemeği</th><td>Hariç</td><td><strong>Dahil</strong></td></tr>
        </tbody></table>
        <div class="meal-actions">${quote('bb','Oda kahvaltı fiyatı al')}${quote('hb','Yarım pansiyon fiyatı al')}</div>`;
    case 'fiyat-farki':
      return `<div class="compare-both"><h3>Aynı tarihler için iki ayrı fiyat</h3><p>Formda tarihleri ve kişi sayısını bir kez girin. Mesajı kontrol edip WhatsApp’tan gönderin.</p>${quote('ikisi','İki paket için teklif iste')}</div>`;
    case 'bolge-secimi':
      return `<dl class="coast-choice">
        <div><dt>Çuğra sahili</dt><dd><strong>Denizden sonra odanızda dinlenmek istiyorsanız</strong> Çuğra’da kumsala yakın bir otel seçin. Gülplaj’da günün en sıcak saatlerini gölgeli avlumuzda geçirebilirsiniz. <a href="#otel-secimi">Otelden plaja geçişi görün ↓</a></dd></div>
        <div><dt>Erdek Limanı çevresi</dt><dd><strong>Sabah feribotuna binecekseniz</strong> Yalı Mahallesi’ndeki iskeleye yakın bir otel işinizi kolaylaştırır. Çuğra’da kalmayı düşünüyorsanız valizle yürüyeceğiniz yolu önceden inceleyin. <a href="${fromHotel(ferry,'walking')}" target="_blank" rel="noopener noreferrer">Gülplaj’dan iskeleye yürüyüş rotası ↗</a></dd></div>
        <div><dt>Ocaklar</dt><dd><strong>Her gün Ocaklar’da yüzecekseniz</strong> konaklama seçeneklerine o kumsalın çevresinden başlayın. Çuğra’da kalıp farklı bir plaj denemek isterseniz günübirlik de gidebilirsiniz. <a href="${fromHotel(ocaklar,'driving')}" target="_blank" rel="noopener noreferrer">Gülplaj’dan Ocaklar Halk Plajı’na araçla ↗</a></dd></div>
      </dl>`;
    case 'aileyle-deniz-tatili':
    case 'misafirler-ve-oda':
      return `<div class="stay-comparison">
        <h3>İki paket için fiyat isteyin</h3>
        <p>Oda düzeninizi seçin. Tarihlerinizi bir kez girerek oda kahvaltı ve yarım pansiyon için ayrı ayrı toplam fiyat alabilirsiniz.</p>
        <nav aria-label="Oda düzenine göre oda kahvaltı ve yarım pansiyon fiyatı isteyin">
          <a href="../rezervasyon/?paket=ikisi#stay-request"><strong>2 yetişkin</strong><span>1 standart oda</span><span aria-hidden="true">↗</span></a>
          <a href="../rezervasyon/?aile=2-1&amp;paket=ikisi#stay-request"><strong>2 yetişkin + 1 çocuk</strong><span>1 oda ve ek yatak</span><span aria-hidden="true">↗</span></a>
          <a href="../rezervasyon/?aile=2-2&amp;paket=ikisi#stay-request"><strong>2 yetişkin + 2 çocuk</strong><span>2 standart oda</span><span aria-hidden="true">↗</span></a>
        </nav>
        <a class="guide-directions" href="../odalar/#cocukla-konaklama">Diğer aile seçeneklerini gör <span aria-hidden="true">↗</span></a>
      </div>`;
    case 'siteden-rezervasyon':
      return `<div class="compare-both"><h3>Üç gecelik tatil örneği</h3><p>İki teklif aynı oda ve iptal koşullarını içeriyorsa yarım pansiyon toplamından oda kahvaltı toplamını çıkarın. Farkı üçe bölün. Böylece akşam yemeğinin aileniz için gecelik ek maliyetini görebilirsiniz.</p>${quote('ikisi','İki paket için toplam fiyat iste')}</div>`;
    default:
      return album;
  }
}

export function guideAction(slug){
  if(slug==='erdek-hafta-sonu')return cityMenu();
  if(slug==='balikesir-deniz-tatili')return '<a class="button guide-quote" href="#aileyle-deniz-tatili">Oda ve fiyat seçenekleri ↓</a><a class="guide-secondary" href="#marmara-kiyisi">Kıyıları karşılaştır ↓</a>';
  if(slug==='bandirma-erdek-ulasim')return '<a class="button guide-quote" href="#bandirma-iskele">İskeleden geliyorum ↓</a><a class="guide-secondary" href="#bandirma-otogar">Otogardan geliyorum ↓</a>';
  if(slug==='erdek-konaklama')return '<a class="button guide-quote" href="#bolge-secimi">Bölgeleri karşılaştır ↓</a><a class="guide-secondary" href="#misafirler-ve-oda">Oda sayısı ve fiyat ↓</a>';
  if(slug==='yarim-pansiyon')return '<a class="button guide-quote" href="#ogunler">Öğünleri karşılaştır ↓</a><a class="guide-secondary" href="../rezervasyon/?paket=ikisi#stay-request">İki fiyatı da sor ↗</a>';
  if(slug==='cugra-plaji')return '<a class="button guide-quote" href="#otelden-kumsala">Sahil yolunu gör ↓</a><a class="guide-secondary" href="../rezervasyon/">Konaklama fiyatı sor ↗</a>';
  return '<a class="button guide-quote" href="../rezervasyon/">Fiyat ve müsaitlik sor</a>';
}
