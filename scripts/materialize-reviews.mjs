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

const photos=JSON.parse(fs.readFileSync('dist/photo-catalog.json','utf8'));
const renditions=JSON.parse(fs.readFileSync('dist/photo-renditions.json','utf8'));
const pageSize=4, pageCount=4;
assert.equal(data.reviews.length,pageSize*pageCount,'Show four pages of four different Google reviews');
assert.equal(data.pagePhotos.length,pageCount);
for(const photo of data.pagePhotos){
  assert(photos.some(p=>p.src===photo)&&renditions[photo],'Use a catalog photograph for each page');
}
assert(data.selection.includes('birebir alıntılar')&&!/özet/i.test(data.selection));
for(const field of ['author','sourceUrl','reviewId','excerpt']){
  const keys=data.reviews.map(r=>field==='author'||field==='excerpt'
    ? r[field].normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('tr-TR')
    : r[field]);
  assert.equal(new Set(keys).size,data.reviews.length,'Duplicate '+field);
}
for(const review of data.reviews){
  assert(typeof review.author==='string'&&review.author.trim()&&review.author.length<100);
  assert.equal(review.rating,5,'This selection is labelled as five-star reviews');
  assert(!('summary' in review)&&!('topic' in review),'Use the guest’s own words only');
  assert(typeof review.excerpt==='string'&&review.excerpt.trim()&&review.excerpt.length<400);
  assert(/^https:\/\/maps\.app\.goo\.gl\/[A-Za-z0-9]+$/.test(review.sourceUrl),'Provide the individual Maps share link');
  assert(/^C[A-Za-z0-9_-]{25,}$/.test(review.reviewId),'Retain the original Google review ID');
  assert(review.excerpt.trim().split(/\s+/).length<=25,'Keep each quotation short and tied to its own review');
}

const escape=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const date=new Intl.DateTimeFormat('tr-TR',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(data.checkedAt));
const rating=String(data.rating).replace('.',',');
const time=`<time datetime="${data.checkedAt}">${date}</time>`;
function renderReview(r,i){
  const author=escape(r.author);
  const initials=escape(r.author.trim().split(/\s+/).map(n=>n[0]).slice(0,2).join('').toLocaleUpperCase('tr-TR'));
  return `<article class="guest-review" id="yorum-${i+1}" aria-label="${i+1} / ${data.reviews.length} · ${author}">
                <div class="review-person">
                  <span class="review-avatar" aria-hidden="true">${initials}</span>
                  <div><strong>${author}</strong>
                    <span class="review-score"><span class="review-stars" aria-hidden="true">${'★'.repeat(r.rating)}</span>${r.rating}/5</span>
                  </div>
                  <a href="${escape(r.sourceUrl)}" target="_blank" rel="noopener noreferrer" aria-label="${author} tarafından yazılan yorumun tamamını Google’da oku">Google <span aria-hidden="true">↗</span></a>
                </div>
                <blockquote cite="${escape(r.sourceUrl)}">“${escape(r.excerpt)}”</blockquote>
              </article>`;
}
const sheets=data.pagePhotos.map((photo,i)=>{
  const {previewWidth,previewHeight}=renditions[photo];
  const start=i*pageSize;
  const cards=data.reviews.slice(start,start+pageSize).map((r,j)=>renderReview(r,start+j));
  return `<div class="reviews-sheet" id="yorum-sayfasi-${i+1}" role="group" aria-label="${i+1}. yorum sayfası, ${start+1}–${start+pageSize} / ${data.reviews.length}">
            <div class="review-photo"><img src="./${escape(photo)}" width="${previewWidth}" height="${previewHeight}" alt="" loading="lazy" decoding="async" draggable="false"></div>
            <div class="review-grid">
              ${cards.join('\n              ')}
            </div>
          </div>`;
}).join('\n          ');
const pages=data.pagePhotos.map((_,i)=>`<button type="button" class="review-page" aria-label="${i+1}. yorum sayfası" aria-controls="yorum-sayfasi-${i+1}"${i===0?' aria-current="true"':''}>${i+1}</button>`).join('\n            ');
const proof=`<!-- REVIEW-LINK:START --><a href="#yorumlar" class="review-link"><span aria-hidden="true">★</span> Google ${rating}/5 · ${data.reviewCount} değerlendirme <span aria-hidden="true">↓</span></a><!-- REVIEW-LINK:END -->`;
const section=`<!-- guest-reviews:start -->
    <section id="yorumlar" class="guest-reviews section-pad" aria-labelledby="reviews-title">
      <div class="reviews-heading">
        <div><p class="eyebrow">GOOGLE YORUMLARI</p><h2 id="reviews-title">Misafirlerimiz <em>anlatıyor.</em></h2></div>
        <a class="google-rating" href="${escape(data.sourceUrl)}" target="_blank" rel="noopener noreferrer">
          <strong>${rating}<small>/5</small></strong><span class="rating-context">${data.reviewCount} değerlendirmenin ortalaması<small>${time} tarihinde kontrol edildi</small></span><span aria-hidden="true">↗</span>
        </a>
      </div>
      <div class="review-carousel" role="group" aria-label="Seçilmiş Google yorumları">
        <div class="review-nav">
          <p class="review-disclosure">${escape(data.selection)}</p>
          <div class="review-controls" hidden>
            <button type="button" id="review-prev" aria-label="Önceki yorum sayfası" aria-controls="reviews-track"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5-7 7 7 7"/></svg></button>
            ${pages}
            <button type="button" id="review-next" aria-label="Sonraki yorum sayfası" aria-controls="reviews-track"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 5 7 7-7 7"/></svg></button>
            <button type="button" id="review-pause" aria-label="Otomatik geçişi durdur" aria-controls="reviews-track">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path class="review-stop-icon" d="M8 5v14M16 5v14"/><path class="review-play-icon" d="M7 4v16l12-8z"/></svg>
            </button>
            <span id="review-position" aria-live="off" aria-atomic="true">1 / ${pageCount}</span>
          </div>
        </div>
        <div class="reviews-track" id="reviews-track" tabindex="0" role="group" aria-label="Misafir yorumları">
          ${sheets}
        </div>
        <div class="review-mobile-nav" hidden>
          <button type="button" id="review-back" aria-controls="reviews-track"><span aria-hidden="true">←</span> Önceki</button>
          <span id="review-range">1–${pageSize} / ${data.reviews.length}</span>
          <button type="button" id="review-forward" aria-controls="reviews-track">Sonraki <span aria-hidden="true">→</span></button>
        </div>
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
console.log(`Rendered ${data.reviews.length} individually sourced Google reviews.`);
