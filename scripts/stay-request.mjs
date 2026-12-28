import {guestWhatsAppHref} from './guest-assistant.mjs';

export function stayRequest(data,phoneHref,lang='tr'){
  const url=data.phone2?guestWhatsAppHref(phoneHref(data.phone2).slice(4)):'';
  if(!url)return '';
  const t=(tr,en)=>lang==='en'?en:tr;
  const opt=(start,n,sel)=>Array.from({length:n},(_,i)=>'<option'+(i+start===sel?' selected':'')+'>'+(i+start)+'</option>').join('');
  return `<form id="stay-request" class="stay-request" data-mobile="${url.split('/').at(-1)}" hidden>
    <p class="stay-prefill" data-stay-prefill hidden></p>
    <div class="stay-fields">
      <label>${t('Giriş tarihi','Check-in')}<input name="arrival" type="date" required aria-describedby="stay-date-error"></label>
      <label>${t('Çıkış tarihi','Check-out')}<input name="departure" type="date" required aria-describedby="stay-date-error"></label>
      <label>${t('Yetişkin','Adults')}<select name="adults">${opt(1,10,2)}</select></label>
      <label>${t('Çocuk','Children')}<select name="children">${opt(0,11,0)}</select></label>
    </div>
    <p class="stay-warning" id="stay-date-error" role="alert" hidden></p>
    <div class="stay-fields" data-ages></div>
    <div class="stay-fields stay-options">
      <label>${t('Oda sayısı','Rooms')}<select name="rooms" aria-describedby="stay-room-error">${opt(1,10,1)}</select></label>
      <label>${t('Yemek paketi','Meal plan')}<select name="meal"><option>${t('Karar vermedim','Not decided')}</option><option>${t('Oda Kahvaltı','Bed & breakfast')}</option><option>${t('Yarım Pansiyon','Half board')}</option></select></label>
    </div>
    <div class="stay-warning" data-capacity hidden>
      <span id="stay-room-error" role="alert"></span>
      <button type="button" data-fix-rooms></button>
    </div>
    <div class="stay-info" aria-live="polite"><p data-details></p><p data-quote></p></div>
    <p class="stay-note">${t('Bu bir fiyat talebidir. Rezervasyonunuz otelin yazılı onayıyla kesinleşir. Bilgileriniz sitede saklanmaz.','This is a quote request. Your booking requires written confirmation from the hotel. Your details are not stored on this site.')}</p>
    <button class="button" type="submit">${t('WhatsApp mesajını hazırla','Prepare WhatsApp message')}</button>
    <section class="stay-review" aria-labelledby="stay-review-title" hidden>
      <h3 id="stay-review-title" tabindex="-1">${t('Talebinizi kontrol edin','Review your enquiry')}</h3>
      <p data-stay-summary></p>
      <p class="stay-note">${t('Mesaj henüz gönderilmedi. Talebinizi otele iletmek için WhatsApp’ı açın ve “Gönder”e dokunun.','Nothing has been sent yet. Open WhatsApp and tap Send to contact the hotel.')}</p>
      <a class="button stay-send" target="_blank" rel="noopener noreferrer">${t('WhatsApp’ı aç','Open WhatsApp')}</a>
      <button type="button" data-edit-stay>${t('Bilgileri düzenle','Edit details')}</button>
    </section>
  </form>`;
}
