(() => {
  'use strict';
  const section=document.getElementById('tarih-planla');
  if(!section)return;
  const form=section.querySelector('form');
  const a=form.elements.namedItem('arrival'),d=form.elements.namedItem('departure');
  const format=date=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  const today=format(new Date());
  a.min=today;
  function constrain(){
    const [y,m,day]=(a.value>=today?a.value:today).split('-').map(Number);
    d.min=format(new Date(y,m-1,day+1,12));
    d.setCustomValidity(d.value&&d.value<d.min?'Çıkış tarihi girişten sonra olmalı.':'');
  }
  a.addEventListener('input',constrain);d.addEventListener('input',constrain);
  form.addEventListener('submit',event=>{
    event.preventDefault();constrain();
    if(!form.reportValidity())return;
    const target=new URL('./rezervasyon/',location.href);
    // The fragment keeps the chosen dates on the guest’s device.
    target.hash=new URLSearchParams({giris:a.value,cikis:d.value}).toString();
    location.assign(target);
  });
  constrain();section.hidden=false;
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>document.body.classList.toggle('quick-dates-in-view',entry.intersectionRatio>=.24),{threshold:[0,.24]}).observe(section);
  }
})();
