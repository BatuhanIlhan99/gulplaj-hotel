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
 const today=iso(new Date());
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
 const reset=()=>{review.hidden=true;summary.textContent='';out.removeAttribute('href');};
 a.addEventListener('change',constraints);d.addEventListener('change',constraints);k.addEventListener('change',childRows);
 f.addEventListener('input',reset);f.addEventListener('change',reset);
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
   L('Kaynak: Gülplaj Hotel web sitesi','Source: Gülplaj Hotel website')
  ].join('\n');
  summary.textContent=m.split('\n').slice(1,-1).join('\n');
  out.href='https://wa.me/'+mobile+'?text='+encodeURIComponent(m);review.hidden=false;out.focus();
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
 constraints();childRows();f.hidden=false;
})();
