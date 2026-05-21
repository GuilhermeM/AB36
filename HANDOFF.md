# AB036 — Developer Handoff

**Test:** GE|HP|AB036 — Best Sellers + Category Tabs/Circles Hero
**Site:** gearelevation.com (homepage only)
**Platform:** Varify.io
**Owner:** Gabriel
**File to ship:** `variant.js` (single self-contained IIFE)

---

## 1. What you're shipping

A single self-contained IIFE that replaces the homepage hero with a new layout. No build step, no external dependencies, no theme file edits.

**Layout summary:**

- **Desktop / tablet (>768px):** full-width category tab bar (`All` + 6 collections), then hero text + Shop Now / trust badge, then 6 best-seller product cards (6-up on desktop, 3-up on tablet), then a right-aligned "See all →" link.
- **Mobile (≤768px):** 6 circular category icons (snap-scroll), then hero stacked vertically with full-width Shop Now, then product cards in a horizontal snap-scroll, then "See all →".

The original `.eg-best-sellers-section-qatc` section is hidden via `body.ab036-active` to avoid duplicate content (the variant hoists the same 6 products into the hero).

---

## 2. How to deploy

1. Open the Varify.io experiment for **AB036** → variant code editor.
2. Paste the full contents of `variant.js` (root of this repo).
3. Save. No config, no flags, no env vars.
4. Preview via Varify's preview link or `?varify_preview=…` URL.

That's it. The IIFE handles:

- Finding the hero anchor (`.c_section_hero_wrapper.EG-AB021`, with `.c_section_hero_wrapper` as fallback).
- Injecting a single scoped `<style id="ab036-styles">` block (every rule prefixed with `.ab036-v1`).
- Replacing the hero contents and adding `body.ab036-active` to hide the duplicate section.
- Idempotency (re-running the IIFE in the console is a no-op via a `data-ab036Mounted` flag on the host).
- A `MutationObserver` fallback if the hero isn't in the DOM at script-eval time (10s safety disconnect).

---

## 3. Assets

All 6 category icons live on a public GitHub repo, served via jsDelivr CDN:

- Repo: `https://github.com/GuilhermeM/gearelevation-ab-assets`
- Base URL: `https://cdn.jsdelivr.net/gh/GuilhermeM/gearelevation-ab-assets@main/ab036`
- Files: `icon-pet-supplies.png`, `icon-home-kitchen.png`, `icon-toys-games.png`, `icon-cars-accessorize.png`, `icon-art-craft.png`, `icon-mobile-accessories.png`

jsDelivr caches at the edge with a 7-day TTL. To force-bust before then, swap `@main` for a commit SHA in `CDN_BASE`.

Product images and PDP URLs are hardcoded in the `PRODUCTS` array, pointing at real Shopify CDN URLs already in use elsewhere on the site.

---

## 4. QA checklist

### Desktop / tablet (>768px)
- Original H1, rewards card, and 6-tile category grid are gone.
- Tab bar shows 7 cells: `All` (active, underlined `#23282B`) + 6 categories. The 6 non-active tabs link to the correct collection URLs.
- Circles row is **not** rendered (tab bar replaces it on desktop/tablet).
- "Simple Gear for Better Days" H1 (50/62, `#354C5E`, -1px tracking) + subhead render correctly.
- Shop Now button is yellow gradient with a right-side chevron `›`, links to `/collections/all`.
- Trust badge "Trusted by 100,000+ customers" sits below Shop Now with a 3-disc avatar cluster on the left.
- 6 product cards render in a 6-up grid on desktop / 3-up on tablet. Prices match spec. "View product" CTA → correct PDP.
- `.eg-best-sellers-section-qatc` is hidden (not visible anywhere on the page).

### Mobile (≤768px)
- Tab bar is hidden.
- 6 category circles render in a horizontal snap-scroll row (no visible scrollbar), 72×72 with the 2.16px `#FFBB08` ring flush against the image.
- Hero text stacks above CTA, Shop Now is full-width.
- Product cards scroll horizontally with snap, ~160px wide.
- See-all link sits right-aligned with 16px gutter.

### Cross-cutting
- No `ab036`-prefixed console errors. (Sandboxed-iframe `addEventListener` warnings and TikTok pixel `content_id` warnings in the Varify preview frame are unrelated to this variant.)
- No layout shift after the original hero is removed.
- Theme JS still works: header dropdowns, search, cart drawer, footer — none broken.
- Re-running the IIFE in DevTools console is a no-op.

---

## 5. Rollback

If anything goes wrong in production, kill the Varify variant. To verify locally:

```js
document.getElementById('ab036-styles').remove();
document.body.classList.remove('ab036-active');
location.reload();
```

The control restores fully — no theme files were touched.

---

## 6. Known design decisions (so you don't reverse them)

- **Stars** are unicode `★★★★★` in `#FFC700`, not Loox SVG. The Loox sprite isn't guaranteed available at hero render time and the Figma preview shows 5 full stars anyway.
- **No "% OFF" discount badge.** The Figma preview doesn't show one. Don't render it unless Gabriel asks.
- **Card CTA is "View product"** — not "See product", not "Add to cart". No cart API integration; cards are pure links to the PDP.
- **Avatars in the trust cluster are solid color discs**, not photos. Safe placeholder — no third-party avatar service is called. To swap in real photos: upload 3 cropped headshots to the jsDelivr repo and replace `.a1/.a2/.a3 { background: <color>; }` with `background: url(...) center/cover;`.
- **Shop Now goes to `/collections/all`**, intentionally different from the control's `/collections/tech-electronics`. The variant's value prop is "browse the whole catalog".
- **Tab bar (desktop/tablet) and circles (mobile) are mutually exclusive.** Don't show both on the same viewport — they're the same data, would read as duplicates.
- **Tablet breakpoint (769–1024px) drops products to 3-up** so cards don't get cramped at iPad width. Tabs stay visible there; circles stay hidden.

---

## 7. Out of scope

- No URL-based control variant — Varify handles the traffic split.
- No analytics events from the IIFE — Varify tracks impressions/conversions; we measure CR via Shopify analytics.
- No real Shopify `/cart/add.js` integration. Product cards are PDP links only.
- No swap of the navbar, announcement bar, footer, or any section outside `.c_section_hero_wrapper`.
- No theme file edits. Everything is runtime DOM injection.
- No new fonts. The IIFE assumes `Assistant` is already loaded by the theme; falls back to system fonts if not.

---

## 8. If you need to change something

| Change | Where |
|---|---|
| Swap a product | `PRODUCTS` array near the top of `variant.js` |
| Swap a category URL | `CATEGORIES` array (drives both the tab bar and the mobile circles) |
| Swap a category icon | Push the new PNG to the GitHub repo at the same path. To skip the 7-day jsDelivr cache, pin `CDN_BASE` to a commit SHA. |
| Change Shop Now destination | `SHOP_NOW_URL` constant |
| Change the avatar discs to real photos | See §6 above |
| Rename "View product" | `cta.textContent = '…'` inside `buildCard()` |
| Tweak any color, padding, font size | The `CSS` template literal — every rule is scoped under `.ab036-v1` |

Full spec with rationale, Figma references, and content data: `documentation.md` in this repo.
