(() => {
  'use strict';
  const form=document.querySelector('#stay-request');
  if(!form||!/^905\d{9}$/.test(form.dataset.mobile))return;
  const en=document.documentElement.lang==='en';
  const t=(tr,eng)=>en?eng:tr;
  const get=selector=>form.querySelector(selector);
  const field=name=>form.elements.namedItem(name);
  const arrival=field('arrival'),departure=field('departure'),adults=field('adults');
  const kids=field('children'),rooms=field('rooms'),meal=field('meal');
  const ages=get('[data-ages]'),dateError=get('#stay-date-error');
  const capacity=get('[data-capacity]'),fix=get('[data-fix-rooms]');
  const preview=get('.stay-review'),summary=get('[data-stay-summary]');
  const send=get('.stay-send'),prepare=get('[type="submit"]');
  const notice=get('[data-stay-prefill]');
  const day=86400000;
  const istanbul=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'});
  const today=()=>istanbul.format(new Date());
  const date=value=>en?value:value.split('-').reverse().join('.');
  const money=new Intl.NumberFormat(en?'en-GB':'tr-TR',{style:'currency',currency:'TRY'});
  const nights=()=> (departure.valueAsNumber-arrival.valueAsNumber)/day;
  const count=()=>Number(adults.value)+Number(kids.value);
  const extraBeds=()=>Math.max(0,count()-2*Number(rooms.value));
  const childAges=()=>Array.from(ages.querySelectorAll('input'),x=>x.valueAsNumber);
  const youngCount=ages=>ages.filter(age=>Number.isInteger(age)&&age>=0&&age<=6).length;
  const needsChildQuote=ages=>youngCount(ages)>Number(rooms.value);

  const planBox=get('[data-plan]'),switchPlan=get('[data-switch-plan]');
  const nearby=field('nearby');
  const bringingPet=()=>field('pet')?.checked===true;
  function updateLayout(){
    const total=count(),n=Number(rooms.value),beds=extraBeds();
    const standard=Math.ceil(total/2),compact=Math.ceil(total/3);
    const valid=rooms.validity.valid;
    planBox.hidden=!valid||(total<=2&&!Number(kids.value)&&n===1);
    get('[data-nearby]').hidden=n<2;
    if(n<2)nearby.checked=false;
    if(planBox.hidden)return;
    get('[data-plan-title]').textContent=t(total+' kişi · '+n+' oda',total+' guests · '+n+(n===1?' room':' rooms'));
    const notes=[];
    if(beds){
      notes.push(t(beds+' ek yatak gerekir. Müsaitliği otel teyit eder.',beds+(beds===1?' extra bed':' extra beds')+' needed, subject to availability.'));
    }else notes.push(t('Standart yataklar yeterli.','No extra bed is needed.'));
    if(n>Number(adults.value))notes.push(t('Çocukların oda dağılımını otelle netleştirin.','Confirm room assignments for children with the hotel.'));
    get('[data-plan-description]').textContent=notes.join(' ');
    const target=beds?standard:compact;
    switchPlan.hidden=target===n||target>rooms.options.length;
    switchPlan.dataset.rooms=String(target);
    const alternativeBeds=Math.max(0,total-2*target);
    switchPlan.textContent=alternativeBeds
      ?t(target+' oda ve '+alternativeBeds+' ek yatak seç','Use '+target+(target===1?' room':' rooms')+' with '+alternativeBeds+(alternativeBeds===1?' extra bed':' extra beds'))
      :t('Ek yataksız '+target+' oda seç','Use '+target+(target===1?' room':' rooms')+' without extra beds');
  }

  function validateDates(){
    arrival.min=today();
    const first=arrival.value && arrival.value>=arrival.min ? arrival.value : arrival.min;
    const next=new Date(Date.parse(first)+day);
    departure.min=Number.isFinite(next.valueOf())?next.toISOString().slice(0,10):arrival.min;
    const past=arrival.value && arrival.value<arrival.min;
    const invalidEnd=departure.value && (departure.value<departure.min||nights()<=0);
    const startError=past?t('Giriş için bugün veya daha ileri bir tarih seçin.','Choose today or a later check-in date.'):'';
    const endError=invalidEnd?t('Çıkış için girişten sonraki bir günü seçin.','Check-out must be after check-in.'):'';
    arrival.setCustomValidity(startError);
    departure.setCustomValidity(endError);
    dateError.textContent=startError||endError;
    dateError.hidden=!dateError.textContent;
  }

  function syncAges(){
    const total=Number(kids.value);
    get('[data-age-note]').hidden=!total;
    // Removing a focused age input can synchronously trigger its change event.
    if(ages.childElementCount>total && ages.contains(document.activeElement))kids.focus({preventScroll:true});
    while(ages.childElementCount>total)ages.lastElementChild.remove();
    while(ages.childElementCount<total){
      const index=ages.childElementCount+1;
      const label=document.createElement('label'),input=document.createElement('input');
      label.textContent=t(index+'. çocuğun yaşı','Age of child '+index);
      input.type='number';input.inputMode='numeric';input.min='0';input.max='17';
      input.required=true;input.placeholder='0–17';
      label.append(input);ages.append(label);
    }
    for(const input of ages.querySelectorAll('input')){
      input.setCustomValidity('');
      if(!input.validity.valid)input.setCustomValidity(t('Çocuğun giriş tarihindeki yaşını 0 ile 17 arasında tam sayı olarak girin.','Enter a whole age from 0 to 17 at check-in.'));
    }
  }

  function validateRooms(){
    const people=count(),minimum=Math.ceil(people/3),selected=Number(rooms.value);
    const target=Math.min(people,Math.max(minimum,selected));
    const message=selected<minimum
      ?t(people+' kişi için en az '+minimum+' oda gerekiyor.','At least '+minimum+' rooms are needed for '+people+' guests.')
      :selected>people?t('Oda sayısı misafir sayısını geçemez.','Choose no more rooms than guests.'):'';
    rooms.setCustomValidity(message);
    capacity.hidden=!message;
    get('#stay-room-error').textContent=message;
    fix.dataset.rooms=String(target);
    fix.textContent=t(target+' oda seç','Select '+target+(target===1?' room':' rooms'));
  }

  function displayPrice(valid,children){
    const lines=valid && window.gulplajQuote?.(arrival.value,departure.value,['','bb','hb',''][meal.selectedIndex],Number(adults.value),children,Number(rooms.value));
    const rows=[];
    if(lines){
      rows.push(t('Toplam ','Total ')+money.format(lines.reduce((sum,r)=>sum+r.price,0)/100));
      for(const r of lines)rows.push(date(r.day)+' · '+money.format(r.price/100));
      rows.push(...new Set(lines.map(r=>r.payment+' · '+r.cancellation)));
      rows.push(t('Fiyat ve müsaitlik otelin teyidine bağlıdır.','Rates and availability subject to hotel confirmation.'));
    }else{
      rows.push(t('Teklifinizde gecelik fiyatı, toplam tutarı, ödeme ve iptal koşullarını görebilirsiniz.','Your quote will include nightly rates, the total, and payment and cancellation terms.'));
    }
    get('[data-quote]').textContent=rows.join('\n');
  }

  function preferences(){
    const bed=field('bedding');
    return [
      bed.value && bed.selectedOptions[0].textContent,
      field('balcony').checked && t('Balkonlu oda','Room with a balcony'),
      nearby.checked && rooms.validity.valid && Number(rooms.value)>1 && t('Birbirine yakın odalar','Rooms close together'),
      field('cot').checked && t('Bebek yatağı','Baby cot')
    ].filter(Boolean);
  }

  function refresh(){
    validateDates();syncAges();validateRooms();updateLayout();
    const choices=[field('bedding').value,field('balcony').checked,field('cot').checked,bringingPet()].filter(Boolean).length;
    get('[data-choice-count]').textContent=choices?'('+choices+')':'';
    const validDates=arrival.validity.valid&&departure.validity.valid;
    const hints=[];
    if(validDates)hints.push(nights()+t(' gece',nights()===1?' night':' nights'));
    if(meal.selectedIndex===1)hints.push(t('Kahvaltı dahil','Breakfast included'));
    if(meal.selectedIndex===2)hints.push(t('Kahvaltı ve akşam yemeği dahil','Breakfast and dinner included'));
    if(meal.selectedIndex===3)hints.push(t('İki paket için ayrı fiyat istiyorsunuz','You’re requesting separate quotes for both meal plans'));
    if(bringingPet())hints.push(t('Evcil hayvanınız için ek ücret yok','No extra charge for your pet'));
    const children=childAges(),young=youngCount(children);
    if(young>1){
      hints.push(t('0–6 yaş arası '+young+' çocuk',young+' children aged 0–6'));
      hints.push(needsChildQuote(children)
        ?t('Odada bir çocuk ücretsiz. Diğer çocukların ücretini otel teyit eder.','One child per room stays free. The hotel will confirm charges for additional children.')
        :t('Her odada 0–6 yaş arası bir çocuk ücretsiz. Oda dağılımını otelle teyit edin.','One child aged 0–6 per room stays free. Confirm the room arrangement with the hotel.'));
    }
    for(const age of children){
      if(!Number.isInteger(age)||age<0||age>17||(young>1&&age<=6))continue;
      const tariff=age<=6?t('ücretsiz','free'):age<=12?t('%50 indirimli','50% off'):t('yetişkin tarifesi','adult rate');
      hints.push(age+t(' yaş ',' yrs ')+tariff);
    }
    get('[data-details]').textContent=hints.join(' · ');
    displayPrice(validDates&&!needsChildQuote(children)&&rooms.validity.valid&&[...ages.querySelectorAll('input')].every(x=>x.validity.valid),children);
  }

  function reset(){
    preview.hidden=true;prepare.hidden=false;
    summary.textContent='';send.removeAttribute('href');
    notice.hidden=true;
    refresh();
  }
  function message(){
    const child=childAges(),choices=preferences();
    return [
      t('Merhaba, Gülplaj Hotel’de aşağıdaki tarihler için uygun odaları ve fiyatları öğrenebilir miyim?','Hello, could you share available rooms and prices at Gülplaj Hotel for these dates?'),
      t('Giriş: ','Check-in: ')+date(arrival.value),
      t('Çıkış: ','Check-out: ')+date(departure.value),
      t('Gece: ','Nights: ')+nights(),
      t('Oda: ','Rooms: ')+rooms.value,
      t('Yetişkin: ','Adults: ')+adults.value,
      t('Çocuk: ','Children: ')+kids.value+(child.length?t(' | Yaşlar: ',' | Ages: ')+child.join(', '):''),
      ...(needsChildQuote(child)?[t('Oda başına bir çocuk ücretsiz olduğu için diğer küçük çocukların ücretini de belirtir misiniz?','Please confirm the cost for additional young children after the one free child per room.')]:[]),
      ...(bringingPet()?[t('Evcil hayvanımla geleceğim.','I’m bringing my pet.')]:[]),
      ...(extraBeds()?[t('Ek yatak talebi: ','Extra beds requested: ')+extraBeds()]:[]),
      ...(choices.length?[t('Müsaitse tercihlerim: ','If available, I would prefer: ')+choices.join(', ')]:[]),
      meal.selectedIndex===3
        ? t('Oda kahvaltı ve yarım pansiyon için ayrı ayrı toplam fiyatı paylaşabilir misiniz?','Please quote bed & breakfast and half board separately for the same stay.')
        : t('Paket: ','Meal plan: ')+meal.selectedOptions[0].textContent,
      t('Pakete dahil öğünleri, gecelik fiyatı, indirimler dahil toplam tutarı, ödeme ve iptal koşullarını paylaşır mısınız?','Please include meals, nightly rates, the total after discounts, and payment and cancellation terms.'),
      t('Kaynak: Gülplaj Hotel web sitesi','Source: Gülplaj Hotel website')+sourceNote
    ].join('\n');
  }

  switchPlan.addEventListener('click',()=>{
    rooms.value=switchPlan.dataset.rooms;reset();rooms.focus();
  });
  form.addEventListener('input',reset);
  form.addEventListener('change',reset);
  window.addEventListener('pageshow',event=>{if(event.persisted)reset()});
  fix.addEventListener('click',()=>{
    rooms.value=fix.dataset.rooms;reset();rooms.focus();
  });
  get('[data-edit-stay]').addEventListener('click',()=>{
    reset();arrival.focus();form.scrollIntoView({block:'start'});
  });
  form.addEventListener('submit',event=>{
    event.preventDefault();
    reset();
    if(!form.reportValidity())return;
    const text=message();
    summary.textContent=text;
    send.href='https://wa.me/'+form.dataset.mobile+'?text='+encodeURIComponent(text);
    prepare.hidden=true;preview.hidden=false;
    get('#stay-review-title').focus({preventScroll:true});
    preview.scrollIntoView({block:'start'});
  });
  send.addEventListener('click',event=>{
    refresh();
    if(!form.checkValidity()||message()!==summary.textContent){
      event.preventDefault();reset();form.reportValidity();
    }
  });

  const fragment=new URLSearchParams(location.hash.slice(1));
  const start=fragment.get('giris')||'',end=fragment.get('cikis')||'';
  const shape=/^\d{4}-\d{2}-\d{2}$/;
  if(shape.test(start)&&shape.test(end)&&start>=today()&&end>start){
    arrival.value=start;departure.value=end;
    if(!arrival.value||!departure.value){arrival.value='';departure.value='';}
  }
  // Only the selected example is carried between pages. Never put ages or dates in a query.
  function applyFamily(code){
    if(!['2-1','2-2','2-3'].includes(code))return false;
    const [grownups,children]=code.split('-').map(Number);
    adults.value=String(grownups);kids.value=String(children);
    rooms.value=String(Math.ceil((grownups+children)/3));
    reset();
    notice.textContent=t('Kişi ve oda sayısını ekledik. Çocukların yaşlarını girin.','We filled in guests and rooms. Enter the children’s ages.');
    notice.hidden=false;
    return true;
  }
  for(const link of document.querySelectorAll('a[data-family]')){
    link.addEventListener('click',ev=>{
      if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey||!applyFamily(link.dataset.family))return;
      ev.preventDefault();
      form.scrollIntoView({block:'start'});
      (arrival.value?(departure.value?ages.querySelector('input'):departure):arrival).focus({preventScroll:true});
    });
  }
  const query=new URLSearchParams(location.search);
  // Use only the two public entry points. Never echo arbitrary query text into messages.
  const entryLabel=code=>code==='resepsiyon'?t(' · Resepsiyon kartı',' · Reception card'):
    code==='iletisim'?t(' · Konum ve iletişim',' · Location and contact'):'';
  let sourceNote=entryLabel(query.get('kaynak'));
  const family=applyFamily(query.get('aile'));
  const plan=query.get('paket');
  function selectMeal(code){
    const index=['','bb','hb','ikisi'].indexOf(code);
    if(index<1)return false;
    meal.selectedIndex=index;
    return true;
  }
  selectMeal(plan);
  if(!family&&(arrival.value||meal.selectedIndex)){
    notice.textContent=plan==='ikisi'
      ?t('İki paket için de fiyat isteyeceksiniz. Dilerseniz tek paket seçebilirsiniz.','You’re requesting both meal plans. You can also select just one below.')
      :t('Seçimlerinizi aşağıdan değiştirebilirsiniz.','You can adjust your selections below.');
    notice.hidden=false;
  }
  refresh();form.hidden=false;
  if((family||plan||sourceNote)&&location.hash==='#stay-request')requestAnimationFrame(()=>form.scrollIntoView({block:'start'}));
  // Keep the floating help button clear of the form on narrow screens.
  if('IntersectionObserver' in window){
    const visibility=new IntersectionObserver(([entry])=>{
      document.body.classList.toggle('quote-in-view',entry.isIntersecting);
    });
    visibility.observe(form);
  }
  if(form.closest('.guest-home')){
    form.addEventListener('focusin',()=>window.dispatchEvent(new CustomEvent('gulplaj:booking-open')),{once:true});
    document.querySelectorAll('.guest-home a[href*="?paket="]').forEach(link=>link.addEventListener('click',event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      const options=new URL(link.href).searchParams;
      if(!selectMeal(options.get('paket')))return;
      sourceNote=entryLabel(options.get('kaynak'));
      event.preventDefault();
      reset();document.getElementById('tarih-planla').scrollIntoView({block:'start'});
      arrival.focus({preventScroll:true});
    }));
  }
})();
