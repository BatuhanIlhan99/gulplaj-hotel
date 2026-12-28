// Publish only approved, tax-inclusive TRY rates. See STAY-RATES.md.
(() => {
 const seasons = [];
 function quote(periods, start, end, meal, adults, ages, rooms) {
  const first=Date.parse(start), last=Date.parse(end);
  if(!['bb','hb'].includes(meal)||rooms!==1||adults!==2||ages.length>1||
    ages.some(n=>!Number.isInteger(n)||n<0||n>17)||!Number.isFinite(first)||
    !Number.isFinite(last)||last<=first||last-first>366*86400000)return null;
  const lines=[];
  for(let t=first;t<last;t+=86400000){
   const day=new Date(t).toISOString().slice(0,10);
   const matches=periods.filter(r=>r.from<=day&&day<r.until&&r.meal===meal);
   if(matches.length!==1)return null;
   const r=matches[0];
   if(!r.payment?.trim()||!r.cancellation?.trim()||!Number.isSafeInteger(r.double)||r.double<=0)return null;
   const factor=!ages.length||ages[0]<=6?0:ages[0]<=12?0.5:1;
   if(factor&&(!Number.isSafeInteger(r.extra)||r.extra<=0))return null;
   const price=r.double+(factor?factor*r.extra:0);
   if(!Number.isSafeInteger(price))return null;
   lines.push({day,price,payment:r.payment,cancellation:r.cancellation});
  }
  return lines;
 }
 if(typeof module!=='undefined')module.exports=quote;
 else window.gulplajQuote=(...args)=>quote(seasons,...args);
})();
