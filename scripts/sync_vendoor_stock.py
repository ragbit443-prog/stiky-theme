#!/usr/bin/env python3
"""Sync live per-variant stock quantities from Vendoor (aff.ven-door.com) to EasyOrders."""

import html as html_lib
import http.cookiejar
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

VENDOOR_BASE = "https://aff.ven-door.com"
EASYORDERS_API = "https://api.easy-orders.net/api/v1/external-apps"
USER_AGENT = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/125.0 Safari/537.36"
EO_THROTTLE_SECONDS = 0.75
HEADER_STOPWORDS = {
    "اسم المنتج",
    "الالوان",
    "الألوان",
    "المقاسات",
    "اجمالي",
    "اجمالى",
    "الاجمالي",
    "الاجمالى",
    "العدد",
}


def norm_ar(text):
    """Normalize Arabic/Latin labels for resilient exact-then-fuzzy matching."""
    s = html_lib.unescape(str(text or "")).strip().lower()
    s = re.sub(r"[\s\-_/]+", "", s)
    s = s.replace("أ", "ا").replace("إ", "ا").replace("آ", "ا")
    s = s.replace("ى", "ي").replace("ة", "ه")
    return s


def strip_tags(fragment):
    txt = re.sub(r"<[^>]+>", " ", fragment or "")
    return re.sub(r"\s+", " ", html_lib.unescape(txt)).strip()


def parse_int(text):
    digits = re.sub(r"[^\d]", "", str(text or ""))
    return int(digits) if digits else 0


def safe_url(raw_url):
    if raw_url.startswith("/"):
        raw_url = VENDOOR_BASE + raw_url
    parts = urllib.parse.urlsplit(raw_url)
    path = urllib.parse.quote(urllib.parse.unquote(parts.path), safe="/")
    return urllib.parse.urlunsplit((parts.scheme, parts.netloc, path, parts.query, parts.fragment))


def get_env_creds():
    eo_key = (os.environ.get("EASYORDERS_API_KEY") or os.environ.get("EASYORDERS_RAW_KEY") or "").strip()
    vd_login = (os.environ.get("VENDOOR_LOGIN") or os.environ.get("VENDOOR_ACCOUNT_LOGIN") or "").strip()
    vd_pass = (os.environ.get("VENDOOR_PASSWORD") or os.environ.get("VENDOOR_ACCOUNT_PASSWORD") or "").strip()
    missing = []
    if not eo_key:
        missing.append("EASYORDERS_API_KEY")
    if not vd_login:
        missing.append("VENDOOR_LOGIN")
    if not vd_pass:
        missing.append("VENDOOR_PASSWORD")
    if missing:
        raise RuntimeError(f"Missing required environment variables: {', '.join(missing)}")
    return eo_key, vd_login, vd_pass


