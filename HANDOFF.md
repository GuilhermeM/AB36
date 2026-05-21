# AB036 — Developer Handoff (Architecture & Logic)

**Test:** GE|HP|AB036 — Best Sellers + Category Tabs/Circles Hero
**Site:** gearelevation.com (homepage only)
**Platform:** Varify.io
**Owner:** Gabriel
**File to ship:** `variant.js` (single self-contained IIFE)
**Companion docs:** `documentation.md` (full spec), `hypothesis.md` (rationale + KPIs)

---

## 1. Why this shape

The variant is a single self-contained IIFE that the A/B platform (Varify.io) pastes into the page at runtime. That constraint drove every architectural choice:

- **No build step, no bundler, no module system.** ES5-style `var` + `function`, no `let/const/arrow` — Varify's editor is a textarea, not a build pipeline.
- **No external dependencies.** No jQuery, no React, no Lit, no `fetch`. Everything is built with `document.createElement`. The only network calls are `<img>` requests for the 6 category icons and the 6 product photos.
- **No theme file edits.** All changes are runtime DOM mutation, scoped to a single hero anchor. The control restores fully by removing one `<style>` tag and one body class.
- **Idempotent.** Varify re-executes scripts on SPA-style history changes and during preview-mode toggles. Re-running the IIFE must never double-render.
- **Scoped CSS.** Every rule the IIFE injects is prefixed by `.ab036-v1` so it cannot leak into theme styles, sibling sections, or other Varify variants on the same page.

These five constraints — no build, no deps, no theme edits, idempotent, scoped — are the hidden contract. Anything you change should preserve all of them.

---

## 2. Mental model: a 3-phase script

The IIFE has three logical phases. Once you see them, the file reads top-to-bottom:

```
┌─────────────────────────────────────────────────────────────┐
│ PHASE 1 — DATA          (top of file)                       │
│   Constants:  VARIANT_ID, STYLE_ID, BODY_FLAG,              │
│               MOUNT_FLAG, CDN_BASE, SHOP_NOW_URL,           │
│               SEE_ALL_URL                                   │
│   Content:    CATEGORIES[6], PRODUCTS[6], TABS[7]           │
│   Styles:     CSS template literal (all rules prefixed      │
│               with .ab036-v1, plus body.ab036-active rule)  │
├─────────────────────────────────────────────────────────────┤
│ PHASE 2 — BUILDERS      (middle of file)                    │
│   Pure functions: input data → DOM nodes                    │
│     el(tag, className, attrs)         ← tiny helper         │
│     buildTabs()                                             │
│     buildCategory(cat)                                      │
│     buildCard(product)                                      │
│     buildTrustAvatars()                                     │
│     buildMarkup()  ← assembles the full subtree             │
├─────────────────────────────────────────────────────────────┤
│ PHASE 3 — MOUNT         (bottom of file)                    │
│   injectStyles()  → appends one <style id="ab036-styles">  │
│   mount()         → finds host, swaps content, flags it     │
│   MutationObserver fallback if host isn't in DOM yet,       │
│   with a 10s safety setTimeout to stop observing            │
└─────────────────────────────────────────────────────────────┘
```

No state crosses phase boundaries other than the module-level constants. Builders never touch the DOM beyond creating nodes. `mount()` is the only function that mutates the document. This separation is what makes the script trivially re-runnable, easy to test in isolation (call `buildMarkup()` in the console and append it manually), and easy to reason about.

---

## 3. Where the variant lives in the DOM

The target host element on the homepage is:

```
.shopify-section                                         ← left untouched
  └── .c_section_hero_wrapper.EG-AB021                   ← the "host"
       ├── .c_hero_top_wrapper      (original H1, badges)
       │    ├── .c_hero_top_left
       │    └── .c_hero_top_right   (.eg-rewards-card)
       └── .c_hero_bottom_grid       (original 6 category tiles)
```

`mount()` does this:

```js
host.innerHTML = '';                  // wipe original children
host.appendChild(buildMarkup());      // inject the new subtree
host.dataset.ab036Mounted = '1';      // idempotency flag
document.body.classList.add('ab036-active');  // hides the duplicate section
```

