import contentModel from '../dist/content-model.js';

export const guestAssistantHead = prefix =>
  `<link rel="stylesheet" href="${prefix}guest-assistant.css?v=5"><script src="${prefix}guest-assistant.js?v=1" defer></script>`;

export const childPricing = 'Her odada 0–6 yaş arası bir çocuk ücretsiz konaklar. 6 yaş dahildir. 7–12 yaş için yetişkin ücretinin %50’si, 13 yaş ve üzeri için yetişkin ücreti uygulanır.';

export function guestWhatsAppHref(mobile) {
  return /^\+905\d{9}$/.test(mobile) ? 'https://wa.me/' + mobile.slice(1) : '';
}

export function renderGuestAssistant(data, phoneHref, escapeHtml) {
  const mobile = data.phone2 ? phoneHref(data.phone2).slice(4) : '';
  const whatsApp = guestWhatsAppHref(mobile);
  const topics = [
    ['Otopark', 'Otelin kendi otoparkı tesis içindedir ve misafirlerimize ücretsizdir. Araç girişini bulmak için bize yazabilirsiniz.'],
    ['Çocuk yaşı', childPricing],
    ...(data.petsStayFree===true?[['Evcil hayvan',contentModel.petFaq.answer]]:[]),
    ['Plaj', 'Otel Erdek sahilinde denize sıfır konumdadır. Plajdaki şezlong ve şemsiyeler konaklayan misafirlerimize ücretsizdir.'],
    ['Erken giriş', `Standart giriş saati ${escapeHtml(data.checkIn.replace(':', '.'))}, en geç çıkış saati ${escapeHtml(data.checkOut.replace(':', '.'))}. Erken giriş için varış saatinizi paylaşın. Otel ekibi müsaitliğe göre teyit eder.`]
  ];
  const message = encodeURIComponent('Merhaba, Gülplaj Hotel ile ilgili bilgi almak istiyorum.');
  return `<div class="guest-assistant" data-nosnippet>
  <button class="guest-assistant-launch" aria-label="WhatsApp ve otel bilgileri" title="WhatsApp ve otel bilgileri" id="guest-assistant-launch" type="button" aria-haspopup="dialog" aria-controls="guest-assistant-panel" hidden>
    <span class="guest-assistant-icon" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 17a10 10 0 1 1 4 4l-6 1 2-5ZM8 7Q6 9 10 14t7 2l-3-2-1 1q-3-1-4-4l1-1Z"/></svg></span>
    <span>Otel bilgileri</span>
  </button>
  <dialog class="guest-assistant-panel" id="guest-assistant-panel" aria-labelledby="guest-assistant-title">
    <div class="guest-assistant-header">
      <div><p>Gülplaj Hotel</p><h2 id="guest-assistant-title">Otel bilgileri</h2></div>
      <button class="guest-assistant-close" type="button" aria-label="Otel bilgilerini kapat" autofocus>×</button>
    </div>
    <div class="guest-assistant-body">
      <p>Merak ettiğiniz konuyu seçin veya doğrudan resepsiyona ulaşın.</p>
      ${topics.map(([title, answer]) => `<details class="guest-assistant-topic" name="guest-assistant-topics"><summary>${title}</summary><p>${answer}</p></details>`).join('\n      ')}
    </div>
    <div class="guest-assistant-contact">
      ${whatsApp ? `<a class="guest-assistant-whatsapp" href="${whatsApp}?text=${message}" target="_blank" rel="noopener noreferrer">WhatsApp’tan yaz <span aria-hidden="true">↗</span></a>` : ''}
      <a class="guest-assistant-call" href="${escapeHtml(phoneHref(data.phone))}">Oteli ara</a>
    </div>
  </dialog>
</div>`;
}