def eo_request(api_key, path, method="GET", payload=None, retries=4):
    url = f"{EASYORDERS_API}{path}"
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    backoffs = [3, 6, 12, 20]
    for attempt in range(retries + 1):
        time.sleep(EO_THROTTLE_SECONDS)
        req = urllib.request.Request(
            url,
            data=data,
            method=method,
            headers={
                "Api-Key": api_key,
                "Content-Type": "application/json",
                "Accept": "application/json",
                "User-Agent": USER_AGENT,
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=25) as resp:
                raw = resp.read().decode("utf-8")
                return resp.status, json.loads(raw) if raw else {}
        except urllib.error.HTTPError as e:
            if e.code in (429, 502, 503, 504) and attempt < retries:
                wait = backoffs[min(attempt, len(backoffs) - 1)]
                print(f"  [RETRY] EasyOrders {method} {path} HTTP {e.code}, waiting {wait}s...")
                time.sleep(wait)
                continue
            raise


def vendoor_login(login, password):
    cj = http.cookiejar.CookieJar()
    opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
    opener.addheaders = [("User-Agent", USER_AGENT)]

    login_html = opener.open(f"{VENDOOR_BASE}/login", timeout=25).read().decode("utf-8", "ignore")
    tok_match = re.search(r'name="_token"\s+value="([^"]+)"', login_html)
    if not tok_match:
        raise RuntimeError("Could not find CSRF token on Vendoor login page")

    body = urllib.parse.urlencode(
        {"_token": tok_match.group(1), "name": login, "password": password}
    ).encode("utf-8")
    req = urllib.request.Request(
        f"{VENDOOR_BASE}/affiliates-login",
        data=body,
        method="POST",
        headers={
            "Content-Type": "application/x-www-form-urlencoded",
            "Referer": f"{VENDOOR_BASE}/login",
            "Origin": VENDOOR_BASE,
        },
    )
    resp = opener.open(req, timeout=25)
    resp.read()
    final_url = resp.geturl()
    if "/login" in final_url:
        raise RuntimeError("Vendoor login failed (invalid credentials or redirected back to /login)")
    return opener


def parse_vendoor_stock_table(page_html):
    """Parse Vendoor's product stock matrix into {color: {size: qty}}, title, and simple total."""
    title_match = re.search(r'<td[^>]*class="[^"]*barcode-cell[^"]*"[^>]*title="([^"]*)"', page_html, re.I)
    title = html_lib.unescape(title_match.group(1)).strip() if title_match else ""
    if not title:
        h1_match = re.search(r"<h1[^>]*>(.*?)</h1>", page_html, re.S | re.I)
        title = strip_tags(h1_match.group(1)) if h1_match else ""

    tables = re.findall(r"<table[^>]*>.*?</table>", page_html, re.S | re.I)
    target_table = None
    for tbl in tables:
        if any(k in tbl for k in ("color-row", "product-name-th", "المقاسات", "الألوان")):
            target_table = tbl
            break

    if not target_table:
        return {"title": title, "matrix": {}, "colors": [], "sizes": [], "total": None}

    rows = re.findall(r"<tr[^>]*>.*?</tr>", target_table, re.S | re.I)
    sizes = []
    matrix = {}
    colors = []
    total = None

    for row in rows:
        ths = [strip_tags(c) for c in re.findall(r"<th[^>]*>(.*?)</th>", row, re.S | re.I)]
        if ths:
            candidate_sizes = [h for h in ths if h and norm_ar(h) not in {norm_ar(w) for w in HEADER_STOPWORDS}]
            if candidate_sizes and not sizes:
                sizes = candidate_sizes
            continue

        tds_raw = re.findall(r"<td[^>]*>(.*?)</td>", row, re.S | re.I)
        if not tds_raw:
            continue
        tds = [strip_tags(c) for c in tds_raw]
        first = tds[0] if tds else ""
        first_norm = norm_ar(first)

        if "الاجمالي" in first_norm or first_norm == "اجمالي":
            if len(tds) >= 2:
                total = parse_int(tds[-1])
            continue

        if "barcode-cell" in row and not title:
            title = first
            continue

        if "color-row" in row or (sizes and len(tds) >= len(sizes) + 1):
            color_name = first
            # Prefer explicit title attribute on color-name cell if present
            cm = re.search(r'<td[^>]*class="[^"]*color-name[^"]*"[^>]*title="([^"]*)"', row, re.I)
            if cm and cm.group(1).strip():
                color_name = html_lib.unescape(cm.group(1)).strip()
            if not color_name or norm_ar(color_name) == norm_ar(title):
                continue
            qty_cells = tds[1 : 1 + len(sizes)]
            if len(qty_cells) == len(sizes):
                colors.append(color_name)
                matrix[color_name] = {sizes[i]: parse_int(qty_cells[i]) for i in range(len(sizes))}

    # Fallback: single-row / simple product without color-row matrix
    if not matrix and total is None:
        for row in rows:
            tds = [strip_tags(c) for c in re.findall(r"<td[^>]*>(.*?)</td>", row, re.S | re.I)]
            nums = [parse_int(x) for x in tds if re.fullmatch(r"\d+", x.strip())]
            if nums:
                total = nums[-1]

    if total is None and matrix:
        total = sum(q for row_map in matrix.values() for q in row_map.values())

    return {"title": title, "matrix": matrix, "colors": colors, "sizes": sizes, "total": total}


def extract_lookup_codes(product):
    raw_codes = []
    for key in ("taager_code", "sku"):
        val = str(product.get(key) or "").strip()
        if val and val not in raw_codes:
            raw_codes.append(val)
    primary = []
    for code in raw_codes:
        if code not in primary:
            primary.append(code)
        compact = re.sub(r"\s+", "", code)
        if compact and compact not in primary:
            primary.append(compact)
    fallback = []
    slug = str(product.get("slug") or "")
    wh_match = re.search(r"mkhzn-?([a-z]?\d+[a-z]?)", slug, re.I)
    if wh_match:
        wh_code = wh_match.group(1).upper()
        for q in (wh_code, f"مخزن {wh_code}"):
            if q not in primary and q not in fallback:
                fallback.append(q)
    return raw_codes, (primary, fallback)


def score_candidate(product, raw_codes, parsed):
    title = parsed["title"]
    title_compact = norm_ar(title)
    score = 0

    slug = str(product.get("slug") or "")
    wh_match = re.search(r"mkhzn-?([a-z]?\d+[a-z]?)", slug, re.I)
    if wh_match:
        wh_num = wh_match.group(1)
        if re.search(rf"(?:مخزن\s*)?{re.escape(wh_num)}(?![a-z0-9])", title, re.I):
            score += 100

    for code in raw_codes:
        if norm_ar(code) and norm_ar(code) in title_compact:
            score += 200

    eo_colors = set()
    eo_sizes = set()
    for v in product.get("variations") or []:
        v_type = v.get("type")
        for p in v.get("props") or []:
            nm = norm_ar(p.get("name"))
            if not nm:
                continue
            if v_type == "color":
                eo_colors.add(nm)
            else:
                eo_sizes.add(nm)

    vd_colors = {norm_ar(c) for c in parsed["colors"]}
    vd_sizes = {norm_ar(s) for s in parsed["sizes"]}
    score += 10 * len(eo_colors & vd_colors)
    score += 10 * len(eo_sizes & vd_sizes)
    if eo_colors and eo_colors == vd_colors:
        score += 35
    if eo_sizes and eo_sizes == vd_sizes:
        score += 35
    score -= 4 * len(vd_colors - eo_colors)
    score -= 4 * len(vd_sizes - eo_sizes)

    # Match Arabic/Latin words from product name against Vendoor title
    for w in re.findall(r"[\u0600-\u06FFa-zA-Z0-9]{3,}", str(product.get("name") or "")):
        nw = norm_ar(w)
        if nw and nw in title_compact:
            score += 15
    if "yakh" in slug.lower() and norm_ar("ياقه") in title_compact:
        score += 30
    return score


def resolve_vendoor_product(opener, product):
    raw_codes, (primary_queries, fallback_queries) = extract_lookup_codes(product)
    if not primary_queries and not fallback_queries:
        return None, None, "no sku/taager_code"

    def search_queries(qlist):
        found = {}
        for q in qlist:
            search_url = f"{VENDOOR_BASE}/products?{urllib.parse.urlencode({'search': q})}"
            page = opener.open(search_url, timeout=25).read().decode("utf-8", "ignore")
            for m in re.finditer(r'href="([^"]*/product/(\d+)[^"]*)"', page):
                link, vid = m.group(1), m.group(2)
                if vid not in found:
                    found[vid] = safe_url(link)
        return found

    seen_ids = search_queries(primary_queries)
    if not seen_ids and fallback_queries:
        seen_ids = search_queries(fallback_queries)

    if not seen_ids:
        return None, None, f"no Vendoor match for {primary_queries + fallback_queries}"

    best = (0, None, None)
    for vid, url in list(seen_ids.items())[:20]:
        detail_html = opener.open(url, timeout=25).read().decode("utf-8", "ignore")
        parsed = parse_vendoor_stock_table(detail_html)
        sc = score_candidate(product, raw_codes, parsed)
        if sc > best[0]:
            best = (sc, vid, parsed)

    if best[0] <= 0 or best[1] is None:
        return None, None, f"candidates found {list(seen_ids.keys())} but score=0"
    return best[1], best[2], None


def lookup_variant_qty(parsed, variant):
    matrix = parsed["matrix"]
    props = variant.get("variation_props") or []
    if not matrix:
        if not props and parsed["total"] is not None:
            return parsed["total"]
        return None

    # Build normalized matrix lookups
    color_map = {c.strip(): c for c in matrix.keys()}
    color_norm = {norm_ar(c): c for c in matrix.keys()}
    size_norm_per_color = {
        c: {norm_ar(s): s for s in smap.keys()} for c, smap in matrix.items()
    }

    prop_vals = [str(p.get("variation_prop") or "").strip() for p in props if p.get("variation_prop")]
    matched_color = None
    matched_size = None

    for val in prop_vals:
        if val in color_map:
            matched_color = color_map[val]
            break
    if matched_color is None:
        for val in prop_vals:
            if norm_ar(val) in color_norm:
                matched_color = color_norm[norm_ar(val)]
                break

    if matched_color is None:
        return None

    # Find matching size among remaining prop values
    smap = matrix[matched_color]
    for val in prop_vals:
        if val in smap:
            matched_size = val
            break
    if matched_size is None:
        sn = size_norm_per_color[matched_color]
        for val in prop_vals:
            nv = norm_ar(val)
            if nv in sn:
                matched_size = sn[nv]
                break

    if matched_size is None:
        return None
    return smap[matched_size]


def sanitize_full_product(product, updated_variants, new_total):
    payload = dict(product)
    for ro in ("store_id", "created_at", "updated_at"):
        payload.pop(ro, None)
    payload["variants"] = updated_variants
    payload["quantity"] = new_total
    return payload


def send_owner_whatsapp(alerts):
    """Send owner-only WhatsApp stock alerts via Green-API (or CallMeBot fallback)."""
    if not alerts:
        return
    owner = re.sub(r"[^\d]", "", os.environ.get("OWNER_WHATSAPP") or "")
    green_id = (os.environ.get("GREENAPI_ID") or "").strip()
    green_token = (os.environ.get("GREENAPI_TOKEN") or "").strip()
    callmebot_key = (os.environ.get("CALLMEBOT_APIKEY") or "").strip()

    if not owner or (not (green_id and green_token) and not callmebot_key):
        print("[INFO] WhatsApp alert skipped (OWNER_WHATSAPP / provider secret not configured yet)")
        return

    msg = "📦 تنبيه مخزون STIKY (فيندور ← إيزي أوردر)\n" + "\n".join(alerts)
    try:
        if green_id and green_token:
            url = f"https://api.green-api.com/waInstance{green_id}/sendMessage/{green_token}"
            data = json.dumps({"chatId": f"{owner}@c.us", "message": msg}).encode("utf-8")
            req = urllib.request.Request(
                url,
                data=data,
                method="POST",
                headers={"Content-Type": "application/json", "User-Agent": USER_AGENT},
            )
            with urllib.request.urlopen(req, timeout=20) as resp:
                resp.read()
                print(f"[OK] Owner WhatsApp alert sent via Green-API (HTTP {resp.status})")
        elif callmebot_key:
            qs = urllib.parse.urlencode({"phone": owner, "text": msg, "apikey": callmebot_key})
            url = f"https://api.callmebot.com/whatsapp.php?{qs}"
            req = urllib.request.Request(url, method="GET", headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=20) as resp:
                resp.read()
                print(f"[OK] Owner WhatsApp alert sent via CallMeBot (HTTP {resp.status})")
    except Exception as e:
        print(f"[WARN] Owner WhatsApp alert failed (sync unaffected): {e}")


def sync_product(api_key, opener, summary_prod, dry_run=False, force_refresh=False):
    pid = summary_prod["id"]
    _, product = eo_request(api_key, f"/products/{pid}")
    name = product.get("name") or pid
    vid, parsed, err = resolve_vendoor_product(opener, product)
    if err:
        print(f"[SKIP] {name} ({pid}): {err}")
        return 0, 0, False, []

    variants = product.get("variants") or []
    old_total = sum(int(v.get("quantity") or 0) for v in variants) if variants else int(product.get("quantity") or 0)

    changes = []
    alerts = []
    unmatched = []
    new_variants_copy = [dict(v) for v in variants]

    if variants:
        for idx, v in enumerate(variants):
            new_qty = lookup_variant_qty(parsed, v)
            label = " / ".join(str(p.get("variation_prop") or "") for p in (v.get("variation_props") or []))
            if new_qty is None:
                unmatched.append(label or v.get("id"))
                continue
            old_qty = int(v.get("quantity") or 0)
            if old_qty != new_qty:
                changes.append((idx, v, label, old_qty, new_qty))
                new_variants_copy[idx]["quantity"] = new_qty
                if old_qty > 0 and new_qty == 0:
                    alerts.append(f"🔴 نفد: {name} ({label})")
                elif old_qty > 2 and 1 <= new_qty <= 2:
                    alerts.append(f"🟠 قرب يخلص: {name} ({label}) — باقي {new_qty}")
        new_total = sum(int(v.get("quantity") or 0) for v in new_variants_copy)
    else:
        if parsed["total"] is not None and int(product.get("quantity") or 0) != parsed["total"]:
            changes.append((-1, None, "simple", int(product.get("quantity") or 0), parsed["total"]))
            new_total = parsed["total"]
        else:
            new_total = old_total

    if old_total >= 10 and new_total < 10:
        alerts.append(f"⚠️ مخزون منخفض: {name} — الإجمالي {new_total} قطعة فقط")

    print(f"\n=== {name} | Vendoor #{vid} ({parsed['title']}) ===")
    if unmatched:
        print(f"  [WARN] Unmatched variants (left untouched): {unmatched}")
    if not changes and int(product.get("quantity") or 0) == new_total and not force_refresh:
        print(f"  [OK] Already in sync (total: {new_total})")
        return 1, 0, False, []

    for _, _, label, old_q, new_q in changes:
        print(f"  [DIFF] {label}: {old_q} -> {new_q}")
    print(f"  [TOTAL] {old_total} -> {new_total}" + (" (force_refresh)" if (force_refresh and not changes) else ""))

    if dry_run:
        return 1, len(changes), False, alerts

    # Use 1 full-product-preserving PATCH per product so EasyOrders immediately
    # invalidates its Next.js SSR/CDN cache and we avoid HTTP 429 bursts.
    payload = sanitize_full_product(product, new_variants_copy, new_total)
    eo_request(api_key, f"/products/{pid}", method="PATCH", payload=payload)
    print(f"  [UPDATED full-product safe PATCH + SSR cache refreshed] total -> {new_total}")

    return 1, len(changes), False, alerts


def main():
    dry_run = "--dry-run" in sys.argv[1:]
    force_refresh = "--force-refresh" in sys.argv[1:]
    print(f"STIKY Vendoor -> EasyOrders stock sync (dry_run={dry_run}, force_refresh={force_refresh})")
    eo_key, vd_login, vd_pass = get_env_creds()

    opener = vendoor_login(vd_login, vd_pass)
    print("[OK] Logged in to Vendoor")

    _, products = eo_request(eo_key, "/products")
    if isinstance(products, dict):
        products = products.get("data") or []
    print(f"[OK] Loaded {len(products)} EasyOrders products")

    checked = 0
    updated = 0
    errors = 0
    all_alerts = []
    for prod in products:
        try:
            c, u, has_err, prod_alerts = sync_product(eo_key, opener, prod, dry_run=dry_run, force_refresh=force_refresh)
            checked += c
            updated += u
            if has_err:
                errors += 1
            all_alerts.extend(prod_alerts)
        except Exception as e:
            errors += 1
            print(f"[ERROR] {prod.get('name') or prod.get('id')}: {e}")

    if all_alerts:
        print(f"\n[ALERTS] {len(all_alerts)} owner alert(s) triggered:")
        for a in all_alerts:
            print("  " + a)
        if not dry_run:
            send_owner_whatsapp(all_alerts)

    print(f"\nSUMMARY: products_checked={checked}, variants_updated={updated}, errors={errors}, alerts={len(all_alerts)}")
    if errors > 0:
        sys.exit(1)


if __name__ == "__main__":
    main()
