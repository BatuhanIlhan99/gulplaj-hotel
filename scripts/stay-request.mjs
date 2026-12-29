import contentModel from '../dist/content-model.js';
import {guestWhatsAppHref} from './guest-assistant.mjs';

export function stayRequest(data,phoneHref,lang='tr',terms='./rezervasyon/#kosullar'){
  const url=data.phone2?guestWhatsAppHref(phoneHref(data.phone2).slice(4)):'';
  if(!url)return '';
  const t=(tr,en)=>lang==='en'?en:tr;
  const opt=(start,n,sel)=>Array.from({length:n},(_,i)=>'<option'+(i+start===sel?' selected':'')+'>'+(i+start)+'</option>').join('');
  return `<form id="stay-request" class="stay-request" data-mobile="${url.split('/').at(-1)}" hidden>
    <p class="stay-prefill" data-stay-prefill hidden></p>
    <div class="stay-fields" data-nosnippet>
      <label>${t('Giriş tarihi','Check-in')}<input name="arrival" type="date" required aria-describedby="stay-date-error"></label>
      <label>${t('Çıkış tarihi','Check-out')}<input name="departure" type="date" required aria-describedby="stay-date-error"></label>
      <label>${t('Yetişkin','Adults')}<select name="adults">${opt(1,10,2)}</select></label>
      <label>${t('Çocuk','Children')}<select name="children">${opt(0,11,0)}</select></label>
    </div>
    <p class="stay-warning" id="stay-date-error" role="alert" hidden></p>
    <p class="stay-note age-note" data-age-note hidden>${t('Giriş günündeki yaşları yazın. 1 yaşından küçükler için 0 girin. Oda başına 0–6 yaş arası bir çocuk ücretsiz.','Enter ages at check-in. Use 0 for babies under one year old. One child aged 0–6 per room stays free.')}</p>
    <div class="stay-fields" data-ages></div>
    <div class="stay-fields stay-options" data-nosnippet>
      <label>${t('Oda sayısı','Rooms')}<select name="rooms" aria-describedby="stay-room-error">${opt(1,10,1)}</select></label>
      <label>${t('Yemek paketi','Meal plan')}<select name="meal"><option>${t('Karar vermedim','Not decided')}</option><option>${t('Oda Kahvaltı','Bed & breakfast')}</option><option>${t('Yarım Pansiyon','Half board')}</option><option>${t('İkisini de sor','Compare both')}</option></select></label>
    </div>
    <div class="stay-warning" data-capacity hidden>
      <span id="stay-room-error" role="alert"></span>
      <button type="button" data-fix-rooms></button>
    </div>
    <div class="room-plan" data-plan hidden>
      <strong data-plan-title aria-live="polite"></strong>
      <p data-plan-description></p>
      <button type="button" data-switch-plan hidden></button>
      <label data-nearby hidden><input type="checkbox" name="nearby">${t('Mümkünse birbirine yakın odalar istiyorum','I’d prefer rooms close together if available')}</label>
    </div>
    <details class="stay-preferences">
      <summary>${t('Oda tercihlerinizi ekleyin','Add room preferences')} <span data-choice-count></span></summary>
      <label>${t('Yatak tercihi','Bed preference')}<select name="bedding">
        <option value="">${t('Fark etmez','No preference')}</option>
        <option value="double">${t('Çift kişilik yatak','Double bed')}</option>
        <option value="twin">${t('İki ayrı yatak','Twin beds')}</option>
      </select></label>
      <div class="stay-checks">
        <label><input type="checkbox" name="balcony">${t('Balkonlu oda','Room with a balcony')}</label>
        <label><input type="checkbox" name="cot">${t('Bebek yatağı','Baby cot')}</label>
        ${data.petsStayFree===true?'<label><input type="checkbox" name="pet">'+t(contentModel.petLabel,'I’m bringing my pet · No extra charge')+'</label>':''}
      </div>
      <p class="stay-note">${t('Yatak ve balkon tercihleriniz için otel müsaitliği size yazılı olarak bildirir.','The hotel will confirm bed and balcony requests in writing, subject to availability.')}</p>
    </details>
    <div class="stay-info" aria-live="polite"><p data-details></p><p data-quote></p></div>
    <p class="stay-note">${t('Bu bir fiyat talebidir. Rezervasyonunuz otelin yazılı onayıyla kesinleşir. Bilgileriniz sitede saklanmaz.','This is a quote request. Your booking requires written confirmation from the hotel. Your details are not stored on this site.')}</p>
    <details class="stay-trust">
      <summary>${t('Tekliften sonra ne olur?','What happens after I request a quote?')}</summary>
      <ol>
        <li>${t('Mesajı kontrol edip WhatsApp’ta gönderin. Bu adımda ödeme alınmaz.','Review and send your message in WhatsApp. No payment is taken here.')}</li>
        <li>${t('Oda müsaitliğini, toplam tutarı ve iptal koşullarını yazılı olarak inceleyin. Varsa kapora tutarını ve son ödeme tarihini teyit edin.','Check availability, total price, cancellation terms and any deposit and due date in writing.')}</li>
        <li>${t('Otelin yazılı rezervasyon onayını bekleyin. Kart bilgilerinizi WhatsApp üzerinden paylaşmayın.','Wait for the hotel’s written booking confirmation. Never send card details on WhatsApp.')}</li>
      </ol>
      <a href="${t(terms,'../rezervasyon/#kosullar')}">${t('Rezervasyon koşullarını inceleyin','View reservation terms in Turkish')} ↗</a>
    </details>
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
