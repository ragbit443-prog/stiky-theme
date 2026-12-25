(function initStikyV6() {
var LOGO_URL = 'https://cdn.jsdelivr.net/gh/ragbit443-prog/stiky-theme@v6/assets/stiky-logo-header.png';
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
function cleanStrayLegacy() {
['stiky-wa-float', 'stiky-live-toast', 'stiky-announce-bar'].forEach(function (id) {
var el = document.getElementById(id);
if (el) el.remove();
});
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
function cleanHeaderPolicies() {
var header = document.querySelector('.sphinx_header, .default_header, .luxify_header, .fasty_header, header');
if (!header) return;
var policyRe = /سياسة|سياسات|الاستبدال|الاسترجاع|الشحن|الخصوصية|شروط الاستخدام/;
var containers = [];
header.querySelectorAll('a').forEach(function (a) {
var href = (a.getAttribute('href') || '').toLowerCase();
var txt = (a.textContent || '').trim();
if (href.indexOf('/pages/') !== -1 || (txt && policyRe.test(txt))) {
var target = a.closest('li') || a;
target.style.setProperty('display', 'none', 'important');
var parent = target.parentElement;
if (parent && parent !== header && containers.indexOf(parent) === -1) containers.push(parent);
}
});
var linksBar = header.querySelector('.sphinx_header_links');
if (linksBar) {
var nonPolicy = false;
linksBar.querySelectorAll('a').forEach(function (a) {
var href = (a.getAttribute('href') || '').toLowerCase();
var txt = (a.textContent || '').trim();
if (href.indexOf('/pages/') === -1 && (!txt || !policyRe.test(txt))) nonPolicy = true;
});
if (!nonPolicy) linksBar.style.setProperty('display', 'none', 'important');
}
containers.forEach(function (box) {
var hasVisible = false;
Array.prototype.forEach.call(box.children, function (ch) {
if (ch.style.display !== 'none' && getComputedStyle(ch).display !== 'none') hasVisible = true;
});
if (!hasVisible && box.tagName !== 'HEADER') {
box.style.setProperty('display', 'none', 'important');
}
});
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
root.querySelectorAll('.stiky-pillar-card, .stiky-review-card').forEach(function (c) {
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
'        <p class="stiky-hero-lead">نختار لك منتجات عملية بجودة مضمونة، مع معاينة كاملة أمام المندوب قبل الدفع وتوصيل سريع لكل المحافظات.</p>' +
'        <div class="stiky-cta-row">' +
'          <a href="/search" class="stiky-shimmer-btn">تصفّح المنتجات ←</a>' +
'          <a href="#stiky-about" class="stiky-ghost-btn">لماذا STIKY؟</a>' +
'        </div>' +
'      </div>' +
'      <div class="stiky-tilt-card">' +
'        <div class="stiky-stage-panel">' +
'          <div class="stiky-stage-head">' +
'            <span>معايير الجودة في STIKY</span>' +
'          </div>' +
'          <div class="stiky-stage-row">' +
'            <div class="stiky-stage-ico"><svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></div>' +
'            <div><strong>معاينة كاملة قبل الدفع</strong><span>افتح الأوردر وتأكد من المنتج بنفسك</span></div>' +
'          </div>' +
'          <div class="stiky-stage-row">' +
'            <div class="stiky-stage-ico"><svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg></div>' +
'            <div><strong>توصيل سريع 24–48 ساعة</strong><span>شحن مؤمّن لجميع محافظات مصر</span></div>' +
'          </div>' +
'          <div class="stiky-stage-row">' +
'            <div class="stiky-stage-ico"><svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg></div>' +
'            <div><strong>استبدال واسترجاع 14 يوم</strong><span>ضمان واضح بدون أي تعقيد</span></div>' +
'          </div>' +
'        </div>' +
'      </div>' +
'    </div>' +
'  </div>' +
'</section>' +
'<section id="stiky-about" class="stiky-section">' +
'  <div class="stiky-block-head">' +
'    <h2 class="stiky-block-title">عن STIKY</h2>' +
'    <span class="stiky-block-sub">بساطة في الطلب، شفافية في التعامل، وسرعة في التوصيل</span>' +
'  </div>' +
'  <div class="stiky-grid-3">' +
'    <div class="stiky-pillar-card"><span class="stiky-pillar-num">01</span><h3>فحص جودة قبل الشحن</h3><p>كل طلب بيتم مراجعته وتغليفه بحماية كاملة قبل ما يخرج من مخازننا عشان يوصلك بأفضل حالة.</p></div>' +
'    <div class="stiky-pillar-card"><span class="stiky-pillar-num">02</span><h3>بدون أي مصاريف مسبقة</h3><p>الدفع نقداً عند الاستلام فقط بعد ما تفتح الأوردر وتعاينه قدام المندوب وتطمّن 100%.</p></div>' +
'    <div class="stiky-pillar-card"><span class="stiky-pillar-num">03</span><h3>متابعة لحد باب البيت</h3><p>تأكيد سريع للطلبات وشحن منظم مع أفضل شركات التوصيل في مصر لضمان وصول طلبك في ميعاده.</p></div>' +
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
'      <div class="stiky-review-author"><strong>أحمد طارق</strong><span style="color:#655F59">الشيخ زايد</span></div>' +
'    </div>' +
'    <div class="stiky-review-card">' +
'      <span class="stiky-stars">★★★★★</span>' +
'      <p class="stiky-review-text">«سرعة في التأكيد والتوصيل وتغليف محترم جداً. تجربة شراء مريحة وموثوقة.»</p>' +
'      <div class="stiky-review-author"><strong>سلمى محمود</strong><span style="color:#655F59">التجمع الخامس</span></div>' +
'    </div>' +
'    <div class="stiky-review-card">' +
'      <span class="stiky-stars">★★★★★</span>' +
'      <p class="stiky-review-text">«تاني مرة أطلب من STIKY، الالتزام في المواعيد ممتاز والمنتج زي الصور تماماً.»</p>' +
'      <div class="stiky-review-author"><strong>ندى كريم</strong><span style="color:#655F59">الإسكندرية</span></div>' +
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
'      <div class="stiky-faq-body">24–48 ساعة القاهرة والجيزة، و2–4 أيام عمل لباقي محافظات مصر.</div>' +
'    </details>' +
'    <details class="stiky-faq-item">' +
'      <summary>سياسة الاستبدال والاسترجاع؟</summary>' +
'      <div class="stiky-faq-body">متاح الاستبدال أو الاسترجاع خلال 14 يوم من تاريخ الاستلام بكل سهولة وشفافية.</div>' +
'    </details>' +
'  </div>' +
'</section>';
if (main) main.insertBefore(root, main.firstChild);
else if (header && header.parentNode) header.parentNode.insertBefore(root, header.nextSibling);
bindMotion(root);
}
function enhanceFooter() {
var footer = document.querySelector('footer, .default_footer, .ab-footer');
if (!footer || document.getElementById('stiky-footer-brand')) return;
var topBar = document.createElement('div');
topBar.id = 'stiky-footer-brand';
topBar.innerHTML =
'<div class="stiky-ft-mark">' +
'  <div class="stiky-ft-word">ST<span>i</span>KY</div>' +
'  <p class="stiky-ft-desc">منتجات عملية مختارة بعناية — توصيل سريع ومعاينة كاملة قبل الدفع لجميع محافظات مصر.</p>' +
'</div>' +
'<div class="stiky-ft-badges">' +
'  <span class="stiky-ft-badge">الدفع عند الاستلام</span>' +
'  <span class="stiky-ft-badge">معاينة قبل الدفع</span>' +
'  <span class="stiky-ft-badge">شحن 27 محافظة</span>' +
'  <span class="stiky-ft-badge">ضمان 14 يوم</span>' +
'</div>';
var copyBar = document.createElement('div');
copyBar.id = 'stiky-footer-copy';
copyBar.innerHTML =
'<span>© ' + new Date().getFullYear() + ' STIKY — جميع الحقوق محفوظة.</span>' +
'<span>stiky.store</span>';
footer.insertBefore(topBar, footer.firstChild);
footer.appendChild(copyBar);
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
'<div><small style="display:block;font-size:11px;color:#655F59">الدفع عند الاستلام</small><strong style="font-size:15px">' + (priceEl ? priceEl.textContent.trim() : 'اطلب الآن') + '</strong></div>' +
'<button type="button" class="stiky-shimmer-btn" style="padding:10px 20px;font-size:13.5px">اطلب الآن</button>';
mb.querySelector('button').addEventListener('click', function () {
form.scrollIntoView({ behavior: 'smooth', block: 'center' });
});
document.body.appendChild(mb);
} else if (!form && mb) {
mb.remove();
}
}
function onScroll() {
document.documentElement.classList.toggle('stiky-scrolled', window.scrollY > 16);
}
function run() {
cleanStrayLegacy();
syncBrand();
cleanHeaderPolicies();
buildHome();
hidePlaceholders();
enhanceFooter();
injectCheckoutHelpers();
onScroll();
}
window.addEventListener('scroll', onScroll, { passive: true });
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
else run();
var obs = new MutationObserver(function () {
cleanStrayLegacy();
syncBrand();
cleanHeaderPolicies();
buildHome();
hidePlaceholders();
enhanceFooter();
injectCheckoutHelpers();
});
if (document.body) obs.observe(document.body, { childList: true, subtree: true });
})();