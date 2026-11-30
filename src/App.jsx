import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { FAQ_GROUPS } from './faq.js'
import { productUrl, COLLECTIONS } from './slugs.js'
import { loadSoldOut } from './stock.js'
import { CATEGORIES, PRODUCTS, MORE_PRODUCTS, ALL_ITEMS, WHATSAPP_NUMBER, WHATSAPP_DISPLAY, BENEFITS, LABELS, DRINKS, PEANUTS, SPREADS, CHOCOLATES, CHOCOLATE_BOXES, SOCIAL, GOOD_MARKET_URL, REVIEW_URL, HAMPER_BOXES, HAMPER_PRESETS, MIN_BOX_PRICE, PRESET_DISCOUNT, isSoldOut, isSizeSoldOut, setLiveSoldOut, fmt, fmtPrice } from './data.js'

// Products whose origin story is told in the kithul process section (video + steps).
const PROCESS_ORIGIN = ['kithul-jaggery', 'kithul-treacle']

// True while a customer is building a hamper: Add buttons then add to the hamper.
const track = (name, params = {}) => { try { if (typeof window !== 'undefined' && window.gtag) window.gtag('event', name, params) } catch { /* ignore */ } }
const BinIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6" />
  </svg>
)
const ORDER_KEY = 'tropicai_order_v1'
const whenText = (t) => { try { return new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true }) } catch { return '' } }
const HamperCtx = createContext(false)
const HAMPER_KEY = 'tropicai_hampers_v1'
const DRAFT_KEY = 'tropicai_hamper_draft_v1'
const loadJSON = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const saveJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* ignore */ } }

const CART_KEY = 'tropicai_cart_v2'
const keyOf = (id, vi) => `${id}::${vi}`
const parseKey = (k) => { const [id, vi] = k.split('::'); return { id, vi: Number(vi) || 0 } }
const qtyOf = (cart, id) => Object.entries(cart).reduce((s, [k, q]) => (parseKey(k).id === id ? s + q : s), 0)

function LazyLoopVideo({ src, ...rest }) {
  const ref = useRef(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) { setOn(true); return }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setOn(true); if (el.src) el.play().catch(() => {}) } else if (el.pause) el.pause()
    }, { rootMargin: '200px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    // iPhone Safari only autoplays when the video is truly muted (React does not write the muted attribute)
    const el = ref.current
    if (!on || !el) return
    el.muted = true; el.defaultMuted = true; el.setAttribute('muted', ''); el.setAttribute('playsinline', '')
    el.play().catch(() => {})
  }, [on])
  return <video ref={ref} src={on ? src : undefined} autoPlay muted loop playsInline preload="none" {...rest} />
}

function ProductImage({ p, className }) {
  if (!p.image) return <div className={`img-ph ${className || ''}`}><Logo size={72} /><span>{p.name}</span></div>
  return <img className={className} src={p.image} alt={`Tropicai ${p.name}${p.sinhala ? ` (${p.sinhala})` : ''} from ${p.origin}, Sri Lanka`} style={{ objectPosition: p.focus || 'center' }} loading="lazy" />
}

function useAvailableSize(p, vi, setVi) {
  useEffect(() => {
    if (!p || !isSizeSoldOut(p.id, vi)) return
    const j = p.variants.findIndex((_, i) => !isSizeSoldOut(p.id, i))
    if (j >= 0 && j !== vi) setVi(j)
  })
}

function SizePicker({ p, vi, setVi }) {
  useAvailableSize(p, vi, setVi)
  if (p.variants.length < 2) return <p className="size">{p.variants[0].label || '\u00a0'}</p>
  return (
    <div className="sizes">
      {p.variants.map((v, i) => (
        <button key={i} className={(i === vi ? 'size-pill on' : 'size-pill') + (isSizeSoldOut(p.id, i) ? ' gone' : '')} onClick={() => setVi(i)} disabled={isSizeSoldOut(p.id, i) && !isSoldOut(p.id)} title={isSizeSoldOut(p.id, i) ? 'Sold out' : undefined}>{v.label}{isSizeSoldOut(p.id, i) && <small> sold out</small>}</button>
      ))}
    </div>
  )
}
const loadCart = () => {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || {} } catch { return {} }
}

function Logo({ size = 40 }) {
  return <img src="./media/logo-mark.png" width={size} height={size} alt="" aria-hidden="true" style={{ objectFit: 'contain' }} />
}

const WaIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.4-.2Z" />
  </svg>
)

const Icon = {
  instagram: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" /></svg>
  ),
  tiktok: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 3c.3 2.3 1.7 3.9 4 4.1v3.1a7.3 7.3 0 0 1-4-1.2v6.2a5.8 5.8 0 1 1-5.8-5.8c.3 0 .6 0 .9.1v3.2a2.7 2.7 0 1 0 1.9 2.6V3h3Z" /></svg>
  ),
  facebook: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3a21 21 0 0 0-2.3-.1c-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1Z" /></svg>
  ),
}

function SocialLinks({ className = '' }) {
  return (
    <div className={`social ${className}`}>
      {[['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['facebook', 'Facebook']].map(([k, name]) => (
        <a key={k} href={SOCIAL[k].url} target="_blank" rel="noopener noreferrer" aria-label={`Tropicai on ${name}`} title={`${name} · ${SOCIAL[k].handle}`}>
          {Icon[k]}<span>{name}</span>
        </a>
      ))}
    </div>
  )
}

const NAV_GROUPS = [
  { label: 'Shop', links: [['#shop', 'Kithul, grains & herbal'], ['#fizzy', 'Fizzy Corner'], ['#peanuts', 'Peanuts & spreads'], ['#chocolates', 'Christmas chocolates']] },
  { label: 'Gifting', links: [['#hampers', 'Hampers']] },
  { label: 'About', links: [['#story', 'Our story'], ['#process', 'Process'], ['#faq', 'FAQ'], ['#contact', 'Contact']] },
]

function Header({ count, onCart }) {
  const [menu, setMenu] = useState(false)
  return (
    <>
    <header className="header">
      <a href="#top" className="brand">
        <Logo size={42} />
        <img className="wordmark-img" src="./media/logo-wordmark.png" alt="Tropicai" />
      </a>
      <nav className="nav">
        <div className="nav-dd">
          <a href="#shop" className="nav-top">Shop <span className="caret" aria-hidden="true">▾</span></a>
          <div className="nav-menu">
            <a href="#shop"><span aria-hidden="true">🌾</span>Kithul, grains &amp; herbal<small>Farm direct harvest</small></a>
            <a href="#fizzy"><span aria-hidden="true">🫧</span>Fizzy Corner<small>Ginger bug sodas</small></a>
            <a href="#peanuts"><span aria-hidden="true">🥜</span>Peanuts &amp; spreads<small>Roasted, flavoured jars</small></a>
            <a href="#chocolates"><span aria-hidden="true">🍫</span>Christmas chocolates<small>Limited season</small></a>
          </div>
        </div>
        <a href="#hampers">Hampers</a>
        <div className="nav-dd">
          <a href="#story" className="nav-top">Our Story <span className="caret" aria-hidden="true">▾</span></a>
          <div className="nav-menu">
            <a href="#story"><span aria-hidden="true">👨‍🌾</span>Who grew it<small>The farmers and us</small></a>
            <a href="#process"><span aria-hidden="true">🍯</span>Process<small>How kithul is made</small></a>
          </div>
        </div>
        <a href="#faq">FAQ</a>
        <a href="#contact">Contact</a>
      </nav>      <button className="burger" onClick={() => setMenu(true)} aria-label="Open menu"><span /><span /><span /></button>
      <button className="cart-btn" onClick={onCart} aria-label="Open cart">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 7h12l-1 13H7L6 7Z" /><path d="M9 7a3 3 0 0 1 6 0" /></svg>
        <span>Cart</span>
        {count > 0 && <b className="badge">{count}</b>}
      </button>
    </header>
      <div className={menu ? 'scrim show' : 'scrim'} onClick={() => setMenu(false)} />
      <aside className={menu ? 'mnav open' : 'mnav'} aria-hidden={!menu}>
        <button className="x" onClick={() => setMenu(false)} aria-label="Close menu">×</button>
        {NAV_GROUPS.map((g) => (
          <div key={g.label} className="mnav-group">
            <p>{g.label}</p>
            {g.links.map(([href, label]) => <a key={href} href={href} onClick={() => setMenu(false)}>{label}</a>)}
          </div>
        ))}
      </aside>
    </>
  )
}

const HERO_ORDER = ['kithul-jaggery', 'kithul-treacle', 'bael-flower', 'ranawara', 'water-lily-rice', 'meneri-rice']

function useSlides() {
  return useMemo(() => {
    const hero = HERO_ORDER.map((id) => PRODUCTS.find((x) => x.id === id))
    return [
      {
        key: 'raw', kind: 'raw', label: 'Raw products', href: '#shop', cta: 'Shop the harvest',
        kicker: 'Raw product range', title: 'Pure, natural harvest',
        tagline: 'Kithul jaggery and treacle, beli mal, ranawara, olu haal and meneri, straight from Lakshapana and Thanamalwila.',
        tiles: hero.map((p, j) => ({ src: p.image, focus: p.focus, name: ['Jaggery', 'Treacle', 'Beli Mal', 'Ranawara', 'Olu Haal', 'Meneri'][j] })),
      },
      {
        key: 'fizzy', kind: 'fizzy', label: 'Fizzy drinks', href: '#fizzy', cta: 'Explore the Fizzy Corner',
        kicker: 'The Fizzy Corner', title: 'Ginger bug sodas',
        tagline: 'Pineapple, mango, pomegranate, sweet orange, watermelon and lime. Naturally sparkling, no sugar added, sweetened with bee honey.',
        tiles: [{ src: './media/fizzy/banner-fizzy.jpg' }],
      },
      {
        key: 'peanuts', kind: 'peanuts', label: 'Peanuts', href: '#peanuts', cta: 'Shop the peanuts',
        kicker: 'Snack time', title: 'Flavoured peanuts',
        tagline: 'Classic, Chocolate, Kithul and Spicy. Real Thanamalwila peanuts, roasted and tossed in flavour. Plus peanut butter and chocolate peanut spread.',
        tiles: [{ src: './media/peanuts/banner-peanuts.jpg' }],
      },
      {
        key: 'hampers', kind: 'hampers', label: 'Gift hampers', href: '#hampers', cta: 'Build your hamper',
        kicker: 'Gifting · New', title: 'Create your own hamper',
        tagline: "A healthy hamper isn't just a gift. It's a gesture. Hand pick wholesome favourites and we'll make them into a Tropicai gift.",
        tiles: [{ src: './media/hamper-sample.jpg' }],
      },
    ]
  }, [])
}

