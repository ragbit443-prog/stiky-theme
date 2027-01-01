(function initStikyFinal() {
var LOGO_URL = 'https://files.easy-orders.net/1798177985079577444.png';
try {
var curHost = ((window.location && window.location.hostname) || '').toLowerCase();
var curPath = (window.location && window.location.pathname) || '/';
if (
(curHost === 'goba90.easy-orders.net' || curHost === 'goba90.myeasyorders.com') &&
window.self === window.top &&
curPath.indexOf('/home-builder') !== 0 &&
curPath.indexOf('/landing-builder') !== 0 &&
curPath.indexOf('/theme-settings') !== 0
) {
window.location.replace('https://www.stiky.store' + curPath + (window.location.search || '') + (window.location.hash || ''));
return;
}
} catch (e) {}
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
'.default_header_logo, .sphinx_header_logo, .luxify_header_logo, .fasty_header_logo, .checkout_header a[href="/"], header a[href="/"], header a[href$=".myeasyorders.com/"], header a[href$="stiky.store/"]'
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
if (ch.style.display !== 'none') hasVisible = true;
});
if (!hasVisible && box.tagName !== 'HEADER') {
box.style.setProperty('display', 'none', 'important');
}
});
}
function bindMotion(scope) {
var canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
if (!canHover) return;
var rafFn = window.requestAnimationFrame || function (cb) { return setTimeout(cb, 16); };
var hero = scope.querySelector('.stiky-alive-hero');
if (hero && hero.dataset.bound !== '1') {
hero.dataset.bound = '1';
var card = hero.querySelector('.stiky-tilt-card');
var heroRaf = false;
var hx = 0;
var hy = 0;
hero.addEventListener('mousemove', function (e) {
hx = e.clientX;
hy = e.clientY;
if (heroRaf) return;
heroRaf = true;
rafFn(function () {
heroRaf = false;
var r = hero.getBoundingClientRect();
var x = hx - r.left;
var y = hy - r.top;
hero.style.setProperty('--mx', x + 'px');
hero.style.setProperty('--my', y + 'px');
if (card && r.width && r.height) {
var rx = ((y / r.height) - 0.5) * -8;
var ry = ((x / r.width) - 0.5) * 9;
card.style.transform = 'perspective(1000px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
}
});
});
hero.addEventListener('mouseleave', function () {
if (card) card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
});
}
scope.querySelectorAll('.stiky-pillar-card').forEach(function (c) {
if (c.dataset.bound === '1') return;
c.dataset.bound = '1';
var cRaf = false;
var cx = 0;
var cy = 0;
c.addEventListener('mousemove', function (e) {
cx = e.clientX;
cy = e.clientY;
if (cRaf) return;
cRaf = true;
rafFn(function () {
cRaf = false;
var r = c.getBoundingClientRect();
if (!r.width || !r.height) return;
c.style.setProperty('--mx', (cx - r.left) + 'px');
c.style.setProperty('--my', (cy - r.top) + 'px');
var rx = (((cy - r.top) / r.height) - 0.5) * -5;
var ry = (((cx - r.left) / r.width) - 0.5) * 5;
c.style.transform = 'perspective(700px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-2px)';
});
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
'        <h1 class="stiky-hero-h1">منتجات <span>مختارة بعناية</span></h1>' +
'        <p class="stiky-hero-lead">جودة مضمونة وتصميم عملي، مع معاينة كاملة أمام المندوب قبل الدفع وتوصيل سريع لكل المحافظات.</p>' +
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
'            <div><strong>شحن لجميع محافظات مصر</strong><span>توصيل مؤمّن ومنظم لحد باب البيت</span></div>' +
'          </div>' +
'          <div class="stiky-stage-row">' +
'            <div class="stiky-stage-ico"><svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg></div>' +
'            <div><strong>متاح الاستبدال والاسترجاع</strong><span>سياسة واضحة بدون أي تعقيد</span></div>' +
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
'      <div class="stiky-faq-body">شحن سريع ومؤمّن لجميع محافظات مصر، وبيتم تأكيد معاد الاستلام معاك قبل خروج الطلب.</div>' +
'    </details>' +
'    <details class="stiky-faq-item">' +
'      <summary>سياسة الاستبدال والاسترجاع؟</summary>' +
'      <div class="stiky-faq-body">متاح الاستبدال والاسترجاع بعد الاستلام بكل سهولة وشفافية.</div>' +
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
'  <p class="stiky-ft-desc">منتجات مختارة بعناية — توصيل سريع ومعاينة كاملة قبل الدفع لجميع محافظات مصر.</p>' +
'</div>' +
'<div class="stiky-ft-badges">' +
'  <span class="stiky-ft-badge">الدفع عند الاستلام</span>' +
'  <span class="stiky-ft-badge">معاينة قبل الدفع</span>' +
'  <span class="stiky-ft-badge">متاح الاستبدال والاسترجاع</span>' +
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
'<div class="stiky-trust-pill">شحن لجميع المحافظات</div>' +
'<div class="stiky-trust-pill">متاح الاستبدال والاسترجاع</div>';
form.appendChild(bar);
}
var hasLpBar = Boolean(document.querySelector('.slp-mbar, .s8-mbar, .stiky-lp'));
var mb = document.getElementById('stiky-mobile-bar');
if (form && !isCheckoutPage && !hasLpBar && !mb) {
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
} else if ((!form || isCheckoutPage || hasLpBar) && mb) {
mb.remove();
}
}
var stockCache = {};
var stockLoading = {};
var stockNotice = null;
var stockBlockerBound = false;
var isUpdatingStock = false;
var autoFixingStock = false;
var obs = null;
var runTimer = null;
var lastAutoFixKey = '';
var lastAutoFixAt = 0;
var lastStockState = { active: false, total: 1, combo: 1 };
var stockCtx = null;
var lastStockRunSig = '';

function pauseObs() {
if (obs) {
try { obs.disconnect(); obs.takeRecords(); } catch (e) {}
}
}
function resumeObs() {
if (obs && document.body) {
try { obs.observe(document.body, { childList: true, subtree: true }); } catch (e) {}
}
}
function scheduleRun(delay) {
if (runTimer) clearTimeout(runTimer);
runTimer = setTimeout(function () {
runTimer = null;
run();
}, typeof delay === 'number' ? delay : 90);
}

function getProductSlug() {
var m = (window.location.pathname || '').match(/^\/products\/([^/?#]+)/);
if (!m) return null;
try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; }
}
function normTxt(s) {
return String(s || '').replace(/\s+/g, ' ').trim();
}
function readNextDataProduct(slug) {
var p = null;
var nd = window.__NEXT_DATA__;
if (!nd) {
var el = document.getElementById('__NEXT_DATA__');
if (el && el.textContent) {
try { nd = JSON.parse(el.textContent); } catch (e) { nd = null; }
}
}
if (nd && nd.props && nd.props.pageProps && nd.props.pageProps.product) {
var cand = nd.props.pageProps.product;
if (!slug || cand.slug === slug) p = cand;
}
return { product: p, buildId: (nd && nd.buildId) ? nd.buildId : null };
}
function getProductData(slug) {
if (stockCache[slug]) return stockCache[slug];
var info = readNextDataProduct(slug);
if (info.product) {
stockCache[slug] = info.product;
return info.product;
}
if (info.buildId && !stockLoading[slug] && typeof fetch === 'function') {
stockLoading[slug] = true;
fetch('/_next/data/' + encodeURIComponent(info.buildId) + '/products/' + encodeURIComponent(slug) + '.json')
.then(function (r) { return r.ok ? r.json() : null; })
.then(function (json) {
stockLoading[slug] = false;
var prod = json && json.pageProps && json.pageProps.product;
if (prod) {
stockCache[slug] = prod;
syncStockEngine();
}
})
.catch(function () { stockLoading[slug] = false; });
}
return null;
}
function normalizeVariants(product) {
var list = [];
var raw = product.variants || [];
for (var i = 0; i < raw.length; i++) {
var v = raw[i];
var map = {};
var props = v.variation_props || [];
for (var j = 0; j < props.length; j++) {
var vp = props[j];
var vn = normTxt(vp.variation);
var pn = normTxt(vp.variation_prop);
if (vn && pn) map[vn] = pn;
}
list.push({ map: map, qty: Number(v.quantity || 0) });
}
return list;
}
function getComboQty(variants, selMap) {
var keys = Object.keys(selMap);
if (!keys.length) return 0;
for (var i = 0; i < variants.length; i++) {
var v = variants[i];
var ok = true;
for (var k = 0; k < keys.length; k++) {
if (v.map[keys[k]] !== selMap[keys[k]]) { ok = false; break; }
}
if (ok) return v.qty;
}
return 0;
}
function getPropTotalQty(variants, varName, propName) {
var sum = 0;
for (var i = 0; i < variants.length; i++) {
if (variants[i].map[varName] === propName) sum += Math.max(0, variants[i].qty);
}
return sum;
}
function getTotalProductQty(variants) {
var sum = 0;
for (var i = 0; i < variants.length; i++) sum += Math.max(0, variants[i].qty);
return sum;
}
function getAltPropsForCombo(variants, primaryVar, secondaryVar, secondaryProp) {
var out = [];
for (var i = 0; i < variants.length; i++) {
var v = variants[i];
if (v.map[secondaryVar] === secondaryProp && v.qty > 0) {
var pv = v.map[primaryVar];
if (pv && out.indexOf(pv) === -1) out.push(pv);
}
}
return out;
}
function getAltPropsWithStock(variants, varName, excludeProp) {
var out = [];
var seen = {};
for (var i = 0; i < variants.length; i++) {
var pv = variants[i].map[varName];
if (pv && pv !== excludeProp && !seen[pv] && variants[i].qty > 0) {
seen[pv] = true;
out.push(pv);
}
}
return out;
}
function setNoticeContent(noticeEl, cls, text, alts, targetVar, targetSecondaryVar, targetSecondaryProp) {
var sig = (cls || '') + '|' + (text || '') + '|' + (alts ? alts.join(',') : '') + '|' + (targetVar || '') + '|' + (targetSecondaryVar || '') + '|' + (targetSecondaryProp || '');
if (noticeEl.getAttribute('data-stiky-sig') === sig) return;
noticeEl.setAttribute('data-stiky-sig', sig);
noticeEl.className = cls;
while (noticeEl.firstChild) noticeEl.removeChild(noticeEl.firstChild);
if (!cls) return;
var msgSpan = document.createElement('span');
msgSpan.textContent = text;
noticeEl.appendChild(msgSpan);
if (alts && alts.length) {
for (var i = 0; i < alts.length; i++) {
(function (altName) {
var btn = document.createElement('button');
btn.type = 'button';
btn.className = 'stiky-sn-alt-btn';
btn.textContent = altName;
btn.addEventListener('click', function () {
stockNotice = null;
var targetOpt = findRadioOption(targetVar, altName);
if (targetOpt) targetOpt.click();
if (targetSecondaryVar && targetSecondaryProp) {
setTimeout(function () {
var secOpt = findRadioOption(targetSecondaryVar, targetSecondaryProp);
if (secOpt && secOpt.getAttribute('data-stiky-oos') !== '1') secOpt.click();
}, 25);
}
});
noticeEl.appendChild(btn);
})(alts[i]);
}
}
}
function findRadioOption(varName, propName) {
var root = document.getElementById('product-id') || document.querySelector('.product_form_checkout') || document;
var opts = root.querySelectorAll('[role="radio"]');
for (var i = 0; i < opts.length; i++) {
if (opts[i].getAttribute('data-stiky-var') === varName && opts[i].getAttribute('data-stiky-prop') === propName) {
return opts[i];
}
}
return null;
}
function isOptionChecked(opt) {
if (opt.getAttribute('aria-checked') === 'true') return true;
var cls = opt.className || '';
return cls.indexOf('color_variation_checked') !== -1 || cls.indexOf('button_variation_checked') !== -1;
}
function getHeadingText(rg) {
var p = rg.parentElement;
if (!p) return '';
var h = p.querySelector('.variation_name');
if (!h && p.previousElementSibling) {
h = p.previousElementSibling.classList && p.previousElementSibling.classList.contains('variation_name')
? p.previousElementSibling
: (p.previousElementSibling.querySelector ? p.previousElementSibling.querySelector('.variation_name') : null);
}
return h ? normTxt(h.textContent) : '';
}
function mapGroupsToVariations(root, product) {
var rgs = root.querySelectorAll('[role="radiogroup"]');
var vars = (product.variations || []).filter(function (v) { return v.type !== 'dropdown'; });
var mapped = [];
var used = {};
for (var i = 0; i < rgs.length; i++) {
var rg = rgs[i];
var hTxt = getHeadingText(rg);
var labelBefore = hTxt.split(':')[0] ? normTxt(hTxt.split(':')[0]) : '';
var matchedIdx = -1;
if (labelBefore) {
for (var j = 0; j < vars.length; j++) {
if (!used[j] && normTxt(vars[j].name) === labelBefore) { matchedIdx = j; break; }
}
}
if (matchedIdx === -1 && i < vars.length && !used[i]) matchedIdx = i;
if (matchedIdx === -1) {
for (var k = 0; k < vars.length; k++) {
if (!used[k]) { matchedIdx = k; break; }
}
}
if (matchedIdx === -1) continue;
used[matchedIdx] = true;
var vDef = vars[matchedIdx];
var props = vDef.props || [];
var radios = rg.querySelectorAll('[role="radio"]');
var options = [];
var usedProps = {};
var selectedProp = '';
for (var r = 0; r < radios.length; r++) {
var opt = radios[r];
var txt = normTxt(opt.textContent);
var pIdx = -1;
if (vDef.type === 'buttons' && txt) {
for (var p = 0; p < props.length; p++) {
if (!usedProps[p] && normTxt(props[p].name) === txt) { pIdx = p; break; }
}
}
if (pIdx === -1 && r < props.length && !usedProps[r]) pIdx = r;
if (pIdx === -1) {
for (var q = 0; q < props.length; q++) {
if (!usedProps[q]) { pIdx = q; break; }
}
}
if (pIdx === -1) continue;
usedProps[pIdx] = true;
var pName = normTxt(props[pIdx].name);
opt.setAttribute('data-stiky-var', normTxt(vDef.name));
opt.setAttribute('data-stiky-prop', pName);
options.push({ el: opt, propName: pName });
if (isOptionChecked(opt)) selectedProp = pName;
}
if (!selectedProp && hTxt.indexOf(':') !== -1) {
selectedProp = normTxt(hTxt.split(':').slice(1).join(':'));
}
if (!selectedProp && options.length) selectedProp = options[0].propName;
mapped.push({ rg: rg, varName: normTxt(vDef.name), type: vDef.type, options: options, selectedProp: selectedProp });
}
return mapped;
}
function ensureNoticeEl(lastRg) {
var existing = document.getElementById('stiky-stock-notice');
var anchor = lastRg.parentElement || lastRg;
if (!existing) {
existing = document.createElement('div');
existing.id = 'stiky-stock-notice';
existing.setAttribute('role', 'status');
existing.setAttribute('aria-live', 'polite');
}
if (anchor.parentElement && existing.previousElementSibling !== anchor) {
anchor.parentElement.insertBefore(existing, anchor.nextSibling);
}
return existing;
}
function updateCheckoutButton(isOos) {
var btn = document.querySelector('#product-id .checkout_btn, .checkout_btn');
if (!btn) return;
if (isOos) {
if (!btn.getAttribute('data-stiky-orig-text')) {
btn.setAttribute('data-stiky-orig-text', normTxt(btn.textContent));
}
btn.disabled = true;
btn.classList.add('stiky-btn-oos');
btn.textContent = 'نفدت الكمية حالياً';
} else if (btn.classList.contains('stiky-btn-oos')) {
btn.disabled = false;
btn.classList.remove('stiky-btn-oos');
var orig = btn.getAttribute('data-stiky-orig-text');
if (orig) btn.textContent = orig;
}
}
function bindStockBlocker() {
if (stockBlockerBound) return;
stockBlockerBound = true;
function handleBlocked(e) {
if (!stockCtx) return;
var target = e.target;
if (!target || typeof target.closest !== 'function') return;
var oosEl = target.closest('[data-stiky-oos="1"]');
if (oosEl) {
e.preventDefault();
e.stopPropagation();
if (e.stopImmediatePropagation) e.stopImmediatePropagation();
var vName = oosEl.getAttribute('data-stiky-var') || '';
var pName = oosEl.getAttribute('data-stiky-prop') || '';
var groups = stockCtx.groups;
var variants = stockCtx.variants;
var text = '⊘ ' + pName + ' غير متوفر حالياً (نفد)';
var alts = [];
var altTargetVar = '';
var secVar = '';
var secProp = '';
if (stockCtx.total <= 0) {
text = '⊘ نفدت كمية هذا المنتج حالياً';
} else if (groups.length >= 2 && vName === groups[0].varName) {
altTargetVar = groups[0].varName;
alts = getAltPropsWithStock(variants, groups[0].varName, pName);
text = alts.length
? '⊘ (' + pName + ') نفد بالكامل — متوفر حالياً في:'
: '⊘ (' + pName + ') نفد بالكامل';
} else if (groups.length >= 2 && vName !== groups[0].varName) {
var primaryVar = groups[0].varName;
var activePrimary = groups[0].selectedProp;
altTargetVar = primaryVar;
secVar = vName;
secProp = pName;
alts = getAltPropsForCombo(variants, primaryVar, vName, pName);
text = alts.length
? '⊘ ' + pName + ' غير متوفر في (' + activePrimary + ') — متوفر في:'
: '⊘ ' + pName + ' غير متوفر حالياً في أي لون';
}
stockNotice = {
cls: 'stiky-sn-show stiky-sn-oos',
text: text,
alts: alts,
targetVar: altTargetVar,
secVar: secVar,
secProp: secProp,
expiresAt: Date.now() + 6000
};
lastStockRunSig = '';
var noticeEl = document.getElementById('stiky-stock-notice');
if (noticeEl) {
isUpdatingStock = true;
pauseObs();
try {
setNoticeContent(noticeEl, stockNotice.cls, stockNotice.text, stockNotice.alts, stockNotice.targetVar, stockNotice.secVar, stockNotice.secProp);
} finally {
isUpdatingStock = false;
resumeObs();
}
}
return;
}
var validRadio = target.closest('[role="radio"]');
if (validRadio && !autoFixingStock) {
stockNotice = null;
}
var btn = target.closest('.checkout_btn');
if (btn && lastStockState.active && (lastStockState.total <= 0 || lastStockState.combo <= 0)) {
e.preventDefault();
e.stopPropagation();
if (e.stopImmediatePropagation) e.stopImmediatePropagation();
}
}
document.addEventListener('click', handleBlocked, true);
document.addEventListener('click', function (e) {
if (!autoFixingStock && e.target && typeof e.target.closest === 'function' && e.target.closest('[role="radio"]')) {
scheduleRun(16);
}
}, false);
document.addEventListener('keydown', function (e) {
if (e.key === 'Enter' || e.key === ' ') handleBlocked(e);
}, true);
}
function syncStockEngine() {
if (isUpdatingStock) return;
bindStockBlocker();
var slug = getProductSlug();
if (!slug) {
var oldNotice = document.getElementById('stiky-stock-notice');
if (oldNotice) oldNotice.remove();
lastStockState = { active: false, total: 1, combo: 1 };
stockCtx = null;
lastStockRunSig = '';
return;
}
var product = getProductData(slug);
if (!product || (!product.track_stock && !product.disable_orders_for_no_stock)) {
lastStockState = { active: false, total: 1, combo: 1 };
stockCtx = null;
lastStockRunSig = '';
return;
}
var root = document.getElementById('product-id') || document.querySelector('.product_form_checkout');
if (!root) return;
var variants = normalizeVariants(product);
if (!variants.length) return;
var groups = mapGroupsToVariations(root, product);
if (!groups.length) return;

isUpdatingStock = true;
try {
var totalQty = getTotalProductQty(variants);
var selMap = {};
for (var s = 0; s < groups.length; s++) selMap[groups[s].varName] = groups[s].selectedProp;
var comboQty = getComboQty(variants, selMap);

stockCtx = { groups: groups, variants: variants, total: totalQty };
lastStockState = { active: true, total: totalQty, combo: comboQty };

var activeNoticeText = (stockNotice && Date.now() < stockNotice.expiresAt) ? stockNotice.text : '';
var selParts = [];
var allTagged = true;
for (var sg = 0; sg < groups.length; sg++) {
selParts.push(groups[sg].selectedProp);
for (var so = 0; so < groups[sg].options.length; so++) {
if (!groups[sg].options[so].el.getAttribute('data-stiky-var')) allTagged = false;
}
}
var runSig = slug + '|' + totalQty + '|' + comboQty + '|' + selParts.join(',') + '|' + activeNoticeText + '|' + (document.getElementById('stiky-sel-summary') ? '1' : '0') + '|' + (document.getElementById('stiky-stock-notice') ? '1' : '0');
if (allTagged && runSig === lastStockRunSig && comboQty > 0) {
return;
}
lastStockRunSig = runSig;

var noticeEl = ensureNoticeEl(groups[groups.length - 1].rg);

if (totalQty <= 0) {
for (var a = 0; a < groups.length; a++) {
for (var b = 0; b < groups[a].options.length; b++) {
var el0 = groups[a].options[b].el;
el0.classList.add('stiky-oos');
el0.classList.remove('stiky-oos-partial', 'stiky-low');
el0.setAttribute('data-stiky-oos', '1');
el0.removeAttribute('data-stiky-oos-partial');
el0.removeAttribute('data-stiky-qty');
el0.setAttribute('aria-disabled', 'true');
el0.setAttribute('title', groups[a].options[b].propName + ' — نفد بالكامل');
}
}
updateCheckoutButton(true);
updateSelectionSummary(groups, 0);
setNoticeContent(noticeEl, 'stiky-sn-show stiky-sn-oos', '⊘ نفدت كمية هذا المنتج حالياً', null);
return;
}

updateCheckoutButton(false);
updateSelectionSummary(groups, totalQty);

for (var g = 0; g < groups.length; g++) {
var grp = groups[g];
var isPrimary = groups.length >= 2 && g === 0;
for (var o = 0; o < grp.options.length; o++) {
var optObj = grp.options[o];
var el = optObj.el;
var pName = optObj.propName;
if (isPrimary) {
var pTotal = getPropTotalQty(variants, grp.varName, pName);
var testPrimary = {};
for (var tk = 0; tk < groups.length; tk++) testPrimary[groups[tk].varName] = groups[tk].selectedProp;
testPrimary[grp.varName] = pName;
var pCombo = getComboQty(variants, testPrimary);
if (pTotal <= 0) {
el.classList.add('stiky-oos');
el.classList.remove('stiky-oos-partial', 'stiky-low');
el.setAttribute('data-stiky-oos', '1');
el.removeAttribute('data-stiky-oos-partial');
el.setAttribute('aria-disabled', 'true');
el.setAttribute('title', pName + ' — نفد بالكامل');
} else if (pCombo <= 0) {
el.classList.remove('stiky-oos', 'stiky-low');
el.removeAttribute('data-stiky-oos');
el.removeAttribute('aria-disabled');
el.classList.add('stiky-oos-partial');
el.setAttribute('data-stiky-oos-partial', '1');
var otherProp = groups[1] ? groups[1].selectedProp : '';
el.setAttribute('title', pName + (otherProp ? ' — غير متوفر في ' + otherProp : ' — غير متوفر لهذا الاختيار'));
} else {
el.classList.remove('stiky-oos', 'stiky-oos-partial', 'stiky-low');
el.removeAttribute('data-stiky-oos');
el.removeAttribute('data-stiky-oos-partial');
el.removeAttribute('aria-disabled');
el.removeAttribute('title');
}
} else {
var testSel = {};
for (var tk2 = 0; tk2 < groups.length; tk2++) testSel[groups[tk2].varName] = groups[tk2].selectedProp;
testSel[grp.varName] = pName;
var q = getComboQty(variants, testSel);
if (q <= 0) {
el.classList.add('stiky-oos');
el.classList.remove('stiky-low', 'stiky-oos-partial');
el.setAttribute('data-stiky-oos', '1');
el.removeAttribute('data-stiky-qty');
el.setAttribute('aria-disabled', 'true');
el.setAttribute('title', pName + ' — غير متوفر حالياً (نفد)');
} else if (q <= 3) {
el.classList.remove('stiky-oos', 'stiky-oos-partial');
el.removeAttribute('data-stiky-oos');
el.removeAttribute('aria-disabled');
el.classList.add('stiky-low');
el.setAttribute('data-stiky-qty', String(q));
el.setAttribute('title', q === 1 ? 'آخر قطعة متبقية' : (q === 2 ? 'باقي قطعتين فقط' : 'باقي 3 قطع فقط'));
} else {
el.classList.remove('stiky-oos', 'stiky-oos-partial', 'stiky-low');
el.removeAttribute('data-stiky-oos');
el.removeAttribute('data-stiky-qty');
el.removeAttribute('aria-disabled');
el.removeAttribute('title');
}
}
}
}

if (comboQty <= 0 && !autoFixingStock) {
var fixKey = slug + '|' + (groups[0] ? groups[0].selectedProp : '') + '|' + (groups[1] ? groups[1].selectedProp : '');
if (fixKey === lastAutoFixKey && (Date.now() - lastAutoFixAt) < 1500) {
return;
}
lastAutoFixKey = fixKey;
lastAutoFixAt = Date.now();
autoFixingStock = true;
try {
if (groups.length >= 2) {
var pGrp = groups[0];
var sGrp = groups[1];
var prevSize = sGrp.selectedProp;
var activeColor = pGrp.selectedProp;
var switched = false;
for (var fi = 0; fi < sGrp.options.length; fi++) {
var candMap = {};
for (var ck = 0; ck < groups.length; ck++) candMap[groups[ck].varName] = groups[ck].selectedProp;
candMap[sGrp.varName] = sGrp.options[fi].propName;
var cq = getComboQty(variants, candMap);
if (cq > 0) {
var altsForPrev = getAltPropsForCombo(variants, pGrp.varName, sGrp.varName, prevSize);
stockNotice = {
cls: 'stiky-sn-show stiky-sn-oos',
text: '⊘ ' + prevSize + ' غير متوفر في (' + activeColor + ') — تم تحديد ' + sGrp.options[fi].propName + ' المتاح' + (altsForPrev.length ? ' • متوفر في:' : ''),
alts: altsForPrev,
targetVar: pGrp.varName,
secVar: sGrp.varName,
secProp: prevSize,
expiresAt: Date.now() + 6000
};
setNoticeContent(noticeEl, stockNotice.cls, stockNotice.text, stockNotice.alts, stockNotice.targetVar, stockNotice.secVar, stockNotice.secProp);
isUpdatingStock = false;
resumeObs();
sGrp.options[fi].el.click();
scheduleRun(20);
switched = true;
break;
}
}
if (!switched) {
for (var ci = 0; ci < pGrp.options.length; ci++) {
if (getPropTotalQty(variants, pGrp.varName, pGrp.options[ci].propName) > 0) {
isUpdatingStock = false;
resumeObs();
pGrp.options[ci].el.click();
scheduleRun(20);
break;
}
}
}
} else {
var singleGrp = groups[0];
for (var si = 0; si < singleGrp.options.length; si++) {
var sm = {};
sm[singleGrp.varName] = singleGrp.options[si].propName;
if (getComboQty(variants, sm) > 0) {
isUpdatingStock = false;
resumeObs();
singleGrp.options[si].el.click();
scheduleRun(20);
break;
}
}
}
} finally {
autoFixingStock = false;
}
return;
}

if (stockNotice && Date.now() < stockNotice.expiresAt) {
setNoticeContent(noticeEl, stockNotice.cls, stockNotice.text, stockNotice.alts, stockNotice.targetVar, stockNotice.secVar, stockNotice.secProp);
} else {
stockNotice = null;
if (comboQty === 1) {
setNoticeContent(noticeEl, 'stiky-sn-show stiky-sn-urgent', '🔥 آخر قطعة متبقية من هذا الاختيار!', null);
} else if (comboQty === 2) {
setNoticeContent(noticeEl, 'stiky-sn-show stiky-sn-low', '⚡ باقي قطعتين فقط من هذا الاختيار', null);
} else if (comboQty === 3) {
setNoticeContent(noticeEl, 'stiky-sn-show stiky-sn-low', '⚡ باقي 3 قطع فقط من هذا الاختيار', null);
} else {
setNoticeContent(noticeEl, '', '', null);
}
}
} finally {
isUpdatingStock = false;
}
}
var EG_GOVS = [
'القاهرة', 'الجيزة', 'الإسكندرية', 'الدقهلية', 'الشرقية', 'المنوفية',
'القليوبية', 'البحيرة', 'الغربية', 'كفر الشيخ', 'دمياط', 'بورسعيد',
'الإسماعيلية', 'السويس', 'الفيوم', 'بني سويف', 'المنيا', 'أسيوط',
'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر', 'الوادي الجديد',
'مطروح', 'شمال سيناء', 'جنوب سيناء'
];
var PROFILE_KEY = 'stiky_cod_profile_v1';
var PROFILE_FIELDS = ['full_name', 'phone', 'government', 'address'];
var lastHeavyPath = '';
var heavyPasses = 0;
var profileCache = null;

function readProfile() {
if (profileCache) return profileCache;
try {
var raw = window.localStorage ? window.localStorage.getItem(PROFILE_KEY) : null;
if (!raw) {
profileCache = {};
return profileCache;
}
var parsed = JSON.parse(raw);
profileCache = parsed && typeof parsed === 'object' ? parsed : {};
return profileCache;
} catch (e) {
profileCache = {};
return profileCache;
}
}
function saveProfileField(name, val) {
try {
if (!window.localStorage) return;
var clean = String(val || '').trim();
if (!clean) return;
var prof = readProfile();
if (prof[name] === clean) return;
prof[name] = clean;
window.localStorage.setItem(PROFILE_KEY, JSON.stringify(prof));
} catch (e) {}
}
function setReactInputValue(el, val) {
try {
var proto = window.HTMLInputElement && window.HTMLInputElement.prototype;
var desc = proto ? Object.getOwnPropertyDescriptor(proto, 'value') : null;
if (desc && typeof desc.set === 'function') desc.set.call(el, val);
else el.value = val;
} catch (e) {
el.value = val;
}
try {
var ev;
if (typeof Event === 'function') ev = new Event('input', { bubbles: true });
else {
ev = document.createEvent('Event');
ev.initEvent('input', true, true);
}
el.dispatchEvent(ev);
} catch (e) {}
}
function normalizeEgPhone(raw) {
var s = String(raw || '');
var ar = '٠١٢٣٤٥٦٧٨٩';
var fa = '۰۱۲۳۴۵۶۷۸۹';
var out = '';
for (var i = 0; i < s.length; i++) {
var ch = s.charAt(i);
var ia = ar.indexOf(ch);
if (ia !== -1) { out += String(ia); continue; }
var ifa = fa.indexOf(ch);
if (ifa !== -1) { out += String(ifa); continue; }
if (ch >= '0' && ch <= '9') out += ch;
}
if (out.indexOf('00201') === 0 && out.length >= 14) out = '0' + out.slice(4);
else if (out.indexOf('0020') === 0 && out.length >= 13) out = '0' + out.slice(4);
else if (out.indexOf('201') === 0 && out.length >= 12) out = '0' + out.slice(2);
if (out.length > 11) out = out.slice(0, 11);
return out;
}
function isValidEgPhone(val) {
return /^01[0125]\d{8}$/.test(String(val || ''));
}
function bindGovAutocomplete() {
var govInputs = document.querySelectorAll('#product-id input[name="government"], .product_form_checkout input[name="government"], .checkout_form input[name="government"], input[name="government"]');
if (!govInputs.length) return;
var dl = document.getElementById('stiky-eg-govs');
if (!dl && document.body) {
dl = document.createElement('datalist');
dl.id = 'stiky-eg-govs';
for (var i = 0; i < EG_GOVS.length; i++) {
var opt = document.createElement('option');
opt.value = EG_GOVS[i];
dl.appendChild(opt);
}
document.body.appendChild(dl);
}
for (var j = 0; j < govInputs.length; j++) {
if (govInputs[j].getAttribute('list') !== 'stiky-eg-govs') {
govInputs[j].setAttribute('list', 'stiky-eg-govs');
}
}
}
function bindPhoneGuard() {
var phones = document.querySelectorAll('#product-id input[name="phone"], #product-id input[type="tel"], .product_form_checkout input[name="phone"], .checkout_form input[name="phone"], .checkout_form input[type="tel"]');
for (var i = 0; i < phones.length; i++) {
(function (el) {
if (el.getAttribute('inputmode') !== 'numeric') el.setAttribute('inputmode', 'numeric');
if (el.getAttribute('dir') !== 'ltr') el.setAttribute('dir', 'ltr');
if (el.getAttribute('autocomplete') !== 'tel') el.setAttribute('autocomplete', 'tel');
if (el.getAttribute('data-stiky-phone-bound') === '1') return;
el.setAttribute('data-stiky-phone-bound', '1');
var guard = false;
function syncPhone(shouldSave) {
if (guard) return;
var raw = String(el.value || '');
var norm = normalizeEgPhone(raw);
if (norm !== raw) {
guard = true;
try { setReactInputValue(el, norm); } finally { guard = false; }
}
if (shouldSave && isValidEgPhone(norm)) saveProfileField('phone', norm);
}
el.addEventListener('input', function () { syncPhone(false); });
el.addEventListener('change', function () { syncPhone(true); });
el.addEventListener('blur', function () {
if (String(el.value || '').trim()) syncPhone(true);
});
if (String(el.value || '').trim()) syncPhone(false);
})(phones[i]);
}
}
function bindCustomerAutofill() {
var forms = document.querySelectorAll('#product-id form, .product_form_checkout, .checkout_form');
if (!forms.length) return;
var prof = readProfile();
for (var f = 0; f < forms.length; f++) {
var form = forms[f];
for (var i = 0; i < PROFILE_FIELDS.length; i++) {
(function (field) {
var el = form.querySelector('input[name="' + field + '"], textarea[name="' + field + '"]');
if (!el) return;
if (el.getAttribute('data-stiky-autofilled') !== '1') {
el.setAttribute('data-stiky-autofilled', '1');
var saved = prof[field];
if (saved && !String(el.value || '').trim()) {
setReactInputValue(el, saved);
}
}
if (el.getAttribute('data-stiky-save-bound') === '1') return;
el.setAttribute('data-stiky-save-bound', '1');
var saveHandler = function () {
var v = String(el.value || '').trim();
if (field === 'phone') {
v = normalizeEgPhone(v);
if (!isValidEgPhone(v)) return;
}
if (v) saveProfileField(field, v);
};
el.addEventListener('change', saveHandler);
el.addEventListener('blur', saveHandler);
})(PROFILE_FIELDS[i]);
}
}
}
function updateSelectionSummary(groups, totalQty) {
var root = document.getElementById('product-id') || document.querySelector('.product_form_checkout');
var existing = document.getElementById('stiky-sel-summary');
if (!root || !groups || !groups.length || totalQty <= 0) {
if (existing) {
existing.className = '';
existing.setAttribute('data-stiky-sig', '');
}
return;
}
var btn = root.querySelector('.form_checkout_btn') || root.querySelector('.checkout_btn');
if (!btn || !btn.parentElement) return;
var parts = [];
for (var i = 0; i < groups.length; i++) {
if (groups[i].selectedProp) parts.push(groups[i].selectedProp);
}
if (!parts.length) {
if (existing) {
existing.className = '';
existing.setAttribute('data-stiky-sig', '');
}
return;
}
if (!existing) {
existing = document.createElement('div');
existing.id = 'stiky-sel-summary';
existing.setAttribute('role', 'status');
existing.setAttribute('aria-live', 'polite');
}
if (existing.parentElement !== btn.parentElement || existing.nextSibling !== btn) {
btn.parentElement.insertBefore(existing, btn);
}
var label = 'اختيارك: ' + parts.join(' • ') + ' — تأكيد الطلب';
var sig = 'show|' + label;
if (existing.getAttribute('data-stiky-sig') === sig) return;
existing.setAttribute('data-stiky-sig', sig);
existing.className = 'stiky-ss-show';
while (existing.firstChild) existing.removeChild(existing.firstChild);
var dot = document.createElement('span');
dot.className = 'stiky-ss-dot';
dot.textContent = '✓';
var txt = document.createElement('span');
txt.textContent = label;
existing.appendChild(dot);
existing.appendChild(txt);
}
var mbarObs = null;
var mbarObservedBtn = null;
var kbdBound = false;
var checkoutClickBound = false;

function enhanceCheckoutCartDelete() {
var path = (window.location && window.location.pathname) || '';
if (path.indexOf('/checkout') === -1) return;
if (!checkoutClickBound) {
checkoutClickBound = true;
document.addEventListener('click', function () {
var p = (window.location && window.location.pathname) || '';
if (p.indexOf('/checkout') !== -1) scheduleRun(60);
}, false);
}
var mobileList = document.querySelector('.checkout_mobile_cart_items_container');
if (!mobileList) return;
var mobileItems = mobileList.querySelectorAll('li.checkout_cart_item');
for (var i = 0; i < mobileItems.length; i++) {
(function (li, idx) {
if (li.querySelector('.stiky-rm-item-btn') || li.querySelector('button[aria-label="Remove item"]')) return;
var titleEl = li.querySelector('p');
var itemTitle = titleEl ? normTxt(titleEl.textContent) : '';
var row = document.createElement('div');
row.className = 'stiky-rm-row';
var btn = document.createElement('button');
btn.type = 'button';
btn.className = 'stiky-rm-item-btn';
btn.setAttribute('aria-label', 'حذف المنتج من السلة');
btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg><span>حذف من السلة</span>';
btn.addEventListener('click', function (e) {
e.preventDefault();
e.stopPropagation();
var mainList = document.querySelector('.checkout_cart_items_container');
if (!mainList) return;
var mainItems = mainList.querySelectorAll('li.checkout_cart_item');
var targetLi = mainItems[idx] || null;
if (itemTitle && (!targetLi || normTxt((targetLi.querySelector('p') || {}).textContent) !== itemTitle)) {
for (var k = 0; k < mainItems.length; k++) {
if (normTxt((mainItems[k].querySelector('p') || {}).textContent) === itemTitle) {
targetLi = mainItems[k];
break;
}
}
}
var nativeRm = targetLi ? targetLi.querySelector('button[aria-label="Remove item"]') : null;
if (nativeRm) nativeRm.click();
});
row.appendChild(btn);
var bodyCol = li.querySelector('.min-w-0') || li;
bodyCol.appendChild(row);
})(mobileItems[i], i);
}
}

function bindMobileBarSmartHide() {
if (!kbdBound) {
kbdBound = true;
document.addEventListener('focusin', function (e) {
var t = e && e.target;
var isInput = Boolean(t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT'));
if (document.body) document.body.classList.toggle('stiky-kbd-open', isInput);
});
document.addEventListener('focusout', function () {
setTimeout(function () {
var ae = document.activeElement;
var isInput = Boolean(ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT'));
if (document.body) document.body.classList.toggle('stiky-kbd-open', isInput);
}, 60);
});
}
var hasLpMbar = Boolean(document.querySelector('.slp-mbar, .s8-mbar'));
if (!hasLpMbar) {
if (document.body) document.body.classList.remove('stiky-mbar-hidden');
if (mbarObs) {
try { mbarObs.disconnect(); } catch (e) {}
mbarObs = null;
mbarObservedBtn = null;
}
return;
}
if (typeof IntersectionObserver !== 'function') return;
var buyBtn = document.querySelector('#product-id .form_checkout_btn, #product-id .checkout_btn');
if (buyBtn && buyBtn !== mbarObservedBtn) {
if (mbarObs) {
try { mbarObs.disconnect(); } catch (e) {}
}
mbarObs = new IntersectionObserver(function (entries) {
var vis = false;
for (var i = 0; i < entries.length; i++) {
if (entries[i].isIntersecting) { vis = true; break; }
}
if (document.body) document.body.classList.toggle('stiky-mbar-hidden', vis);
}, { threshold: 0.15 });
mbarObs.observe(buyBtn);
mbarObservedBtn = buyBtn;
}
}

var lastScrolled = null;
function onScroll() {
var scrolled = window.scrollY > 16;
if (scrolled === lastScrolled) return;
lastScrolled = scrolled;
document.documentElement.classList.toggle('stiky-scrolled', scrolled);
}
var buyJumpBound = false;
function bindBuyJumpLinks() {
if (buyJumpBound) return;
buyJumpBound = true;
document.addEventListener('click', function (e) {
var t = e && e.target;
if (!t || typeof t.closest !== 'function') return;
var link = t.closest('a[href="#stiky-buy"], a[href="#s8-buy"], a[href="#checkout-form"]');
if (!link) return;
var root = document.getElementById('product-id') || document;
var rg = root.querySelector('[role="radiogroup"]');
var form = root.querySelector('.product_form_checkout, .checkout_form');
var buyBtn = root.querySelector('.form_checkout_btn, .checkout_btn');
var target = (rg && rg.parentElement) || rg || form || buyBtn;
if (!target) return;
e.preventDefault();
if (typeof target.getBoundingClientRect === 'function' && typeof window.scrollTo === 'function') {
var topY = target.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - 14;
try {
window.scrollTo({ top: Math.max(0, topY), behavior: 'smooth' });
} catch (err) {
window.scrollTo(0, Math.max(0, topY));
}
} else if (typeof target.scrollIntoView === 'function') {
target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
}, true);
}
function run() {
pauseObs();
try {
var path = window.location.pathname || '/';
if (path !== lastHeavyPath) {
lastHeavyPath = path;
heavyPasses = 0;
}
if (heavyPasses < 2) {
heavyPasses++;
cleanStrayLegacy();
syncBrand();
cleanHeaderPolicies();
cleanCartAndTabs();
cleanEmptyDemoBlocks();
}
buildHome();
enhanceFooter();
injectCheckoutHelpers();
enhanceCheckoutCartDelete();
bindMobileBarSmartHide();
bindBuyJumpLinks();
bindGovAutocomplete();
bindPhoneGuard();
bindCustomerAutofill();
syncStockEngine();
onScroll();
} finally {
resumeObs();
}
}
window.addEventListener('scroll', onScroll, { passive: true });
obs = new MutationObserver(function () {
if (isUpdatingStock) return;
var ae = document.activeElement;
if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT')) return;
scheduleRun(180);
});
function hasReactProps(el) {
if (!el) return false;
var keys = Object.keys(el);
for (var k = 0; k < keys.length; k++) {
if (keys[k].indexOf('__reactProps$') === 0) return true;
}
return false;
}
function isNextHydrated() {
var root = document.getElementById('__next');
if (!root) return true;
var probe = document.querySelector('footer') || document.querySelector('#product-id') || document.querySelector('header') || document.querySelector('main');
if (!probe) return false;
return hasReactProps(probe);
}
function bootAfterHydration() {
if (!document.getElementById('__next')) {
run();
return;
}
var started = false;
var tries = 0;
function launch() {
if (started) return;
started = true;
setTimeout(function () { run(); }, 30);
}
function poll() {
if (started) return;
if (isNextHydrated() || tries >= 60) {
launch();
return;
}
tries++;
setTimeout(poll, 50);
}
poll();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootAfterHydration);
else bootAfterHydration();
})();