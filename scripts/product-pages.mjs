// Builds one static, search friendly page per product at dist/products/<slug>/index.html,
// plus dist/sitemap.xml. Product names, sizes and prices come from src/data.js; copy from seo-content.mjs.
import fs from 'node:fs'
import path from 'node:path'
import { PRODUCTS, ALL_ITEMS, DRINKS, PEANUTS, SPREADS, CHOCOLATES, CHOCOLATE_BOXES, HAMPER_PRESETS, HAMPER_BOXES, PRESET_DISCOUNT, WHATSAPP_NUMBER, WHATSAPP_DISPLAY, SOCIAL, GOOD_MARKET_URL, REVIEW_URL, BENEFITS, LABELS, isSoldOut, isSizeSoldOut, GA_ID } from '../src/data.js'

// Kithul products whose origin story is the process video on the homepage.
const PROCESS_ORIGIN = ['kithul-jaggery', 'kithul-treacle']
import { SLUGS, productUrl, COLLECTIONS } from '../src/slugs.js'
import { SEO as SEO_RAW, SEO_MORE, COLLECTION_SEO, ORDER as RAW_ORDER, SITE, BRAND } from './seo-content.mjs'
const SEO = { ...SEO_RAW, ...SEO_MORE }
const ORDER = [...RAW_ORDER, ...DRINKS.map((d) => d.id), ...PEANUTS.map((d) => d.id), ...SPREADS.map((d) => d.id)]
const item = (id) => ALL_ITEMS.find((x) => x.id === id)
const COLL_OF = (p) => (p.category === 'fizzy' ? 'sodas' : p.category === 'peanuts' ? 'peanuts' : p.category === 'chocolates' ? 'chocolates' : null)
export const gaTag = () => (GA_ID ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}');
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href*="wa.me"]');if(a)gtag('event','generate_lead',{method:'whatsapp',page:location.pathname})})</script>` : '')

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const img = (p) => '/' + p.replace(/^\.\//, '')
const rs = (n) => 'Rs ' + n.toLocaleString('en-LK')
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`

const CSS = `
:root{--cream:#f7f1e6;--paper:#efe4d0;--brown:#4a2f1d;--ink:#2b1d13;--muted:#7a6450;--gold:#b07a34;--leaf:#4f6b3a;--wa:#1fa855;--serif:'Cormorant Garamond',Georgia,serif;--sans:'Manrope',system-ui,sans-serif}
*{box-sizing:border-box}body{margin:0;background:var(--cream);color:var(--ink);font-family:var(--sans);line-height:1.65;-webkit-font-smoothing:antialiased}
img{display:block;max-width:100%}a{color:inherit}h1,h2,h3{font-family:var(--serif);color:var(--brown);line-height:1.1;margin:0;font-weight:600}
.top{position:sticky;top:0;z-index:5;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px clamp(16px,4vw,56px);background:rgba(247,241,230,.92);backdrop-filter:blur(8px);border-bottom:1px solid rgba(74,47,29,.1)}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none}.brand img{height:40px;width:auto}.brand .wm{height:24px}
.top nav{display:flex;gap:22px;font-size:15px;font-weight:600}.top nav a{text-decoration:none;color:var(--muted)}.top nav a:hover{color:var(--brown)}
.wrap{max-width:1180px;margin:0 auto;padding:0 clamp(16px,4vw,48px)}
.crumbs{font-size:13px;color:var(--muted);padding:22px 0 0}.crumbs a{text-decoration:none}.crumbs a:hover{text-decoration:underline}
.hero{display:grid;grid-template-columns:1fr 1.05fr;gap:clamp(24px,5vw,64px);align-items:start;padding:24px 0 40px}
.hero img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:24px;box-shadow:0 30px 60px -32px rgba(74,47,29,.55)}
.eyebrow{text-transform:uppercase;letter-spacing:.18em;font-size:12px;font-weight:800;color:var(--gold);margin:0 0 10px}
h1{font-size:clamp(38px,4.6vw,58px)}.si{font-family:var(--sans);font-size:18px;color:var(--gold);font-weight:600;margin:8px 0 0}
.also{color:var(--muted);font-size:14px;font-style:italic;margin:6px 0 16px}.intro{font-size:17px;color:#4e3d2f;margin:0 0 22px}
table{width:100%;border-collapse:collapse;margin:0 0 20px;background:#fffaf2;border-radius:14px;overflow:hidden}
th,td{text-align:left;padding:11px 16px;border-bottom:1px solid rgba(74,47,29,.08)}th{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);background:var(--paper)}
td:last-child{font-family:var(--serif);font-size:22px;font-weight:700;color:var(--brown)}
.cta{display:flex;gap:12px;flex-wrap:wrap}.btn{display:inline-flex;align-items:center;gap:8px;padding:14px 24px;border-radius:999px;font-weight:700;text-decoration:none}
.wa{background:var(--wa);color:#fff}.wa:hover{background:#179247}.ghost{border:1.5px solid var(--brown);color:var(--brown)}
.note{font-size:13px;color:var(--muted);margin:12px 0 0}
section.block{padding:34px 0;border-top:1px solid rgba(74,47,29,.1)}section.block h2{font-size:clamp(28px,3vw,38px);margin-bottom:14px}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:32px}
ul.dots{margin:0;padding-left:20px}ul.dots li{margin:6px 0}ul.dots li::marker{color:var(--leaf)}
details{background:#fffaf2;border:1px solid rgba(176,122,52,.2);border-radius:14px;padding:0 20px;margin:0 0 10px}
summary{cursor:pointer;font-weight:700;color:var(--brown);padding:15px 0}details p{margin:0 0 15px;color:#5d4a3a}
.more{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:16px}
.more a{text-decoration:none;background:#fffaf2;border-radius:16px;overflow:hidden;box-shadow:0 14px 30px -24px rgba(74,47,29,.6);transition:transform .2s}
.more a:hover{transform:translateY(-3px)}.more img{aspect-ratio:1;object-fit:cover;width:100%}.more span{display:block;padding:10px 14px;font-weight:700;color:var(--brown);font-size:14px}
footer{background:var(--ink);color:#cdb99c;margin-top:50px;padding:40px clamp(16px,4vw,56px)}
footer .cols3{max-width:1180px;margin:0 auto;display:grid;grid-template-columns:repeat(3,1fr);gap:24px}footer h3{color:var(--cream);font-size:22px;margin-bottom:6px}
footer a{color:#e8d9c2}footer p{margin:4px 0}.copy{max-width:1180px;margin:24px auto 0;font-size:13px;opacity:.6}
.jumps{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.jumps a{text-decoration:none;font-size:13.5px;font-weight:700;color:var(--leaf);background:#e9eedd;padding:7px 14px;border-radius:999px}
a.inline{color:var(--gold);font-weight:700;text-decoration:none;border-bottom:1.5px solid currentColor}
.pic{position:relative;display:block;max-width:460px;border-radius:16px;overflow:hidden;box-shadow:0 20px 40px -26px rgba(74,47,29,.6)}.pic.wide{max-width:none}
.pic img{width:100%}.pic span{position:absolute;right:10px;bottom:10px;background:rgba(43,29,19,.8);color:var(--cream);font-size:12px;font-weight:600;padding:5px 12px;border-radius:999px}
section.block{scroll-margin-top:80px}
.soldout{display:inline-block;background:#8a2a22;color:#fff;font-size:12px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;padding:6px 12px;border-radius:999px;margin:0 0 14px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:20px;margin:10px 0 10px}
.grid a{text-decoration:none;background:#fffaf2;border-radius:18px;overflow:hidden;box-shadow:0 18px 36px -26px rgba(74,47,29,.6);transition:transform .2s;display:flex;flex-direction:column}
.grid a:hover{transform:translateY(-3px)}.grid img{width:100%;aspect-ratio:1;object-fit:cover}
.grid div{padding:14px 16px 16px}.grid h3{font-size:24px;margin:0 0 4px}.grid p{margin:0;color:#5d4a3a;font-size:14px}.grid b{display:block;margin-top:8px;font-family:var(--serif);font-size:22px;color:var(--brown)}
.grid .so{color:#8a2a22;font-family:var(--sans);font-size:13px}
@media(max-width:860px){.hero,.cols{grid-template-columns:1fr}.top nav{display:none}footer .cols3{grid-template-columns:1fr}}
@media(max-width:560px){.top .btn{padding:10px 16px;font-size:13px}.brand .wm{height:19px}.brand img{height:34px}.hero img{aspect-ratio:4/3;max-height:320px}.hero{padding-top:14px}}
/* dark theme, matching the main site */
:root{--cream:#0e0b09;--paper:#17120e;--brown:#f1e6d2;--ink:#e3d8c6;--muted:#a8998a;--gold:#c9a45c;--line:rgba(201,164,92,.22);--raise:#16110d}
.top{background:rgba(14,11,9,.88);border-bottom:1px solid var(--line)}.top nav a{color:#cbbda7}.top nav a:hover{color:var(--gold)}
.brand .wm{filter:brightness(1.15)}
.intro,details p,.grid p{color:#b3a491}
table{background:var(--raise);border:1px solid var(--line)}th{background:#1d1712;color:#a8998a}th,td{border-bottom-color:var(--line)}
.ghost{border-color:var(--gold);color:var(--brown)}
section.block{border-top-color:var(--line)}
details,.more a,.grid a{background:var(--raise);border:1px solid var(--line);box-shadow:0 20px 40px -28px rgba(0,0,0,.9)}
.hero img,.pic{box-shadow:0 30px 60px -32px rgba(0,0,0,.9)}
.jumps a{color:#cfe3c0;background:#16200f;border:1px solid rgba(160,190,140,.25)}
footer{background:#070605;border-top:1px solid var(--line)}footer h3{color:#f1e6d2}
.grid b s{color:#7d7062!important}
`

const NAV = `<nav><a href="/#shop">Shop</a><a href="${COLLECTIONS.sodas}">Ginger bug sodas</a><a href="${COLLECTIONS.peanuts}">Peanuts</a><a href="${COLLECTIONS.hampers}">Hampers</a><a href="/#faq">FAQ</a></nav>`

function head({ title, desc, url, image, extra = '', type, noindex }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<link rel="canonical" href="${url}" />
${noindex ? '' : '<meta name="robots" content="index, follow, max-image-preview:large" />\n'}<meta name="theme-color" content="#0e0b09" />
<link rel="icon" type="image/png" href="/favicon.png" />
<meta property="og:type" content="${type || 'product'}" />
${noindex ? '<meta name="robots" content="noindex" />' : ''}
<meta property="og:site_name" content="Tropicai" />
<meta property="og:url" content="${url}" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:image" content="${image}" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Manrope:wght@400;600;700;800&display=swap" rel="stylesheet" />
<style>${CSS}</style>
${extra}
${gaTag()}
</head>`
}

function page(p) {
  const s = SEO[p.id]
  const url = SITE + productUrl(p.id)
  const image = SITE + img(p.image)
  const h1 = s.h1 || p.name
  const priced = p.variants.filter((v) => v.price != null)
  const waText = encodeURIComponent(`Hello Tropicai! I'd like to order ${p.name}${priced.length > 1 ? ' (size: )' : priced[0]?.label ? ` (${priced[0].label})` : ''}. Quantity: `)
  const ben = BENEFITS[p.id] && BENEFITS[p.id].infographic ? BENEFITS[p.id] : null
  const label = LABELS[p.id] || null
  const proc = PROCESS_ORIGIN.includes(p.id)
  const sold = isSoldOut(p.id)
  const coll = COLL_OF(p)
  const eyebrow = s.eyebrow || `From ${p.origin}, Sri Lanka`
  const same = ORDER.filter((id) => id !== p.id && item(id)?.category === p.category)
  const more = [...same, ...RAW_ORDER.filter((id) => id !== p.id && !same.includes(id))].slice(0, 8).map(item).filter(Boolean)

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product', '@id': url + '#product', name: h1, alternateName: [p.sinhala, s.also].filter(Boolean),
        image, description: s.desc, url, brand: { '@type': 'Brand', name: 'Tropicai' }, countryOfOrigin: 'LK',
        ...(priced.length ? {
          offers: priced.map((v) => ({ '@type': 'Offer', name: `${h1} ${v.label || ''}`.trim(), price: v.price, priceCurrency: 'LKR', availability: isSizeSoldOut(p.id, p.variants.indexOf(v)) ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock', url, seller: { '@id': SITE + '/#tropicai' } })),
        } : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Tropicai', item: SITE + '/' },
          { '@type': 'ListItem', position: 2, name: coll ? COLLECTION_SEO[coll].h1 : 'Products', item: coll ? SITE + COLLECTIONS[coll] : SITE + '/#shop' },
          { '@type': 'ListItem', position: 3, name: h1, item: url },
        ],
      },
      ...(s.faqs.length ? [{ '@type': 'FAQPage', mainEntity: s.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] : []),
    ],
  }

  return `${head({ title: s.title, desc: s.desc, url, image, extra: ld(schema) })}
<body>
<header class="top">
  <a class="brand" href="/" aria-label="Tropicai home"><img src="/media/logo-mark.png" alt="" /><img class="wm" src="/media/logo-wordmark.png" alt="Tropicai" /></a>
  ${NAV}
  <a class="btn wa" href="https://wa.me/${WHATSAPP_NUMBER}?text=${waText}" target="_blank" rel="noopener">Order on WhatsApp</a>
</header>
<main class="wrap">
  <p class="crumbs"><a href="/">Home</a> › ${coll ? `<a href="${COLLECTIONS[coll]}">${esc(COLLECTION_SEO[coll].h1)}</a>` : '<a href="/#shop">Products</a>'} › ${esc(h1)}</p>
  <div class="hero">
    <img src="${img(p.image)}" alt="Tropicai ${esc(h1)}${p.sinhala ? ` (${esc(p.sinhala)})` : ''} ${p.category === 'fizzy' ? ', ginger bug soda from Sri Lanka' : ` from ${esc(p.origin)}, Sri Lanka`}" width="900" height="900" />
    <div>
      <p class="eyebrow">${esc(eyebrow)}</p>
      ${sold ? '<p class="soldout">Sold out for now</p>' : ''}
      <h1>${esc(h1)}</h1>
      ${p.sinhala ? `<p class="si">${esc(p.sinhala)}</p>` : ''}
      <p class="also">${esc(s.also)}</p>
      <p class="intro">${esc(s.intro)}</p>
      ${priced.length ? `<table><thead><tr><th>Size</th><th>Price</th></tr></thead><tbody>${priced.map((v) => `<tr><td style="font-family:var(--sans);font-size:15px;font-weight:600">${esc(v.label || 'Pack')}</td><td>${rs(v.price)}${isSizeSoldOut(p.id, p.variants.indexOf(v)) && !sold ? ' <span style="font-family:var(--sans);font-size:12px;font-weight:800;color:#8a2a22">Sold out</span>' : ''}</td></tr>`).join('')}</tbody></table>` : ''}
      <div class="cta">
        <a class="btn wa" href="https://wa.me/${WHATSAPP_NUMBER}?text=${waText}" target="_blank" rel="noopener">Order on WhatsApp</a>
        <a class="btn ghost" href="${coll ? COLLECTION_SEO[coll].shop : '/#shop'}">Add to cart on the shop</a>
      </div>
      ${sold ? '<p class="note"><b>Sold out right now.</b> Message us on WhatsApp and we will tell you when it is back.</p>' : ''}
      <p class="note">We confirm availability, delivery charge and payment on WhatsApp: ${esc(WHATSAPP_DISPLAY)}.</p>
      ${(ben || label || proc) ? `<div class="jumps">${ben ? '<a href="#benefits">♥ Health benefits</a>' : ''}${label ? '<a href="#origin">🌿 Origin &amp; how to enjoy</a>' : ''}${proc ? '<a href="/#process">🌿 Origin &amp; how it\'s made (video)</a>' : ''}</div>` : ''}
    </div>
  </div>

  <section class="block" id="where">
    <h2>${p.category === 'fizzy' ? 'How it is made' : 'Where it comes from'}</h2>
    <p>${esc(s.origin)}</p>
    ${proc ? `<p><a class="inline" href="/#process">Watch how our kithul is made →</a></p>` : ''}
  </section>

  ${label ? `<section class="block" id="origin">
    <h2>Origin &amp; how to enjoy</h2>
    <a class="pic" href="${img(label)}" target="_blank" rel="noopener"><img src="${img(label)}" alt="${esc(h1)}: origin, how it's made and how to prepare it" loading="lazy" /><span>Tap to view full size</span></a>
  </section>` : ''}

  ${ben ? `<section class="block" id="benefits">
    <h2>Health benefits</h2>
    <a class="pic wide" href="${img(ben.infographic)}" target="_blank" rel="noopener"><img src="${img(ben.infographic)}" alt="Health benefits of ${esc(h1)}" loading="lazy" /><span>Tap to view full size</span></a>
  </section>` : ''}

  <section class="block cols">
    <div><h2>How to enjoy it</h2><ul class="dots">${s.uses.map((u) => `<li>${esc(u)}</li>`).join('')}</ul></div>
    <div><h2>Why people love it</h2><ul class="dots">${s.good.map((u) => `<li>${esc(u)}</li>`).join('')}</ul></div>
  </section>

  ${s.faqs.length ? `<section class="block"><h2>Questions about ${esc(h1)}</h2>${s.faqs.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}<p class="note"><a href="/#faq">More questions about ordering and delivery</a></p></section>` : ''}

  <section class="block">
    <h2>More from Tropicai</h2>
    ${coll ? `<p><a class="inline" href="${COLLECTIONS[coll]}">See all ${esc(COLLECTION_SEO[coll].h1.toLowerCase())} →</a></p>` : ''}
    <div class="more">${more.map((m) => `<a href="${productUrl(m.id)}"><img src="${img(m.image)}" alt="" loading="lazy" width="300" height="300" /><span>${esc(SEO[m.id]?.h1 || m.name)}</span></a>`).join('')}</div>
  </section>
</main>
<footer>
  <div class="cols3">
    <div><h3>Order</h3><p><a href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener">WhatsApp ${esc(WHATSAPP_DISPLAY)}</a></p><p>${esc(BRAND.email)}</p></div>
    <div><h3>Find us</h3><p>Every Saturday at Good Market, other markets and selected cafés.</p><p><a href="${GOOD_MARKET_URL}" target="_blank" rel="noopener">Good Market approved</a> · <a href="${REVIEW_URL}" target="_blank" rel="noopener">Review us on Google</a></p></div>
    <div><h3>Follow</h3><p><a href="${SOCIAL.instagram.url}" target="_blank" rel="noopener">Instagram</a> · <a href="${SOCIAL.tiktok.url}" target="_blank" rel="noopener">TikTok</a> · <a href="${SOCIAL.facebook.url}" target="_blank" rel="noopener">Facebook</a></p></div>
  </div>
  <p class="copy">© ${new Date().getFullYear()} Tropicai. ${esc(BRAND.tagline)}</p>
</footer>
</body>
</html>
`
}

const FOOTER = () => `<footer>
  <div class="cols3">
    <div><h3>Order</h3><p><a href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener">WhatsApp ${esc(WHATSAPP_DISPLAY)}</a></p><p>${esc(BRAND.email)}</p></div>
    <div><h3>Find us</h3><p>Every Saturday at Good Market, other markets and selected cafés.</p><p><a href="${GOOD_MARKET_URL}" target="_blank" rel="noopener">Good Market approved</a> · <a href="${REVIEW_URL}" target="_blank" rel="noopener">Review us on Google</a></p></div>
    <div><h3>Follow</h3><p><a href="${SOCIAL.instagram.url}" target="_blank" rel="noopener">Instagram</a> · <a href="${SOCIAL.tiktok.url}" target="_blank" rel="noopener">TikTok</a> · <a href="${SOCIAL.facebook.url}" target="_blank" rel="noopener">Facebook</a></p></div>
  </div>
  <p class="copy">© ${new Date().getFullYear()} Tropicai. ${esc(BRAND.tagline)}</p>
</footer>`
const TOP = (waText = '') => `<header class="top">
  <a class="brand" href="/" aria-label="Tropicai home"><img src="/media/logo-mark.png" alt="" /><img class="wm" src="/media/logo-wordmark.png" alt="Tropicai" /></a>
  ${NAV}
  <a class="btn wa" href="https://wa.me/${WHATSAPP_NUMBER}${waText ? '?text=' + waText : ''}" target="_blank" rel="noopener">Order on WhatsApp</a>
</header>`
const minPrice = (p) => Math.min(...p.variants.map((v) => v.price).filter((x) => x != null))

function card(p, href) {
  const sold = isSoldOut(p.id)
  const inner = `<img src="${img(p.image)}" alt="${esc(p.name)}" loading="lazy" width="400" height="400" /><div><h3>${esc(SEO[p.id]?.h1 || p.name)}</h3><p>${esc(p.blurb || '')}</p><b>${sold ? '<span class="so">Sold out for now</span>' : (p.variants.length > 1 ? 'from ' : '') + rs(minPrice(p))}</b></div>`
  return href ? `<a href="${href}">${inner}</a>` : `<a href="${COLLECTION_SEO[COLL_OF(p)]?.shop || '/#shop'}">${inner}</a>`
}

function collectionPage(key) {
  const c = COLLECTION_SEO[key]
  const url = SITE + COLLECTIONS[key]
  let items, image, sections = ''
  if (key === 'sodas') items = DRINKS
  if (key === 'peanuts') items = [...PEANUTS, ...SPREADS]
  if (key === 'chocolates') items = [...CHOCOLATES, ...CHOCOLATE_BOXES]
  if (key === 'hampers') {
    items = []
    const presets = HAMPER_PRESETS.map((h) => {
      const parts = h.items.map(([id, vi, q]) => ({ p: item(id), vi, q })).filter((x) => x.p)
      const total = parts.reduce((t, x) => t + x.p.variants[x.vi].price * x.q, 0)
      return `<a href="/#hampers"><img src="${img(h.image)}" alt="${esc(h.name)}" loading="lazy" /><div><h3>${esc(h.name)}</h3><p>${esc(h.blurb)}</p><p>${parts.map((x) => `${x.q} × ${esc(x.p.name)} (${esc(x.p.variants[x.vi].label)})`).join('<br />')}</p><b><s style="font-family:var(--sans);font-size:14px;color:#a08c78">${rs(total)}</s> ${rs(Math.round(total * (1 - PRESET_DISCOUNT)))} <span style="font-family:var(--sans);font-size:13px;color:var(--muted)">+ box from ${rs(Math.min(...HAMPER_BOXES.map((b) => b.price)))}</span></b></div></a>`
    }).join('')
    sections = `<section class="block"><h2>Ready made hampers, 5% off</h2><div class="grid">${presets}</div></section>
  <section class="block cols"><div><h2>How it works</h2><ul class="dots"><li>Tap <b>Start a hamper</b> on our shop</li><li>Tap <b>Add to hamper</b> on anything you like</li><li>Pick a box: ${HAMPER_BOXES.map((b) => `${esc(b.name.toLowerCase())} (${rs(b.price)})`).join(', ')}</li><li>Add who it is for and a gift message, then send it on WhatsApp</li></ul></div>
  <div><h2>What you can put in</h2><ul class="dots"><li><a href="/products/kithul-treacle/">Kithul treacle</a> and <a href="/products/kithul-jaggery/">kithul jaggery</a></li><li>Herbal teas: <a href="/products/beli-mal-bael-flower-tea/">beli mal</a> and <a href="/products/ranawara-tea/">ranawara</a></li><li>Heritage grains like <a href="/products/olu-haal-water-lily-rice/">olu haal</a> and <a href="/products/meneri-millet/">meneri</a></li><li><a href="${COLLECTIONS.peanuts}">Flavoured peanuts and spreads</a></li><li><a href="${COLLECTIONS.chocolates}">Christmas chocolates</a> and <a href="${COLLECTIONS.sodas}">ginger bug sodas</a></li></ul></div></section>`
    image = SITE + '/media/hamper-sample.jpg'
  }
  image = image || SITE + img(items[0].image)
  const schema = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', name: c.h1, url, description: c.desc,
      ...(items.length ? { mainEntity: { '@type': 'ItemList', itemListElement: items.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: productUrl(p.id) ? SITE + productUrl(p.id) : url, name: p.name })) } } : {}) },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Tropicai', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: c.h1, item: url }] },
    { '@type': 'FAQPage', mainEntity: c.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ] }
  return `${head({ title: c.title, desc: c.desc, url, image, extra: ld(schema), type: 'website' })}
<body>
${TOP()}
<main class="wrap">
  <p class="crumbs"><a href="/">Home</a> › ${esc(c.h1)}</p>
  <div style="padding:24px 0 10px;max-width:760px">
    <p class="eyebrow">${esc(c.eyebrow)}</p>
    <h1>${esc(c.h1)}</h1>
    <p class="intro" style="margin-top:16px">${esc(c.intro)}</p>
    <div class="cta"><a class="btn wa" href="${c.shop}">${key === 'hampers' ? 'Start a hamper' : 'Shop and add to cart'}</a><a class="btn ghost" href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener">Ask on WhatsApp</a></div>
  </div>
  ${items.length ? `<section class="block"><div class="grid">${items.map((p) => card(p, productUrl(p.id))).join('')}</div></section>` : ''}
  ${sections}
  <section class="block"><h2>Questions</h2>${c.faqs.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}<p class="note"><a href="/#faq">More questions about ordering and delivery</a></p></section>
</main>
${FOOTER()}
</body>
</html>
`
}

function notFoundPage() {
  const picks = ['kithul-treacle', 'kithul-jaggery', 'bael-flower', 'water-lily-rice'].map(item)
  return `${head({ title: 'Page not found | Tropicai', desc: 'This page could not be found.', url: SITE + '/404', image: SITE + '/media/og-image.jpg', type: 'website', noindex: true })}
<body>
${TOP()}
<main class="wrap" style="text-align:center;padding-top:60px">
  <p class="eyebrow">Error 404</p>
  <h1>This page wandered off<br />into the kithul forest</h1>
  <p class="intro" style="max-width:560px;margin:18px auto 26px">The link may be old or mistyped. Everything we sell is still one tap away.</p>
  <div class="cta" style="justify-content:center"><a class="btn wa" href="/">Back to the shop</a><a class="btn ghost" href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener">Ask us on WhatsApp</a></div>
  <section class="block" style="margin-top:50px;text-align:left"><h2>Popular right now</h2><div class="grid">${picks.map((p) => card(p, productUrl(p.id))).join('')}${['hampers', 'sodas'].map((k) => `<a href="${COLLECTIONS[k]}"><img src="${k === 'hampers' ? '/media/hamper-sample.jpg' : img(DRINKS[0].image)}" alt="" loading="lazy" /><div><h3>${esc(COLLECTION_SEO[k].h1)}</h3><p>${esc(COLLECTION_SEO[k].eyebrow)}</p></div></a>`).join('')}</div></section>
</main>
${FOOTER()}
</body>
</html>
`
}

export function buildProductPages(dist) {
  const today = new Date().toISOString().slice(0, 10)
  const urls = [{ loc: SITE + '/', priority: '1.0', image: SITE + '/media/og-image.jpg' }]
  for (const id of ORDER) {
    const p = item(id)
    if (!p || !SEO[id] || !SLUGS[id]) throw new Error('missing product, copy or slug for ' + id)
    const dir = path.join(dist, 'products', SLUGS[id])
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, 'index.html'), page(p))
    urls.push({ loc: SITE + productUrl(id), priority: '0.8', image: SITE + img(p.image) })
  }
  for (const key of Object.keys(COLLECTIONS)) {
    const dir = path.join(dist, COLLECTIONS[key].replace(/^\/|\/$/g, ''))
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, 'index.html'), collectionPage(key))
    urls.push({ loc: SITE + COLLECTIONS[key], priority: '0.9', image: key === 'hampers' ? SITE + '/media/hamper-sample.jpg' : SITE + img((key === 'sodas' ? DRINKS : key === 'peanuts' ? PEANUTS : CHOCOLATES)[0].image) })
  }
  fs.writeFileSync(path.join(dist, '404.html'), notFoundPage())
  // Story booklets (public/book), reached from QR cards; not in the site menu.
  for (const [u, im] of [['/book/', '/book/media/og-main.jpg'], ['/book/fizzy/', '/book/media/og-fizzy.jpg'], ['/book/treats/', '/book/media/og-treats.jpg']]) {
    const f = path.join(dist, u, 'index.html')
    if (!fs.existsSync(f)) continue
    urls.push({ loc: SITE + u, priority: '0.6', image: SITE + im })
    if (GA_ID) { const h = fs.readFileSync(f, 'utf8'); if (!h.includes('googletagmanager')) fs.writeFileSync(f, h.replace('</head>', gaTag() + '\n</head>')) }
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${today}</lastmod><priority>${u.priority}</priority><image:image><image:loc>${u.image}</image:loc></image:image></url>`).join('\n')}
</urlset>
`
  fs.writeFileSync(path.join(dist, 'sitemap.xml'), xml)
  return urls.length - 1
}
