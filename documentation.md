# GE|HP|AB036 — Best Sellers + Category Tabs/Circles Hero (Varify.io IIFE)

**Target site:** gearelevation.com — homepage only
**A/B platform:** Varify.io (paste IIFE into the variant code editor)
**Scope:** Front-end DOM mutation only (no server, no URL control)
**Devices:** Desktop + Mobile (single responsive build)
**Status:** Implemented in `variant.js` — paste-ready.

---

## 1. Goal

Replace the entire existing homepage hero block with a new layout that prioritizes (a) immediate category navigation via circular icons and (b) social-proof-driven best-seller product cards above the fold. Matches the Figma preview exactly (see `preview-desktop.pdf` and `preview-mobile.pdf`).

See `hypothesis.md` for the rationale and KPIs (Add-to-cart, Final CR, Bounce rate).

---

## 2. What the developer will deliver

A **single self-contained IIFE** (one `.js` file, no build step, no external deps) that:

1. Waits for the existing hero to mount in the DOM.
2. Removes / hides the original hero content.
3. Injects the new variant markup + scoped CSS.
4. Is idempotent (won't double-inject if Varify re-runs it on SPA-style navigation).
5. Is safe to paste directly into the Varify.io variant editor (browser-console-style execution).

No URL-based control is needed — Varify handles traffic split. The control = the untouched original page.

---

## 3. Target DOM anchor (the area to replace)

The original hero lives inside this exact element on the homepage:

```
#shopify-section-template--20358446317766__dv_hero_qeLVMK
  └── .c_section_hero_wrapper.EG-AB021
       ├── .c_hero_top_wrapper
       │    ├── .c_hero_top_left      (H1, subhead, Shop Now, trust badge)
       │    └── .c_hero_top_right     (.eg-rewards-card — Rewards Program)
       └── .c_hero_bottom_grid        (existing 6-tile category image grid)
```

See `current-local-page.html` for the full source.

**Action:** the entire content of `.c_section_hero_wrapper.EG-AB021` must be replaced with the variant markup. Keep the outer `.shopify-section` wrapper untouched so we don't break sibling sections / theme JS.

**Also hide the duplicate "Shop Best-Sellers" section.** The same 6 products already render lower on the page inside `.eg-best-sellers-section-qatc`. The variant must hide that section to avoid duplicate content. Do this via the scoped stylesheet:

```css
/* Hide the original best-sellers section since the variant hoists it into the hero. */
body.ab036-active .eg-best-sellers-section-qatc { display: none !important; }
```

…and add `document.body.classList.add('ab036-active')` inside `mount()`. Using a body class (not direct `.style.display`) keeps the change reversible by removing the class, and avoids fighting any theme JS that might re-show the section.

Use a defensive selector chain — the section ID contains theme-generated hashes that may differ between environments. Preferred selector:

```js
document.querySelector('.c_section_hero_wrapper.EG-AB021')
```

with a fallback to `.c_section_hero_wrapper`.

---

## 4. Variant layout — what's on screen

The category navigation differs by viewport (Figma `preview-desktop.pdf` vs `preview-mobile.pdf`):

- **Desktop / tablet (>768px):** full-width **tab bar** (7 cells: `All` + the 6 categories), no circles row.
- **Mobile (≤768px):** **circles row** (6 circular icons, horizontal snap-scroll), no tab bar.

Both views never render both at once — the tab bar and circles each toggle via media queries, never via JS conditionals. This keeps a single DOM that's the same on every device and a single source of truth for the category list.

Vertical order, top to bottom:

1. **Category navigation**
   - Desktop/tablet: full-width tab bar. `All` is the active tab (no link, just an underlined state — color `#23282B`, 2px bottom border). The other 6 are anchors → category collection URLs. Inactive tab color `rgba(35,40,43,0.7)`, dividers `#E5E7EB`. Source: Figma "Frame 2173".
   - Mobile: 6 circular icons, 72×72px, 2.16px solid `#FFBB08` ring, no inner padding (image flush against ring), label below in `#354C5E`/14px/600. Horizontal snap-scroll with hidden scrollbar.
2. **Hero text + CTA row** — left: H1 "Simple Gear for Better Days" + subhead "Thoughtfully designed tools to make life easier, calmer, and more you." Right: yellow gradient "Shop Now" button (with right-side chevron `›`) on top, trust badge below ("Trusted by 100,000+ customers" prefixed by a 3-avatar overlapping cluster). On mobile: stacked vertically, full-width Shop Now button.
3. **Best-sellers carousel/grid** — 6 product cards. Desktop: 6-up grid. Tablet (769–1024px): 3-up grid. Mobile: horizontal snap-scroll, ~160px cards. Each card: product image (1:1, light-grey background), star row `★★★★★ (count)`, 2-line clamped title, strikethrough compare price + bold sale price, full-width yellow "View product" CTA → PDP.
4. **"See all →" link** — right-aligned link below the carousel → `/collections/all`.

**Removed entirely from the original hero:**
- Original H1/subhead block (re-created in step 2)
- Original Shop Now button (re-created in step 2)
- Original trust badge (re-created in step 2)
- `.eg-rewards-card` (Rewards Program) — **not present in variant**
- Original `.c_hero_bottom_grid` 6-tile category image grid — **replaced**

**Also hidden** (via `body.ab036-active`): `.eg-best-sellers-section-qatc` — the duplicate best-sellers section lower on the page. The variant hoists the same 6 products into the hero, so leaving the original visible would duplicate content.

---

## 5. Content data (hardcode these into the script)

### 5.1 Categories (6 items, in this order — power both the tab bar and the mobile circles)

Image files are in this folder, named exactly as below. They must be uploaded to a public GitHub repo and the script must reference them via `https://cdn.jsdelivr.net/gh/<user>/<repo>@main/<filename>` (jsDelivr is faster and CORS-friendly vs raw.githubusercontent.com).

| # | Label              | Image file                       | Link (collection URL)                                       |
|---|--------------------|----------------------------------|-------------------------------------------------------------|
| 1 | Pet Supplies       | `icon-pet-supplies.png`          | https://www.gearelevation.com/collections/pet-supplies      |
| 2 | Home & Kitchen     | `icon-home-kitchen.png`          | https://www.gearelevation.com/collections/home-kitchen      |
| 3 | Toys & Games       | `icon-toys-games.png`            | https://www.gearelevation.com/collections/toys-games        |
| 4 | Cars Accessorize   | `icon-cars-accessorize.png`      | https://www.gearelevation.com/collections/automotive-new    |
| 5 | Art & Crafts       | `icon-art-craft.png`             | https://www.gearelevation.com/collections/art-crafts        |
| 6 | Mobile Accessories | `icon-mobile-accessories.png`    | https://www.gearelevation.com/collections/mobile-phone-accessories |

> **Hosting decision (live):** GitHub + jsDelivr CDN. Repo already created and populated:
>
> - Repo: https://github.com/GuilhermeM/gearelevation-ab-assets (public)
> - Path: `/ab036/`
> - **`CDN_BASE = 'https://cdn.jsdelivr.net/gh/GuilhermeM/gearelevation-ab-assets@main/ab036'`**
> - Full URLs (verified HTTP/2 200, CORS open):
>   - `${CDN_BASE}/icon-pet-supplies.png`
>   - `${CDN_BASE}/icon-home-kitchen.png`
>   - `${CDN_BASE}/icon-toys-games.png`
>   - `${CDN_BASE}/icon-cars-accessorize.png`
>   - `${CDN_BASE}/icon-art-craft.png`
>   - `${CDN_BASE}/icon-mobile-accessories.png`
>
> jsDelivr is cached at the edge with a 7-day TTL. If you replace an icon, pin to a commit SHA (`@<sha>`) instead of `@main` to bust the cache, or wait up to 7 days for natural expiration.

### 5.2 Best-seller products (6 cards, in this order)

All 6 are real products extracted from the existing `.eg-best-sellers-section-qatc` section already on the homepage (currently rendered lower on the page). The variant hoists them into the hero. **The visual preview from Figma showed illustrative products; use these real ones instead — they match the existing "Shop Best-Sellers" carousel.**

> **Source-of-truth markup note:** because this exact data already exists on the homepage, the developer has **two implementation options**:
>
> 1. **Hardcode the `PRODUCTS` array** below (simplest, snapshot-frozen, no DOM dependency). **Recommended.**
> 2. **Read-and-rehydrate from the live `.eg-best-sellers-section-qatc`** at runtime (always in sync with Shopify, but adds a DOM dependency and timing risk).
>
> Go with option 1 for stability across the A/B test window. If the existing best-sellers carousel is left on the page (see §3 note), no extra DOM cleanup is needed.

```js
const PRODUCTS = [
  {
    image: 'https://www.gearelevation.com/cdn/shop/files/bc20d023-4142-4413-8be2-ec20d2469c03_31c2419f-b35d-4d90-8d99-dd75d854e533_994x994.jpg?v=1752023055',
    title: 'HD 5G Triple Camera Drone',
    reviews: 19,
    comparePrice: '$349.99', price: '$254.99', discount: '27% OFF',
    url: '/products/hd-5g-drone-triple-camera-obstacle-avoidance-long-range1741652080685',
  },
  {
    image: 'https://www.gearelevation.com/cdn/shop/products/winter-thermal-gloves-waterproof-touchscreen-design-147898_640x640.jpg?v=1641243646',
    title: 'Winter Thermal Gloves',
    reviews: 324,
    comparePrice: '$41.99', price: '$15.99', discount: '62% OFF',
    url: '/products/winter-thermal-gloves-waterproof-touchscreen-design',
  },
  {
    image: 'https://www.gearelevation.com/cdn/shop/products/burning-blue-high-power-tactical-laser-torch-798572_1400x1400.jpg?v=1697177023',
    title: 'Blue High-Power Tactical Laser Torch',
    reviews: 392,
    comparePrice: '$224.99', price: '$59.99', discount: '73% OFF',
    url: '/products/burning-blue-high-power-tactical-laser-torch-military-grade-flashlights',
  },
  {
    image: 'https://www.gearelevation.com/cdn/shop/products/advanced-leather-repair-gel-583915_640x640.jpg?v=1632245370',
    title: 'Advanced Leather Repair Gel',
    reviews: 338,
    comparePrice: '$59.99', price: '$19.99', discount: '67% OFF',
    url: '/products/advanced-leather-repair-gel',
  },
  {
    image: 'https://www.gearelevation.com/cdn/shop/files/angel-wings-halloween-party-decoration-dress-up-cosplay-stage-performance-costume-props-995367_798x798.jpg?v=1725503424',
    title: 'Realistic Angel Wings Costume',
    reviews: 66,
    comparePrice: '$29.99', price: '$14.99', discount: '50% OFF',
    url: '/products/angel-wings-halloween-party-decoration-dress-up-cosplay-stage-performance-costume-props',
  },
  {
    image: 'https://www.gearelevation.com/cdn/shop/products/movable-jaw-realistic-full-head-skull-mask-human-skeleton-mask-for-halloween-party-297789_798x798.jpg?v=1696460509',
    title: 'Movable Jaw Realistic Full Head Skull Mask',
    reviews: 207,
    comparePrice: '$53.99', price: '$25.99', discount: '52% OFF',
    url: '/products/movable-jaw-realistic-full-head-skull-mask-human-skeleton-mask-for-halloween-party',
  },
];
```

**Rating stars:** rendered as solid unicode `★★★★★` in `#FFC700` followed by `(count)`. Chosen for zero-dep simplicity — the Loox `<use href="#looxicons-rating-icon">` sprite isn't guaranteed available at hero render time, and the Figma preview shows 5 full stars anyway.

**Discount badge:** the Figma preview does NOT show a "% OFF" badge. The `discount` field was removed from `PRODUCTS` — re-add only if Gabriel explicitly asks. Card composition: stars + `(reviews)` + title (2-line clamp) + strikethrough compare price + bold sale price + full-width "View product" button.

### 5.3 CTAs

- Hero "Shop Now" button → `/collections/all` (confirmed; intentionally different from the control's `/collections/tech-electronics` because the variant's value prop is "browse the whole catalog", not a single category). Includes a right-side chevron `›` rendered as a CSS pseudo-element (rotated border).
- Each product card "View product" button → its `url` field (PDP). **Important:** label is "View product", NOT "Add to cart" and NOT "See product". No cart API integration; cards are pure links to the PDP.
- "See all →" link → `/collections/all`.
- Tab bar (`All` excluded): each non-active tab is an anchor to the same collection URL as the corresponding circle. `All` is rendered as a non-clickable `<span>` with the active style.

### 5.4 Trust avatars

The trust badge `[avatars]  Trusted by 100,000+ customers` uses a 3-disc overlapping cluster (24px circles, 1.5px white border, `-9px` overlap). Currently rendered as solid color discs (`#C6B79A`, `#7A5C46`, `#3C2F26`) for safety — no external avatar service is hit. **To swap in real photos:** upload 3 cropped headshots to the same jsDelivr repo (`/ab036/avatar-1.png` etc.), then replace the three `.a1/.a2/.a3 { background: <color>; }` rules with `background: url(...) center/cover;`.

---

## 6. Visual / styling spec

Use values from `style.css` (Figma export). The export is raw token soup with no selectors, so the developer must translate it into a scoped stylesheet. Key tokens:

### Typography
- Font family: `'Assistant', sans-serif` (already loaded by the theme — verify in DevTools; if missing, the system fallback is acceptable, do NOT add a Google Fonts `<link>` from the IIFE).
- H1: 50px / 62px line-height / weight 700 / color `#354C5E` / letter-spacing -1px. On mobile: ~36px.
- Subhead: 18px / 24px / weight 400 / color `#282828`.
- Card title: 14px / weight 600 / 2-line clamp (`-webkit-line-clamp:2`).
- Card price (sale): 16px / weight 700 / color `#1D1D1D`.
- Card compare price: 14px / weight 400 / strike-through / color `#7B7B7B`.

### Colors
- Primary text / heading: `#354C5E`
- Body text: `#1D1D1D` / `#282828`
- Yellow CTA gradient: `linear-gradient(360deg, #DEBB0A 0%, #FFD814 100%)`
- Yellow CTA shadow: `0px 1.48px 0px #B89B0B, 0px 2.22px 9.6px rgba(153,129,0,0.36)`
- Category circle ring: `#FFD814` (orange/yellow border, ~3px solid)
- Star color: `#FFC700` (or whatever the existing theme star color is)

### Layout
- Hero container max-width: 1440px, no root horizontal padding. Each row owns its own padding so the tab bar can sit flush full-width while the rest indents to 64px (24px on tablet, 16px on mobile).
- Tab bar: 43px tall, 1.5px `#E5E7EB` dividers between cells, single shared `border-bottom: 1.5px #E5E7EB`. Active tab swaps the bottom border to `2px #23282B` and bumps `margin-bottom: -1.5px` so the underline sits on the same baseline as the row.
- Category circles (mobile only): 72×72px, 100% border-radius, **2.16px solid `#FFBB08` ring, no inner padding** (image flush against ring per the Figma `border: 2.16px solid #FFBB08; border-radius: 72.36px` spec).
- Product card width: 6-up at desktop, 3-up at tablet (769–1024px), ~160px at mobile (horizontal snap-scroll).
- Product image aspect ratio: 1:1, `object-fit: cover`, white background, 1px subtle border.
- Shop Now button: 285×49px, border-radius 5.91px, yellow gradient + shadow as above, right chevron via `::after`.
- "View product" button: full-width inside card, 38px tall, same yellow gradient.
- Trust-row avatar discs: 24×24px, 1.5px white border, `margin-left:-9px` overlap.

### Responsive breakpoints
- Mobile (`<=768px`): tabs hidden, circles row visible (horizontal snap-scroll), hero stacks vertically, Shop Now full-width, products horizontal snap-scroll.
- Tablet (769–1024px): tabs visible, circles hidden, products drop to 3-up grid, hero H1 shrinks to 40/50.
- Desktop (`>1024px`): tabs visible, circles hidden, products 6-up.

### CSS scoping
**Critical:** every CSS rule the IIFE injects MUST be prefixed with a unique class (suggested: `.ab036-v1`). Inject the stylesheet via a single `<style id="ab036-styles">` tag appended to `<head>`. Do NOT touch global selectors, `body`, `html`, `*`, or any theme classes.

---

## 7. Script architecture

Single IIFE, structured roughly like this. The senior dev should treat this as the contract, not literal code — implement cleanly.

```js
(function () {
  'use strict';

  const VARIANT_ID = 'ab036-v1';
  if (document.getElementById('ab036-styles')) return; // idempotent guard

  const CDN_BASE = 'https://cdn.jsdelivr.net/gh/<owner>/gearelevation-ab-assets@main/ab036';

  const CATEGORIES = [ /* 6 items from §5.1 */ ];
  const PRODUCTS  = [ /* 6 items from §5.2 */ ];

  const CSS = `
    .${VARIANT_ID} { /* ...scoped styles... */ }
    /* ...all rules prefixed with .ab036-v1 */
  `;

  function buildMarkup() {
    // Build a single root <div class="ab036-v1"> containing
    // .ab036-categories, .ab036-hero-row, .ab036-products, .ab036-see-all
    // Return the root element (use document.createElement, NOT innerHTML on
    // a host node — innerHTML on a string is fine for building the subtree).
  }

  function mount() {
    const host = document.querySelector('.c_section_hero_wrapper.EG-AB021')
              || document.querySelector('.c_section_hero_wrapper');
    if (!host) return false;
    if (host.dataset.ab036Mounted === '1') return true; // idempotent
    host.dataset.ab036Mounted = '1';

    // Inject scoped stylesheet once.
    const style = document.createElement('style');
    style.id = 'ab036-styles';
    style.textContent = CSS;
    document.head.appendChild(style);

    // Replace host children with new root.
    host.innerHTML = '';
    host.appendChild(buildMarkup());
    return true;
  }

  // Try immediately; if hero hasn't rendered yet, observe DOM until it does.
  if (!mount()) {
    const obs = new MutationObserver(() => { if (mount()) obs.disconnect(); });
    obs.observe(document.documentElement, { childList: true, subtree: true });
    // Safety: stop observing after 10s to avoid leaks.
    setTimeout(() => obs.disconnect(), 10000);
  }
})();
```

### Why this shape
- **Idempotent** — Varify may re-execute on history changes; the `data-ab036Mounted` flag prevents double-render.
- **MutationObserver fallback** — the hero section is server-rendered Liquid so it's usually in the DOM at script-eval time, but Varify injection timing varies; the observer covers the race.
- **No external deps** — no jQuery, no fetch, no images outside CDN_BASE + hardcoded PDP URLs.
- **Scoped CSS** — single `<style>` tag, single root class. Easy to roll back (`document.getElementById('ab036-styles').remove()`).

---

## 8. QA checklist (the dev should self-verify before handing off)

Manual checks on a staging URL or on production with `?varify_preview=ab036` (or however Varify exposes preview):

**Desktop / tablet (>768px):**
- [ ] On homepage load, the original H1, rewards card, and 6-tile category grid are gone.
- [ ] Tab bar renders 7 cells in order: `All` (active, underlined black) + 6 categories. The 6 non-active tabs link to the correct collection URLs.
- [ ] Circles row is NOT rendered (tab bar replaces it on desktop/tablet).
- [ ] "Simple Gear for Better Days" H1 + subhead render with Figma typography.
- [ ] Shop Now button is yellow with a right-side chevron `›`, points to `/collections/all`.
- [ ] Trust badge "Trusted by 100,000+ customers" sits below Shop Now, with a 3-disc avatar cluster on the left.
- [ ] 6 product cards render in a 6-up grid (3-up at tablet width). Prices match spec. "View product" CTA links to the correct PDP.
- [ ] Original `.eg-best-sellers-section-qatc` is hidden (not visible anywhere on the page).

**Mobile (≤768px):**
- [ ] Tab bar is hidden.
- [ ] 6 category circles render in a horizontal snap-scroll row (no scrollbar visible), 72×72 with the 2.16px `#FFBB08` ring flush against the image.
- [ ] Hero text stacks above CTA, Shop Now is full-width.
- [ ] Product cards scroll horizontally with snap, ~160px wide.
- [ ] See-all link sits right-aligned with 16px gutter.

**Cross-cutting:**
- [ ] No console errors from `ab036`. (Sandboxed-iframe `addEventListener` warnings and TikTok pixel `content_id` warnings in the Varify preview frame are unrelated.)
- [ ] No layout shift after the original hero is removed.
- [ ] Theme JS still works: header dropdowns, search, cart drawer, footer — none are broken by the injection.
- [ ] Re-running the IIFE in DevTools console does NOT double-inject (the `data-ab036Mounted` flag short-circuits).
- [ ] Rollback test: `document.getElementById('ab036-styles').remove(); document.body.classList.remove('ab036-active'); location.reload()` restores the control fully.

---

## 9. Asset hosting — DONE

Already provisioned in this session. Nothing left to do here.

- Repo: https://github.com/GuilhermeM/gearelevation-ab-assets (public)
- All 6 icons pushed under `/ab036/`
- jsDelivr serves them with `HTTP/2 200` and `Access-Control-Allow-Origin: *` (verified)
- `CDN_BASE = 'https://cdn.jsdelivr.net/gh/GuilhermeM/gearelevation-ab-assets@main/ab036'`

If the icons need to change, push new versions to the same paths. To force-bust the jsDelivr cache before the 7-day TTL, swap `@main` for a commit SHA in the URL.

**Production hardening (post-win, optional):** re-upload icons to Shopify Admin > Content > Files and swap `CDN_BASE` for the `cdn.shopify.com` URL. One-line change.

---

## 10. Deliverables

1. ✅ A single `variant.js` file containing the IIFE — **shipped at repo root, paste-ready**.
2. ✅ No `// TODO` markers — all product image URLs, PDP URLs, and the CDN_BASE are filled in.
3. README — **not generated** (the spec asked for one; if needed for handoff to Varify, it's a 5-line gist: "paste `variant.js` into the Varify.io variant editor for AB036, no other config needed").

---

## 11. Out of scope (do NOT do)

- No URL-based control variant (Varify handles split).
- No A/A test setup, no analytics events (Varify tracks impressions/conversions on its own; we measure CR via Shopify analytics).
- No real Shopify `/cart/add.js` integration. Product cards are PDP links only.
- No swap of the navbar, announcement bar, footer, or any section outside `.c_section_hero_wrapper`.
- No theme file edits. Everything is runtime DOM injection.
- No new fonts, no Google Fonts request from inside the IIFE.

---

## 12. Open items to confirm before starting code

All resolved — the next session is unblocked.

- [x] ~~Final 6 product image URLs~~ — resolved in §5.2 (real Shopify CDN URLs).
- [x] ~~Final 6 PDP URLs~~ — resolved in §5.2.
- [x] ~~Duplicate best-sellers section handling~~ — hide `.eg-best-sellers-section-qatc` (see §3).
- [x] ~~Shop Now destination~~ — `/collections/all` (see §5.3).
- [x] ~~GitHub repo + CDN base~~ — `gearelevation-ab-assets` live, jsDelivr verified (see §9).

---

## 13. Implementation deltas vs. original spec

Tracking changes made during build so a future reviewer doesn't have to diff against git:

- **Tab bar added** (Figma "Frame 2173") — desktop/tablet category nav. The original spec said circles on every device; the previews actually show tabs on desktop, circles on mobile.
- **Circles row demoted to mobile-only** (`display:none` desktop, `display:flex` in `@media (max-width:768px)`).
- **Trust badge composition** — was originally "Trusted by 100,000+ customers" + nothing visual; now prefixed with a 3-disc overlapping avatar cluster per the preview. Discs are solid colors (no third-party avatar service); §5.4 explains the path to real photos.
- **Shop Now chevron** — added a right-side `›` via CSS `::after` (rotated border) to match the preview.
- **Card CTA label** — `View product` (not `See product`, not `Add to cart`).
- **Ring spec** — switched from `3px solid #FFD814` with inner padding to `2.16px solid #FFBB08` flush against the image, per the Figma `border: 2.16px solid #FFBB08` token.
- **Tablet breakpoint (769–1024px)** — 3-up product grid added so cards don't get cramped at iPad widths. Not in the original spec.
- **Root padding model** — root has no horizontal padding so the tab bar sits full-width flush; each inner row (`categories`, `hero-row`, `products`, `see-all-row`) owns its own 64px/24px/16px padding per breakpoint.
