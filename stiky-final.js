(function initStikyFinal() {
var LOGO_URL = 'https://files.easy-orders.net/1798177985079577444.png';
function isHomePage() {
var p = window.location.pathname || '/';
return p === '/' || p === '' || p === '/ar' || p === '/en';
}
function cleanStrayLegacy() {
['stiky-wa-float', 'stiky-live-toast', 'stiky-announce-bar', 'stiky-flagship-root'].forEach(function (id) {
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
function cleanCartAndTabs() {
var tabs = document.getElementById('tabs');
if (tabs) {
tabs.querySelectorAll('a, button').forEach(function (el) {
var h = (el.getAttribute('href') || '').trim();
var t = (el.textContent || '').trim();
if (el.tagName === 'BUTTON' || h === '/pages' || h.slice(-6) === '/pages' || t === 'المزيد' || t.indexOf('سلة') !== -1) {
el.style.setProperty('display', 'none', 'important');
}
});
}
var header = document.querySelector('.sphinx_header, .default_header, header');
if (header) {
header.querySelectorAll('button').forEach(function (btn) {
if (btn.closest('form')) return;
var txt = (btn.textContent || '').trim();
var lbl = (btn.getAttribute('aria-label') || '').toLowerCase();
var cls = (btn.className || '');
if (/^\d+$/.test(txt) || lbl.indexOf('cart') !== -1 || txt.indexOf('سلة') !== -1 || (cls.indexOf('rounded-full') !== -1 && btn.querySelector('svg') && txt !== '')) {
btn.dataset.stikyCart = '1';
btn.style.setProperty('display', 'none', 'important');
}
});
}
document.querySelectorAll('button').forEach(function (btn) {
var t = (btn.textContent || '').trim();
if (t === 'أضف للسلة' || t === 'اضف للسلة' || t === 'إضافة للسلة') {
btn.style.setProperty('display', 'none', 'important');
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
else linksBar.style.removeProperty('display');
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
function bindMotion(scope) {
var canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
if (!canHover) return;
var hero = scope.querySelector('.stiky-alive-hero');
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
scope.querySelectorAll('.stiky-pillar-card').forEach(function (c) {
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
function cleanEmptyDemoBlocks() {
if (!isHomePage()) return;
var main = document.querySelector('main');
if (!main) return;
Array.prototype.forEach.call(main.children, function (child) {
if (!child || child.id === 'stiky-hero-root' || child.id === 'stiky-trust-root') return;
if (child.querySelector('#tabs')) return;
var imgs = child.querySelectorAll('img');
var realImgs = 0;
var placeholderImgs = 0;
imgs.forEach(function (img) {
var s = img.getAttribute('src') || '';
if (s.indexOf('files.easy-orders.net/placeholder/') !== -1) placeholderImgs++;
else if (s) realImgs++;
});
var realLinks = 0;
child.querySelectorAll('a[href]').forEach(function (a) {
var h = a.getAttribute('href') || '';
if (!h || h === '#') return;
var hasPlaceholderChild = a.querySelector('img[src*="files.easy-orders.net/placeholder/"]');
if (!hasPlaceholderChild) realLinks++;
});
var isDemoSliderOnly = placeholderImgs > 0 && realImgs === 0 && realLinks === 0;
var isEmptyGhostSection = realImgs === 0 && realLinks === 0 && !child.querySelector('form, input, button.checkout_btn');
if (isDemoSliderOnly || isEmptyGhostSection) {
child.style.setProperty('display', 'none', 'important');
} else {
child.style.removeProperty('display');
}
});
}
function findHomeProductsTarget() {
var main = document.querySelector('main');
if (!main) return null;
var el = main.querySelector('.home_products_grid_container, .products_grid_container, .home_section_top_container');
if (el && el.offsetHeight > 0) return el;
var links = main.querySelectorAll('a[href*="/products/"], a[href*="/collections/"]');
for (var i = 0; i < links.length; i++) {
if (!links[i].closest('#stiky-hero-root') && !links[i].closest('#stiky-trust-root') && !links[i].closest('#tabs') && links[i].offsetHeight > 0) {
return links[i].closest('.content_container') || links[i].closest('section') || links[i];
}
}
return null;
}
function buildHome() {
if (!isHomePage()) {
['stiky-hero-root', 'stiky-trust-root'].forEach(function (id) {
var old = document.getElementById(id);
if (old) old.remove();
});
return;
}
var main = document.querySelector('main');
var header = document.querySelector('.sphinx_header, .default_header, .luxify_header, .fasty_header, header');
if (!main && !header) return;
if (!document.getElementById('stiky-hero-root')) {
var heroRoot = document.createElement('div');
heroRoot.id = 'stiky-hero-root';
heroRoot.setAttribute('dir', 'rtl');
heroRoot.innerHTML =
'<section class="stiky-hero-wrap">' +
'  <div class="stiky-alive-hero">' +
'    <div class="stiky-hero-inner">' +
'      <div class="stiky-hero-copy">' +
'        <span class="stiky-live-pill"><span class="stiky-live-dot"></span> متجر STIKY الرسمي — مصر</span>' +
'        <h1 class="stiky-hero-h1">اختيارات ذكية ليومك.. <span>بتوصلك لحد باب البيت</span></h1>' +
'        <p class="stiky-hero-lead">نختار لك منتجات عملية بجودة مضمونة، مع معاينة كاملة أمام المندوب قبل الدفع وتوصيل سريع لكل المحافظات.</p>' +
'        <div class="stiky-cta-row">' +
'          <a href="/collections" id="stiky-browse-cta" class="stiky-shimmer-btn">تصفّح المنتجات ←</a>' +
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
'</section>';
if (main) main.insertBefore(heroRoot, main.firstChild);
else if (header && header.parentNode) header.parentNode.insertBefore(heroRoot, header.nextSibling);
var cta = heroRoot.querySelector('#stiky-browse-cta');
if (cta) {
cta.addEventListener('click', function (e) {
var target = findHomeProductsTarget();
if (target) {
e.preventDefault();
target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
});
}
bindMotion(heroRoot);
}
if (!document.getElementById('stiky-trust-root') && main) {
var trustRoot = document.createElement('div');
trustRoot.id = 'stiky-trust-root';
trustRoot.setAttribute('dir', 'rtl');
trustRoot.innerHTML =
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
var tabsSection = main.querySelector('section:has(> #tabs)');
if (tabsSection) main.insertBefore(trustRoot, tabsSection);
else main.appendChild(trustRoot);
bindMotion(trustRoot);
}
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
var path = window.location.pathname || '';
var isCheckoutPage = path.indexOf('/checkout') !== -1;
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
if (form && !isCheckoutPage && !mb) {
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
} else if ((!form || isCheckoutPage) && mb) {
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
cleanCartAndTabs();
buildHome();
cleanEmptyDemoBlocks();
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
cleanCartAndTabs();
buildHome();
cleanEmptyDemoBlocks();
enhanceFooter();
injectCheckoutHelpers();
});
if (document.body) obs.observe(document.body, { childList: true, subtree: true });
})();