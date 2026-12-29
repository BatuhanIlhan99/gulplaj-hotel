export function familyPlans(prefix){
 const choices=[
   ['2-1','2 yetişkin + 1 çocuk','1 oda · 1 ek yatak'],
   ['2-2','2 yetişkin + 2 çocuk','2 oda · Ek yataksız'],
   ['2-3','2 yetişkin + 3 çocuk','2 oda · 1 ek yatak']
 ];
 return '<div class="family-plans"><div class="family-options">'+choices.map(([code,who,layout])=>
  '<a data-family="'+code+'" href="'+prefix+'rezervasyon/?aile='+code+'#stay-request"><strong>'+who+'</strong><span>'+layout+'</span><span aria-hidden="true">↗</span></a>'
 ).join('')+'</div><div class="family-foot"><small>Ek yatak ve birbirine yakın odalar müsaitliğe bağlıdır.</small><a href="'+(prefix==='./'?'#tarih-planla':'../rezervasyon/')+'">Kişi sayısını kendim seçeyim →</a></div></div>';
}

export const familyRates='<dl class="family-rates"><div><dt>0–6 yaş</dt><dd>Ücretsiz<small>Odada 1 çocuk</small></dd></div><div><dt>7–12 yaş</dt><dd>%50 indirim</dd></div><div><dt>13 yaş ve üzeri</dt><dd>Yetişkin ücreti</dd></div></dl>';
