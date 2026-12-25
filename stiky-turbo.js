(function initStikyCleanHub() {
var LOGO_URL = 'https://cdn.jsdelivr.net/gh/ragbit443-prog/stiky-theme@main/assets/stiky-logo-header.png';
var MARQUEE_ITEMS = [
'توصيل سريع 24–48 ساعة لكل مصر',
'الدفع عند الاستلام مع معاينة الأوردر',
'ضمان STIKY واستبدال خلال 14 يوم'
];
var LIVE_ORDERS = [
{ name: 'كريم — مدينة نصر', detail: 'أكّد طلباً جديداً منذ دقيقتين • دفع عند الاستلام' },
{ name: 'سارة — التجمع الخامس', detail: 'طلبت عرض اليوم منذ 5 دقائق • شحن سريع' },
{ name: 'أحمد — الإسكندرية', detail: 'أتمّ طلبه الآن • معاينة قبل الدفع' },
{ name: 'مريم — الشيخ زايد', detail: 'أكّدت طلبها منذ 3 دقائق • شحن سريع' }
];
var toastIdx = 0;
var toastMuted = false;
var liveStarted = false;
function isHomePage() {
var p = window.location.pathname || '/';
return p === '/' || p === '' || p === '/ar' || p === '/en';
}
function hasRealProducts() {
var links = document.querySelectorAll('a[href*="/products/"]');
for (var i = 0; i < links.length; i++) {
var href = links[i].getAttribute('href') || '';
if (href && href.indexOf('product-watches-3') === -1 && !links[i].closest('#stiky-flagship-root')) {
return true;
}
}
return false;
}
function syncBrand() {
if (document.title && /goba90/i.test(document.title)) {
document.title = document.title.replace(/goba90/gi, 'STIKY');
} else if (!document.title || !document.title.trim()) {
document.title = 'STIKY';
}
document.querySelectorAll(
'.default_header_logo, .sphinx_header_logo, .luxify_header_logo, .fasty_header_logo, header a[href="/"], header a[href$=".myeasyorders.com/"], header a[href$="stiky.store/"]'
).forEach(function (el) {
if (el.dataset.stikyLogo === '1') return;
var txt = (el.textContent || '').trim();
if (/goba90|stiky/i.test(txt) && !el.querySelector('img')) {
el.innerHTML = '<img src="' + LOGO_URL + '" alt="STIKY" class="stiky-logo-img" />';
el.dataset.stikyLogo = '1';
}
});
document.querySelectorAll('header, footer').forEach(function (root) {
var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
var n;
while ((n = w.nextNode())) {
if (/goba90/i.test(n.nodeValue || '')) n.nodeValue = n.nodeValue.replace(/goba90/gi, 'STIKY');
}
});
}
function injectMarquee() {
if (document.getElementById('stiky-announce-bar')) return;
var header = document.querySelector('.sphinx_header, .default_header, .luxify_header, .fasty_header, header');
if (!header || !header.parentNode) return;
var bar = document.createElement('div');
bar.id = 'stiky-announce-bar';
var items = MARQUEE_ITEMS.map(function (t) {
return '<span class="stiky-marquee-item"><span class="stiky-marquee-dot"></span>' + t + '</span>';
}).join('');
bar.innerHTML = '<div class="stiky-marquee-track">' + items + items + items + items + '</div>';
header.parentNode.insertBefore(bar, header);
}
function hidePlaceholders() {
if (!isHomePage()) return;
document.querySelectorAll('img[src*="files.easy-orders.net/placeholder/"]').forEach(function (img) {
var box = img.closest('.home_slider_container') || img.closest('.swiper') || img.closest('[class*="slider"]') || img.closest('section');
if (box && !box.closest('#stiky-flagship-root')) {
box.style.setProperty('display', 'none', 'important');
if (box.parentElement && box.parentElement.children.length === 1 && box.parentElement.tagName !== 'MAIN') {
box.parentElement.style.setProperty('display', 'none', 'important');
}
}
});
if (!hasRealProducts()) {
document.querySelectorAll('h2, h3, .home_section_top_container, .home_section_top_title').forEach(function (el) {
if (el.closest('#stiky-flagship-root')) return;
var t = (el.textContent || '').trim();
if (t.indexOf('الأقسام') !== -1 || t.indexOf('الأكثر مبيعاً') !== -1) {
var box = el.closest('section') || el.closest('.home_section_top_container') || el.parentElement;
if (box && box.tagName !== 'MAIN' && box.tagName !== 'BODY' && !box.contains(document.getElementById('stiky-flagship-root'))) {
box.style.setProperty('display', 'none', 'important');
}
}
});
}
}
function bindMotion(root) {
var canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
if (!canHover) return;
var hero = root.querySelector('.stiky-alive-hero');
if (hero && hero.dataset.bound !== '1') {
hero.dataset.bound = '1';
var card = hero.querySelector('.stiky-tilt-card');
hero.addEventListener('mousemove', function (e) {
var r = hero.getBoundingClientRect();
var x = e.clientX - r.left;
var y = e.clientY - r.top;
hero.style.setProperty('--mx', x + 'px');
hero.style.setProperty('--my', y + 'px');
if (card) {
var rx = ((y / r.height) - 0.5) * -8;
var ry = ((x / r.width) - 0.5) * 9;
card.style.transform = 'perspective(1000px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
}
});
hero.addEventListener('mouseleave', function () {
if (card) card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
});
}
root.querySelectorAll('.stiky-review-card').forEach(function (c) {
if (c.dataset.bound === '1') return;
c.dataset.bound = '1';
c.addEventListener('mousemove', function (e) {
var r = c.getBoundingClientRect();
c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
c.style.setProperty('--my', (e.clientY - r.top) + 'px');
var rx = (((e.clientY - r.top) / r.height) - 0.5) * -5;
var ry = (((e.clientX - r.left) / r.width) - 0.5) * 5;
c.style.transform = 'perspective(700px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-2px)';
});
c.addEventListener('mouseleave', function () { c.style.transform = ''; });
});
}
function buildHome() {
if (!isHomePage()) {
var old = document.getElementById('stiky-flagship-root');
if (old) old.remove();
return;
}
if (document.getElementById('stiky-flagship-root')) return;
var header = document.querySelector('.sphinx_header, .default_header, .luxify_header, .fasty_header, header');
var main = document.querySelector('main');
if (!header && !main) return;
var root = document.createElement('div');
root.id = 'stiky-flagship-root';
root.setAttribute('dir', 'rtl');
root.innerHTML =
'<section class="stiky-hero-wrap">' +
'  <div class="stiky-alive-hero">' +
'    <div class="stiky-hero-inner">' +
'      <div class="stiky-hero-copy">' +
'        <span class="stiky-live-pill"><span class="stiky-live-dot"></span> متجر STIKY الرسمي — مصر</span>' +
'        <h1 class="stiky-hero-h1">اختيارات ذكية ليومك.. <span>بتوصلك لحد باب البيت</span></h1>' +
'        <p class="stiky-hero-lead">منتجات عملية مختارة بعناية، معاينة كاملة قبل الدفع، وتوصيل سريع خلال 24–48 ساعة لكل المحافظات.</p>' +
'        <div class="stiky-cta-row">' +
'          <a href="/search" class="stiky-shimmer-btn">تصفّح المنتجات ←</a>' +
'          <a href="#stiky-wa-float" onclick="var w=document.getElementById(\'stiky-wa-float\');if(w)w.click();return false;" class="stiky-ghost-btn">تواصل واتساب</a>' +
'        </div>' +
'      </div>' +
'      <div class="stiky-tilt-card">' +
'        <div class="stiky-stage-panel">' +
'          <div class="stiky-stage-head">' +
'            <span>ضمان التسوّق من STIKY</span>' +
'            <span class="stiky-live-viewers"><span class="stiky-live-dot"></span> <span id="stiky-viewers-count">22</span> متصفح الآن</span>' +
'          </div>' +
'          <div class="stiky-stage-row">' +
'            <div class="stiky-stage-ico"><svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></div>' +
'            <div><strong>معاينة قبل الدفع</strong><span>افتح الأوردر واطمّن قبل ما تدفع للمندوب</span></div>' +
'          </div>' +
'          <div class="stiky-stage-row">' +
'            <div class="stiky-stage-ico"><svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg></div>' +
'            <div><strong>شحن سريع لكل مصر</strong><span>24–48 ساعة القاهرة والجيزة وباقي المحافظات</span></div>' +
'          </div>' +
'          <div class="stiky-stage-row">' +
'            <div class="stiky-stage-ico"><svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg></div>' +
'            <div><strong>استبدال خلال 14 يوم</strong><span>دعم مباشر واستبدال بدون تعقيد</span></div>' +
'          </div>' +
'        </div>' +
'      </div>' +
'    </div>' +
'  </div>' +
'</section>' +
'<section class="stiky-section">' +
'  <div class="stiky-block-head">' +
'    <h2 class="stiky-block-title">آراء عملائنا</h2>' +
'    <span class="stiky-block-sub">تقييم 4.9 ★ على الطلبات المستلمة</span>' +
'  </div>' +
'  <div class="stiky-grid-3">' +
'    <div class="stiky-review-card">' +
'      <span class="stiky-stars">★★★★★</span>' +
'      <p class="stiky-review-text">«الأوردر وصل تاني يوم وعاينته قدام المندوب قبل الدفع، نفس الجودة والوصف بالظبط.»</p>' +
'      <div class="stiky-review-author"><strong>أحمد طارق</strong><span style="color:#66605A">الشيخ زايد</span></div>' +
'    </div>' +
'    <div class="stiky-review-card">' +
'      <span class="stiky-stars">★★★★★</span>' +
'      <p class="stiky-review-text">«سرعة في الرد والتوصيل وتغليف محترم جداً. تجربة شراء مريحة وموثوقة.»</p>' +
'      <div class="stiky-review-author"><strong>سلمى محمود</strong><span style="color:#66605A">التجمع الخامس</span></div>' +
'    </div>' +
'    <div class="stiky-review-card">' +
'      <span class="stiky-stars">★★★★★</span>' +
'      <p class="stiky-review-text">«تاني مرة أطلب من STIKY، الالتزام في المواعيد ممتاز والمنتج زي الصور.»</p>' +
'      <div class="stiky-review-author"><strong>ندى كريم</strong><span style="color:#66605A">الإسكندرية</span></div>' +
'    </div>' +
'  </div>' +
'</section>' +
'<section class="stiky-section">' +
'  <div class="stiky-block-head">' +
'    <h2 class="stiky-block-title">أسئلة سريعة</h2>' +
'    <span class="stiky-block-sub">الضمان والشحن والمعاينة</span>' +
'  </div>' +
'  <div class="stiky-faq-grid">' +
'    <details class="stiky-faq-item" open>' +
'      <summary>هل في معاينة قبل الدفع؟</summary>' +
'      <div class="stiky-faq-body">أيوة، بتفتح الأوردر وتعاينه قدام المندوب قبل ما تدفع أي مبلغ.</div>' +
'    </details>' +
'    <details class="stiky-faq-item">' +
'      <summary>مدة التوصيل قد إيه؟</summary>' +
'      <div class="stiky-faq-body">24–48 ساعة القاهرة والجيزة، و2–4 أيام عمل لباقي المحافظات.</div>' +
'    </details>' +
'    <details class="stiky-faq-item">' +
'      <summary>سياسة الاستبدال والاسترجاع؟</summary>' +
'      <div class="stiky-faq-body">متاح الاستبدال أو الاسترجاع خلال 14 يوم من الاستلام بكل سهولة عبر الواتساب.</div>' +
'    </details>' +
'  </div>' +
'</section>';
if (main) main.insertBefore(root, main.firstChild);
else if (header && header.parentNode) header.parentNode.insertBefore(root, header.nextSibling);
bindMotion(root);
}
function startPulse() {
if (liveStarted || !document.body) return;
liveStarted = true;
var toast = document.createElement('div');
toast.id = 'stiky-live-toast';
toast.innerHTML =
'<span class="stiky-toast-dot"></span>' +
'<div class="stiky-toast-body"><strong id="stiky-t-name"></strong><span id="stiky-t-det"></span></div>' +
'<button type="button" class="stiky-toast-close" aria-label="إغلاق">×</button>';
toast.querySelector('.stiky-toast-close').addEventListener('click', function () {
toastMuted = true;
toast.classList.remove('is-shown');
});
document.body.appendChild(toast);
function showToast() {
if (toastMuted) return;
var item = LIVE_ORDERS[toastIdx++ % LIVE_ORDERS.length];
var n = document.getElementById('stiky-t-name');
var d = document.getElementById('stiky-t-det');
if (n) n.textContent = item.name;
if (d) d.textContent = item.detail;
toast.classList.add('is-shown');
setTimeout(function () { toast.classList.remove('is-shown'); }, 4400);
}
setTimeout(showToast, 5500);
setInterval(showToast, 19000);
setInterval(function () {
var vc = document.getElementById('stiky-viewers-count');
if (!vc) return;
var next = parseInt(vc.textContent || '22', 10) + (Math.random() > 0.5 ? 1 : -1);
vc.textContent = String(Math.max(15, Math.min(35, next)));
}, 6500);
}
function injectCheckoutHelpers() {
var form = document.querySelector('.product_form_checkout, .checkout_form');
if (form && !form.querySelector('.stiky-trust-bar')) {
var bar = document.createElement('div');
bar.className = 'stiky-trust-bar';
bar.innerHTML =
'<div class="stiky-trust-pill">معاينة قبل الدفع</div>' +
'<div class="stiky-trust-pill">شحن 24–48 ساعة</div>' +
'<div class="stiky-trust-pill">ضمان 14 يوم</div>';
form.appendChild(bar);
}
var mb = document.getElementById('stiky-mobile-bar');
if (form && !mb) {
mb = document.createElement('div');
mb.id = 'stiky-mobile-bar';
mb.setAttribute('dir', 'rtl');
var priceEl = document.querySelector('.product_price');
mb.innerHTML =
'<div><small style="display:block;font-size:11px;color:#66605A">الدفع عند الاستلام</small><strong style="font-size:15px">' + (priceEl ? priceEl.textContent.trim() : 'اطلب الآن') + '</strong></div>' +
'<button type="button" class="stiky-shimmer-btn" style="padding:10px 20px;font-size:13.5px">اطلب الآن</button>';
mb.querySelector('button').addEventListener('click', function () {
form.scrollIntoView({ behavior: 'smooth', block: 'center' });
});
document.body.appendChild(mb);
} else if (!form && mb) {
mb.remove();
}
}
function injectWa() {
if (document.getElementById('stiky-wa-float') || !document.body) return;
var wa = document.createElement('a');
wa.id = 'stiky-wa-float';
wa.href = 'https://wa.me/201000000000?text=' + encodeURIComponent('أهلاً STIKY، حابب أستفسر عن المنتجات المتاحة');
wa.target = '_blank';
wa.rel = 'noopener noreferrer';
wa.innerHTML =
'<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.5 0 .16 5.33.16 11.9c0 2.1.55 4.14 1.59 5.95L0 24l6.33-1.66a11.86 11.86 0 0 0 5.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42Z"/></svg>' +
'<span>تواصل واتساب</span>';
document.body.appendChild(wa);
}
function onScroll() {
document.documentElement.classList.toggle('stiky-scrolled', window.scrollY > 16);
}
function run() {
syncBrand();
injectMarquee();
buildHome();
hidePlaceholders();
injectCheckoutHelpers();
injectWa();
startPulse();
onScroll();
}
window.addEventListener('scroll', onScroll, { passive: true });
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
else run();
var obs = new MutationObserver(function () {
syncBrand();
injectMarquee();
buildHome();
hidePlaceholders();
injectCheckoutHelpers();
});
if (document.body) obs.observe(document.body, { childList: true, subtree: true });
})();