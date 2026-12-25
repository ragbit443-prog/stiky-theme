(function initStikyDropshippingAlive() {
var SVG_LOGO = '<img src="https://cdn.jsdelivr.net/gh/ragbit443-prog/stiky-theme@main/assets/stiky-logo-header.png" alt="STIKY" class="stiky-logo-img" />';
var MARQUEE_ITEMS = [
'شحن سريع 24–48 ساعة لجميع محافظات مصر',
'الدفع عند الاستلام مع إمكانية المعاينة قبل الدفع',
'ضمان STIKY واستبدال فوري خلال 14 يوم',
'عروض يومية حصرية لفترة محدودة'
];
var LIVE_ORDERS = [
{ name: 'كريم من مدينة نصر', detail: 'أكّد طلباً جديداً منذ دقيقتين • الدفع عند الاستلام' },
{ name: 'مريم من سموحة، الإسكندرية', detail: 'طلبت عرض اليوم منذ 4 دقائق • شحن سريع' },
{ name: 'يوسف من الشيخ زايد', detail: 'أتمّ طلبه بنجاح الآن • معاينة قبل الدفع' },
{ name: 'سارة من التجمع الخامس', detail: 'استفادت من عرض الشحن السريع منذ 3 دقائق' },
{ name: 'محمد من المنصورة', detail: 'أكّد طلباً جديداً منذ دقيقة • الدفع عند الاستلام' }
];
var toastIndex = 0;
var toastMuted = false;
var liveLoopStarted = false;
function isHomePage() {
var p = window.location.pathname || '/';
return p === '/' || p === '' || p === '/ar' || p === '/en';
}
function hasRealStoreProducts() {
var links = document.querySelectorAll('a[href*="/products/"]');
for (var i = 0; i < links.length; i++) {
var href = links[i].getAttribute('href') || '';
if (href && href.indexOf('product-watches-3') === -1 && !links[i].closest('#stiky-flagship-root')) {
return true;
}
}
return false;
}
function syncBrandLogoAndTitle() {
if (document.title && /goba90/i.test(document.title)) {
document.title = document.title.replace(/goba90/gi, 'STIKY');
} else if (!document.title || document.title.trim() === '') {
document.title = 'STIKY — متجر العروض والمنتجات الذكية';
}
var logoTargets = document.querySelectorAll(
'.default_header_logo, .sphinx_header_logo, .luxify_header_logo, .fasty_header_logo, header a[href="/"], header a[href$=".myeasyorders.com/"]'
);
logoTargets.forEach(function (el) {
if (el.dataset.stikyLogoApplied === '1') return;
var txt = (el.textContent || '').trim();
if (/goba90|stiky/i.test(txt) && !el.querySelector('img, svg')) {
el.innerHTML = SVG_LOGO;
el.dataset.stikyLogoApplied = '1';
}
});
document.querySelectorAll('header, footer').forEach(function (root) {
var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
var node;
while ((node = walker.nextNode())) {
if (/goba90/i.test(node.nodeValue || '')) {
node.nodeValue = node.nodeValue.replace(/goba90/gi, 'STIKY');
}
}
});
}
function injectMarqueeBar() {
if (document.getElementById('stiky-announce-bar')) return;
var header = document.querySelector('.sphinx_header, .default_header, .luxify_header, .fasty_header, header');
if (!header || !header.parentNode) return;
var bar = document.createElement('div');
bar.id = 'stiky-announce-bar';
var itemsHtml = MARQUEE_ITEMS.map(function (t) {
return '<span class="stiky-marquee-item"><span class="stiky-marquee-dot"></span>' + t + '</span>';
}).join('');
bar.innerHTML = '<div class="stiky-marquee-track">' + itemsHtml + itemsHtml + itemsHtml + '</div>';
header.parentNode.insertBefore(bar, header);
}
function hideEasyOrdersPlaceholders() {
if (!isHomePage()) return;
document.querySelectorAll('img[src*="files.easy-orders.net/placeholder/"]').forEach(function (img) {
var slider =
img.closest('.home_slider_container') ||
img.closest('.swiper') ||
img.closest('[class*="slider"]') ||
img.closest('section');
if (slider && !slider.closest('#stiky-flagship-root')) {
slider.style.setProperty('display', 'none', 'important');
if (slider.parentElement && slider.parentElement.children.length === 1 && slider.parentElement.tagName !== 'MAIN') {
slider.parentElement.style.setProperty('display', 'none', 'important');
}
}
});
if (!hasRealStoreProducts()) {
document.querySelectorAll('h2, h3, .home_section_top_container, .home_section_top_title').forEach(function (el) {
if (el.closest('#stiky-flagship-root')) return;
var txt = (el.textContent || '').trim();
if (txt.indexOf('الأقسام') !== -1 || txt.indexOf('الأكثر مبيعاً') !== -1) {
var box = el.closest('section') || el.closest('.home_section_top_container') || el.parentElement;
if (box && box.tagName !== 'MAIN' && box.tagName !== 'BODY' && !box.contains(document.getElementById('stiky-flagship-root'))) {
box.style.setProperty('display', 'none', 'important');
}
}
});
}
}
function attachInteractiveMotion(root) {
var canHover = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
if (!canHover) { root.querySelectorAll(".stiky-reveal").forEach(function(e){e.classList.add("is-in");}); return; }
var hero = root.querySelector('.stiky-alive-hero');
if (hero && hero.dataset.motionBound !== '1') {
hero.dataset.motionBound = '1';
var stagePanel = hero.querySelector('.stiky-tilt-card');
hero.addEventListener('mousemove', function (e) {
var rect = hero.getBoundingClientRect();
var x = e.clientX - rect.left;
var y = e.clientY - rect.top;
hero.style.setProperty('--mx', x + 'px');
hero.style.setProperty('--my', y + 'px');
if (stagePanel) {
var rx = ((y / rect.height) - 0.5) * -9;
var ry = ((x / rect.width) - 0.5) * 11;
stagePanel.style.transform = 'perspective(1000px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
}
});
hero.addEventListener('mouseleave', function () {
if (stagePanel) stagePanel.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
});
}
root.querySelectorAll('.stiky-stat-card, .stiky-step-card, .stiky-review-card').forEach(function (card) {
if (card.dataset.motionBound === '1') return;
card.dataset.motionBound = '1';
card.addEventListener('mousemove', function (e) {
var r = card.getBoundingClientRect();
var x = e.clientX - r.left;
var y = e.clientY - r.top;
card.style.setProperty('--mx', x + 'px');
card.style.setProperty('--my', y + 'px');
var rx = ((y / r.height) - 0.5) * -7;
var ry = ((x / r.width) - 0.5) * 7;
card.style.transform = 'perspective(700px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-3px)';
});
card.addEventListener('mouseleave', function () {
card.style.transform = '';
});
});
var revealEls = root.querySelectorAll('.stiky-reveal');
if ('IntersectionObserver' in window) {
var io = new IntersectionObserver(function (entries) {
entries.forEach(function (entry) {
if (entry.isIntersecting) {
entry.target.classList.add('is-in');
var counter = entry.target.querySelector('[data-count-to]');
if (counter && counter.dataset.counted !== '1') {
counter.dataset.counted = '1';
animateCounter(counter);
}
io.unobserve(entry.target);
}
});
}, { threshold: 0.12 });
revealEls.forEach(function (el) { io.observe(el); });
} else {
revealEls.forEach(function (el) { el.classList.add('is-in'); });
}
}
function animateCounter(el) {
var target = parseFloat(el.dataset.countTo || '0');
var suffix = el.dataset.suffix || '';
var prefix = el.dataset.prefix || '';
var decimals = el.dataset.decimals ? parseInt(el.dataset.decimals, 10) : 0;
var duration = 1100;
var start = performance.now();
function step(now) {
var progress = Math.min((now - start) / duration, 1);
var eased = 1 - Math.pow(1 - progress, 3);
var val = target * eased;
el.textContent = prefix + (decimals ? val.toFixed(decimals) : Math.round(val).toLocaleString('en-US')) + suffix;
if (progress < 1) requestAnimationFrame(step);
}
requestAnimationFrame(step);
}
function buildAliveStorefrontHome() {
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
'<section id="stiky-hero-wrap" class="stiky-hero-wrap">' +
'  <div class="stiky-alive-hero">' +
'    <div class="stiky-hero-inner">' +
'      <div class="stiky-hero-copy">' +
'        <span class="stiky-live-pill"><span class="stiky-live-dot"></span> متجر STIKY مفتوح الآن — عروض وتوصيل فوري لكل مصر</span>' +
'        <h1 class="stiky-hero-h1">منتجات ذكية <span>تفرق في يومك</span>.. وبتوصلك لحد باب البيت!</h1>' +
'        <p class="stiky-hero-lead">في STIKY بنختارلك أقوى المنتجات الترند والأكثر طلباً بأفضل سعر في مصر، مع شحن سريع 24–48 ساعة وميزة المعاينة الكاملة قبل ما تدفع جنيه واحد.</p>' +
'        <div class="stiky-cta-row">' +
'          <a href="/search" class="stiky-shimmer-btn">تصفّح أحدث العروض الآن ←</a>' +
'          <a href="#stiky-how-it-works" class="stiky-ghost-btn">كيف تطلب في 30 ثانية؟</a>' +
'        </div>' +
'      </div>' +
'      <div class="stiky-tilt-card">' +
'        <div class="stiky-stage-panel">' +
'          <div class="stiky-stage-head">' +
'            <strong>تجربة شراء مضمونة 100%</strong>' +
'            <span class="stiky-live-viewers"><span class="stiky-live-dot"></span> <span id="stiky-viewers-count">26</span> يتصفحون الآن</span>' +
'          </div>' +
'          <div class="stiky-stage-row">' +
'            <div class="stiky-stage-ico"><svg width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg></div>' +
'            <div><h4>توصيل أسرع في مصر</h4><p>24–48 ساعة للقاهرة والجيزة وباقي المحافظات</p></div>' +
'          </div>' +
'          <div class="stiky-stage-row">' +
'            <div class="stiky-stage-ico"><svg width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg></div>' +
'            <div><h4>معاينة قبل الدفع</h4><p>افتح الأوردر وتأكد من الجودة أمام المندوب</p></div>' +
'          </div>' +
'          <div class="stiky-stage-row">' +
'            <div class="stiky-stage-ico"><svg width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg></div>' +
'            <div><h4>ضمان STIKY لمدة 14 يوم</h4><p>استبدال أو استرجاع فوري بدون أي تعقيد</p></div>' +
'          </div>' +
'          <div class="stiky-meter-box">' +
'            <div class="stiky-meter-label"><span>معدل رضا عملاء STIKY</span><span style="color:#FF8E63">98.4%</span></div>' +
'            <div class="stiky-meter-track"><div class="stiky-meter-fill"></div></div>' +
'          </div>' +
'        </div>' +
'      </div>' +
'    </div>' +
'  </div>' +
'</section>' +
'<section id="stiky-live-stats" class="stiky-section">' +
'  <div class="stiky-stats-grid">' +
'    <div class="stiky-stat-card stiky-reveal"><div class="stiky-stat-num" data-count-to="4850" data-prefix="+">+4,850</div><div class="stiky-stat-label">طلب تم توصيله بنجاح</div></div>' +
'    <div class="stiky-stat-card stiky-reveal"><div class="stiky-stat-num" data-count-to="27">27</div><div class="stiky-stat-label">محافظة نصل إليها في مصر</div></div>' +
'    <div class="stiky-stat-card stiky-reveal"><div class="stiky-stat-num" data-count-to="4.9" data-decimals="1" data-suffix=" ★">4.9 ★</div><div class="stiky-stat-label">تقييم حقيقي من عملائنا</div></div>' +
'    <div class="stiky-stat-card stiky-reveal"><div class="stiky-stat-num" data-count-to="100" data-suffix="%">100%</div><div class="stiky-stat-label">دفع عند الاستلام + معاينة</div></div>' +
'  </div>' +
'</section>' +
'<section id="stiky-how-it-works" class="stiky-section">' +
'  <div class="stiky-block-head">' +
'    <h2 class="stiky-block-title">إزاي تشتري من STIKY في 4 خطوات بسيطة؟</h2>' +
'    <span class="stiky-block-sub">بدون كروت بنكية — بدون مصاريف مسبقة</span>' +
'  </div>' +
'  <div class="stiky-grid-4">' +
'    <div class="stiky-step-card stiky-reveal"><div class="stiky-step-num">1</div><h3>اختار المنتج أو العرض</h3><p>تصفّح أحدث المنتجات الترند واختار الباقة أو العرض اللي يناسبك.</p></div>' +
'    <div class="stiky-step-card stiky-reveal"><div class="stiky-step-num">2</div><h3>سجّل بياناتك في 20 ثانية</h3><p>الاسم والموبايل والعنوان بس — من غير تسجيل حساب ولا فيزا.</p></div>' +
'    <div class="stiky-step-card stiky-reveal"><div class="stiky-step-num">3</div><h3>تأكيد سريع وشحن فوري</h3><p>بيتم تجهيز الأوردر وتغليفه بحماية كاملة وشحنه لباب بيتك.</p></div>' +
'    <div class="stiky-step-card stiky-reveal"><div class="stiky-step-num">4</div><h3>عاين الأوردر وادفع عند الاستلام</h3><p>افتح المنتج بنفسك وتأكد منه تماماً قبل ما تدفع للمندوب.</p></div>' +
'  </div>' +
'</section>' +
'<section class="stiky-section">' +
'  <div class="stiky-block-head">' +
'    <h2 class="stiky-block-title">آراء عملاء STIKY</h2>' +
'    <span class="stiky-block-sub">تجارب حقيقية لسرعة الشحن وجودة التعامل</span>' +
'  </div>' +
'  <div class="stiky-grid-3">' +
'    <div class="stiky-review-card stiky-reveal">' +
'      <span class="stiky-stars">★★★★★</span>' +
'      <p class="stiky-review-text">«الطلب وصلني في أقل من 36 ساعة والتغليف كان ممتاز جداً. أحلى ميزة إن المندوب استناني أعاين الأوردر قبل الدفع.»</p>' +
'      <div class="stiky-review-author"><strong>أحمد طارق</strong><span style="color:#625C56">الشيخ زايد</span></div>' +
'    </div>' +
'    <div class="stiky-review-card stiky-reveal">' +
'      <span class="stiky-stars">★★★★★</span>' +
'      <p class="stiky-review-text">«أول مرة أطلب أونلاين وتبقى كل حاجة مطابقة للوصف 100% وبالسرعة دي. خدمة العملاء محترمة جداً في المتابعة.»</p>' +
'      <div class="stiky-review-author"><strong>سلمى محمود</strong><span style="color:#625C56">التجمع الخامس</span></div>' +
'    </div>' +
'    <div class="stiky-review-card stiky-reveal">' +
'      <span class="stiky-stars">★★★★★</span>' +
'      <p class="stiky-review-text">«تاني مرة أطلب من STIKY، الأسعار ممتازة مقارنة بالسوق والتوصيل للإسكندرية كان سريع ومنظم.»</p>' +
'      <div class="stiky-review-author"><strong>ندى كريم</strong><span style="color:#625C56">الإسكندرية</span></div>' +
'    </div>' +
'  </div>' +
'</section>' +
'<section class="stiky-section">' +
'  <div class="stiky-block-head">' +
'    <h2 class="stiky-block-title">الأسئلة الشائعة</h2>' +
'    <span class="stiky-block-sub">إجابات سريعة قبل ما تطلب</span>' +
'  </div>' +
'  <div class="stiky-faq-list">' +
'    <details class="stiky-faq-item stiky-reveal" open>' +
'      <summary>هل متاح معاينة المنتج قبل الدفع؟</summary>' +
'      <div class="stiky-faq-body">نعم 100%! كل طلبات STIKY فيها دفع عند الاستلام مع إمكانية فتح الأوردر ومعاينته أمام المندوب قبل دفع أي مبلغ.</div>' +
'    </details>' +
'    <details class="stiky-faq-item stiky-reveal">' +
'      <summary>الشحن بياخد قد إيه؟</summary>' +
'      <div class="stiky-faq-body">القاهرة والجيزة خلال 24 إلى 48 ساعة، وباقي محافظات مصر خلال 2 إلى 4 أيام عمل بحد أقصى.</div>' +
'    </details>' +
'    <details class="stiky-faq-item stiky-reveal">' +
'      <summary>إيه سياسة الاستبدال والاسترجاع؟</summary>' +
'      <div class="stiky-faq-body">عندك ضمان استبدال أو استرجاع خلال 14 يوم من تاريخ الاستلام لو في أي عيب صناعة أو لو حبيت تستبدل المنتج.</div>' +
'    </details>' +
'    <details class="stiky-faq-item stiky-reveal">' +
'      <summary>إزاي أتابع طلبي أو أتواصل معاكم؟</summary>' +
'      <div class="stiky-faq-body">اضغط على زر الواتساب الأخضر أسفل الشاشة وهيرد عليك فريق خدمة عملاء STIKY فوراً.</div>' +
'    </details>' +
'  </div>' +
'</section>';
if (main) {
main.insertBefore(root, main.firstChild);
} else if (header && header.parentNode) {
header.parentNode.insertBefore(root, header.nextSibling);
}
attachInteractiveMotion(root);
}
function startLiveStorePulse() {
if (liveLoopStarted || !document.body) return;
liveLoopStarted = true;
var toast = document.createElement('div');
toast.id = 'stiky-live-toast';
toast.innerHTML =
'<div class="stiky-toast-badge"><svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg></div>' +
'<div class="stiky-toast-body"><strong id="stiky-toast-name"></strong><span id="stiky-toast-detail"></span></div>' +
'<button type="button" class="stiky-toast-close" aria-label="إغلاق">×</button>';
toast.querySelector('.stiky-toast-close').addEventListener('click', function () {
toastMuted = true;
toast.classList.remove('is-shown');
});
document.body.appendChild(toast);
function showNextToast() {
if (toastMuted) return;
var item = LIVE_ORDERS[toastIndex % LIVE_ORDERS.length];
toastIndex++;
var nameEl = document.getElementById('stiky-toast-name');
var detEl = document.getElementById('stiky-toast-detail');
if (nameEl) nameEl.textContent = item.name;
if (detEl) detEl.textContent = item.detail;
toast.classList.add('is-shown');
setTimeout(function () {
toast.classList.remove('is-shown');
}, 4800);
}
setTimeout(showNextToast, 3200);
setInterval(showNextToast, 14500);
setInterval(function () {
var vc = document.getElementById('stiky-viewers-count');
if (!vc) return;
var cur = parseInt(vc.textContent || '26', 10);
var delta = Math.random() > 0.5 ? 1 : -1;
var next = Math.max(18, Math.min(42, cur + delta));
vc.textContent = String(next);
}, 5500);
}
function injectCheckoutHelpers() {
var form = document.querySelector('.product_form_checkout, .checkout_form');
if (form && !form.querySelector('.stiky-trust-bar')) {
var bar = document.createElement('div');
bar.className = 'stiky-trust-bar';
bar.innerHTML =
'<div class="stiky-trust-pill">معاينة قبل الدفع</div>' +
'<div class="stiky-trust-pill">شحن سريع 24–48 ساعة</div>' +
'<div class="stiky-trust-pill">استبدال خلال 14 يوم</div>';
form.appendChild(bar);
}
var existingMobile = document.getElementById('stiky-mobile-bar');
if (form && !existingMobile) {
var mb = document.createElement('div');
mb.id = 'stiky-mobile-bar';
mb.setAttribute('dir', 'rtl');
var priceEl = document.querySelector('.product_price');
var priceTxt = priceEl ? priceEl.textContent.trim() : 'عرض خاص الآن';
mb.innerHTML =
'<div><small style="display:block;font-size:11px;color:#625C56">الدفع عند الاستلام</small><strong style="font-size:15px;color:#141312">' + priceTxt + '</strong></div>' +
'<button type="button" class="stiky-shimmer-btn" style="padding:10px 20px;font-size:14px">اطلب الآن</button>';
mb.querySelector('button').addEventListener('click', function () {
form.scrollIntoView({ behavior: 'smooth', block: 'center' });
});
document.body.appendChild(mb);
} else if (!form && existingMobile) {
existingMobile.remove();
}
}
function injectWhatsapp() {
if (document.getElementById('stiky-wa-float') || !document.body) return;
var wa = document.createElement('a');
wa.id = 'stiky-wa-float';
wa.href = 'https://wa.me/201000000000?text=' + encodeURIComponent('أهلاً STIKY، حابب أستفسر عن العروض المتاحة');
wa.target = '_blank';
wa.rel = 'noopener noreferrer';
wa.innerHTML =
'<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.5 0 .16 5.33.16 11.9c0 2.1.55 4.14 1.59 5.95L0 24l6.33-1.66a11.86 11.86 0 0 0 5.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42Z"/></svg>' +
'<span>تواصل واتساب</span>';
document.body.appendChild(wa);
}
function onScroll() {
document.documentElement.classList.toggle('stiky-scrolled', window.scrollY > 18);
}
function run() {
syncBrandLogoAndTitle();
injectMarqueeBar();
buildAliveStorefrontHome();
hideEasyOrdersPlaceholders();
injectCheckoutHelpers();
injectWhatsapp();
startLiveStorePulse();
onScroll();
}
window.addEventListener('scroll', onScroll, { passive: true });
if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', run);
} else {
run();
}
var obs = new MutationObserver(function () {
syncBrandLogoAndTitle();
injectMarqueeBar();
buildAliveStorefrontHome();
hideEasyOrdersPlaceholders();
injectCheckoutHelpers();
});
if (document.body) {
obs.observe(document.body, { childList: true, subtree: true });
}
})();