function Banner() {
  const slides = useSlides()
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const touch = useRef(null)
  const swiped = useRef(false)
  const n = slides.length
  const go = (k) => setI((k + n) % n)
  const [seen, setSeen] = useState(() => new Set([0, 1]))
  useEffect(() => { setSeen((x) => (x.has(i) && x.has((i + 1) % n) ? x : new Set([...x, i, (i + 1) % n]))) }, [i, n])
  useEffect(() => {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (paused || reduce) return
    const t = setInterval(() => setI((x) => (x + 1) % n), 6000)
    return () => clearInterval(t)
  }, [paused, n])
  return (
    <section className="banner" id="top" aria-roledescription="carousel" aria-label="Our product ranges"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; swiped.current = false }}
      onTouchEnd={(e) => { if (touch.current == null) return; const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 40) { swiped.current = true; go(i + (d < 0 ? 1 : -1)) } touch.current = null }}>
      <div className="bn-track">
        {slides.map((s, k) => (
          <a key={s.key} href={s.href} className={`bn-slide bn-${s.kind}${k === i ? ' on' : ''}`} aria-hidden={k !== i} tabIndex={k === i ? 0 : -1}
            onClick={(e) => { if (swiped.current) { e.preventDefault(); swiped.current = false } }}>
            {s.kind === 'fizzy' && <Droplets count={60} seed={5} />}
            <div className="bn-inner">
              <div className="bn-text">
                <p className="bn-kicker">{s.kicker}</p>
                <h2>{s.title}</h2>
                <p className="bn-line">{s.tagline}</p>
                <div className="bn-foot">
                  <span className="btn bn-btn">{s.cta} →</span>
                </div>
              </div>
              <div className={`bn-tiles t${s.tiles.length}`}>
                {s.tiles.map((t, j) => (
                  <div key={j} className="bn-tile" style={{ '--d': `${j * 70}ms` }}>
                    {seen.has(k) && <img src={t.src} alt="" decoding="async" fetchPriority={k === 0 && j === 0 ? 'high' : undefined} style={{ objectPosition: t.focus || 'center' }} />}
                    {t.name && <span>{t.name}</span>}
                  </div>
                ))}
              </div>
            </div>
          </a>
        ))}
      </div>
      <button className="bn-nav prev" onClick={() => go(i - 1)} aria-label="Previous slide">‹</button>
      <button className="bn-nav next" onClick={() => go(i + 1)} aria-label="Next slide">›</button>
      <div className="bn-dots" role="tablist">
        {slides.map((s, k) => (
          <button key={s.key} role="tab" aria-selected={k === i} className={k === i ? 'on' : ''} onClick={() => go(k)}>
            {s.label}
            {k === i && !paused && <span className="rail-bar" key={i} />}
          </button>
        ))}
      </div>
    </section>
  )
}

function Intro({ onViewCert }) {
  return (
    <section className="intro">
      <div className="gm-hero gm-wide" id="good-market">
        <img loading="lazy" decoding="async" src="./media/good-market-seal.png" alt="Good Market Approved seal" />
        <div className="gm-wide-text">
          <strong>Good Market approved</strong>
          <span>Certified since 25 May 2026 · Good for people, good for the planet</span>
        </div>
        <div className="gm-hero-links">
          <button onClick={onViewCert}>View certificate</button>
          <a href={GOOD_MARKET_URL} target="_blank" rel="noopener noreferrer">See us on Good Market ↗</a>
        </div>
      </div>
      <div className="intro-map">
        <LazyLoopVideo src="./media/sourcing-map.mp4" poster="./media/sourcing-map.jpg" aria-label="Map of Sri Lanka showing where Tropicai sources its products" />
        <div className="map-legend">
          <span><b>📍 Lakshapana</b> Kithul treacle, jaggery and flour</span>
          <span><b>📍 Thanamalwila</b> Grains, herbal flowers and peanuts</span>
        </div>
      </div>
      <div className="intro-text">
        <h1>Nature's purest, <em>delivered to your doorstep.</em></h1>
        <p className="lead">Kithul from Lakshapana. Grains, herbal flowers and peanuts from Thanamalwila. Made by hand, packed with care.</p>
        <div className="hero-cta">
          <a href="#shop" className="btn primary">Shop the harvest</a>
          <a href="#process" className="btn ghost">Watch how it's made</a>
        </div>
        <div className="natural">
          <span className="natural-leaf" aria-hidden="true">🌿</span>
          <div>
            <strong>100%</strong>
            <em>Natural</em>
          </div>
          <p>Straight from Sri Lankan farms to your kitchen.</p>
        </div>
      </div>
    </section>
  )
}

