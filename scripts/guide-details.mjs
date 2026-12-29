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
export function guideDetail(data,sectionId,renderPhoto,directions){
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
        ['Erdek Limanı','Erdek Feribot İskelesi, Yalı Mahallesi, 15 Temmuz Demokrasi Şehitleri Meydanı, Erdek, Balıkesir']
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
    case 'misafirler-ve-oda':
      return '<a class="guide-directions" href="../odalar/#cocukla-konaklama">Aileme kaç oda gerekir? <span aria-hidden="true">↗</span></a>';
    default:
      return album;
  }
}

export function guideAction(slug){
  if(slug==='yarim-pansiyon')return '<a class="button guide-quote" href="#ogunler">Öğünleri karşılaştır ↓</a><a class="guide-secondary" href="../rezervasyon/?paket=ikisi#stay-request">İki fiyatı da sor ↗</a>';
  if(slug==='cugra-plaji')return '<a class="button guide-quote" href="#otelden-kumsala">Sahil yolunu gör ↓</a><a class="guide-secondary" href="../rezervasyon/">Konaklama fiyatı sor ↗</a>';
  return '<a class="button guide-quote" href="../rezervasyon/">Fiyat ve müsaitlik sor</a>';
}
