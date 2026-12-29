const albums = [
  {
    key:'rooms', short:'Odalar', label:'Deniz manzaralı odalar ve balkonlar',
    intro:'Odalarımız iki kişilik. Üçüncü misafir için müsaitliğe göre ek yatak hazırlayabiliyoruz.',
    link:'../odalar/#room-summary', action:'Oda özelliklerini inceleyin'
  },
  {
    key:'beach', short:'Plaj', label:'Çuğra Plajı ve sahil',
    intro:'Otelden çıkıp sahil yolunu geçtiğinizde kumdasınız. Şezlong ve şemsiye otel misafirlerine ücretsiz.',
    link:'../cugra-plaji/#otelden-kumsala', action:'Otelden plaja giden yolu görün'
  },
  {
    key:'dining', short:'Restoran', label:'Deniz manzaralı restoran',
    intro:'Kahvaltı her iki konaklama paketinde de var. Akşamları da burada sofraya oturmak isterseniz yarım pansiyonu seçin.',
    link:'../yarim-pansiyon/#ogunler', action:'Yemek paketlerini karşılaştırın'
  },
  {
    key:'general', short:'Avlu', label:'Avlu ve ortak alanlar',
    intro:'Odalarla restoran arasındaki çiçekli avluda denizden sonra gölgede bir mola verin.',
    link:'../#otel', action:'Gülplaj’ın hikâyesini okuyun'
  },
  {
    key:'bathrooms', short:'Banyolar', label:'Oda banyoları',
    intro:'Sahilden dönünce odanızın özel banyosunda havlunuz ve saç kurutma makineniz hazır.',
    link:'../odalar/#oda-olanaklari', action:'Odada neler var?'
  },
  {
    key:'exterior', short:'Otel girişi', label:'Otelin girişi ve dış cephesi',
    intro:'Çuğra sahilinde sarmaşıklarla kaplı girişimizi ve otel tabelasını görebilirsiniz. Araçla gelen misafirlerimize otopark ücretsiz.',
    link:'../konum-ulasim/#contact', action:'Adresi ve yol tarifini açın'
  }
];

export const albumIds=albums.map(album=>'photos-'+album.key);
export function galleryGroups(data){
  return albums.map(album=>({...album,photos:data.gallery.filter(p=>p.category===album.key)}))
    .filter(group=>group.photos.length>0);
}

export function albumIndex(groups,sections,escape){
  const total=groups.reduce((n,g)=>n+g.photos.length,0);
  const links=groups.map(g=>`<a href="#photos-${g.key}">${g.short} <span>${g.photos.length}<span class="album-sr"> fotoğraf</span></span></a>`).join('');
  const guides=sections.map(s=>`<a href="#${escape(s.id)}">${escape(s.heading)} <span aria-hidden="true">↓</span></a>`).join('');
  return `<nav id="page-contents" class="album-index" aria-label="Otel fotoğrafları">
    <p>${total} fotoğraf</p><div class="album-choices">${links}</div>
    <div class="album-guides">${guides}</div></nav>`;
}

export function renderAlbums(groups,renderImage,escape){
  return groups.map(g=>{
    const photos=g.photos.map(photo=>
      `<figure><a href="../${escape(photo.original)}" data-photo-open aria-haspopup="dialog" aria-label="${escape(photo.alt)} Fotoğrafı büyüt">${renderImage(photo)}</a><figcaption><h3>${escape(photo.title)}</h3></figcaption></figure>`
    ).join('');
    return `<section id="photos-${g.key}" class="guide-section album" aria-labelledby="album-${g.key}">
      <div class="album-header"><div><h2 id="album-${g.key}">${g.label}</h2><p>${g.intro}</p></div>
        <a class="album-link" href="${g.link}">${g.action} <span aria-hidden="true">↗</span></a>
      </div>
      <div class="guide-photo-collection" data-photo-gallery>${photos}</div>
      <a class="album-return" href="#page-contents">Fotoğraf bölümlerine dön <span aria-hidden="true">↑</span></a>
    </section>`;
  }).join('');
}
