(() => {
 const f=document.querySelector('#stay-request'); if(!f)return;
 const mobile=f.dataset.mobile;
 if(!/^905\d{9}$/.test(mobile))return;
 const en=document.documentElement.lang==='en';
 const L=(tr,eng)=>en?eng:tr;
 const e=n=>f.elements.namedItem(n), a=e('arrival'), d=e('departure'), k=e('children');
 const ages=f.querySelector('[data-ages]'), out=f.querySelector('.stay-send');
 const review=f.querySelector('.stay-review'), summary=f.querySelector('[data-stay-summary]');
 const iso=t=>[t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-');
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date());
 a.min=today;
 const constraints=()=>{
  const [y,m,x]=(a.value>=today?a.value:today).split('-').map(Number);
  d.min=iso(new Date(y,m-1,x+1,12));
  d.setCustomValidity(d.value&&d.value<d.min?L('Çıkış tarihi girişten sonra olmalı.','Check-out must be after check-in.'):'');
 };
 const childRows=()=>{
  const old=[...ages.querySelectorAll('input')].map(i=>i.value);
  ages.replaceChildren();
  for(let i=0;i<Number(k.value);i++){
   const label=document.createElement('label'),input=document.createElement('input');
   label.textContent=L('Çocuk '+(i+1)+' yaşı','Age of child '+(i+1));
   input.type='number';input.inputMode='numeric';input.min='0';input.max='17';input.required=true;input.value=old[i]??'';
   label.append(input);ages.append(label);
  }
 };
 const details=f.querySelector('[data-details]'),price=f.querySelector('[data-quote]');
 const refresh=()=>{
  const meal=e('meal').selectedIndex,rooms=Number(e('rooms').value),adults=Number(e('adults').value);
  const children=[...ages.querySelectorAll('input')];
  const hints=[];
  const nights=(d.valueAsNumber-a.valueAsNumber)/86400000;
  if(a.value>=today&&nights>0)hints.push(nights+L(' gece',' night(s)'));
  if(meal)hints.push(meal===1?L('Kahvaltı dahil','Breakfast included'):L('Kahvaltı ve akşam yemeği dahil','Breakfast and dinner included'));
  children.forEach(input=>{
   if(input.validity.valid)hints.push(input.value+L(' yaş ',' yrs ')+(input.valueAsNumber<=6?L('ücretsiz','free'):input.valueAsNumber<=12?L('%50 indirimli','50% off'):L('yetişkin tarifesi','adult rate')));
  });
  const count=adults+Number(k.value);
  if(count>3*rooms)hints.push(L('En az '+Math.ceil(count/3)+' oda gerekir. Oda sayısını kontrol edin.','Check room count. Minimum rooms needed: '+Math.ceil(count/3)));
  else if(count>2*rooms)hints.push(L('Ek yatak müsaitliğe bağlıdır.','Extra bed subject to availability.'));
  details.textContent=hints.join(' · ');
  const lines=a.value>=today&&children.length===Number(k.value)&&children.every(x=>x.validity.valid)&&window.gulplajQuote?.(a.value,d.value,['','bb','hb'][meal],adults,children.map(x=>x.valueAsNumber),rooms);
  const money=n=>new Intl.NumberFormat(en?'en-GB':'tr-TR',{style:'currency',currency:'TRY'}).format(n/100);
  const rows=[];
  if(lines){
   rows.push(L('Toplam ','Total ')+money(lines.reduce((sum,r)=>sum+r.price,0)));
   for(const r of lines)rows.push(r.day+' · '+money(r.price));
   rows.push(...new Set(lines.map(r=>r.payment+' · '+r.cancellation)));
   rows.push(L('Fiyat ve müsaitlik otelin teyidine bağlıdır.','Rates and availability subject to hotel confirmation.'));
  }else rows.push(L('Gecelik fiyatı, toplam tutarı, ödeme ve iptal koşullarını WhatsApp’tan iletelim.','Ask on WhatsApp for nightly rates, total, payment and cancellation terms.'));
  price.textContent=rows.join('\n');
 };
 const reset=()=>{refresh();review.hidden=true;summary.textContent='';out.removeAttribute('href');};
 a.addEventListener('change',constraints);d.addEventListener('change',constraints);k.addEventListener('change',childRows);
 f.addEventListener('input',reset);f.addEventListener('change',reset);
 window.addEventListener('pageshow',event=>{if(event.persisted){constraints();childRows();reset()}});
 f.addEventListener('submit',ev=>{
  ev.preventDefault();constraints();if(!f.reportValidity())return;
  const child=[...ages.querySelectorAll('input')].map(x=>x.value);
  const date=s=>en?s:s.split('-').reverse().join('.');
  const nights=Math.round((Date.parse(d.value)-Date.parse(a.value))/86400000);
  const meal=e('meal').selectedOptions[0].textContent;
  const rooms=e('rooms').value;
  const m=[
   L('Merhaba, Gülplaj Hotel için fiyat ve müsaitlik öğrenmek istiyorum.','Hello, I’d like a quote from Gülplaj Hotel.'),
   L('Giriş: ','Check-in: ')+date(a.value),L('Çıkış: ','Check-out: ')+date(d.value),
   L('Gece: ','Nights: ')+nights,
   L('Oda: ','Rooms: ')+rooms,
   L('Yetişkin: ','Adults: ')+e('adults').value,
   L('Çocuk: ','Children: ')+k.value+(child.length?L(' | Yaşlar: ',' | Ages: ')+child.join(', '):''),
   L('Paket: ','Meal plan: ')+meal,
   L('Gecelik fiyatı, indirimler dahil toplamı, ödeme ve iptal koşullarını paylaşır mısınız?','Please include nightly rates, discounted total, payment and cancellation terms.'),
   L('Kaynak: Gülplaj Hotel web sitesi','Source: Gülplaj Hotel website')
  ].join('\n');
  summary.textContent=m.split('\n').slice(1,-2).join('\n');
  out.href='https://wa.me/'+mobile+'?text='+encodeURIComponent(m);review.hidden=false;out.focus({preventScroll:true});review.scrollIntoView({block:'center'});
 });
 const fragment=new URLSearchParams(location.hash.slice(1));
 const start=fragment.get('giris')||'',end=fragment.get('cikis')||'';
 const shape=/^\d{4}-\d{2}-\d{2}$/;
 let dates=false,mealSet=false;
 if(shape.test(start)&&shape.test(end)&&start>=today&&end>start){
  a.value=start;d.value=end;
  dates=Boolean(a.value&&d.value);
  if(!dates){a.value='';d.value='';}
 }
 const plan=new URLSearchParams(location.search).get('paket');
 if(plan==='bb'||plan==='hb'){e('meal').selectedIndex=plan==='bb'?1:2;mealSet=true;}
 if(dates||mealSet){
  const notice=f.querySelector('[data-stay-prefill]');
  notice.textContent=dates&&mealSet?L('Tarihler ve yemek paketi aktarıldı.','Dates and meal plan carried over.'):
    dates?L('Tarihler ana sayfadan aktarıldı.','Dates carried over from the previous page.'):
    L('Yemek paketi seçiminiz aktarıldı.','Your meal plan has been selected.');
  notice.hidden=false;
 }
 constraints();childRows();refresh();f.hidden=false;
 if(f.closest('.guest-home')){
  f.addEventListener('focusin',()=>window.dispatchEvent(new CustomEvent('gulplaj:booking-open')),{once:true});
  document.querySelectorAll('.guest-home a[href*="?paket="]').forEach(link=>link.addEventListener('click',event=>{
   if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
   const plan=new URL(link.href).searchParams.get('paket');
   if(!['hb','bb'].includes(plan))return;
   event.preventDefault();
   e('meal').selectedIndex=plan==='bb'?1:2;
   reset();document.getElementById('tarih-planla').scrollIntoView({block:'start'});
   a.focus({preventScroll:true});
  }));
 }
})();
