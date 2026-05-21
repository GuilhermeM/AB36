/* GE|HP|AB036 — Best Sellers + Category Circles Hero
 * Paste this entire file into the Varify.io variant code editor.
 * Single self-contained IIFE, no build step, no external deps.
 */
(function () {
  'use strict';

  var VARIANT_ID  = 'ab036-v1';
  var STYLE_ID    = 'ab036-styles';
  var BODY_FLAG   = 'ab036-active';
  var MOUNT_FLAG  = 'ab036Mounted';
  var CDN_BASE    = 'https://cdn.jsdelivr.net/gh/GuilhermeM/gearelevation-ab-assets@main/ab036';

  if (document.getElementById(STYLE_ID)) return;

  var CATEGORIES = [
    { label: 'Pet Supplies',       img: CDN_BASE + '/icon-pet-supplies.png',       url: 'https://www.gearelevation.com/collections/pet-supplies' },
    { label: 'Home & Kitchen',     img: CDN_BASE + '/icon-home-kitchen.png',       url: 'https://www.gearelevation.com/collections/home-kitchen' },
    { label: 'Toys & Games',       img: CDN_BASE + '/icon-toys-games.png',         url: 'https://www.gearelevation.com/collections/toys-games' },
    { label: 'Cars Accessorize',   img: CDN_BASE + '/icon-cars-accessorize.png',   url: 'https://www.gearelevation.com/collections/automotive-new' },
    { label: 'Art & Crafts',       img: CDN_BASE + '/icon-art-craft.png',          url: 'https://www.gearelevation.com/collections/art-crafts' },
    { label: 'Mobile Accessories', img: CDN_BASE + '/icon-mobile-accessories.png', url: 'https://www.gearelevation.com/collections/mobile-phone-accessories' }
  ];

  var PRODUCTS = [
    {
      image: 'https://www.gearelevation.com/cdn/shop/files/bc20d023-4142-4413-8be2-ec20d2469c03_31c2419f-b35d-4d90-8d99-dd75d854e533_994x994.jpg?v=1752023055',
      title: 'HD 5G Triple Camera Drone',
      reviews: 19,
      comparePrice: '$349.99', price: '$254.99',
      url: '/products/hd-5g-drone-triple-camera-obstacle-avoidance-long-range1741652080685'
    },
    {
      image: 'https://www.gearelevation.com/cdn/shop/products/winter-thermal-gloves-waterproof-touchscreen-design-147898_640x640.jpg?v=1641243646',
      title: 'Winter Thermal Gloves',
      reviews: 324,
      comparePrice: '$41.99', price: '$15.99',
      url: '/products/winter-thermal-gloves-waterproof-touchscreen-design'
    },
    {
      image: 'https://www.gearelevation.com/cdn/shop/products/burning-blue-high-power-tactical-laser-torch-798572_1400x1400.jpg?v=1697177023',
      title: 'Blue High-Power Tactical Laser Torch',
      reviews: 392,
      comparePrice: '$224.99', price: '$59.99',
      url: '/products/burning-blue-high-power-tactical-laser-torch-military-grade-flashlights'
    },
    {
      image: 'https://www.gearelevation.com/cdn/shop/products/advanced-leather-repair-gel-583915_640x640.jpg?v=1632245370',
      title: 'Advanced Leather Repair Gel',
      reviews: 338,
      comparePrice: '$59.99', price: '$19.99',
      url: '/products/advanced-leather-repair-gel'
    },
    {
      image: 'https://www.gearelevation.com/cdn/shop/files/angel-wings-halloween-party-decoration-dress-up-cosplay-stage-performance-costume-props-995367_798x798.jpg?v=1725503424',
      title: 'Realistic Angel Wings Costume',
      reviews: 66,
      comparePrice: '$29.99', price: '$14.99',
      url: '/products/angel-wings-halloween-party-decoration-dress-up-cosplay-stage-performance-costume-props'
    },
    {
      image: 'https://www.gearelevation.com/cdn/shop/products/movable-jaw-realistic-full-head-skull-mask-human-skeleton-mask-for-halloween-party-297789_798x798.jpg?v=1696460509',
      title: 'Movable Jaw Realistic Full Head Skull Mask',
      reviews: 207,
      comparePrice: '$53.99', price: '$25.99',
      url: '/products/movable-jaw-realistic-full-head-skull-mask-human-skeleton-mask-for-halloween-party'
    }
  ];

  var SHOP_NOW_URL = '/collections/all';
  var SEE_ALL_URL  = '/collections/all';

  /* Category tab bar — matches Figma "Frame 2173". "All" is active (no link),
   * the other 6 reuse the CATEGORIES URLs. Kept in spec order: All first. */
  var TABS = [
    { label: 'All',                url: null, active: true },
    { label: 'Pet Supplies',       url: CATEGORIES[0].url },
    { label: 'Home & Kitchen',     url: CATEGORIES[1].url },
    { label: 'Toys & Games',       url: CATEGORIES[2].url },
    { label: 'Cars Accessorize',   url: CATEGORIES[3].url },
    { label: 'Art & Crafts',       url: CATEGORIES[4].url },
    { label: 'Mobile Accessories', url: CATEGORIES[5].url }
  ];

  var CSS = ''
    + 'body.' + BODY_FLAG + ' .eg-best-sellers-section-qatc{display:none !important;}'
    + '.' + VARIANT_ID + '{box-sizing:border-box;width:100%;max-width:1440px;margin:0 auto;padding:0 0 32px;font-family:"Assistant",system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1D1D1D;}'
    + '.' + VARIANT_ID + ' *,.' + VARIANT_ID + ' *::before,.' + VARIANT_ID + ' *::after{box-sizing:border-box;}'
    + '.' + VARIANT_ID + ' a{text-decoration:none;color:inherit;}'

    /* Category tab bar (Figma "Frame 2173") */
    + '.' + VARIANT_ID + ' .ab036-tabs{display:flex;flex-direction:row;align-items:stretch;width:100%;border-bottom:1.5px solid #E5E7EB;}'
    + '.' + VARIANT_ID + ' .ab036-tab{flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;padding:12px 8px;height:43px;font-size:15px;font-weight:600;line-height:1.2;text-align:center;color:rgba(35,40,43,0.7);border-left:1.5px solid #E5E7EB;white-space:nowrap;margin-bottom:-1.5px;border-bottom:1.5px solid transparent;}'
    + '.' + VARIANT_ID + ' .ab036-tab:first-child{border-left:0;}'
    + '.' + VARIANT_ID + ' .ab036-tab:last-child{border-right:1.5px solid #E5E7EB;}'
    + '.' + VARIANT_ID + ' .ab036-tab.is-active{color:#23282B;border-bottom:2px solid #23282B;}'
    + '.' + VARIANT_ID + ' .ab036-tab:hover{color:#23282B;}'

    /* Category circles row — mobile-only (per preview-desktop.pdf / preview-mobile.pdf) */
    + '.' + VARIANT_ID + ' .ab036-categories{display:none;}'
    + '.' + VARIANT_ID + ' .ab036-cat{display:flex;flex-direction:column;align-items:center;gap:8px;flex:1 1 0;min-width:0;text-align:center;}'
    + '.' + VARIANT_ID + ' .ab036-cat-ring{width:90px;height:90px;border-radius:50%;border:2.16px solid #FFBB08;background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden;transition:transform .15s ease;}'
    + '.' + VARIANT_ID + ' .ab036-cat:hover .ab036-cat-ring{transform:translateY(-2px);}'
    + '.' + VARIANT_ID + ' .ab036-cat-ring img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block;}'
    + '.' + VARIANT_ID + ' .ab036-cat-label{font-size:14px;font-weight:600;color:#354C5E;line-height:1.2;}'

    /* Hero text + CTA row */
    + '.' + VARIANT_ID + ' .ab036-hero-row{display:flex;flex-direction:row;justify-content:space-between;align-items:center;gap:40px;padding:24px 64px 32px;}'
    + '.' + VARIANT_ID + ' .ab036-hero-text{flex:1 1 auto;min-width:0;}'
    + '.' + VARIANT_ID + ' .ab036-hero-h1{margin:0 0 12px;font-size:50px;line-height:62px;font-weight:700;color:#354C5E;letter-spacing:-1px;}'
    + '.' + VARIANT_ID + ' .ab036-hero-sub{margin:0;font-size:18px;line-height:24px;font-weight:400;color:#282828;}'
    + '.' + VARIANT_ID + ' .ab036-hero-cta{flex:0 0 auto;display:flex;flex-direction:column;align-items:flex-start;gap:16px;width:291px;}'
    + '.' + VARIANT_ID + ' .ab036-btn-shop{position:relative;display:inline-flex;align-items:center;justify-content:center;width:285px;height:49px;padding:0 28px;background:linear-gradient(360deg,#DEBB0A 0%,#FFD814 100%);box-shadow:0 1.48px 0 #B89B0B,0 2.22px 9.6px rgba(153,129,0,0.36);border-radius:5.91px;color:#0E0E0E;font-size:18px;font-weight:700;line-height:21px;letter-spacing:.2px;}'
    + '.' + VARIANT_ID + ' .ab036-btn-shop:hover{filter:brightness(0.98);}'
    + '.' + VARIANT_ID + ' .ab036-btn-shop::after{content:"";position:absolute;right:22px;top:50%;width:8px;height:8px;border-right:2px solid #0E0E0E;border-top:2px solid #0E0E0E;transform:translateY(-50%) rotate(45deg);}'
    + '.' + VARIANT_ID + ' .ab036-trust{display:flex;align-items:center;gap:9px;color:#354C5E;font-weight:700;font-size:16px;line-height:24px;}'
    + '.' + VARIANT_ID + ' .ab036-trust-avatars{display:inline-flex;align-items:center;}'
    + '.' + VARIANT_ID + ' .ab036-trust-avatars span{display:inline-block;width:24px;height:24px;border-radius:50%;border:1.5px solid #fff;}'
    + '.' + VARIANT_ID + ' .ab036-trust-avatars span+span{margin-left:-9px;}'
    + '.' + VARIANT_ID + ' .ab036-trust-avatars .a1{background:#C6B79A;}'
    + '.' + VARIANT_ID + ' .ab036-trust-avatars .a2{background:#7A5C46;}'
    + '.' + VARIANT_ID + ' .ab036-trust-avatars .a3{background:#3C2F26;}'

    /* Best-sellers grid */
    + '.' + VARIANT_ID + ' .ab036-products{display:grid;grid-template-columns:repeat(6,1fr);gap:12px;padding:0 64px;}'
    + '.' + VARIANT_ID + ' .ab036-card{display:flex;flex-direction:column;background:#F0F2F5;box-shadow:0 1px 4px rgba(128,128,128,0.11);padding:12px;gap:12px;}'
    + '.' + VARIANT_ID + ' .ab036-card-img{display:block;width:100%;aspect-ratio:1/1;background:#fff;border:1px solid rgba(0,0,0,0.04);overflow:hidden;}'
    + '.' + VARIANT_ID + ' .ab036-card-img img{width:100%;height:100%;object-fit:cover;display:block;}'
    + '.' + VARIANT_ID + ' .ab036-card-body{display:flex;flex-direction:column;gap:6px;flex:1 1 auto;}'
    + '.' + VARIANT_ID + ' .ab036-stars{display:flex;align-items:center;gap:4px;color:#FFC700;font-size:14px;line-height:1;letter-spacing:1px;}'
    + '.' + VARIANT_ID + ' .ab036-stars-count{color:#000;font-size:12px;font-weight:400;line-height:1;margin-left:2px;}'
    + '.' + VARIANT_ID + ' .ab036-card-title{font-size:14px;font-weight:600;line-height:18px;color:#000;margin:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}'
    + '.' + VARIANT_ID + ' .ab036-price-row{display:flex;align-items:center;gap:6px;margin-top:auto;}'
    + '.' + VARIANT_ID + ' .ab036-price-compare{font-size:13px;font-weight:400;color:#949494;text-decoration:line-through;}'
    + '.' + VARIANT_ID + ' .ab036-price-sale{font-size:16px;font-weight:700;color:#1D1D1D;}'
    + '.' + VARIANT_ID + ' .ab036-card-cta{display:flex;align-items:center;justify-content:center;width:100%;height:38px;background:linear-gradient(360deg,#DEBB0A 0%,#FFD814 100%);box-shadow:0 1.48px 0 #B89B0B,0 2.22px 9.6px rgba(153,129,0,0.36);border-radius:5.91px;color:#0E0E0E;font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:.3px;}'
    + '.' + VARIANT_ID + ' .ab036-card-cta:hover{filter:brightness(0.98);}'

    /* See-all link */
    + '.' + VARIANT_ID + ' .ab036-see-all-row{display:flex;justify-content:flex-end;padding:16px 64px 0;}'
    + '.' + VARIANT_ID + ' .ab036-see-all{font-size:14px;font-weight:700;color:#354C5E;text-decoration:underline;}'

    /* Mobile (<=768px) */
    + '@media (max-width:768px){'
      + '.' + VARIANT_ID + '{padding:0 0 24px;}'
      + '.' + VARIANT_ID + ' .ab036-tabs{display:none;}'
      + '.' + VARIANT_ID + ' .ab036-categories{display:flex;flex-direction:row;flex-wrap:nowrap;overflow-x:auto;scroll-snap-type:x mandatory;gap:16px;padding:16px;-webkit-overflow-scrolling:touch;scrollbar-width:none;}'
      + '.' + VARIANT_ID + ' .ab036-categories::-webkit-scrollbar{display:none;}'
      + '.' + VARIANT_ID + ' .ab036-cat{flex:0 0 auto;scroll-snap-align:start;}'
      + '.' + VARIANT_ID + ' .ab036-cat-ring{width:72px;height:72px;}'
      + '.' + VARIANT_ID + ' .ab036-cat-label{font-size:12px;max-width:84px;}'
      + '.' + VARIANT_ID + ' .ab036-hero-row{flex-direction:column;align-items:stretch;gap:20px;padding:8px 16px 24px;}'
      + '.' + VARIANT_ID + ' .ab036-hero-h1{font-size:32px;line-height:38px;}'
      + '.' + VARIANT_ID + ' .ab036-hero-sub{font-size:16px;line-height:22px;}'
      + '.' + VARIANT_ID + ' .ab036-hero-cta{width:100%;align-items:stretch;gap:12px;}'
      + '.' + VARIANT_ID + ' .ab036-btn-shop{width:100%;}'
      + '.' + VARIANT_ID + ' .ab036-trust{justify-content:flex-start;font-size:14px;}'
      + '.' + VARIANT_ID + ' .ab036-products{display:flex;flex-direction:row;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;padding:0 16px;-webkit-overflow-scrolling:touch;scrollbar-width:none;}'
      + '.' + VARIANT_ID + ' .ab036-products::-webkit-scrollbar{display:none;}'
      + '.' + VARIANT_ID + ' .ab036-card{flex:0 0 160px;scroll-snap-align:start;}'
      + '.' + VARIANT_ID + ' .ab036-see-all-row{padding:16px 16px 0;}'
    + '}'

    /* Tablet (769–1024px) — drop to 3-up */
    + '@media (min-width:769px) and (max-width:1024px){'
      + '.' + VARIANT_ID + ' .ab036-categories,.' + VARIANT_ID + ' .ab036-hero-row,.' + VARIANT_ID + ' .ab036-products,.' + VARIANT_ID + ' .ab036-see-all-row{padding-left:24px;padding-right:24px;}'
      + '.' + VARIANT_ID + ' .ab036-products{grid-template-columns:repeat(3,1fr);}'
      + '.' + VARIANT_ID + ' .ab036-hero-h1{font-size:40px;line-height:50px;}'
    + '}';

  function el(tag, className, attrs) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (attrs) {
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) node.setAttribute(k, attrs[k]);
      }
    }
    return node;
  }

  function buildTrustAvatars() {
    var wrap = el('span', 'ab036-trust-avatars');
    wrap.appendChild(el('span', 'a1'));
    wrap.appendChild(el('span', 'a2'));
    wrap.appendChild(el('span', 'a3'));
    return wrap;
  }

  function buildTabs() {
    var bar = el('div', 'ab036-tabs');
    for (var i = 0; i < TABS.length; i++) {
      var t = TABS[i];
      var node;
      if (t.active || !t.url) {
        node = el('span', 'ab036-tab is-active');
      } else {
        node = el('a', 'ab036-tab', { href: t.url });
      }
      node.textContent = t.label;
      bar.appendChild(node);
    }
    return bar;
  }

  function buildCategory(cat) {
    var a   = el('a', 'ab036-cat', { href: cat.url, 'aria-label': cat.label });
    var ring = el('span', 'ab036-cat-ring');
    var img  = el('img', null, { src: cat.img, alt: cat.label, loading: 'lazy', decoding: 'async' });
    ring.appendChild(img);
    var label = el('span', 'ab036-cat-label');
    label.textContent = cat.label;
    a.appendChild(ring);
    a.appendChild(label);
    return a;
  }

  function buildCard(product) {
    var card = el('div', 'ab036-card');

    var imgLink = el('a', 'ab036-card-img', { href: product.url, 'aria-label': product.title });
    var img = el('img', null, { src: product.image, alt: product.title, loading: 'lazy', decoding: 'async' });
    imgLink.appendChild(img);
    card.appendChild(imgLink);

    var body = el('div', 'ab036-card-body');

    var starsRow = el('div', 'ab036-stars');
    starsRow.textContent = '★★★★★';
    var count = el('span', 'ab036-stars-count');
    count.textContent = '(' + product.reviews + ')';
    starsRow.appendChild(count);
    body.appendChild(starsRow);

    var title = el('a', 'ab036-card-title', { href: product.url });
    title.textContent = product.title;
    body.appendChild(title);

    var priceRow = el('div', 'ab036-price-row');
    var compare = el('span', 'ab036-price-compare');
    compare.textContent = product.comparePrice;
    var sale = el('span', 'ab036-price-sale');
    sale.textContent = product.price;
    priceRow.appendChild(compare);
    priceRow.appendChild(sale);
    body.appendChild(priceRow);

    card.appendChild(body);

    var cta = el('a', 'ab036-card-cta', { href: product.url });
    cta.textContent = 'View product';
    card.appendChild(cta);

    return card;
  }

  function buildMarkup() {
    var root = el('div', VARIANT_ID);

    root.appendChild(buildTabs());

    var cats = el('div', 'ab036-categories');
    for (var i = 0; i < CATEGORIES.length; i++) cats.appendChild(buildCategory(CATEGORIES[i]));
    root.appendChild(cats);

    var heroRow = el('div', 'ab036-hero-row');
    var heroText = el('div', 'ab036-hero-text');
    var h1 = el('h1', 'ab036-hero-h1');
    h1.textContent = 'Simple Gear for Better Days';
    var sub = el('p', 'ab036-hero-sub');
    sub.textContent = 'Thoughtfully designed tools to make life easier, calmer, and more you.';
    heroText.appendChild(h1);
    heroText.appendChild(sub);

    var ctaCol = el('div', 'ab036-hero-cta');
    var shop = el('a', 'ab036-btn-shop', { href: SHOP_NOW_URL });
    shop.textContent = 'Shop Now';
    ctaCol.appendChild(shop);

    var trust = el('div', 'ab036-trust');
    trust.appendChild(buildTrustAvatars());
    var trustText = el('span');
    trustText.textContent = 'Trusted by 100,000+ customers';
    trust.appendChild(trustText);
    ctaCol.appendChild(trust);

    heroRow.appendChild(heroText);
    heroRow.appendChild(ctaCol);
    root.appendChild(heroRow);

    var products = el('div', 'ab036-products');
    for (var j = 0; j < PRODUCTS.length; j++) products.appendChild(buildCard(PRODUCTS[j]));
    root.appendChild(products);

    var seeAllRow = el('div', 'ab036-see-all-row');
    var seeAll = el('a', 'ab036-see-all', { href: SEE_ALL_URL });
    seeAll.textContent = 'See all →';
    seeAllRow.appendChild(seeAll);
    root.appendChild(seeAllRow);

    return root;
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function mount() {
    var host = document.querySelector('.c_section_hero_wrapper.EG-AB021')
            || document.querySelector('.c_section_hero_wrapper');
    if (!host) return false;
    if (host.dataset[MOUNT_FLAG] === '1') return true;
    host.dataset[MOUNT_FLAG] = '1';

    injectStyles();
    document.body.classList.add(BODY_FLAG);

    host.innerHTML = '';
    host.appendChild(buildMarkup());
    return true;
  }

  if (!mount()) {
    var obs = new MutationObserver(function () { if (mount()) obs.disconnect(); });
    obs.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(function () { obs.disconnect(); }, 10000);
  }
})();
