import {guestWhatsAppHref} from './guest-assistant.mjs';
export function stayRequest(data,phoneHref,lang='tr'){
  const url=data.phone2?guestWhatsAppHref(phoneHref(data.phone2).slice(4)):'';
  if(!url)return '';
  const en=lang==='en', t=(a,b)=>en?b:a;
  const opt=(start,n,sel)=>Array.from({length:n},(_,i)=>'<option'+(i+start===sel?' selected':'')+'>'+(i+start)+'</option>').join('');
  return '<form id="stay-request" class="stay-request" data-mobile="'+url.split('/').at(-1)+'" hidden>'
    + '<div class="stay-fields"><label>'+t('Giriş tarihi','Check-in')+'<input name="arrival" type="date" required></label>'
    + '<label>'+t('Çıkış tarihi','Check-out')+'<input name="departure" type="date" required></label>'
    + '<label>'+t('Yetişkin','Adults')+'<select name="adults">'+opt(1,10,2)+'</select></label>'
    + '<label>'+t('Çocuk','Children')+'<select name="children">'+opt(0,11,0)+'</select></label></div>'
    + '<div class="stay-fields" data-ages></div><label>'+t('Yemek paketi','Meal plan')+'<select name="meal"><option>'+t('Karar vermedim','Not decided')+'</option><option>'+t('Oda Kahvaltı','Bed & breakfast')+'</option><option>'+t('Yarım Pansiyon','Half board')+'</option></select></label>'
    + '<p class="stay-note">'+t('Bu bir fiyat talebidir; rezervasyon değildir. Bilgiler sitede saklanmaz. WhatsApp’ta gönderirseniz otele iletilir.','This is a quote enquiry, not a booking. This website does not store these details; the hotel receives them only if you send the WhatsApp message.')+'</p>'
    + '<button class="button" type="submit">'+t('WhatsApp mesajını hazırla','Prepare WhatsApp message')+'</button>'
    + '<a class="stay-send" target="_blank" rel="noopener noreferrer" hidden>'+t('WhatsApp’ta aç ve gönder ↗','Open and send in WhatsApp ↗')+'</a></form>';
}