**Why we leave the outer `.shopify-section` alone:** the theme attaches JS listeners to the `[id^="shopify-section-"]` wrappers (for section reordering, theme editor support, etc.). Removing the wrapper would also break sibling sections that anchor off neighboring IDs. Wiping the inside is enough.

**Selector chain with a fallback:**

```js
document.querySelector('.c_section_hero_wrapper.EG-AB021')
  || document.querySelector('.c_section_hero_wrapper');
```

The section ID `shopify-section-template--…__dv_hero_qeLVMK` contains theme-generated hashes that change between environments, so we don't anchor on the ID. The `.EG-AB021` class is the theme's stable hook; the bare `.c_section_hero_wrapper` is a safety net in case the theme is bumped and the suffix changes.

---

## 4. The duplicate-section problem (and the `body` class trick)

The same 6 best-seller products already render lower on the homepage inside `.eg-best-sellers-section-qatc`. The variant hoists them into the hero, so leaving the original visible would duplicate content.

We hide it via a body class, not via a direct style write:

```css
body.ab036-active .eg-best-sellers-section-qatc { display: none !important; }
```

```js
document.body.classList.add('ab036-active');
```

Two reasons not to use `element.style.display = 'none'` directly:

1. **Rollback symmetry.** `body.classList.remove('ab036-active')` instantly restores visibility. With direct style writes, you'd have to track the original `display` value and restore it.
2. **Theme JS tolerance.** Some theme scripts re-apply `display` on their own elements (lazy-load triggers, accordion toggles). A `!important` rule scoped to a body class wins those races; an inline style would get clobbered.

The same pattern is used by Varify's own helpers — it's defensive on a theme you don't control.

---

## 5. Two viewports, one DOM (no JS branching)

The Figma previews show different category nav on desktop vs mobile:

- **Desktop / tablet (>768px):** full-width tab bar (7 cells: `All` + 6 categories).
- **Mobile (≤768px):** horizontal snap-scroll of 6 circular icons.

Both nodes are always rendered in the DOM. **Which one is visible is decided purely by CSS media queries, never by JS:**

```css
.ab036-v1 .ab036-tabs       { display: flex; }     /* default: desktop */
.ab036-v1 .ab036-categories { display: none; }

@media (max-width: 768px) {
  .ab036-v1 .ab036-tabs       { display: none; }
  .ab036-v1 .ab036-categories { display: flex; ... overflow-x: auto; ... }
}
```

Why this matters:

- **No `matchMedia` listener, no resize handler, no state to keep in sync.** Resize the window across the breakpoint and both nodes are already there; CSS just flips visibility.
- **Same HTML for every visitor, regardless of UA sniffing.** No SSR/CSR drift, no flash of the wrong layout during script eval.
- **The category list is a single source of truth.** Both `buildTabs()` and `buildCategory()` read from `CATEGORIES` (`TABS` is derived from it). Add a 7th category in one place and both UIs pick it up.

The tablet breakpoint (769–1024px) is the same approach — it overrides only the product grid from `repeat(6,1fr)` to `repeat(3,1fr)` and shrinks the H1. Tabs stay visible, circles stay hidden.

---

## 6. CSS scoping and the single-stylesheet contract

Every rule the IIFE writes is prefixed by `.ab036-v1` and lives inside one `<style id="ab036-styles">` tag in `<head>`. The root container has `class="ab036-v1"`. So:

```
<style id="ab036-styles">
  body.ab036-active .eg-best-sellers-section-qatc { display: none !important; }
  .ab036-v1 { ... }
  .ab036-v1 .ab036-tabs { ... }
  .ab036-v1 .ab036-cat-ring { ... }
  @media (max-width: 768px) {
    .ab036-v1 .ab036-tabs { display: none; }
    ...
  }
</style>
```

Two hard rules:

1. **Never write to `body`, `html`, `*`, or any theme class** (other than the single `body.ab036-active` hider rule). If a future change needs to override a theme element, do it from inside `.ab036-v1`, e.g. `.ab036-v1 + .next-section { ... }`.
2. **Never inline styles via `.style.x = …`** unless you need a value that can't be hard-coded (none currently exist). Inline styles bypass the rollback path — removing the `<style>` tag won't undo them.

The `box-sizing: border-box` reset is scoped too:

