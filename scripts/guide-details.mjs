// Each filename is resolved against the current admin gallery. Removed photos stay removed.
export function guidePhotos(data,sectionId){
  const groups={
    'otelden-kumsala':['general-entrance-jolly-17','general-exterior-ets-17','general-beach-jolly-11'],
    'aksam-plani':['general-restaurant-jolly-21','general-dining-21'],
    'otel-secimi':['general-exterior-ets-17','general-beach-jolly-11']
  };
  return (groups[sectionId]||[]).map(file=>data.gallery.find(p=>p.original.endsWith('/'+file+'.jpg'))).filter(Boolean);
}

const quote=(plan,caption)=>`<a href="../rezervasyon/?paket=${plan}#stay-request">${caption} <span aria-hidden="true">↗</span></a>`;
const ferry='Erdek Feribot İskelesi, Yalı Mahallesi, 15 Temmuz Demokrasi Şehitleri Meydanı, Erdek, Balıkesir';
const ocaklar='Ocaklar Halk Plajı, Ocaklar Mahallesi, Erdek, Balıkesir';
export function guideDetail(data,sectionId,renderPhoto,directions,fromHotel){
  const photos=guidePhotos(data,sectionId);
  const seeAlbum=(key,label)=>data.gallery.some(p=>p.category===key)?
    '<a class="guide-directions" href="../fotograflar/#photos-'+key+'">'+label+' <span aria-hidden="true">↗</span></a>':'';
  const album=photos.length?`<div class="coast-album coast-album-${photos.length}">${photos.map(renderPhoto).join('')}</div>`:'';
  switch(sectionId){
    case 'oda-secimi':return seeAlbum('rooms','Odaları ve balkonları fotoğraflarda görün');
    case 'oda-olanaklari':return seeAlbum('bathrooms','Banyo fotoğraflarını inceleyin');
    case 'plaj-olanaklari':return seeAlbum('beach','Çuğra Plajı fotoğraflarını açın');
    case 'aksam-plani':return album+seeAlbum('dining','Restoranın deniz manzarasını görün');
    case 'varis-plani':return seeAlbum('exterior','Otel girişini fotoğraflarda görün');
    case 'otogar-ve-liman': {
      // Origin addresses are listed by BTT on the terminals page linked below the guide.
      const stations=[
        ['Erdek Otogarı','Erdek Otogarı, Atatürk Mahallesi, Adnan Menderes Caddesi No 23, Erdek, Balıkesir'],
        ['Erdek Limanı',ferry]
      ];
      return '<nav class="arrival-routes" aria-label="Haritada başlangıç noktası seçin">'+stations.map(([name,address])=>
        '<a href="'+directions+'&amp;origin='+encodeURIComponent(address)+'" target="_blank" rel="noopener noreferrer">'+name+' → Gülplaj Hotel <span aria-hidden="true">↗</span></a>'
      ).join('')+'</nav>';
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
  if(slug==='erdek-konaklama')return '<a class="button guide-quote" href="#bolge-secimi">Bölgeleri karşılaştır ↓</a><a class="guide-secondary" href="#misafirler-ve-oda">Oda sayısı ve fiyat ↓</a>';
  if(slug==='yarim-pansiyon')return '<a class="button guide-quote" href="#ogunler">Öğünleri karşılaştır ↓</a><a class="guide-secondary" href="../rezervasyon/?paket=ikisi#stay-request">İki fiyatı da sor ↗</a>';
  if(slug==='cugra-plaji')return '<a class="button guide-quote" href="#otelden-kumsala">Sahil yolunu gör ↓</a><a class="guide-secondary" href="../rezervasyon/">Konaklama fiyatı sor ↗</a>';
  return '<a class="button guide-quote" href="../rezervasyon/">Fiyat ve müsaitlik sor</a>';
}