function ProductCard({ p, qty, onAdd, onOpen }) {
  const building = useContext(HamperCtx)
  const [vi, setVi] = useState(0)
  const v = p.variants[vi]
  return (
    <article className={isSoldOut(p.id) ? 'card sold' : 'card'}>
      <div className="card-media">
        <button className="card-img" onClick={() => onOpen(p)} aria-label={`View ${p.name}`}>
          <ProductImage p={p} />
        </button>
        <span className="origin-pill">{p.origin}</span>
        {(BENEFITS[p.id] || LABELS[p.id] || PROCESS_ORIGIN.includes(p.id)) && (
          <div className="media-chips">
            {BENEFITS[p.id] && <button className="chip-link benefits-chip" onClick={() => onOpen(p, 'benefits')}>♥ Health benefits</button>}
            {LABELS[p.id] && <button className="chip-link origin-chip" onClick={() => onOpen(p, 'origin')}>🌿 Origin & how to enjoy</button>}
            {PROCESS_ORIGIN.includes(p.id) && <a className="chip-link origin-chip" href="#process">🌿 Origin & how it's made</a>}
          </div>
        )}
      </div>
      <div className="card-body">
        <div className="card-head">
          <h3>{p.name}</h3>
          <span className="si">{p.sinhala}</span>
        </div>
        <SizePicker p={p} vi={vi} setVi={setVi} />
        <p className="blurb">{p.blurb}</p>
        {BENEFITS[p.id] && <button className="benefit-link" onClick={() => onOpen(p, 'benefits')}>See health benefits →</button>}
        <div className="card-foot">
          <span className={v.price == null ? 'price req' : 'price'}>{fmtPrice(v.price)}</span>
          {isSizeSoldOut(p.id, vi) ? <button className="btn small soldout-btn" disabled>Sold out</button> : (
          <button className={building ? 'btn small primary to-hamper' : 'btn small primary'} onClick={() => onAdd(p.id, vi)}>
            {building ? '🎁 Add to hamper' : v.price == null ? (qty ? `Asked (${qty}) +` : 'Ask +') : qty ? `Added (${qty}) +` : 'Add to cart'}
          </button>
          )}
        </div>
      </div>
    </article>
  )
}

function Shop({ cart, add, open }) {
  const [cat, setCat] = useState('all')
  const list = PRODUCTS.filter((p) => cat === 'all' || p.category === cat)
  const more = MORE_PRODUCTS.filter((p) => cat === 'all' || p.category === cat)
  return (
    <section className="shop" id="shop">
      <div className="section-head">
        <p className="eyebrow">The harvest</p>
        <h2>Shop Tropicai</h2>
        <p>Add what you love to your cart, then send the order straight to us on WhatsApp. We confirm delivery and payment with you directly.</p>
      </div>
      <div className="filters" role="tablist">
        {CATEGORIES.map((c) => (
          <button key={c.id} className={cat === c.id ? 'chip on' : 'chip'} onClick={() => setCat(c.id)}>{c.label}</button>
        ))}
      </div>
      <div className="grid">
        {list.map((p) => <ProductCard key={p.id} p={p} qty={qtyOf(cart, p.id)} onAdd={add} onOpen={open} />)}
      </div>
      {more.length > 0 && (
        <div className="more">
          <h3>Also from our farms</h3>
          <p>Seasonal and limited items. Add them to your order and we'll confirm price and availability on WhatsApp.</p>
          <div className="more-list">
            {more.map((p) => (
              <button key={p.id} className={qtyOf(cart, p.id) ? 'more-item on' : 'more-item'} onClick={() => add(p.id, 0)}>
                <Logo size={22} />
                <span>
                  <strong>{p.name}</strong>
                  <small>{p.sinhala} · {p.origin}</small>
                </span>
                <em>{qtyOf(cart, p.id) ? `In cart (${qtyOf(cart, p.id)})` : 'Ask +'}</em>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

function rand(seed) {
  let x = seed
  return () => { x = (x * 9301 + 49297) % 233280; return x / 233280 }
}

function Droplets({ count = 40, seed = 1 }) {
  const drops = useMemo(() => {
    const r = rand(seed)
    return Array.from({ length: count }, () => {
      const size = 3 + Math.pow(r(), 3) * 24
      return { left: r() * 100, top: r() * 100, size, stretch: 1 + r() * 0.35, o: 0.45 + r() * 0.5 }
    })
  }, [count, seed])
  return (
    <div className="droplets" aria-hidden="true">
      {drops.map((d, i) => (
        <span key={i} style={{ left: `${d.left}%`, top: `${d.top}%`, width: d.size, height: d.size * d.stretch, opacity: d.o }} />
      ))}
    </div>
  )
}

function Bubbles({ count = 26 }) {
  const items = useMemo(() => {
    const r = rand(42)
    return Array.from({ length: count }, () => ({ left: r() * 100, size: 3 + r() * 9, dur: 7 + r() * 10, delay: -r() * 17 }))
  }, [count])
  return (
    <div className="bubbles" aria-hidden="true">
      {items.map((b, i) => (
        <span key={i} style={{ left: `${b.left}%`, width: b.size, height: b.size, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s` }} />
      ))}
    </div>
  )
}

function PeanutCard({ p, qty, onAdd, onOpen }) {
  const building = useContext(HamperCtx)
  const v = p.variants[0]
  return (
    <article className={isSoldOut(p.id) ? 'pn-card sold' : 'pn-card'}>
      <button className="pn-img" onClick={() => onOpen(p)} aria-label={`View ${p.name}`}>
        <img src={p.image} alt={p.name} loading="lazy" />
        <span className={`pn-taste ${p.taste.toLowerCase()}`}>{p.taste}</span>
      </button>
      <div className="pn-body">
        <h3><span aria-hidden="true">{p.emoji}</span> {p.short} {p.sinhala && <span className="si">{p.sinhala}</span>}</h3>
        <p className="pn-blurb">{p.blurb}</p>
        <div className="card-foot">
          <span className="price">{fmt(v.price)} <small>/ {v.label}</small></span>
          {isSoldOut(p.id) ? <button className="btn small soldout-btn" disabled>Sold out</button> : (
          <button className={building ? 'btn small primary to-hamper' : 'btn small primary'} onClick={() => onAdd(p.id, 0)}>{building ? '🎁 Add to hamper' : qty ? `Added (${qty}) +` : 'Add to cart'}</button>
          )}
        </div>
      </div>
    </article>
  )
}

function Peanuts({ cart, add, open }) {
  return (
    <section className="peanuts" id="peanuts">
      <div className="pn-inner">
        <div className="section-head">
          <p className="eyebrow">Snack time</p>
          <h2>Roasted peanuts and spreads</h2>
          <p>Real Thanamalwila peanuts, roasted and tossed in your favourite flavour. Four flavours at {fmt(550)} a 100g jar, plus two spreads made from the same peanuts.</p>
        </div>
        <div className="pn-grid">
          {PEANUTS.map((p) => <PeanutCard key={p.id} p={p} qty={qtyOf(cart, p.id)} onAdd={add} onOpen={open} />)}
        </div>
        <div className="pn-spreads-head">
          <h3>Peanut spreads</h3>
          <p>250g jars · No sugar added · Sweetened with bee honey</p>
        </div>
        <div className="pn-grid pn-spreads">
          {SPREADS.map((p) => <PeanutCard key={p.id} p={p} qty={qtyOf(cart, p.id)} onAdd={add} onOpen={open} />)}
        </div>
        <p className="pn-note">🥜 Mix and match: pick a few flavours and we'll pack them together for your order.</p>
      </div>
    </section>
  )
}

function Chocolates({ cart, add, open }) {
  return (
    <section className="peanuts chocolates" id="chocolates">
      <div className="pn-inner">
        <div className="section-head">
          <p className="eyebrow">Christmas · Limited season</p>
          <h2>Christmas chocolates</h2>
          <p>Handcrafted and 100% natural, made with Lakshapana kithul and Thanamalwila peanuts. {fmt(100)} a piece, or save with a box. Perfect for your hamper.</p>
        </div>
        <div className="pn-grid ch-grid">
          {CHOCOLATES.map((p) => <PeanutCard key={p.id} p={p} qty={qtyOf(cart, p.id)} onAdd={add} onOpen={open} />)}
        </div>
        <div className="pn-spreads-head">
          <h3>Gift boxes</h3>
          <p>Mixed for you · Tell us any favourites on WhatsApp</p>
        </div>
        <div className="pn-grid pn-spreads">
          {CHOCOLATE_BOXES.map((p) => <PeanutCard key={p.id} p={p} qty={qtyOf(cart, p.id)} onAdd={add} onOpen={open} />)}
        </div>
        <p className="pn-note">⚠️ Contains peanuts · may contain traces. Store below 25 °C.</p>
      </div>
    </section>
  )
}

function Snowfall() {
  // Light on memory for iPhones: one screen sized canvas fixed to the viewport, drawn only inside
  // the hamper section's area and only while the section is on screen. Pixel ratio is capped and
  // address bar show/hide (height only changes) does not rebuild it.
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current
    if (!cv || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return
    const ctx = cv.getContext('2d')
    const sec = cv.closest('section')
    if (!ctx || !sec) return
    let w = 0, h = 0, raf = 0, on = false, flakes = [], lastW = 0
    const size = () => {
      const nw = window.innerWidth, nh = Math.max(window.innerHeight, 400)
      if (nw === lastW && flakes.length) return
      lastW = nw; w = nw; h = nh + 120
      const d = Math.min(window.devicePixelRatio || 1, 1.5)
      cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.height = h + 'px'; ctx.setTransform(d, 0, 0, d, 0, 0)
      const n = Math.round(Math.min(70, (w * h) / 9000))
      flakes = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2 + 0.8, s: Math.random() * 0.5 + 0.3, d: Math.random() * 6.28, o: Math.random() * 0.5 + 0.35 }))
    }
    const tick = () => {
      ctx.clearRect(0, 0, w, h)
      const r = sec.getBoundingClientRect()
      const top = Math.max(0, r.top), bottom = Math.min(h, r.bottom)
      if (bottom > top) {
        ctx.save(); ctx.beginPath(); ctx.rect(0, top, w, bottom - top); ctx.clip()
        for (const f of flakes) {
          f.y += f.s; f.d += 0.01; f.x += Math.sin(f.d) * 0.35
          if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w }
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fillStyle = 'rgba(255,255,255,' + f.o + ')'; ctx.fill()
        }
        ctx.restore()
      }
      if (on) raf = requestAnimationFrame(tick)
    }
    size()
    const start = () => { if (!on) { on = true; cv.style.opacity = '1'; raf = requestAnimationFrame(tick) } }
    const stop = () => { on = false; cancelAnimationFrame(raf); ctx.clearRect(0, 0, w, h); cv.style.opacity = '0' }
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())) : null
    if (io) io.observe(sec); else start()
    const onResize = () => size()
    window.addEventListener('resize', onResize)
    return () => { stop(); if (io) io.disconnect(); window.removeEventListener('resize', onResize) }
  }, [])
  return <canvas ref={ref} className="snow" aria-hidden="true" />
}

// Small animated characters that peek over each ready made hamper card.
function HamperCharm({ id }) {
  if (id === 'santas-sweet-box') return (
    <svg className="charm charm-santa" viewBox="0 0 90 90" aria-hidden="true">
      <g className="santa-body">
        <g className="santa-wave">
          <rect x="66" y="50" width="8" height="16" rx="4" fill="#c8202f" />
          <circle cx="70" cy="47" r="6" fill="#c8202f" />
          <rect x="64" y="62" width="12" height="5" rx="2.5" fill="#fff" />
        </g>
        <circle cx="45" cy="52" r="17" fill="#f6cfae" />
        <path d="M27 50 Q26 76 45 84 Q64 76 63 50 Q58 62 45 62 Q32 62 27 50Z" fill="#fff" />
        <ellipse cx="39.5" cy="61" rx="6.5" ry="3.4" fill="#fff" />
        <ellipse cx="50.5" cy="61" rx="6.5" ry="3.4" fill="#fff" />
        <circle cx="45" cy="57" r="2.6" fill="#e9887a" />
        <g className="santa-eyes"><circle cx="39" cy="50" r="2" fill="#2b1a10" /><circle cx="51" cy="50" r="2" fill="#2b1a10" /></g>
        <circle cx="34.5" cy="56" r="2.6" fill="#f3a39a" opacity=".7" />
        <circle cx="55.5" cy="56" r="2.6" fill="#f3a39a" opacity=".7" />
        <g className="santa-hat">
          <path d="M27 42 Q30 14 52 10 Q66 8 72 22 Q60 18 58 28 L63 42Z" fill="#c8202f" />
          <circle className="santa-pom" cx="72" cy="22" r="5.5" fill="#fff" />
        </g>
        <rect x="24" y="38" width="42" height="9" rx="4.5" fill="#fff" />
      </g>
    </svg>
  )
  if (id === 'grand-tropicai') return (
    <svg className="charm charm-tree" viewBox="0 0 90 100" aria-hidden="true">
      <rect x="40" y="82" width="10" height="12" rx="2" fill="#7a4a24" />
      <path d="M45 20 L70 52 H20Z" fill="#2f7a3e" />
      <path d="M45 34 L76 70 H14Z" fill="#276b35" />
      <path d="M45 50 L82 86 H8Z" fill="#1f5c2c" />
      <path d="M24 60 Q45 70 66 58 M18 78 Q45 90 72 76" stroke="#e8b964" strokeWidth="1.6" fill="none" opacity=".85" />
      <g className="tree-lights">
        <circle cx="36" cy="46" r="3" fill="#e0484f" /><circle cx="54" cy="44" r="3" fill="#e8b964" />
        <circle cx="30" cy="63" r="3" fill="#e8b964" /><circle cx="48" cy="66" r="3" fill="#7fc8ff" />
        <circle cx="62" cy="61" r="3" fill="#e0484f" /><circle cx="24" cy="80" r="3" fill="#7fc8ff" />
        <circle cx="42" cy="84" r="3" fill="#e0484f" /><circle cx="60" cy="80" r="3" fill="#e8b964" />
      </g>
      <g className="tree-star"><path d="M45 4 L48.5 12.5 L57.5 12.8 L50.5 18.4 L53 27 L45 22 L37 27 L39.5 18.4 L32.5 12.8 L41.5 12.5Z" fill="#f5c04e" /></g>
    </svg>
  )
  if (id === 'healthy-rehearsal') return (
    <svg className="charm charm-tea" viewBox="0 0 90 90" aria-hidden="true">
      <g className="tea-steam" fill="none" stroke="#fbf3e3" strokeWidth="2.4" strokeLinecap="round">
        <path d="M34 34 Q28 26 34 18 Q40 10 34 2" /><path d="M45 34 Q39 26 45 18 Q51 10 45 2" /><path d="M56 34 Q50 26 56 18 Q62 10 56 2" />
      </g>
      <ellipse cx="45" cy="80" rx="32" ry="6" fill="#e9dcc4" />
      <path d="M17 40 H73 Q72 74 45 76 Q18 74 17 40Z" fill="#fbf3e3" />
      <path d="M73 46 Q86 46 84 56 Q82 66 70 64" stroke="#fbf3e3" strokeWidth="5" fill="none" />
      <ellipse cx="45" cy="40" rx="28" ry="5" fill="#c9852f" />
      <ellipse cx="45" cy="40" rx="28" ry="5" fill="none" stroke="#c9974f" strokeWidth="1.5" />
      <g className="tea-leaf"><path d="M30 58 Q38 48 48 56 Q40 64 30 58Z" fill="#5fae6a" /><path d="M31 58 Q39 55 46 56" stroke="#2f6b3a" strokeWidth="1" fill="none" /></g>
    </svg>
  )
  return (
    <svg className="charm charm-drip" viewBox="0 0 90 100" aria-hidden="true">
      <g className="drip-sparkles" fill="#f5c04e">
        <path d="M14 18 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" /><path d="M76 30 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6z" />
      </g>
      <path d="M46 18 L82 4" stroke="#8a5a2b" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="38" cy="24" rx="14" ry="11" fill="#b07636" />
      <path d="M26 20 H50 M25 25 H51 M27 30 H49" stroke="#7a4a1e" strokeWidth="2" />
      <path d="M30 32 Q38 42 46 32 Q44 40 38 44 Q32 40 30 32Z" fill="#d98e1f" />
      <path className="drip-drop" d="M38 46 Q31 56 38 60 Q45 56 38 46Z" fill="#e8a020" />
    </svg>
  )
}

function Hampers({ onStart, building }) {
  const pct = Math.round(PRESET_DISCOUNT * 100)
  return (
    <section className="hampers xmas" id="hampers">
      <Snowfall />
      <div className="xmas-lights" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ animationDelay: `${(i % 7) * 0.45}s` }} />)}</div>
      <div className="hm-head">
        <p className="eyebrow">✦ Christmas gifting ✦</p>
        <h2>Christmas hampers</h2>
        <p>Healthy and festive, in one box. Pick a ready made hamper at <b>{pct}% off</b>, or build your own.</p>
      </div>
      <div className="hm-diy">
        <div className="hm-art" aria-hidden="true">
          <img src="./media/hamper-sample.jpg" alt="" decoding="async" />
          <span className="hm-caption">Sample hamper</span>
        </div>
        <div className="hm-text">
          <p className="eyebrow">Make it yours</p>
          <h3>Create your own hamper</h3>
          <ol className="hm-steps">
            <li><b>1</b><span>Start a hamper</span></li>
            <li><b>2</b><span>Tap <em>Add to hamper</em> on anything in the shop</span></li>
            <li><b>3</b><span>Pick a box (from {fmt(MIN_BOX_PRICE)}), add a gift message, and send</span></li>
          </ol>
          <button className="btn primary" onClick={() => onStart(null)}>🎁 {building ? 'Continue your hamper' : 'Start a hamper'}</button>
        </div>
      </div>
      <div className="hm-peek">
        <p className="hm-peek-title">Or pick one of our <b>4 ready made hampers</b> at {pct}% off</p>
        <div className="hm-peek-row">
          {HAMPER_PRESETS.map((h) => (
            <a key={h.id} href={`#preset-${h.id}`} className="hm-peek-card" onClick={(e) => { e.preventDefault(); document.getElementById(`preset-${h.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>
              <img src={h.image} alt="" decoding="async" />
              <span><b>{h.name}</b><small>{fmt(Math.round(presetValue(h) * (1 - PRESET_DISCOUNT)))}</small></span>
            </a>
          ))}
        </div>
        <span className="hm-peek-more" aria-hidden="true">See all 4 below ↓</span>
      </div>
      <div className="hm-presets">
        <div className="hm-preset-grid">
          {HAMPER_PRESETS.map((h) => {
            const items = h.items.map(([id, vi, q]) => ({ p: ALL_ITEMS.find((x) => x.id === id), vi, q })).filter((x) => x.p)
            const count = items.reduce((t, x) => t + x.q, 0)
            const total = presetValue(h)
            const off = Math.round(total * (1 - PRESET_DISCOUNT))
            return (
              <article key={h.id} id={`preset-${h.id}`} className="hm-preset">
                <div className="hm-preset-media">
                  <div className="hm-preset-img"><img src={h.image} alt={`${h.name}: ${items.map((x) => x.p.name).join(', ')}`} loading="lazy" /></div>
                  <HamperCharm id={h.id} />
                  <h4 className="hm-sticker"><small>{h.emoji} Tropicai</small>{h.name}</h4>
                </div>
                <div className="hm-preset-body">
                  <p className="hm-kicker">{count} items</p>
                  <p className="hm-tag">{h.tagline}</p>
                  <p className="hm-contents">{h.contents}</p>
                  <div className="hm-preset-foot">
                    <div className="hm-price"><span className="hm-was"><s>{fmt(total)}</s><em>{pct}% off</em></span><strong>{fmt(off)}</strong><small>+ box from {fmt(MIN_BOX_PRICE)}</small></div>
                    <button className="btn small primary" onClick={() => onStart(h.id)}>Start with this</button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
        <p className="hm-note">Add or remove anything after you start. The {pct}% applies while everything in the ready made hamper stays in.</p>
      </div>
    </section>
  )
}

function hamperLines(h) {
  return Object.entries(h.items)
    .map(([key, qty]) => {
      const { id, vi } = parseKey(key)
      const item = ALL_ITEMS.find((p) => p.id === id)
      return { key, item, v: item && item.variants[vi], qty }
    })
    .filter((l) => l.item && l.v && l.qty > 0)
}
const hamperItemsTotal = (h) => hamperLines(h).reduce((t, l) => t + (l.v.price || 0) * l.qty, 0)
const hamperCount = (h) => Object.values(h.items).reduce((a, b) => a + b, 0)
const boxOf = (h) => HAMPER_BOXES.find((b) => b.id === h.box) || HAMPER_BOXES[0]
const presetOf = (h) => HAMPER_PRESETS.find((p) => p.id === h.presetId)
const presetValue = (pr) => pr.items.reduce((t, [id, vi, q]) => { const it = ALL_ITEMS.find((x) => x.id === id); return t + (it ? it.variants[vi].price * q : 0) }, 0)
// 5% off a ready made hamper's own contents while all of them are still in it.
const presetDiscount = (h) => {
  const pr = h && presetOf(h)
  if (!pr) return 0
  const all = pr.items.every(([id, vi, q]) => (h.items[keyOf(id, vi)] || 0) >= q)
  return all ? Math.round(presetValue(pr) * PRESET_DISCOUNT) : 0
}
const hamperTotal = (h) => hamperItemsTotal(h) - presetDiscount(h) + (boxOf(h).price || 0)

function HamperDrawer({ open, draft, setDraft, onClose, onFinish, onDiscard }) {
  if (!draft) return null
  const lines = hamperLines(draft)
  const setQ = (key, q) => setDraft((d) => {
    const items = { ...d.items }
    if (q <= 0) delete items[key]; else items[key] = q
    return { ...d, items }
  })
  const set = (k) => (e) => setDraft((d) => ({ ...d, [k]: e.target.value }))
  return (
    <>
      <div className={open ? 'scrim show' : 'scrim'} onClick={onClose} />
      <aside className={open ? 'drawer open hamper-drawer' : 'drawer hamper-drawer'} aria-hidden={!open}>
        <div className="drawer-head">
          <h3>🎁 Your hamper</h3>
          <button className="x" onClick={onClose} aria-label="Close hamper">×</button>
        </div>
        <div className="drawer-body">
          {draft.preset && <p className="hd-preset">Started from <b>{draft.preset}</b></p>}
          {lines.length === 0 ? (
            <div className="hd-empty">
              <p>Your hamper is empty. Tap <b>🎁 Add to hamper</b> on any product to put it in.</p>
              <a href="#shop" className="btn small primary" onClick={onClose}>Browse products</a>
            </div>
          ) : (
            <ul className="lines">
              {lines.map(({ key, item, v, qty }) => (
                <li key={key}>
                  <img loading="lazy" decoding="async" src={item.image} alt="" style={{ objectPosition: item.focus || 'center' }} />
                  <div className="line-info">
                    <strong>{item.name}</strong>
                    <small>{v.label}</small>
                    <div className="qty">
                      <button onClick={() => setQ(key, qty - 1)} aria-label="Decrease">−</button>
                      <span>{qty}</span>
                      <button onClick={() => setQ(key, qty + 1)} aria-label="Increase">+</button>
                      <button className="rm" onClick={() => setQ(key, 0)}>Remove</button>
                    </div>
                  </div>
                  <span className="line-price">{fmt(v.price * qty)}</span>
                </li>
              ))}
            </ul>
          )}
          <a href="#shop" className="hd-more" onClick={onClose}>+ Add more products</a>

          <h4 className="hd-h">Choose your box</h4>
          <div className="hd-boxes">
            {HAMPER_BOXES.map((b) => (
              <button key={b.id} className={draft.box === b.id ? 'hd-box on' : 'hd-box'} onClick={() => setDraft((d) => ({ ...d, box: b.id }))}>
                <img className="hd-box-img" src={b.image} alt="" loading="lazy" />
                <strong>{b.name}</strong>
                <small>{b.blurb}</small>
                <em>{fmt(b.price)}</em>
              </button>
            ))}
          </div>

          <div className="form">
            <label>Who is it for?<input value={draft.to} onChange={set('to')} placeholder="e.g. Amma, Nimal, the office team" /></label>
            <label>Gift message<textarea rows="2" value={draft.note} onChange={set('note')} placeholder="We'll write this on a card inside the hamper" /></label>
          </div>

          <div className="sub">
            <span>Hamper items</span>
            <strong>{fmt(hamperItemsTotal(draft))}</strong>
          </div>
          {draft.presetId && (presetDiscount(draft) > 0 ? (
            <div className="sub hd-boxline hd-disc">
              <span>{Math.round(PRESET_DISCOUNT * 100)}% ready made hamper discount</span>
              <strong>−{fmt(presetDiscount(draft))}</strong>
            </div>
          ) : (
            <p className="hd-lost">Add back everything from {draft.preset} to get {Math.round(PRESET_DISCOUNT * 100)}% off.</p>
          ))}
          <div className="sub hd-boxline">
            <span>{boxOf(draft).name}</span>
            <strong>{fmt(boxOf(draft).price)}</strong>
          </div>
          <div className="sub hd-total">
            <span>Hamper total</span>
            <strong>{fmt(hamperTotal(draft))}</strong>
          </div>
          <button className={lines.length ? 'btn wa' : 'btn wa disabled'} disabled={!lines.length} onClick={onFinish}>Add hamper to cart</button>
          <p className="hint">You can still add single items to your cart as well.</p>
          <button className="clear" onClick={onDiscard}><BinIcon /> Discard this hamper</button>
        </div>
      </aside>
    </>
  )
}

function FizzyCard({ p, qty, onAdd, onOpen }) {
  const building = useContext(HamperCtx)
  const [vi, setVi] = useState(0)
  const v = p.variants[vi]
  return (
    <article className={isSoldOut(p.id) ? 'fz-card sold' : 'fz-card'} style={{ '--accent': p.accent }}>
      <button className="fz-img" onClick={() => onOpen(p)} aria-label={`View ${p.name}`}>
        <img className="fz-shot" src={p.shot} alt={`Tropicai ${p.name}, naturally sparkling ginger bug soda`} loading="lazy" />
      </button>
      <div className="fz-body">
        <p className="fz-kicker">Ginger bug soda</p>
        <h3>{p.short}</h3>
        <SizePicker p={p} vi={vi} setVi={setVi} />
        <p className="fz-blurb">{p.blurb}</p>
        <div className="card-foot">
          <span className={v.price == null ? 'price req' : 'price'}>{fmtPrice(v.price)}</span>
          {isSizeSoldOut(p.id, vi) ? <button className="btn small soldout-btn" disabled>Sold out</button> : (
          <button className={building ? 'btn small fz-btn to-hamper' : 'btn small fz-btn'} onClick={() => onAdd(p.id, vi)}>
            {building ? '🎁 Add to hamper' : v.price == null ? (qty ? `Asked (${qty}) +` : 'Ask +') : qty ? `Added (${qty}) +` : 'Add to cart'}
          </button>
          )}
        </div>
      </div>
    </article>
  )
}

function FizzyCorner({ cart, add, open }) {
  return (
    <section className="fizzy" id="fizzy">
      <Droplets count={160} seed={3} />
      <Bubbles />
      <div className="fizzy-inner">
        <div className="fizzy-head">
          <p className="fz-eyebrow">✦ The Fizzy Corner ✦</p>
          <h2>Naturally sparkling<br /><em>ginger bug sodas</em></h2>
          <p className="fizzy-lead">
            Real fruit and fresh ginger, fermented the old way with a living ginger bug culture.
            The fizz comes from the fermentation itself: no carbonation machines, no artificial flavours, no colours.
          </p>
          <ul className="fz-badges">
            <li>No sugar added</li>
            <li>Sweetened with bee honey</li>
            <li>Only natural ingredients</li>
            <li>Naturally fermented fizz</li>
          </ul>
        </div>
        <div className="fz-grid">
          {DRINKS.map((p) => <FizzyCard key={p.id} p={p} qty={qtyOf(cart, p.id)} onAdd={add} onOpen={open} />)}
        </div>
        <div className="fz-process">
          <div><b>01</b><h4>The ginger bug</h4><p>Fresh grated ginger is fed and left to ferment until it becomes a lively, bubbling starter culture.</p></div>
          <div><b>02</b><h4>Real fruit</h4><p>Pineapple, mango, pomegranate, sweet orange, watermelon and lime, pressed fresh and sweetened only with bee honey.</p></div>
          <div><b>03</b><h4>Natural fizz</h4><p>The bug ferments the fruit in the bottle, creating its own gentle sparkle. Best served chilled.</p></div>
        </div>
      </div>
    </section>
  )
}

function GoodMarket({ onView }) {
  return (
    <section className="gm" id="good-market">
      <div className="gm-inner">
        <img loading="lazy" decoding="async" className="gm-seal" src="./media/good-market-seal.png" alt="Good Market Approved seal" />
        <div className="gm-text">
          <p className="eyebrow">Certified</p>
          <h2>Good Market approved since May 2026</h2>
          <p>
            Tropicai has been a Good Market approved vendor since 25 May 2026. Good Market is a digital commons for
            people creating a better world: good for people, good for the planet.
          </p>
          <div className="gm-actions">
            <a className="btn primary" href={GOOD_MARKET_URL} target="_blank" rel="noopener noreferrer">See us on Good Market ↗</a>
            <button className="btn ghost" onClick={onView}>View certificate</button>
          </div>
        </div>
        <button className="gm-cert" onClick={onView} aria-label="View Good Market certificate">
          <img src="./media/good-market-certificate.jpg" alt="Tropicai Good Market approval certificate" loading="lazy" />
        </button>
      </div>
    </section>
  )
}

function Story() {
  return (
    <section className="story2" id="story">
      <div className="st-head">
        <p className="eyebrow">Our story</p>
        <h2>Food tastes better when you know <em>who grew it.</em></h2>
      </div>

      <div className="st-why">
        <div className="st-photos">
          <figure className="st-founders">
            <img loading="lazy" decoding="async" src="./media/founders.jpg" alt="Tropicai founders at their market stall" />
            <figcaption>The founders, at the stall</figcaption>
          </figure>
          <figure className="st-stall">
            <img loading="lazy" decoding="async" src="./media/stall.jpg" alt="Tropicai stall at the Saturday Good Market" />
            <figcaption>Every Saturday at Good Market</figcaption>
          </figure>
        </div>
        <div className="st-text">
          <h3>Why we started</h3>
          <p>
            We grew up with access to food most people never get to taste: kithul jaggery made by family, treacle from
            farmers we know by name, grains from our own land. Quality, untouched food, straight from the people who make it.
          </p>
          <p>
            Tropicai is how we share that with you. When you are closer to the person who creates the food, it always tastes
            better. So we keep the journey from farm to your kitchen as short as possible, add no preservatives, and let it
            taste the way nature made it.
          </p>
          <blockquote>"When you are closer to the one who is creating the food, the food always tastes better."</blockquote>
          <p className="st-sign">From our family to yours.</p>
        </div>
      </div>

      <div className="regions st-regions">
        <div>
          <figure className="pl-photos">
            <img className="pl-main" loading="lazy" decoding="async" src="./media/places/lakshapana-1.jpg" alt="Forested hills above the tea in Lakshapana" />
            <img loading="lazy" decoding="async" src="./media/places/lakshapana-2.jpg" alt="Rock cliffs and forest at Lakshapana" />
            <img loading="lazy" decoding="async" src="./media/places/lakshapana-3.jpg" alt="Tea bushes and trees on a Lakshapana hillside" />
          </figure>
          <h4>📍 Lakshapana</h4>
          <p>
            Our aunt lives here and makes our kithul jaggery by hand. The treacle comes from farmers we know, collected from
            their homes. Misty hill forests where tappers climb kithul palms at dawn and boil the sap down over a wood fire.
          </p>
        </div>
        <div>
          <figure className="pl-photos">
            <img className="pl-main" loading="lazy" decoding="async" src="./media/places/thanamalwila-1.jpg" alt="Open dry zone fields in Thanamalwila" />
            <img loading="lazy" decoding="async" src="./media/places/thanamalwila-2.jpg" alt="A village tank in Thanamalwila" />
            <img loading="lazy" decoding="async" src="./media/places/thanamalwila-3.jpg" alt="Our land in Thanamalwila before the rain" />
          </figure>
          <h4>📍 Thanamalwila</h4>
          <p>
            We have our own land here, and our grains come from farmers we know personally. Sunny dry zone farmland and village
            tanks, home to our peanuts, millets, water lily rice, legumes and herbal flowers.
          </p>
        </div>
      </div>

      <div className="review-band">
        <div>
          <strong>Tried Tropicai?</strong>
          <span>Your review helps other families find honest, farm direct food.</span>
        </div>
        <a className="review-btn" href={REVIEW_URL} target="_blank" rel="noopener noreferrer"><span className="stars" aria-hidden="true">★★★★★</span> Leave a Google review</a>
      </div>

      <ul className="values st-values">
        <li>Family and known farmers, no middlemen</li>
        <li>No preservatives, kept as fresh as possible</li>
        <li>Packed by hand in small batches</li>
        <li>Find us every Saturday at Good Market, and at other markets and selected cafés</li>
      </ul>
    </section>
  )
}

function Process() {
  return (
    <section className="process" id="process">
      <div className="section-head light">
        <p className="eyebrow">From palm to jar</p>
        <h2>How our kithul is made</h2>
        <p>Every jar of treacle and block of jaggery starts with a tapper, a tall kithul palm and a slow wood fire.</p>
      </div>
      <div className="video-wrap">
        <video src="./media/process.mp4" poster="./media/poster.jpg" controls playsInline preload="metadata" />
      </div>
      <ol className="steps">
        <li><b>01</b><h4>Tapping</h4><p>The flower stalk of the kithul palm is tapped daily for its sweet sap.</p></li>
        <li><b>02</b><h4>Boiling</h4><p>Fresh sap is boiled for hours over a wood fire until it thickens.</p></li>
        <li><b>03</b><h4>Treacle</h4><p>Poured off at the right moment, it becomes golden kithul treacle.</p></li>
        <li><b>04</b><h4>Jaggery</h4><p>Cooked further and set in moulds, it becomes kithul jaggery.</p></li>
      </ol>
      <p className="process-more">
        Read more in our little story books:{' '}
        <a href="./book/">Kithul, teas &amp; grains</a><span aria-hidden="true"> · </span>
        <a href="./book/fizzy/">Ginger bug sodas</a><span aria-hidden="true"> · </span>
        <a href="./book/treats/">Peanuts &amp; treats</a>
      </p>
    </section>
  )
}

function Gallery() {
  const shots = ['meneri-rice.jpg', 'peanuts.jpg', 'kithul-jaggery.jpg', 'water-lily-rice.jpg']
  return (
    <section className="gallery">
      {shots.map((s) => <img key={s} src={`./media/${s}`} alt="" loading="lazy" />)}
    </section>
  )
}

function Faq() {
  const [tab, setTab] = useState(FAQ_GROUPS[0].id)
  const group = FAQ_GROUPS.find((g) => g.id === tab)
  return (
    <section className="faq" id="faq">
      <div className="section-head">
        <p className="eyebrow">Questions</p>
        <h2>Frequently asked questions</h2>
      </div>
      <div className="faq-layout">
        <aside className="faq-side">
          <div className="faq-tabs" role="tablist">
            {FAQ_GROUPS.map((g) => (
              <button key={g.id} role="tab" aria-selected={tab === g.id} className={tab === g.id ? 'on' : ''} onClick={() => setTab(g.id)}>
                {g.label}<span>{g.items.length}</span>
              </button>
            ))}
          </div>
          <div className="faq-ask">
            <strong>Still have a question?</strong>
            <span>Message us and we will help.</span>
            <a className="btn wa" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer"><WaIcon /> Ask on WhatsApp</a>
          </div>
        </aside>
        <div className="faq-list" role="tabpanel">
          {/* every answer stays in the page HTML for search engines; inactive groups are hidden */}
          {FAQ_GROUPS.map((g) => (
            <div key={g.id} hidden={g.id !== tab}>
              {g.items.map((f, i) => (
                <details key={f.q} className="faq-item" open={i === 0}>
                  <summary><span>{f.q}</span><b aria-hidden="true">+</b></summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <footer className="footer" id="contact">
      <div className="footer-brand">
        <img loading="lazy" decoding="async" className="footer-logo" src="./media/logo-full.png" alt="Tropicai. Nature's purest, delivered to your doorstep." />
      </div>
      <div className="footer-cols">
        <div>
          <h4>Order on WhatsApp</h4>
          <a className="wa-link" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer"><WaIcon /> {WHATSAPP_DISPLAY}</a>
        </div>
        <div>
          <h4>Sourced from</h4>
          <p>Lakshapana and Thanamalwila, Sri Lanka</p>
        </div>
        <div>
          <h4>Find us</h4>
          <p>Good Market pop up stalls, selected cafés, and wholesale on request.</p>
          <a className="gm-foot" href={GOOD_MARKET_URL} target="_blank" rel="noopener noreferrer">
            <img loading="lazy" decoding="async" src="./media/good-market-seal.png" alt="" /> Good Market approved ↗
          </a>
        </div>
        <div>
          <h4>Follow us</h4>
          <SocialLinks className="social-foot" />
          <a className="review-btn foot" href={REVIEW_URL} target="_blank" rel="noopener noreferrer"><span className="stars" aria-hidden="true">★★★★★</span> Review us on Google</a>
        </div>
      </div>
      <nav className="foot-products" aria-label="Our products">
        <h4>Our products</h4>
        <div>
          {PRODUCTS.filter((p) => productUrl(p.id)).map((p) => (
            <a key={p.id} href={productUrl(p.id)}>{p.name}</a>
          ))}
          <a href={COLLECTIONS.sodas}>Ginger bug sodas</a>
          <a href={COLLECTIONS.peanuts}>Flavoured peanuts</a>
          <a href={productUrl('peanut-butter')}>Peanut butter</a>
          <a href={productUrl('peanut-choc-spread')}>Chocolate spread</a>
          <a href={COLLECTIONS.chocolates}>Christmas chocolates</a>
          <a href={COLLECTIONS.hampers}>Gift hampers</a>
        </div>
      </nav>
      <p className="copy">© {new Date().getFullYear()} Tropicai. Made with care in Sri Lanka.</p>
    </footer>
  )
}

function BenefitList({ items }) {
  return (
    <div className="benefits">
      {items.map((it, i) => (
        <div className="benefit" key={it.title}>
          <span className="benefit-no">{String(i + 1).padStart(2, '0')}</span>
          <div>
            <h5>{it.title}</h5>
            <ul>{it.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
          </div>
        </div>
      ))}
    </div>
  )
}

function Benefits({ data, onZoom }) {
  return (
    <section className="benefits-wrap">
      <p className="eyebrow">Health benefits</p>
      <button className="infographic" onClick={() => onZoom(data.infographic)} aria-label="Enlarge health benefits">
        <img src={data.infographic} alt={`Health benefits: ${data.subtitle}`} loading="lazy" />
        <span>⤢ Tap to view full size</span>
      </button>
    </section>
  )
}

function Modal({ p, section, onClose, onAdd, qty }) {
  const building = useContext(HamperCtx)
  const [vi, setVi] = useState(0)
  const [zoom, setZoom] = useState(null)
  useEffect(() => { setVi(0); setZoom(null) }, [p])
  useEffect(() => {
    if (!p || !section) return
    const id = section === 'benefits' ? 'benefits-anchor' : 'label-anchor'
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }), 60)
    return () => clearTimeout(t)
  }, [p, section])
  if (!p) return null
  const ben = BENEFITS[p.id]
  const label = LABELS[p.id]
  const v = p.variants[vi] || p.variants[0]
  return (
    <div className="overlay" onClick={onClose}>
      <div className={`${ben || label ? 'modal wide' : 'modal'}${p.category === 'fizzy' ? ' fz-modal' : ''}`} onClick={(e) => e.stopPropagation()}>
        <button className="x" onClick={onClose} aria-label="Close">×</button>
        <div className="modal-top">
        <ProductImage p={p} className="modal-img" />
        <div className="modal-body">
          <p className="eyebrow">{p.origin}</p>
          <h3>{p.name} <span className="si">{p.sinhala}</span></h3>
          <SizePicker p={p} vi={vi} setVi={setVi} />
          <p>{p.blurb}</p>
          <div className="tags">{p.tags.map((t) => <span key={t}>{t}</span>)}</div>
          <div className="card-foot">
            <span className={v.price == null ? 'price req' : 'price'}>{fmtPrice(v.price)}</span>
            {isSizeSoldOut(p.id, vi) ? <button className="btn soldout-btn" disabled>{isSoldOut(p.id) ? 'Sold out for now' : 'This size is sold out'}</button> : (
            <button className="btn primary" onClick={() => onAdd(p.id, vi)}>{building ? '🎁 Add to hamper' : v.price == null ? 'Ask about this' : qty ? `Add another (${qty})` : 'Add to cart'}</button>
            )}
          </div>
          {PROCESS_ORIGIN.includes(p.id) && (
            <div className="jump">
              <a href="#process" onClick={() => onClose()}>↓ Origin &amp; how it's made</a>
            </div>
          )}
          {(ben || label) && (
            <div className="jump">
              {ben && <a href="#benefits-anchor" onClick={(e) => { e.preventDefault(); document.getElementById('benefits-anchor')?.scrollIntoView({ behavior: 'smooth' }) }}>↓ Health benefits</a>}
              {label && <a href="#label-anchor" onClick={(e) => { e.preventDefault(); document.getElementById('label-anchor')?.scrollIntoView({ behavior: 'smooth' }) }}>↓ Origin & how to enjoy</a>}
            </div>
          )}
        </div>
        </div>
        {(ben || label) && (
        <div className="modal-extra">
          {ben && <div id="benefits-anchor"><Benefits data={ben} onZoom={setZoom} /></div>}
          {label && (
            <section className="label-wrap" id="label-anchor">
              <button className="label-thumb" onClick={() => setZoom(label)} aria-label="Enlarge origin and preparation details">
                <img loading="lazy" decoding="async" src={label} alt={`${p.name} origin and preparation`} />
              </button>
              <div>
                <p className="eyebrow">Origin & how to enjoy</p>
                <h4>From our farm to your kitchen</h4>
                <p>Where our {p.name} comes from, how it's made, and the best ways to prepare and enjoy it.</p>
                <button className="btn small ghost" onClick={() => setZoom(label)}>View full details</button>
              </div>
            </section>
          )}
        </div>
        )}
      </div>
      {zoom && (
        <div className="zoom" onClick={(e) => { e.stopPropagation(); setZoom(null) }}>
          <div className="zoom-scroll" onClick={(e) => e.stopPropagation()}>
            <img loading="lazy" decoding="async" src={zoom} alt="Enlarged view" />
          </div>
          <p className="zoom-hint">Scroll or pinch to explore · tap outside or × to close</p>
          <button className="x" aria-label="Close" onClick={(e) => { e.stopPropagation(); setZoom(null) }}>×</button>
        </div>
      )}
    </div>
  )
}

function buildMessage(lines, subtotal, hasRequest, form, hampers = []) {
  const out = ["Hello Tropicai! I'd like to place an order:", '']
  lines.forEach((l, i) => {
    const size = l.v.label ? ` (${l.v.label})` : ''
    const price = l.v.price != null ? ` = ${fmt(l.v.price * l.qty)}` : ' = price on request'
    out.push(`${i + 1}. ${l.item.name}${size} x ${l.qty}${price}`)
  })
  hampers.forEach((h, i) => {
    if (lines.length || i > 0) out.push('')
    out.push(`🎁 Hamper ${i + 1}${h.preset ? `: ${h.preset}` : ''}${h.to ? ` (for ${h.to})` : ''}`)
    out.push(`Box: ${boxOf(h).name} (${fmt(boxOf(h).price)})`)
    hamperLines(h).forEach((l) => out.push(`  • ${l.item.name} (${l.v.label}) x ${l.qty} = ${fmt(l.v.price * l.qty)}`))
    if (h.note) out.push(`Gift message: "${h.note}"`)
    if (presetDiscount(h)) out.push(`Ready made hamper discount: -${fmt(presetDiscount(h))}`)
    out.push(`Hamper total: ${fmt(hamperTotal(h))} (items ${fmt(hamperItemsTotal(h))}${presetDiscount(h) ? ` - ${fmt(presetDiscount(h))}` : ''} + box ${fmt(boxOf(h).price)})`)
  })
  const extras = hasRequest ? 'items on request' : ''
  out.push('', subtotal === 0 && hasRequest && !hampers.length ? 'Subtotal: prices on request' : `Subtotal: ${fmt(subtotal)}${extras ? ' + ' + extras : ''}`)
  out.push('', `Name: ${form.name || ''}`)
  if (form.phone) out.push(`Phone: ${form.phone}`)
  out.push(`Delivery: ${form.method === 'pickup' ? 'Pick up at stall' : 'Home delivery'}`)
  if (form.method !== 'pickup' && form.address) out.push(`Address: ${form.address}`)
  if (form.notes) out.push(`Notes: ${form.notes}`)
  out.push('', 'Please confirm availability, delivery charge and payment details. Thank you!')
  return out.join('\n')
}

function CartDrawer({ open, onClose, cart, setQty, clear, hampers = [], onEditHamper, onRemoveHamper, order = {}, onSent, onConfirmSent, onKeepCart, onReorder }) {
  const [form, setForm] = useState({ name: '', phone: '', method: 'delivery', address: '', notes: '' })
  const lines = Object.entries(cart)
    .map(([key, qty]) => {
      const { id, vi } = parseKey(key)
      const item = ALL_ITEMS.find((p) => p.id === id)
      return { key, item, v: item && item.variants[vi], qty }
    })
    .filter((l) => l.item && l.v && l.qty > 0)
  const subtotal = lines.reduce((s, l) => s + (l.v.price || 0) * l.qty, 0) + hampers.reduce((t, h) => t + hamperTotal(h), 0)
  const hasRequest = lines.some((l) => l.v.price == null)
  const message = buildMessage(lines, subtotal, hasRequest, form, hampers)
  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
  const ready = (lines.length > 0 || hampers.length > 0) && form.name.trim() && (form.method === 'pickup' || form.address.trim())
  const [copied, setCopied] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const copy = async () => {
    try { await navigator.clipboard.writeText(message); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* ignore */ }
  }

  return (
    <>
      <div className={open ? 'scrim show' : 'scrim'} onClick={onClose} />
      <aside className={open ? 'drawer open' : 'drawer'} aria-hidden={!open}>
        <div className="drawer-head">
          <h3>Your cart</h3>
          <button className="x" onClick={onClose} aria-label="Close cart">×</button>
        </div>
        {lines.length === 0 && hampers.length === 0 ? (
          <div className="empty">
            <Logo size={64} />
            {order.justSent ? (
              <>
                <p className="thanks"><b>Thank you!</b> We will reply on WhatsApp to confirm your order, delivery and payment.</p>
              </>
            ) : <p>Your cart is empty.</p>}
            {order.last && (
              <div className="last-order">
                <p className="lo-h">Your last order <span>{whenText(order.last.at)}{order.last.total ? ` · ${fmt(order.last.total)}` : ''}</span></p>
                <details>
                  <summary>See what you ordered</summary>
                  <pre>{order.last.message}</pre>
                </details>
                <div className="lo-btns">
                  <a className="btn small ghost" href={order.last.waUrl} target="_blank" rel="noreferrer"><WaIcon /> Send it again</a>
                  {order.last.snapshot && <button className="btn small ghost" onClick={onReorder}>Order the same again</button>}
                </div>
              </div>
            )}
            <a href="#shop" className="btn primary" onClick={onClose}>{order.last ? 'Keep shopping' : 'Browse products'}</a>
          </div>
        ) : (
          <div className="drawer-body">
            {order.pending && (
              <div className="sent-check" role="status">
                <p className="sent-q">✅ Did your order go through on WhatsApp?</p>
                <p className="sent-sub">You opened WhatsApp at {whenText(order.pending.at)}. Once you have pressed send there, start a fresh cart. We keep a copy of this order for you.</p>
                <div className="sent-btns">
                  <button className="btn small primary" onClick={onConfirmSent}>Yes, it's sent. Clear my cart</button>
                  <button className="btn small ghost" onClick={onKeepCart}>Not yet, keep it</button>
                </div>
                <a className="sent-again" href={order.pending.waUrl} target="_blank" rel="noreferrer">Open WhatsApp again</a>
              </div>
            )}
            <ul className="lines">
              {lines.map(({ key, item, v, qty }) => (
                <li key={key}>
                  {item.image ? <img loading="lazy" decoding="async" src={item.image} alt="" style={{ objectPosition: item.focus || 'center' }} /> : <span className="ph"><Logo size={28} /></span>}
                  <div className="line-info">
                    <strong>{item.name}</strong>
                    <small>{v.label || 'Size and price on request'}</small>
                    <div className="qty">
                      <button onClick={() => setQty(key, qty - 1)} aria-label="Decrease">−</button>
                      <span>{qty}</span>
                      <button onClick={() => setQty(key, qty + 1)} aria-label="Increase">+</button>
                      <button className="rm" onClick={() => setQty(key, 0)}>Remove</button>
                    </div>
                  </div>
                  <span className="line-price">{v.price != null ? fmt(v.price * qty) : 'On request'}</span>
                </li>
              ))}
            </ul>
            {hampers.length > 0 && (
              <ul className="lines hampers-in-cart">
                {hampers.map((h, i) => (
                  <li key={h.uid}>
                    <span className="ph hamper-ph" aria-hidden="true">🎁</span>
                    <div className="line-info">
                      <strong>Hamper {i + 1}{h.preset ? `: ${h.preset}` : ''}{h.to ? ` for ${h.to}` : ''}</strong>
                      <small>{boxOf(h).name} ({fmt(boxOf(h).price)}) · {hamperCount(h)} items{presetDiscount(h) ? ` · ${Math.round(PRESET_DISCOUNT * 100)}% off` : ''}</small>
                      <ul className="hamper-contents">{hamperLines(h).map((l) => <li key={l.key}>{l.qty} × {l.item.name} ({l.v.label})</li>)}</ul>
                      {h.note && <small className="hamper-note">“{h.note}”</small>}
                      <div className="qty">
                        <button className="rm" onClick={() => onEditHamper(h.uid)}>Edit</button>
                        <button className="rm" onClick={() => onRemoveHamper(h.uid)}>Remove</button>
                      </div>
                    </div>
                    <span className="line-price">{fmt(hamperTotal(h))}<small>incl. box</small></span>
                  </li>
                ))}
              </ul>
            )}
            <div className="sub">
              <span>Subtotal</span>
              <strong>{subtotal === 0 && hasRequest && !hampers.length ? <small>Prices on request</small> : <>{fmt(subtotal)}{hasRequest && <small> + items on request</small>}</>}</strong>
            </div>
            <p className="note">Delivery charges are confirmed on WhatsApp.</p>

            <div className="form">
              <label>Your name *<input value={form.name} onChange={set('name')} placeholder="e.g. Nimali Perera" /></label>
              <label>Phone<input value={form.phone} onChange={set('phone')} placeholder="07X XXX XXXX" inputMode="tel" /></label>
              <div className="seg">
                <button className={form.method === 'delivery' ? 'on' : ''} onClick={() => setForm({ ...form, method: 'delivery' })}>Home delivery</button>
                <button className={form.method === 'pickup' ? 'on' : ''} onClick={() => setForm({ ...form, method: 'pickup' })}>Pick up at stall</button>
              </div>
              {form.method === 'delivery' && (
                <label>Delivery address *<textarea rows="2" value={form.address} onChange={set('address')} placeholder="House no, street, city" /></label>
              )}
              <label>Notes<textarea rows="2" value={form.notes} onChange={set('notes')} placeholder="Preferred delivery time, gift note..." /></label>
            </div>

            <details className="preview">
              <summary>Preview WhatsApp message</summary>
              <pre>{message}</pre>
              <button className="btn small ghost" onClick={copy}>{copied ? 'Copied' : 'Copy message'}</button>
            </details>

            <a
              className={ready ? 'btn wa' : 'btn wa disabled'}
              href={ready ? waUrl : undefined}
              target="_blank"
              rel="noreferrer"
              aria-disabled={!ready}
              onClick={() => { if (ready) { track('generate_lead', { method: 'whatsapp_cart', currency: 'LKR', value: subtotal, hampers: hampers.length }); onSent && onSent({ at: Date.now(), message, waUrl, total: subtotal }) } }}
            >
              <WaIcon /> Send order on WhatsApp
            </a>
            {!ready && <p className="hint">Add your name{form.method === 'delivery' ? ' and address' : ''} to send the order.</p>}
            <p className="hint">Opens WhatsApp to {WHATSAPP_DISPLAY} with your order filled in. Just tap send.</p>
            <a className="review-link" href={REVIEW_URL} target="_blank" rel="noopener noreferrer">Ordered from us before? <b>Leave a Google review ★</b></a>
            <button className="clear" onClick={clear}><BinIcon /> Clear cart</button>
          </div>
        )}
      </aside>
    </>
  )
}

// Land exactly on #section links (QR codes, shared links, menu), even while
// photos above it are still loading and pushing the page down.
function useHashLanding() {
  useEffect(() => {
    let timers = []
    let stop = false
    const halt = () => { stop = true }
    const land = () => {
      const id = decodeURIComponent(location.hash.slice(1))
      const el = id && document.getElementById(id)
      if (!el) return
      stop = false
      timers.forEach(clearTimeout)
      const go = () => { if (!stop) el.scrollIntoView({ block: 'start', behavior: 'instant' }) }
      timers = [0, 200, 600, 1200, 2200].map((t) => setTimeout(go, t))
    }
    const evs = ['wheel', 'touchstart', 'keydown', 'mousedown']
    evs.forEach((e) => addEventListener(e, halt, { passive: true }))
    land()
    addEventListener('load', () => { if (!stop) land() })
    addEventListener('hashchange', land)
    return () => { timers.forEach(clearTimeout); evs.forEach((e) => removeEventListener(e, halt)); removeEventListener('hashchange', land) }
  }, [])
}

export default function App() {
  const [cart, setCart] = useState({})
  const loaded = useRef(false)
  useEffect(() => { setCart(loadCart()); loaded.current = true }, [])
  useHashLanding()
  const [cartOpen, setCartOpen] = useState(false)
  const [modal, setModal] = useState(null)
  const [section, setSection] = useState(null)
  const [certOpen, setCertOpen] = useState(false)
  const openModal = (p, sec = null) => { setSection(sec); setModal(p); track('view_item', { items: [{ item_id: p.id, item_name: p.name }] }) }
  const [toast, setToast] = useState('')
  const [hampers, setHampers] = useState([])
  const [draft, setDraft] = useState(null)
  const [hamperOpen, setHamperOpen] = useState(false)
  const [boxNotice, setBoxNotice] = useState(null)
  // Sent order flow: pending = opened WhatsApp, waiting for the customer to confirm; last = copy of the last confirmed order.
  const [order, setOrder] = useState({})
  useEffect(() => { const o = loadJSON(ORDER_KEY, {}); setOrder({ pending: o.pending || null, last: o.last || null }) }, [])
  useEffect(() => { if (loaded.current) saveJSON(ORDER_KEY, { pending: order.pending || null, last: order.last || null }) }, [order])
  useEffect(() => {
    // When they come back from WhatsApp, open the cart so they can confirm.
    const back = () => { if (document.visibilityState === 'visible' && order.pending && !order.asked) { setCartOpen(true); setOrder((o) => ({ ...o, asked: true })) } }
    document.addEventListener('visibilitychange', back)
    return () => document.removeEventListener('visibilitychange', back)
  }, [order])
  const [, setStockTick] = useState(0)
  useEffect(() => {
    // Apply the last known sold out list straight away, then refresh it from the stock sheet.
    const cached = loadJSON('tropicai_soldout_v1', null)
    if (Array.isArray(cached)) { setLiveSoldOut(cached); setStockTick((n) => n + 1) }
    loadSoldOut().then((ids) => {
      if (!Array.isArray(ids)) return
      setLiveSoldOut(ids); saveJSON('tropicai_soldout_v1', ids); setStockTick((n) => n + 1)
    })
  }, [])
  useEffect(() => { setHampers(loadJSON(HAMPER_KEY, [])); setDraft(loadJSON(DRAFT_KEY, null)) }, [])
  useEffect(() => { if (loaded.current) saveJSON(HAMPER_KEY, hampers) }, [hampers])
  useEffect(() => { if (loaded.current) saveJSON(DRAFT_KEY, draft) }, [draft])
  const flash = (msg) => { setToast(msg); clearTimeout(window.__t); window.__t = setTimeout(() => setToast(''), 2200) }
  const startHamper = (presetId) => {
    const preset = HAMPER_PRESETS.find((h) => h.id === presetId)
    if (draft && !preset) { setHamperOpen(true); return }
    const items = {}
    if (preset) preset.items.forEach(([id, vi, q]) => { if (!isSizeSoldOut(id, vi)) items[keyOf(id, vi)] = q })
    setDraft({ uid: Date.now().toString(36), items, box: HAMPER_BOXES[0].id, to: '', note: '', preset: preset ? preset.name : '', presetId: preset ? preset.id : '' })
    setBoxNotice(preset ? 'preset' : 'new')
    if (preset) setHamperOpen(true)
  }
  const finishHamper = () => {
    setHampers((hs) => [...hs, draft]); setDraft(null); setHamperOpen(false); setCartOpen(true)
  }
  const editHamper = (uid) => {
    const h = hampers.find((x) => x.uid === uid); if (!h) return
    if (draft) { flash('Finish the hamper you are building first.'); return }
    setHampers((hs) => hs.filter((x) => x.uid !== uid)); setDraft(h); setCartOpen(false); setHamperOpen(true)
  }

  useEffect(() => { if (!loaded.current) return; try { localStorage.setItem(CART_KEY, JSON.stringify(cart)) } catch { /* ignore */ } }, [cart])
  useEffect(() => {
    document.body.style.overflow = cartOpen || modal || certOpen || hamperOpen ? 'hidden' : ''
  }, [cartOpen, modal, certOpen, hamperOpen])

  const count = useMemo(() => Object.values(cart).reduce((a, b) => a + b, 0) + hampers.length, [cart, hampers])
  const add = (id, vi = 0) => {
    const k = keyOf(id, vi)
    const it0 = ALL_ITEMS.find((p) => p.id === id)
    if (isSizeSoldOut(id, vi)) { flash(`${it0.name}${it0.variants.length > 1 && it0.variants[vi] ? ` (${it0.variants[vi].label})` : ''} is sold out right now`); return }
    const v0 = it0.variants[vi] || {}
    track(draft ? 'add_to_hamper' : 'add_to_cart', { currency: 'LKR', value: v0.price || 0, items: [{ item_id: id, item_name: it0.name, item_variant: v0.label, price: v0.price || 0, quantity: 1 }] })
    if (draft) {
      setDraft((d) => ({ ...d, items: { ...d.items, [k]: (d.items[k] || 0) + 1 } }))
      const it = ALL_ITEMS.find((p) => p.id === id)
      flash(`${it.name} added to your hamper`)
      return
    }
    setCart((c) => ({ ...c, [k]: (c[k] || 0) + 1 }))
    const item = ALL_ITEMS.find((p) => p.id === id)
    const label = item.variants[vi] && item.variants[vi].label
    setToast(`${item.name}${label ? ` (${label})` : ''} added to cart`)
    clearTimeout(window.__t); window.__t = setTimeout(() => setToast(''), 1800)
  }
  const setQty = (id, q) => setCart((c) => {
    const n = { ...c }
    if (q <= 0) delete n[id]; else n[id] = q
    return n
  })

  const draftCount = draft ? hamperCount(draft) : 0
  return (
    <HamperCtx.Provider value={!!draft}>
      <div className="announce">Fresh harvest from Lakshapana and Thanamalwila · <a href="#fizzy">New: Fizzy Corner sodas</a> · Order on WhatsApp {WHATSAPP_DISPLAY}</div>
      <Header count={count} onCart={() => setCartOpen(true)} />
      <main>
        <Banner />
        <Intro onViewCert={() => setCertOpen(true)} />
        <Shop cart={cart} add={add} open={openModal} />
        <Peanuts cart={cart} add={add} open={openModal} />
        <FizzyCorner cart={cart} add={add} open={openModal} />
        <Chocolates cart={cart} add={add} open={openModal} />
        <Hampers onStart={startHamper} building={!!draft} />
        <Story />
        <Process />
        <Faq />
        <Gallery />
      </main>
      <Contact />
      {certOpen && (
        <div className="zoom" onClick={() => setCertOpen(false)}>
          <div className="zoom-scroll cert-scroll" onClick={(e) => e.stopPropagation()}>
            <img loading="lazy" decoding="async" src="./media/good-market-certificate.jpg" alt="Tropicai Good Market approval certificate" />
          </div>
          <p className="zoom-hint"><a href={GOOD_MARKET_URL} target="_blank" rel="noopener noreferrer">Verify on goodmarket.global ↗</a> · tap outside or × to close</p>
          <button className="x" aria-label="Close" onClick={() => setCertOpen(false)}>×</button>
        </div>
      )}
      <Modal p={modal} section={section} qty={modal && qtyOf(cart, modal.id)} onClose={() => setModal(null)} onAdd={add} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} cart={cart} setQty={setQty} clear={() => { setCart({}); setHampers([]) }}
        hampers={hampers} onEditHamper={editHamper} onRemoveHamper={(uid) => setHampers((hs) => hs.filter((x) => x.uid !== uid))}
        order={order}
        onSent={(o) => setOrder((x) => ({ ...x, pending: { ...o, snapshot: { cart, hampers } }, asked: false, justSent: false }))}
        onConfirmSent={() => { setOrder((x) => ({ last: x.pending, pending: null, justSent: true })); setCart({}); setHampers([]) }}
        onKeepCart={() => setOrder((x) => ({ ...x, pending: null }))}
        onReorder={() => { const sn = order.last && order.last.snapshot; if (sn) { setCart(sn.cart || {}); setHampers((sn.hampers || []).map((h) => ({ ...h, uid: Date.now().toString(36) + Math.random().toString(36).slice(2, 5) }))); setOrder((x) => ({ ...x, justSent: false })); flash('Your last order is back in the cart') } }} />
      <HamperDrawer open={hamperOpen} draft={draft} setDraft={setDraft} onClose={() => setHamperOpen(false)} onFinish={finishHamper}
        onDiscard={() => { setDraft(null); setHamperOpen(false); flash('Hamper discarded') }} />
      {boxNotice && draft && (
        <div className="box-notice-wrap" role="dialog" aria-modal="true" aria-labelledby="box-notice-title">
          <div className="box-notice">
            <img loading="lazy" decoding="async" src={boxOf(draft).image} alt="" />
            <h3 id="box-notice-title">Your hamper comes in our basic box</h3>
            <p>We pack it in a simple white cardboard box ({fmt(boxOf(draft).price)}). Want it to feel more special? Change to a cane box, a hand woven pan pettiya or a seasonal gift box anytime in your hamper.</p>
            <div className="box-notice-btns">
              <button className="btn primary" onClick={() => {
                setBoxNotice(null); setHamperOpen(true)
                setTimeout(() => document.querySelector('.hd-boxes')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 350)
              }}>Choose a nicer box</button>
              <button className="btn ghost" onClick={() => {
                const wasNew = boxNotice === 'new'
                setBoxNotice(null)
                if (wasNew) { flash('Hamper started. Tap 🎁 Add to hamper on any product.'); document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }) }
              }}>Keep the basic box</button>
            </div>
          </div>
        </div>
      )}
      {draft && !hamperOpen && !cartOpen && (
        <div className="hamper-bar">
          <span className="hb-text">🎁 <b className="hb-long">Building your hamper · </b>{draftCount} {draftCount === 1 ? 'item' : 'items'} · {fmt(hamperTotal(draft))}</span>
          <button className="btn small hb-btn" onClick={() => setHamperOpen(true)}>View hamper</button>
        </div>
      )}
      {count > 0 && !cartOpen && !draft && (
        <button className="fab" onClick={() => setCartOpen(true)}>
          <WaIcon /> View cart · {count} {count === 1 ? 'item' : 'items'}
        </button>
      )}
      <div className={toast ? 'toast show' : 'toast'}>{toast}</div>
    </HamperCtx.Provider>
  )
}
