import fs from 'node:fs';
import assert from 'node:assert/strict';
const data=JSON.parse(fs.readFileSync('dist/reviews.json','utf8'));
const source=new URL(data.sourceUrl);
assert(source.protocol==='https:'&&source.hostname==='www.google.com'&&!source.username&&!source.password&&source.pathname.startsWith('/maps/'));
const reviewRequest=new URL(data.reviewRequestUrl);
assert(reviewRequest.protocol==='https:'&&reviewRequest.hostname==='g.page'&&!reviewRequest.username&&!reviewRequest.password&&!reviewRequest.search&&!reviewRequest.hash&&/^\/r\/[A-Za-z0-9_-]+\/review$/.test(reviewRequest.pathname),'Use the actual property review link from Google Business Profile');
assert(/^\d{4}-\d{2}-\d{2}$/.test(data.checkedAt));
assert.equal(new Date(data.checkedAt).toISOString().slice(0,10),data.checkedAt);
assert(Number.isFinite(data.rating)&&data.rating>=1&&data.rating<=5);
assert(Number.isInteger(data.reviewCount)&&data.reviewCount>0);
assert(data.reviews.length>=2&&data.reviews.length<=8);
let words=0;
const authors=new Set();
for(const review of data.reviews){
  assert(review.author&&review.author.length<100&&!authors.has(review.author));
  authors.add(review.author);
  assert(review.topic&&review.topic.length<80&&(review.reviewId||review.sourceUrl===data.sourceUrl));
  assert(Number.isInteger(review.rating)&&review.rating>=1&&review.rating<=5);
  assert(Boolean(review.excerpt)!==Boolean(review.summary),'Each review must be either a quote or a summary');
  const text=review.excerpt||review.summary;
  assert(typeof text==='string'&&text.trim()&&text.length<400);
  if(review.excerpt)words+=text.trim().split(/\s+/).length;
}
assert(words<=25,'Keep the combined verbatim excerpts within the source quotation limit.');
const escape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const date=new Intl.DateTimeFormat('tr-TR',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(data.checkedAt));
const rating=String(data.rating).replace('.',',');
const time=`<time datetime="${data.checkedAt}">${date}</time>`;
const cards=data.reviews.map(r=>`<article class="guest-review" aria-label="${escape(r.author)}, ${r.rating}/5 Google yorumu">
        <div class="review-card-top"><span class="review-stars" aria-hidden="true">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</span><span>${r.rating}/5 · Google</span></div>
        <h3 class="review-topic">${escape(r.topic)}</h3>
        ${r.excerpt?`<blockquote>“${escape(r.excerpt)}”</blockquote>`:`<p class="review-summary">${escape(r.summary)}</p>`}
        <div class="review-person"><span class="review-avatar" aria-hidden="true">${escape(r.author.trim().split(/\s+/).map(n=>n[0]).slice(0,2).join('').toLocaleUpperCase('tr-TR'))}</span><div><strong>${escape(r.author)}</strong><span>${r.excerpt?'Yorumdan alıntı':'Yorumun özeti'}</span></div></div>
      </article>`).join('\n      ');
const proof=`<!-- REVIEW-LINK:START --><a href="#yorumlar" class="review-link"><span aria-hidden="true">★</span> Google ${rating}/5 · ${data.reviewCount} değerlendirme <span aria-hidden="true">↓</span></a><!-- REVIEW-LINK:END -->`;
const section=`<!-- guest-reviews:start -->
    <section id="yorumlar" class="guest-reviews section-pad" aria-labelledby="reviews-title">
      <div class="reviews-heading">
        <div><p class="eyebrow">GOOGLE YORUMLARI</p><h2 id="reviews-title">Gülplaj’ı <em>misafirlerimizden dinleyin.</em></h2></div>
        <a class="google-rating" href="${escape(data.sourceUrl)}" target="_blank" rel="noopener noreferrer">
          <strong>${rating}<small>/5</small></strong><span class="rating-context">Google’da ${data.reviewCount} değerlendirme<small>${time} tarihinde kontrol edildi</small></span><span aria-hidden="true">↗</span>
        </a>
      </div>
      <p class="review-disclosure">Google yorumlarından seçilmiş alıntılar ve özetler. Üstteki puan Google’daki genel ortalamadır.</p>
      <div class="reviews-track" id="reviews-track" tabindex="0" role="region" aria-label="Seçilmiş misafir yorumları">
      ${cards}
      </div>
      <div class="review-controls" hidden>
        <button type="button" id="review-prev" aria-label="Önceki yorum" aria-controls="reviews-track">←</button>
        <span id="review-position" aria-live="off">1 / ${data.reviews.length}</span>
        <button type="button" id="review-next" aria-label="Sonraki yorum" aria-controls="reviews-track">→</button>
        <button type="button" id="review-pause" aria-controls="reviews-track">Durdur</button>
      </div>
      <div class="reviews-bottom">
        <a class="button" href="${escape(data.sourceUrl)}" target="_blank" rel="noopener noreferrer">Google’daki tüm yorumlar ↗</a>
        <a class="text-link" href="${escape(data.reviewRequestUrl)}" target="_blank" rel="noopener noreferrer">Konaklamanızı değerlendirin ↗</a>
      </div>
    </section>
    <!-- guest-reviews:end -->`;
let html=fs.readFileSync('dist/index.html','utf8');
for(const [pattern,markup] of [[/<!-- guest-reviews:start -->[\s\S]*?<!-- guest-reviews:end -->/g,section],[/<!-- REVIEW-LINK:START -->[\s\S]*?<!-- REVIEW-LINK:END -->/g,proof]]){
  assert.equal([...html.matchAll(pattern)].length,1,'Expected one review insertion point');
  html=html.replace(pattern,()=>markup);
}
fs.writeFileSync('dist/index.html',html);
console.log(`Rendered ${data.reviews.length} Google guest reviews (${words} quoted words).`);