```css
.ab036-v1 *, .ab036-v1 *::before, .ab036-v1 *::after { box-sizing: border-box; }
```

Not a universal `* { box-sizing }` — the theme's existing layout assumes its own box model, so we only flip the model inside our own subtree.

---

## 7. Idempotency: three independent guards

Varify re-executes scripts on history-API navigation and during preview toggles. The IIFE survives multiple invocations via three layered guards:

| Guard | What it catches |
|---|---|
| `if (document.getElementById('ab036-styles')) return;` at the top | Skips the whole IIFE if styles are already injected |
| `if (host.dataset.ab036Mounted === '1') return true;` inside `mount()` | Skips re-rendering even if styles were somehow removed but the host was already swapped |
| `injectStyles()` re-checks `getElementById` before appending | Belt-and-braces in case `mount()` is ever called from a code path other than the IIFE entry |

You can verify by pasting the entire IIFE into DevTools console twice. The second run should be a silent no-op — no new style tag, no duplicate hero subtree, no console output.

---

## 8. The mount race and the MutationObserver fallback

The hero section is rendered server-side from Liquid, so it's typically in the DOM at script-eval time. But Varify's script-injection timing isn't guaranteed (it can fire before or after `DOMContentLoaded` depending on the integration mode and the current theme's `<script>` order). So:

```js
if (!mount()) {                                  // first try synchronously
  var obs = new MutationObserver(function () {   // watch for the host to appear
    if (mount()) obs.disconnect();
  });
  obs.observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(function () { obs.disconnect(); }, 10000);  // 10s safety net
}
```

Three things to know:

