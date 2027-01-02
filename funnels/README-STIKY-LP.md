# STIKY — Landing Page Master Standards

This folder holds the finalized, locked **STIKY** product landing page templates for EasyOrders (`features[0].type = "html"`).

## 1. Footwear Niche (LOCKED — `v6.2`)
- **Master Template:** `stiky-lp-footwear-master-v6.2.html` (also synced at `stiky-lp-template.html`)
- **Live Products:**
  - **Skechers Eva (`45b4744b-b285-41fa-a79d-b6c001264ea9`):** `stiky-lp-skechers-eva.html` — https://www.stiky.store/products/skechers-eva-kan4-mkhzn-309
  - **Leather Ankle Boot (`a1e80566-13c3-47a8-ba00-98dab23a23c2`):** `stiky-lp-leather-boot.html` — https://www.stiky.store/products/leather-ankle-boot-kod-lev47-mkhzn-115
  - **Puma WB Casual Sneaker (`9f50cd8b-354c-40aa-bfc6-b64dce95383b`):** `stiky-lp-puma-wb.html` — https://www.stiky.store/products/puma-wb-shoes-sv103-mkhzn-127
- **Image Assets (pinned jsDelivr CDN):**
  - `assets/skechers-eva-v2/{trio,black,navy,grey}.jpg` (`@040065eee0a5e4d0973490e3160b96354e7b4418`, `900×900` white studio)
  - `assets/leather-boot-v1/{trio,black,brown,havana}.jpg` (`@5c7263e8812f9de0fd5dba7bd61d9f32fe5b2ab0`, `900×900` dark studio)
  - `assets/puma-wb-v2/{duo,black,beige,details}.jpg` (`@a3c6b1ba355850a78b7606a6132a4a887f0b5f28`, `900×900` bright daylight studio — active on v8.0 LP)

## 1B. Apparel Niche (LOCKED — `v3.0`)
- **Master Template:** `stiky-lp-apparel-master-v3.0.html` (Clean light retail lookbook hero + native touch-swipe `4:5` portrait gallery + Tap-to-Zoom fabric inspect + interactive weight Fit Finder + Fit Scale + bottom charcoal STIKY Quality Band & FAQ)
- **Live Products:**
  - **Men's Embroidered Collar Abaya (`cc420d7e-835e-40ff-a2c5-f9ecdbbf90e9`):** `stiky-lp-abaya-collar.html` — https://www.stiky.store/products/aabayh-rgaly-b-yakh-mkhznc14
- **Image Assets (pinned jsDelivr CDN):**
  - `assets/abaya-collar-v1/{black,white,beige,details}.jpg` (`@17d3f5541f2e249dc594fe3b3dd29b563eb6a36b`, `800×1000` `4:5` portrait studio)

---

## 2. Locked STIKY Brand & Technical Rules (Apply to ALL New Niches)
- **Visual DNA:** Font `'Almarai'`, dark hero `#171615`/`#100F0E`, brand orange `#FF5A1F` (hover `#E04710`), soft warm background `#F8F7F5`, borders `#E7E2DB`, ink `#141312`, muted `#655F59`.
- **EasyOrders Integration (`features[0].type = "html"`):**
  - Pure HTML + strictly scoped CSS fragment inside `<div class="stiky-lp" dir="rtl">`.
  - **NO `<script>`, NO `<header>`, NO `<footer>`, NO `<form>`, NO Bootstrap** (EasyOrders does not execute `<script>` inside `features[0].html` and already provides the store header, native checkout form, and footer).
  - Flip layout order so `.stiky-lp` sits above the native checkout form:
    `#product-id{display:flex;flex-direction:column}` + `min-width:0;max-width:100%;width:100%` + `order:1` for `.stiky-lp` / `order:2` for native container.
  - Use pure-CSS `<input type="radio">` + `<label>` for sliders and interactive color-to-photo preview cards (`slp-cpreview`).
  - Use CSS `:has(.color_variation_checked > span[style*="rgb(...)"])` on `#product-id [role="radiogroup"]::before` to show the selected color photo directly above EasyOrders' native color swatches.
  - Use pure-HTML mobile sticky bottom bar (`.slp-mbar` → `href="#stiky-buy"`) and hide the theme's `#stiky-mobile-bar` (`body:has(.stiky-lp) #stiky-mobile-bar{display:none!important}`).
- **Strict Copy & Policy Rules (Locked by User):**
  - **NO price block or discount badge in the top Hero** — price appears only at the bottom near the checkout form.
  - **NO `"24–48 ساعة"` / `"24-48"`** delivery time claims anywhere (use `"شحن لجميع المحافظات"` / `"شحن لكل المحافظات"`).
  - **NO `"استبدال"` / `"استرجاع"` / `"ضمان 14 يوم"`** anywhere (use `"الدفع عند الاستلام"` and override `.stiky-trust-bar` pill #3 + hide footer badge #3).
  - **NO fixed shipping price** (never write `"الشحن 45 ج.م"` or any hardcoded shipping cost).
  - Clear redundant description text below the buy button (`description: ""` + `#product-id .product_description{display:none!important}`).
  - Buy button text: `"تأكيد الطلب — الدفع عند الاستلام"`.
  - Convert size dropdowns to one-tap buttons (`type: "buttons"`).
  - Set `show_landing_in_same_page: true` and `is_reviews_enabled: false` (unless real reviews exist).
- **Locked Automatic Stock Standard (`stiky-final.js` / `stiky-final.css` `v13.0+`):**
  - ALWAYS enable both `track_stock: true` and `disable_orders_for_no_stock: true` on every product in EasyOrders.
  - **NEVER hardcode `:nth-child()` out-of-stock hiding CSS** inside individual product LP HTML files.
  - The global storefront theme (`v13.0+`) automatically reads live per-variant quantities (`variants[].quantity`) from `__NEXT_DATA__` / `/_next/data/<buildId>/products/<slug>.json`:
    - `qty === 0`: option stays visible, faded + diagonal slash + `⊘`, unclickable, with clickable alternative-color suggestion chips if that size exists in another color.
    - Color missing the selected size: faded `⊘` cue; switching to it auto-selects the first available size in that color.
    - `1–3` pieces left: live scarcity notice (`🔥 آخر قطعة!` / `⚡ باقي قطعتين!` / `⚡ باقي 3 قطع!`) and subtle dot indicator.
    - Whole product `0`: checkout button disabled with `"نفدت الكمية حالياً"`.
- **CRITICAL EasyOrders API Safety Rule:**
  - `PATCH /api/v1/external-apps/products/:id` behaves like a **full replacement** — omitting `quantity`, `sku`, `taager_code`, `drop_shipping_provider`, `categories`, `variations`, or `variants` wipes them to `0`/`null`/`[]`!
  - ALWAYS `GET` & backup the full product JSON first, and ALWAYS include top-level `quantity` (`sum(v["quantity"] for v in variants)`), `sku`, `taager_code`, `drop_shipping_provider`, `categories`, `variations`, and `variants` (preserving `id`, `price`, `sale_price`, `quantity`, `taager_code`, `expense`, `variation_props`) on every `PATCH`.
  - Never print, log, or commit `EASYORDERS_RAW_KEY`.
