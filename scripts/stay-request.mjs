import {guestWhatsAppHref} from './guest-assistant.mjs';
export function stayRequest(data,phoneHref,lang='tr'){
  const url=data.phone2?guestWhatsAppHref(phoneHref(data.phone2).slice(4)):'';
  if(!url)return '';
  const en=lang==='en', t=(a,b)=>en?b:a;
  const opt=(start,n,sel)=>Array.from({length:n},(_,i)=>'<option'+(i+start===sel?' selected':'')+'>'+(i+start)+'</option>').join('');
  return '<form id="stay-request" class="stay-request" data-mobile="'+url.split('/').at(-1)+'" hidden>'
    + '<p class="stay-prefill" data-stay-prefill hidden></p><div class="stay-fields"><label>'+t('Giriş tarihi','Check-in')+'<input name="arrival" type="date" required></label>'
    + '<label>'+t('Çıkış tarihi','Check-out')+'<input name="departure" type="date" required></label>'
    + '<label>'+t('Yetişkin','Adults')+'<select name="adults">'+opt(1,10,2)+'</select></label>'
    + '<label>'+t('Çocuk','Children')+'<select name="children">'+opt(0,11,0)+'</select></label></div>'
    + '<div class="stay-fields" data-ages></div><div class="stay-fields stay-options"><label>'+t('Oda sayısı','Rooms')+'<select name="rooms">'+opt(1,10,1)+'</select></label><label>'+t('Yemek paketi','Meal plan')+'<select name="meal"><option>'+t('Karar vermedim','Not decided')+'</option><option>'+t('Oda Kahvaltı','Bed & breakfast')+'</option><option>'+t('Yarım Pansiyon','Half board')+'</option></select></label></div>'
    + '<div class="stay-info" aria-live="polite"><p data-details></p><p data-quote></p></div>'
    + '<p class="stay-note">'+t('Bu bir fiyat talebidir. Rezervasyon otelin yazılı onayıyla kesinleşir. Bilgiler sitede saklanmaz.','This is a quote enquiry, not a booking. This website does not store these details; the hotel receives them only if you send the WhatsApp message.')+'</p>'
    + '<button class="button" type="submit">'+t('Konaklama teklifimi al','Prepare WhatsApp message')+'</button>'
    + '<section class="stay-review" aria-labelledby="stay-review-title" hidden><h3 id="stay-review-title">'+t('Talebinizi kontrol edin','Review your enquiry')+'</h3><p data-stay-summary></p><p class="stay-note">'+t('Mesaj henüz gönderilmedi. WhatsApp’ta devam ettıktan sonra Gönder’e dokunun.','Nothing has been sent yet. Open WhatsApp, then tap Send.')+'</p><a class="button stay-send" target="_blank" rel="noopener noreferrer">'+t('WhatsApp’ı aç','Open WhatsApp')+'</a></section></form>';
}