1. The observer is on `document.documentElement`, not a smaller subtree, because we can't assume which parent the hero will land in.
2. `mount()` returns `true` if it found the host and either rendered or no-op'd via the idempotency flag; `false` only if the host doesn't exist yet. So the observer disconnects on the first successful render.
3. The 10-second `setTimeout` is a **memory-leak safety**, not a deadline. If the hero never appears (e.g., we're on the wrong page), the observer stops watching. Without this guard, the observer would run forever, walking every DOM mutation on the page for the lifetime of the tab.

If the hero anchor selector ever breaks (theme rewrite, class rename), the script silently does nothing — the observer disconnects after 10s, no errors thrown, control is shown. Failure mode is "variant doesn't render", not "site breaks".

---

## 9. Data flow: from arrays to DOM

```
CATEGORIES[6] ──┬──► buildCategory()  →  .ab036-cat  ──┐
                │                                       │
                └──► (referenced by TABS[7] entries)    │
                                                        ├──► buildMarkup() ──► host
TABS[7] ────────────► buildTabs()      →  .ab036-tabs ──┤
                                                        │
PRODUCTS[6] ────────► buildCard()      →  .ab036-card ──┘
```

**Why three arrays and not one bigger object:**

- `CATEGORIES` is the source of truth for category data (label, icon URL, collection URL).
- `TABS` is derived: `[{label:'All', active:true}, ...CATEGORIES.map(c => ({label:c.label, url:c.url}))]`. The `All` tab has `url: null` and renders as a non-clickable `<span>` with `.is-active`; the other 6 are anchors. We do the derivation in code (not at the top of the file) only because the inactive tab labels happen to match the category labels — if they ever diverge, edit `TABS` directly.
- `PRODUCTS` is unrelated to categories — it's the 6 best-sellers list, which is curated independently.

**The builders are pure functions.** Given the same input, they produce the same DOM subtree. They never read from the global document, never call `querySelector`, never check feature support. This is what makes them trivially debuggable: paste any of them into the console with sample data and you get back a node you can append anywhere.

**`el()` is the only abstraction.** It's a 7-line helper that's used everywhere instead of `document.createElement` + attribute boilerplate. Don't replace it with something fancier — its job is to keep the builders readable, not to be a framework.

---

## 10. Why no `innerHTML` for content

The only `innerHTML` write in the script is `host.innerHTML = ''` — used to wipe the original children before injecting the subtree. Everything else is `createElement` + `textContent` + `appendChild`.

This is deliberate. The product titles and category labels are static and trusted, but XSS-by-habit is a real failure mode in IIFE-style hotfixes — someone adds a "campaign name" field tomorrow, sources it from a URL param, drops it into an `innerHTML` template, and now we have a stored XSS via the A/B platform. Sticking to `textContent` for all dynamic strings closes that door permanently.

Asset URLs (icons, product images) and link targets do come from data, but they're written via `setAttribute('src', …)` / `setAttribute('href', …)`, which is the safe path for URL-bearing attributes.

---

## 11. Performance and rendering posture

The script is small (~10 KB) and runs once. There's no animation loop, no event listener delegation, no observers (other than the one-shot mount fallback).

- **Images are `loading="lazy"` + `decoding="async"`.** The hero section is above the fold, but lazy is still a safe default — the browser ignores `loading="lazy"` for in-viewport images and applies it for the snap-scroll ones that start off-screen on mobile.
- **No JS-driven layout reads.** Nothing measures the viewport, nothing reads `getBoundingClientRect`, nothing forces synchronous reflow. The script writes once and is done.
- **CSS uses `aspect-ratio: 1/1` for product images** instead of padding-bottom hacks. Supported in every browser the site targets (>96% coverage per caniuse for Shopify's audience).
- **The `MutationObserver` (when it fires) observes only `childList` + `subtree`**, not `attributes` or `characterData`. It disconnects on first success or after 10 s. So in the common case it never even gets created; in the fallback case it lives milliseconds.

There's nothing to "optimize" further without changing the spec.

---

## 12. Rollback contract

Three things change when the variant is active. Removing them restores the control:

| State change | Restore step |
|---|---|
| `<style id="ab036-styles">` in `<head>` | `document.getElementById('ab036-styles').remove()` |
| `body.classList.add('ab036-active')` | `document.body.classList.remove('ab036-active')` |
| Hero children replaced with the variant subtree | Reload the page (Shopify re-renders the original Liquid) |

In production, the rollback path is "disable the Varify variant" — same effect, since the script stops being injected.

If you ever need a JS-only rollback that doesn't require reload (e.g., to A/B between two variants on the same load), you'd need to also save and restore the original `host.innerHTML` in `mount()`. We don't do this today because Varify handles the split server-side.

---

## 13. Anatomy of `variant.js`

Map of the file (line ranges are approximate, current as of the last edit):

| Lines | Section | What's there |
|---|---|---|
| 1–13 | Header + constants | `VARIANT_ID`, `STYLE_ID`, `BODY_FLAG`, `MOUNT_FLAG`, `CDN_BASE` |
| 15–24 | `CATEGORIES` | 6 category objects (label, icon URL, collection URL) |
| 26–73 | `PRODUCTS` | 6 best-seller objects (image, title, reviews, prices, PDP URL) |
| 75–87 | `TABS` + URL constants | Derived tab list + `SHOP_NOW_URL`, `SEE_ALL_URL` |
| 89–185 | `CSS` template | All scoped styles (root, tab bar, circles, hero, products, see-all, mobile media query, tablet media query) |
| 187–195 | `el()` | DOM helper |
| 197–203 | `buildTrustAvatars()` | 3-disc cluster |
| 205–220 | `buildTabs()` | Tab bar (anchor for inactive, `<span>` for active) |
| 222–232 | `buildCategory()` | Single circle: ring + image + label |
| 234–272 | `buildCard()` | Single product card: image link, stars, title, prices, CTA |
| 274–319 | `buildMarkup()` | Assembles tabs → circles → hero row → products → see-all into the root |
| 321–328 | `injectStyles()` | One style tag, idempotent |
| 330–344 | `mount()` | Find host, flag it, replace children, add body class |
| 346–351 | Entry point | First try `mount()`, fall back to `MutationObserver` with 10s safety |

If a future change adds a section (e.g., a banner above the tab bar), add a `build…()` function in the builders zone and a single `root.appendChild(build…())` call in `buildMarkup()`. Don't inline node creation into `buildMarkup()` — it stays readable only because each subtree builder is one function.

---

## 14. What to leave alone (and why)

Things that look like they could be cleaned up but shouldn't:

- **ES5 syntax (`var`, `function () {}`, string concatenation in the CSS template).** Varify's editor sometimes mangles modern syntax (template literals especially have caused issues with smart quotes). ES5 is boring on purpose.
- **`+ '.' + VARIANT_ID +` string concatenation in CSS.** Yes, a template literal would read better. No, don't change it — see above.
- **Unicode `★★★★★` for stars instead of SVG.** The Loox sprite (`<use href="#looxicons-rating-icon">`) isn't guaranteed to be loaded at hero render time, the Figma preview shows 5 full stars anyway, and inline SVG would add ~30 lines for zero visual gain.
- **Solid color discs for trust avatars.** Real avatar URLs require a hosting decision (3 more files on jsDelivr) and a content decision (whose faces?). Discs are a safe placeholder until those are resolved.
- **No `'use strict'` at the file level, only inside the IIFE.** The IIFE is the only place strict mode is meaningful — the global scope at script eval time is whatever Varify gives us.

Things that look load-bearing but aren't:

- **The exact `width: 285px` on the Shop Now button.** It's there because the Figma export said so, but `min-width: 100%` on mobile makes it irrelevant on phones. Bumping it to 300px wouldn't break anything.
- **The tablet breakpoint at 1024px.** Picked because iPad portrait is 768 and iPad landscape is 1024. Move it if the analytics say differently.

---

## 15. Failure modes and how to detect them

| Symptom | Likely cause | Fix |
|---|---|---|
| Variant never renders, no console errors | `.c_section_hero_wrapper` class was renamed in the theme | Update the selector chain in `mount()` |
| Variant renders but pages crash on history-back | Idempotency guard failed (very unlikely) | Check `host.dataset.ab036Mounted` in DevTools; should be `'1'` after first mount |
| Duplicate best-sellers visible below the hero | `body.ab036-active` class never added (mount failed) OR theme JS removed it | Console: `document.body.classList.contains('ab036-active')` should be `true` |
| Category icons missing / broken images | jsDelivr cache miss after icon update, or repo went private | Test the CDN URL directly in browser; pin `CDN_BASE` to a commit SHA |
| Layout shifts after the original hero is removed | Theme animation on hero unmount | Add `host.style.minHeight = ''` reset, but verify first — current build has no reports of this |
| Console warnings about "sandboxed iframe addEventListener" | **Not from our script.** That's the Varify preview iframe or the TikTok pixel. | Filter console for `ab036` — there should be zero matches |

Test that the variant degraded gracefully when the host is missing: in DevTools, run `document.querySelectorAll('.c_section_hero_wrapper').forEach(el => el.remove())` then paste the IIFE. Nothing should throw, nothing should render, the observer should silently disconnect after 10 s.

---

## 16. When you need to change something

| Change | Where in `variant.js` |
|---|---|
| Swap a product | `PRODUCTS` array |
| Swap a category URL | `CATEGORIES` array (cascades into `TABS` via the derivation) |
| Swap a category icon | Push new PNG to the GitHub repo at the same path; pin `CDN_BASE` to a SHA if you can't wait 7 days for jsDelivr cache to expire |
| Change Shop Now destination | `SHOP_NOW_URL` constant |
| Change "View product" button text | `cta.textContent` inside `buildCard()` |
| Swap solid-color avatars for real photos | Upload 3 cropped headshots to the jsDelivr repo; replace `.a1/.a2/.a3 { background: #...; }` with `background: url(...) center/cover;` |
| Tweak any color, padding, font size, breakpoint | The `CSS` template literal — every rule is scoped under `.ab036-v1` |
| Add a new section above/below the existing ones | Write a `build…()` function; add one `root.appendChild(...)` line in `buildMarkup()` |
| Disable the variant entirely | Turn off the experiment in Varify; no code change needed |

Full content spec, Figma references, hypothesis, and KPIs: `documentation.md` and `hypothesis.md` in this repo.

---

## 17. Out of scope (by design)

- No URL-based control — Varify handles the traffic split.
- No analytics events from the IIFE — Varify tracks impressions/conversions; we measure CR via Shopify analytics.
- No `/cart/add.js` integration. Product cards are PDP links only.
- No swap of the navbar, announcement bar, footer, or any section outside `.c_section_hero_wrapper`.
- No theme file edits.
- No new fonts. The IIFE assumes `Assistant` is already loaded by the theme; falls back to system fonts if not.
- No JS framework. If you find yourself wanting React/Preact/Lit for this file, you're solving a different problem than the spec asks for.
