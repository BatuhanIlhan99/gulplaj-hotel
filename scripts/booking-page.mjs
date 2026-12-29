import contentModel from '../dist/content-model.js';
import {stayRequest} from './stay-request.mjs';
import {origin,policy,escapeHtml,phoneHref,phoneLinks,bookingWhatsAppLink,guestAssistantHead,guestAssistant,tourismCertificateMarkup} from './seo-core.mjs';
import {childPricing} from './guest-assistant.mjs';
import {metricsHead} from './report-config.mjs';

export function renderBookingPage(data){
  return `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="robots" content="noindex,follow"><meta name="theme-color" content="#143b4a">
<title>Rezervasyon | Gülplaj Hotel</title><meta name="description" content="Gülplaj Hotel rezervasyon koşullarını, çocuk tarifesini ve giriş-çıkış saatlerini inceleyin. Fiyat ve oda müsaitliği için otelle iletişime geçin."><link rel="canonical" href="${origin}/rezervasyon/">
<link rel="icon" href="../favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="../styles.css?v=brand-2"><link rel="stylesheet" href="../booking-section.css?v=guest-journey-2">${metricsHead('../')}${guestAssistantHead('../')}<link rel="stylesheet" href="../tatil.css?v=8"><script src="../stay-prices.js?v=1" defer></script><script src="../stay-request.js?v=13" defer></script></head>
<body><a class="skip-link" href="#booking-content">Rezervasyona geç</a>
<main id="booking-content" class="booking-contact-page section-pad">
  <a class="wordmark" href="../" aria-label="Gülplaj Hotel ana sayfa"><img class="brand-logo" src="../assets/gulplaj-logo.svg" width="367" height="354" alt="Gülplaj Hotel" decoding="async"></a>
  <section class="booking-contact-card">
    <h1>Tatilinizin fiyatını öğrenin.</h1>
    ${tourismCertificateMarkup()}
    <p>Tarihlerinizi ve kişi sayısını seçin. Uygun odaları ve toplam konaklama ücretini WhatsApp’tan paylaşalım.</p>
    <ol class="quote-steps" aria-label="Fiyat talebinin adımları"><li>Tarih seçin</li><li>Mesajı kontrol edin</li><li>WhatsApp’ta gönderin</li></ol>
    <a class="booking-policy-link" href="#kosullar">Rezervasyon koşulları</a> <a class="booking-policy-link" href="../#yorumlar">Misafir yorumları</a>
    ${stayRequest(data,phoneHref,'tr','#kosullar')}
    <h2 class="quote-contact-heading">Bize ulaşın</h2>
    <div class="booking-contact-actions">${phoneLinks(data,'button')}${bookingWhatsAppLink(data)}</div>
  </section>
  <section class="booking-policies" id="kosullar" aria-labelledby="booking-policies-title">
    <h2 id="booking-policies-title">Rezervasyon koşulları</h2>
    <dl>
      <div><dt>Giriş ve çıkış</dt><dd>Odalara giriş ${escapeHtml(data.checkIn)} itibarıyla, çıkış en geç ${escapeHtml(data.checkOut)}. Erken giriş ve geç çıkış için otel müsaitliği önceden teyit eder.</dd></div>
      <div><dt>Çocuk tarifesi</dt><dd>${childPricing}</dd></div>
      ${data.petsStayFree===true?'<div><dt>'+escapeHtml(contentModel.petFaq.question)+'</dt><dd>'+escapeHtml(contentModel.petFaq.answer)+'</dd></div>':''}
      <div><dt>Konaklama ve yemek paketleri</dt><dd><strong>Oda Kahvaltı:</strong> Kahvaltı dahildir.<br><strong>Yarım Pansiyon:</strong> Kahvaltı ve akşam yemeği dahildir.</dd></div>
      <div><dt>Kapora ve ödeme</dt><dd>Vergiler dahil toplam bedeli, ödeme yöntemini, varsa kapora tutarını ve son ödeme tarihini yazılı teklifte teyit edin. Bu sitede ödeme alınmaz. Kart bilgilerinizi WhatsApp üzerinden paylaşmayın.</dd></div>
      <div><dt>İptal ve tarih değişikliği</dt><dd>İptal, tarih değişikliği, iade ve gelmeme koşulları tarifeye göre değişebilir. Ödeme öncesinde yazılı teklifi kontrol edin. Rezervasyon, otelin yazılı onayıyla kesinleşir.</dd></div>
    </dl>
  </section>
  <nav class="booking-page-links" aria-label="Diğer bilgiler"><a class="text-link" href="../odalar/">Odaları inceleyin →</a><a href="../konum-ulasim/">Otelin adresi ve yol tarifi</a><a href="../gizlilik/">Gizlilik ve ölçüm</a><a href="../en/#quote" lang="en">English</a></nav>
</main>${guestAssistant(data)}</body></html>
`;
}
