import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { FAQ_GROUPS } from './faq.js'
import { productUrl, COLLECTIONS } from './slugs.js'
import { loadSoldOut, loadHamperRows, loadFeatureRows } from './stock.js'
import { FEATURES, setFeatures, presetDisc, presetsFromRows, setLivePresets, CATEGORIES, PRODUCTS, MORE_PRODUCTS, ALL_ITEMS, WHATSAPP_NUMBER, WHATSAPP_DISPLAY, BENEFITS, LABELS, DRINKS, PEANUTS, SPREADS, CHOCOLATES, CHOCOLATE_BOXES, SOCIAL, GOOD_MARKET_URL, REVIEW_URL, HAMPER_BOXES, HAMPER_PRESETS, MIN_BOX_PRICE, PRESET_DISCOUNT, isSoldOut, isSizeSoldOut, setLiveSoldOut, fmt, fmtPrice } from './data.js'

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


// ===== Phone navigation: sticky category bar, product finder and back to top =====
const QUICK_SECTIONS = [
  { id: 'shop', label: 'Kithul & grains', icon: '🌾' },
  { id: 'peanuts', label: 'Peanuts', icon: '🥜' },
  { id: 'fizzy', label: 'Fizzy', icon: '🫧', feature: 'sodas' },
  { id: 'chocolates', label: 'Chocolates', icon: '🍫', feature: 'chocolates' },
  { id: 'hampers', label: 'Hampers', icon: '🎁', feature: 'hampers' },
  { id: 'story', label: 'Our story', icon: '👨‍🌾' },
  { id: 'faq', label: 'FAQ', icon: '❓' },
  { id: 'contact', label: 'Contact', icon: '📞' },
]
const quickSections = () => QUICK_SECTIONS.filter((x) => !x.feature || FEATURES[x.feature])

function useScrollState() {
  const [st, setSt] = useState({ y: 0, active: '' })
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const y = window.scrollY
      const probe = y + 140
      let active = ''
      for (const sct of quickSections()) {
        const el = document.getElementById(sct.id)
        if (el && el.offsetTop <= probe) active = sct.id
      }
      setSt((o) => (Math.abs(o.y - y) < 40 && o.active === active ? o : { y, active }))
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(read) }
    read()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [])
  return st
}

function QuickNav({ onFind }) {
  const { y, active } = useScrollState()
  const bar = useRef(null)
  // Stay out of the way on arrival (a QR code landing on #hampers keeps its full first screen) until the visitor scrolls.
  const [moved, setMoved] = useState(false)
  useEffect(() => {
    const go = () => setMoved(true)
    const evs = ['touchmove', 'wheel', 'keydown']
    evs.forEach((e) => window.addEventListener(e, go, { passive: true, once: true }))
    return () => evs.forEach((e) => window.removeEventListener(e, go))
  }, [])
  const show = y > 520 && moved
  useEffect(() => {
    const set = () => { const h = document.querySelector('.header'); if (h) document.documentElement.style.setProperty('--hdr', `${h.offsetHeight}px`) }
    set(); window.addEventListener('resize', set)
    return () => window.removeEventListener('resize', set)
  }, [])
  useEffect(() => {
    const b = bar.current
    const chip = b && b.querySelector('.qn-chip.on')
    if (chip) b.scrollTo({ left: chip.offsetLeft - 56, behavior: 'smooth' })
  }, [active])
  return (
    <>
      <nav className={show ? 'qnav show' : 'qnav'} aria-label="Jump to a section" aria-hidden={!show}>
        <button className="qn-find" onClick={onFind} aria-label="Find a product" tabIndex={show ? 0 : -1}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        </button>
        <div className="qn-chips" ref={bar}>
          {quickSections().map((sct) => (
            <a key={sct.id} href={`#${sct.id}`} className={active === sct.id ? 'qn-chip on' : 'qn-chip'} tabIndex={show ? 0 : -1}>
              <span aria-hidden="true">{sct.icon}</span>{sct.label}
            </a>
          ))}
        </div>
      </nav>
      <button className={y > 1600 ? 'to-top show' : 'to-top'} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top" tabIndex={y > 1600 ? 0 : -1}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 14 6-6 6 6" /></svg>
        <span>Top</span>
      </button>
    </>
  )
}

const FINDER_GROUPS = () => [
  { title: 'Kithul, grains & herbal teas', items: PRODUCTS },
  { title: 'Peanuts & spreads', items: [...PEANUTS, ...SPREADS] },
  ...(FEATURES.sodas ? [{ title: 'Ginger bug sodas', items: DRINKS }] : []),
  ...(FEATURES.chocolates ? [{ title: 'Christmas chocolates', items: [...CHOCOLATES, ...CHOCOLATE_BOXES] }] : []),
]
const norm = (t) => String(t || '').toLowerCase()

function Finder({ open, onClose, onPick }) {
  const [q, setQ] = useState('')
  const input = useRef(null)
  useEffect(() => { if (open) { setQ(''); setTimeout(() => input.current && input.current.focus(), 250) } }, [open])
  useEffect(() => {
    if (!open) return
    const k = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  const words = norm(q).split(/\s+/).filter(Boolean)
  const match = (p) => {
    const hay = norm([p.name, p.short, p.sinhala, p.category, p.origin, p.taste, (p.tags || []).join(' '), p.variants.map((v) => v.label).join(' ')].join(' '))
    return words.every((w) => hay.includes(w))
  }
  const groups = FINDER_GROUPS().map((g) => ({ ...g, items: g.items.filter(match) })).filter((g) => g.items.length)
  const showHampers = FEATURES.hampers && (!words.length || words.some((w) => 'hamper gift box christmas'.includes(w)))
  const from = (p) => { const pr = p.variants.map((v) => v.price).filter((x) => x != null); return pr.length ? (pr.length > 1 ? `from ${fmt(Math.min(...pr))}` : fmt(pr[0])) : 'price on request' }
  return (
    <>
      <div className={open ? 'scrim show' : 'scrim'} onClick={onClose} />
      <div className={open ? 'finder open' : 'finder'} role="dialog" aria-modal="true" aria-label="Find a product" aria-hidden={!open}>
        <div className="fd-head">
          <span className="fd-grab" aria-hidden="true" />
          <div className="fd-search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search treacle, tea, soda..." enterKeyHint="search" aria-label="Search products" />
            {q && <button className="fd-clear" onClick={() => setQ('')} aria-label="Clear search">×</button>}
          </div>
          <button className="fd-close" onClick={onClose}>Close</button>
        </div>
        <div className="fd-list">
          {showHampers && (
            <a className="fd-hamper" href="#hampers" onClick={onClose}>
              <span aria-hidden="true">🎁</span><span><b>Christmas hampers</b><small>Ready made at {Math.round(PRESET_DISCOUNT * 100)}% off, or build your own</small></span><em>›</em>
            </a>
          )}
          {groups.map((g) => (
            <div key={g.title} className="fd-group">
              <p className="fd-title">{g.title}</p>
              {g.items.map((p) => (
                <button key={p.id} className={isSoldOut(p.id) ? 'fd-item sold' : 'fd-item'} onClick={() => onPick(p)}>
                  <img src={p.image} alt="" loading="lazy" decoding="async" />
                  <span className="fd-text"><b>{p.name}</b><small>{p.sinhala ? `${p.sinhala} · ` : ''}{p.variants.map((v) => v.label).filter(Boolean).join(' / ')}</small></span>
                  <span className="fd-price">{isSoldOut(p.id) ? 'Sold out' : from(p)}</span>
                </button>
              ))}
            </div>
          ))}
          {!groups.length && !showHampers && (
            <div className="fd-empty"><p>Nothing found for "{q}".</p><p>Ask us on WhatsApp, we may have it at the stall.</p><a className="btn small primary" href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi Tropicai, do you have ${q}?`)}`} target="_blank" rel="noreferrer">Ask on WhatsApp</a></div>
          )}
        </div>
      </div>
    </>
  )
}

const HERO_ORDER = ['kithul-jaggery', 'kithul-treacle', 'bael-flower', 'ranawara', 'water-lily-rice', 'meneri-rice']

function useSlides() {
  const fk = `${FEATURES.sodas}${FEATURES.hampers}`
  return useMemo(() => {
    const hero = HERO_ORDER.map((id) => PRODUCTS.find((x) => x.id === id))
    const pick = (ids, names) => ids.map((id, j) => { const p = PRODUCTS.find((x) => x.id === id); return { src: p.image, focus: p.focus, name: names[j] } })
    return [
      {
        key: 'all', kind: 'all', label: 'Everything', href: '#shop', cta: 'Tap a piece to explore',
        kicker: 'Tropicai · Farm to doorstep', title: 'Everything we make',
        tagline: 'Kithul, fizzy drinks, peanuts, grains, herbal teas, chocolates and gift hampers. Small batches from Lakshapana and Thanamalwila, made by hand.',
        tiles: [], ms: 10000,
      },
      {
        key: 'kithul', kind: 'raw', label: 'Kithul', href: '#shop', cat: 'kithul', cta: 'Shop kithul',
        kicker: 'From Lakshapana', title: 'Pure kithul',
        tagline: 'Treacle, jaggery and flour from the kithul palms of Lakshapana. Tapped, boiled and set by hand, the old way.',
        tiles: ['kithul-treacle', 'kithul-jaggery', 'kithul-flour'].map((id) => PRODUCTS.find((x) => x.id === id)).map((p, j) => ({ src: p.image, focus: p.focus, name: ['Treacle', 'Jaggery', 'Flour'][j] })),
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
        key: 'grains', kind: 'raw', label: 'Grains', href: '#shop', cat: 'grains', cta: 'Shop rice and grains',
        kicker: 'From Thanamalwila', title: 'Heirloom rice and grains',
        tagline: 'Olu haal, meneri and kurakkan. Old village grains from the dry zone, sun dried and packed with care.',
        tiles: pick(['water-lily-rice', 'meneri-rice', 'finger-millet'], ['Olu Haal', 'Meneri', 'Kurakkan']),
      },
      {
        key: 'teas', kind: 'raw', label: 'Herbal teas', href: '#shop', cat: 'herbal', cta: 'Shop herbal teas',
        kicker: 'From Thanamalwila', title: 'Herbal teas',
        tagline: 'Beli mal, ranawara and beli pieces. Sun dried flowers and fruit for a calm, caffeine free cup.',
        tiles: pick(['bael-flower', 'ranawara', 'beli-pieces'], ['Beli Mal', 'Ranawara', 'Beli Pieces']),
      },
      {
        key: 'hampers', kind: 'hampers', label: 'Gift hampers', href: '#hampers', cta: 'Build your hamper',
        kicker: 'Gifting · New', title: 'Create your own hamper',
        tagline: "A healthy hamper isn't just a gift. It's a gesture. Hand pick wholesome favourites and we'll make them into a Tropicai gift.",
        tiles: [{ src: './media/hampers/grand-tropicai-photo.jpg' }],
      },
    ].filter((sl) => (sl.key !== 'fizzy' || FEATURES.sodas) && (sl.key !== 'hampers' || FEATURES.hampers))
  }, [fk])
}


// ===== Landing puzzle: every Tropicai range as one jigsaw that assembles piece by piece =====
const RANGES = [
  { key: 'kithul', short: 'Treacle, jaggery, flour', name: 'Kithul', sub: 'Treacle, jaggery and flour', img: './media/kithul-treacle.jpg', ar: 874 / 947, fy: 0.4, href: '#shop', cat: 'kithul' },
  { key: 'drinks', short: 'Ginger bug sodas', name: 'Fizzy drinks', sub: 'Ginger bug sodas', img: './media/fizzy/banner-fizzy.jpg', ar: 1200 / 892, fy: 0.45, href: '#fizzy', feature: 'sodas' },
  { key: 'peanuts', short: 'Flavoured and spreads', name: 'Peanuts', sub: 'Flavoured, butter and spreads', img: './media/peanuts/banner-peanuts.jpg', ar: 1200 / 656, fy: 0.5, href: '#peanuts' },
  { key: 'grains', short: 'Olu haal, meneri, kurakkan', name: 'Grains', sub: 'Olu haal, meneri and kurakkan', img: './media/water-lily-rice.jpg', ar: 896 / 1060, fy: 0.3, href: '#shop', cat: 'grains' },
  { key: 'teas', short: 'Beli mal, ranawara', name: 'Herbal teas', sub: 'Beli mal, ranawara, beli pieces', img: './media/beli.jpg', ar: 896 / 1026, fy: 0.42, href: '#shop', cat: 'herbal' },
  { key: 'chocolates', short: 'Kithul, cardamom, peanut', name: 'Chocolates', sub: 'Kithul, cardamom, peanut', img: './media/chocolates/shapes.jpg', ar: 696 / 610, fy: 0.5, href: '#chocolates', feature: 'chocolates' },
  { key: 'hampers', short: 'Ready made or your own', name: 'Gift hampers', sub: 'Ready made or your own', img: './media/hampers/ultimate-tropicai-photo.jpg', ar: 454 / 470, fy: 0.45, href: '#hampers', feature: 'hampers' },
]

// how many pieces sit on each row of the puzzle
function pzRows(n, phone) {
  if (phone) return ({ 5: [2, 3], 7: [2, 3, 2] })[n] || Array.from({ length: Math.ceil(n / 2) }, (_, r) => Math.min(2, n - r * 2))
  return ({ 3: [3], 4: [2, 2], 5: [3, 2], 6: [3, 3], 7: [4, 3], 8: [4, 4] })[n] || [n]
}

// One jigsaw edge from a to b. s = +1 / -1 picks which side the knob sits on, 0 is a straight border.
// The knob is symmetric, so walking the same edge backwards with -s draws the identical curve.
function pzEdge(ax, ay, bx, by, s, base, c = 0.5) {
  if (!s) return `L${bx} ${by}`
  const L = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / L, dy = (by - ay) / L, nx = -dy, ny = dx
  const S = Math.min(L, base), mx = ax + (bx - ax) * c, my = ay + (by - ay) * c
  const P = (u, v) => `${(mx + dx * u * S + nx * v * S * s).toFixed(1)} ${(my + dy * u * S + ny * v * S * s).toFixed(1)}`
  return `L${P(-0.13, 0)}C${P(-0.1, 0)} ${P(-0.07, 0.05)} ${P(-0.1, 0.1)}C${P(-0.16, 0.2)} ${P(-0.08, 0.27)} ${P(0, 0.27)}`
    + `C${P(0.08, 0.27)} ${P(0.16, 0.2)} ${P(0.1, 0.1)}C${P(0.07, 0.05)} ${P(0.1, 0)} ${P(0.13, 0)}L${bx} ${by}`
}

function pzLayout(rows, W, H) {
  const cols = Math.max(...rows)
  const rh = H / rows.length
  const xs = rows.map((c) => Array.from({ length: c + 1 }, (_, j) => (W * j) / c))
  const base = Math.min(W / cols, rh) * 0.72
  // horizontal seam under row r: split at every column line of both rows, alternate knob direction per segment
  const seams = rows.slice(0, -1).map((_, r) => {
    const cuts = [...new Set([...xs[r], ...xs[r + 1]].map((x) => Math.round(x)))].sort((a, b) => a - b)
    return cuts.slice(0, -1).map((x, j) => ({ x0: x, x1: cuts[j + 1], s: (j + r) % 2 ? 1 : -1 }))
  })
  const pieces = []
  rows.forEach((c, r) => {
    for (let j = 0; j < c; j++) {
      const x0 = Math.round(xs[r][j]), x1 = Math.round(xs[r][j + 1]), y0 = Math.round(r * rh), y1 = Math.round((r + 1) * rh)
      let d = `M${x0} ${y0}`
      if (r === 0) d += `L${x1} ${y0}`
      else seams[r - 1].filter((g) => g.x0 >= x0 && g.x1 <= x1).forEach((g) => { d += pzEdge(g.x0, y0, g.x1, y0, -g.s, base, 0.72) })
      d += pzEdge(x1, y0, x1, y1, j < c - 1 ? ((j + r) % 2 ? 1 : -1) : 0, base, 0.4)
      if (r === rows.length - 1) d += `L${x0} ${y1}`
      else seams[r].filter((g) => g.x0 >= x0 && g.x1 <= x1).reverse().forEach((g) => { d += pzEdge(g.x1, y1, g.x0, y1, g.s, base, 0.28) })
      d += pzEdge(x0, y1, x0, y0, j > 0 ? -((j - 1 + r) % 2 ? 1 : -1) : 0, base, 0.6) + 'Z'
      pieces.push({ d, x0, y0, x1, y1, pad: base * 0.32 })
    }
  })
  return pieces
}

function pickShopCategory(cat) {
  if (cat) window.dispatchEvent(new CustomEvent('tropicai-cat', { detail: cat }))
}

function RangePuzzle({ run }) {
  const box = useRef(null)
  const [size, setSize] = useState({ w: 1200, h: 480, phone: false })
  const [go, setGo] = useState(false)
  const [done, setDone] = useState(false)
  const [hot, setHot] = useState(-1)
  useEffect(() => {
    const el = box.current
    const measure = () => {
      const r = el.getBoundingClientRect()
      const phone = window.innerWidth <= 900
      // on phones keep the whole puzzle above the fold on the first screen
      const fold = window.innerHeight - (r.top + window.scrollY) - 14
      const h = Math.round(phone ? Math.max(320, Math.min(r.height, fold)) : r.height)
      setSize((o) => (o.w === Math.round(r.width) && o.h === h && o.phone === phone ? o : { w: Math.round(r.width), h, phone }))
    }
    measure()
    const ro = new ResizeObserver(measure); ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // start the reveal only once the photos are ready and the puzzle is actually on screen,
  // so nobody sees empty pieces fly in or misses the assembly while the tab is in the background
  useEffect(() => {
    setGo(false); setDone(false); setHot(-1)
    if (run < 0) return
    let off = false, d = 0
    const imgs = RANGES.map((r) => new Promise((res) => { const im = new Image(); im.onload = im.onerror = res; im.src = r.img }))
    const ready = Promise.race([Promise.all(imgs), new Promise((res) => setTimeout(res, 3000))])
    const seen = new Promise((res) => {
      const el = box.current
      const check = () => { const r = el.getBoundingClientRect(); return document.visibilityState === 'visible' && r.bottom > 0 && r.top < window.innerHeight }
      if (check()) return res()
      const io = new IntersectionObserver(() => { if (check()) { io.disconnect(); document.removeEventListener('visibilitychange', v); res() } })
      const v = () => { if (check()) { io.disconnect(); document.removeEventListener('visibilitychange', v); res() } }
      io.observe(el); document.addEventListener('visibilitychange', v)
    })
    Promise.all([ready, seen]).then(() => {
      if (off) return
      requestAnimationFrame(() => requestAnimationFrame(() => { if (!off) { setGo(true); d = setTimeout(() => setDone(true), 5200) } }))
    })
    return () => { off = true; clearTimeout(d) }
  }, [run, size.phone])
  const canHover = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(hover: hover)').matches
  const { w: W, h: H, phone } = size
  const list = RANGES.filter((r) => !r.feature || FEATURES[r.feature])
  const pieces = pzLayout(pzRows(list.length, phone), W, H)
  const id = phone ? 'pzm' : 'pzd'
  const fs = phone ? 21 : 32, fs2 = phone ? 11.5 : 14.5
  const cell = (k) => pieces[k]
  const cover = (q, c) => {
    const w = c.x1 - c.x0, h = c.y1 - c.y0
    const dw = Math.max(w, h * q.ar), dh = dw / q.ar
    return { x: c.x0 + (w - dw) / 2, y: c.y0 + (h - dh) * (q.fy ?? 0.5), width: dw, height: dh }
  }
  // the hovered piece is drawn last so it lifts above its neighbours
  const order = list.map((_, k) => k).filter((k) => !done || k !== hot)
  if (done && hot >= 0) order.push(hot)
  const origin = (pc) => `${((pc.x0 + pc.x1) / 2).toFixed(0)}px ${((pc.y0 + pc.y1) / 2).toFixed(0)}px`
  return (
    <div className="pz-box" ref={box}>
      <svg className={`pz${go ? ' go' : ''}${done ? ' done' : ''}${hot >= 0 ? ' hovering' : ''}`} onMouseLeave={() => setHot(-1)} width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="list" aria-label="Everything Tropicai makes: kithul, fizzy drinks, peanuts, grains, chocolates and gift hampers">
        <defs>
          {pieces.map((pc, k) => <clipPath key={k} id={`${id}c${k}`}><path d={pc.d} /></clipPath>)}
          {pieces.map((pc, k) => <clipPath key={'r' + k} id={`${id}r${k}`}><rect x={pc.x0} y={pc.y0} width={pc.x1 - pc.x0} height={pc.y1 - pc.y0} /></clipPath>)}
          <linearGradient id={`${id}scrim`} x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0" stopColor="#120a05" stopOpacity="0.82" />
            <stop offset="0.3" stopColor="#120a05" stopOpacity="0.38" />
            <stop offset="0.55" stopColor="#120a05" stopOpacity="0" />
          </linearGradient>
          <filter id={`${id}glow`} x="-20%" y="-40%" width="140%" height="180%">
            <feDropShadow dx="0" dy="1.5" stdDeviation="3" floodColor="#000" floodOpacity="0.85" />
          </filter>
          <linearGradient id={`${id}sheen`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff6dc" stopOpacity="0.45" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <clipPath id={`${id}frame`}><rect x="0" y="0" width={W} height={H} rx="20" /></clipPath>
        </defs>
        <g clipPath={`url(#${id}frame)`}>
          {order.map((k) => {
            const r = list[k]
            const pc = cell(k), cx = (pc.x0 + pc.x1) / 2 - W / 2, cy = (pc.y0 + pc.y1) / 2 - H / 2
            const len = Math.hypot(cx, cy) || 1, push = Math.min(W, H) * 0.42
            const style = { transformOrigin: origin(pc), '--i': k, '--fx': `${((cx / len) * push).toFixed(0)}px`, '--fy': `${((cy / len) * push + (k % 2 ? 30 : -24)).toFixed(0)}px`, '--fr': `${[-8, 6, -5, 9, -7, 5][k % 6]}deg` }
            // the knobs show the picture of the piece they fit into, so every photo stays a clean rectangle
            const near = list.map((q, j) => ({ q, c: cell(j) })).filter(({ c }) => c.x0 < pc.x1 + pc.pad && c.x1 > pc.x0 - pc.pad && c.y0 < pc.y1 + pc.pad && c.y1 > pc.y0 - pc.pad)
            return (
              <a key={r.key} href={r.href} className={`pz-piece${hot === k ? ' hot' : ''}`} style={style} onMouseEnter={() => canHover && done && setHot(k)} role="listitem" aria-label={`${r.name}: ${r.sub}`} onClick={() => pickShopCategory(r.cat)}>
                <g clipPath={`url(#${id}c${k})`}>
                  {near.map(({ q, c }) => (
                    <g key={q.key}>
                      <g clipPath={`url(#${id}r${list.indexOf(q)})`}><image href={q.img} {...cover(q, c)} preserveAspectRatio="none" /></g>
                      <rect className="pz-scrim" x={c.x0} y={c.y0} width={c.x1 - c.x0} height={c.y1 - c.y0} fill={`url(#${id}scrim)`} />
                    </g>
                  ))}
                </g>
                <path className="pz-seam" d={pc.d} />
              </a>
            )
          })}
          {list.map((r, k) => {
            const pc = cell(k)
            return (
              <g key={r.key} className={`pz-label${hot === k ? ' hot' : ''}`} style={{ '--i': k, transformOrigin: origin(pc) }} aria-hidden="true">
{(() => {
                  // name only, top left, on a soft dark wash with a short gold rule under it
                  const cw = pc.x1 - pc.x0, narrow = cw < (phone ? 160 : 230)
                  const f1 = narrow ? Math.min(fs, cw / 6) : fs, pad = phone ? (narrow ? 11 : 14) : 24
                  const y = pc.y0 + pad + f1 * 0.82
                  return (<>
                    <text x={pc.x0 + pad} y={y} className="pz-name" fontSize={f1} filter={`url(#${id}glow)`}>{r.name}</text>
                    <rect className="pz-rule" x={pc.x0 + pad + 1} y={y + f1 * 0.32} width={Math.min(cw * 0.22, 46)} height={phone ? 1.5 : 2} rx="1" />
                  </>)
                })()}
              </g>
            )
          })}
          <rect className="pz-sheen" x={-W * 0.5} y="0" width={W * 0.35} height={H} fill={`url(#${id}sheen)`} style={{ '--w': `${W * 1.6}px` }} />
        </g>
        <rect className="pz-frame" x="1" y="1" width={W - 2} height={H - 2} rx="20" />
      </svg>
    </div>
  )
}

function SlideWrap({ all, href, cat, children, ...rest }) {
  return all ? <div {...rest}>{children}</div> : <a href={href} onClick={() => pickShopCategory(cat)} {...rest}>{children}</a>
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
    const t = setTimeout(() => setI((x) => (x + 1) % n), (slides[i] && slides[i].ms) || 6000)
    return () => clearTimeout(t)
  }, [paused, n, i])
  const [runs, setRuns] = useState(0)
  useEffect(() => { if (slides[i] && slides[i].kind === 'all') setRuns((r) => r + 1) }, [i])
  return (
    <section className="banner" id="top" aria-roledescription="carousel" aria-label="Our product ranges"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; swiped.current = false }}
      onTouchEnd={(e) => { if (touch.current == null) return; const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 40) { swiped.current = true; go(i + (d < 0 ? 1 : -1)) } touch.current = null }}>
      <div className="bn-track">
        {slides.map((s, k) => (
          <SlideWrap key={s.key} all={s.kind === 'all'} href={s.href} cat={s.cat} className={`bn-slide bn-${s.kind} bn-${s.key}${k === i ? ' on' : ''}`} aria-hidden={k !== i} tabIndex={k === i ? 0 : -1}
            onClickCapture={(e) => { if (swiped.current) { e.preventDefault(); e.stopPropagation(); swiped.current = false } }}>
            {s.kind === 'fizzy' && <Droplets count={60} seed={5} />}
            <div className="bn-inner">
              {s.kind !== 'all' && <div className="bn-text">
                <p className="bn-kicker">{s.kicker}</p>
                <h2>{s.title}</h2>
                <p className="bn-line">{s.tagline}</p>
                <div className="bn-foot">
                  <span className="btn bn-btn">{s.cta} →</span>
                </div>
              </div>}
              {s.kind === 'all' ? <RangePuzzle run={k === i ? runs : -1} /> : <div className={`bn-tiles t${s.tiles.length}`}>
                {s.tiles.map((t, j) => (
                  <div key={j} className="bn-tile" style={{ '--d': `${j * 70}ms` }}>
                    {seen.has(k) && <img src={t.src} alt="" decoding="async" fetchPriority={k === 0 && j === 0 ? 'high' : undefined} style={{ objectPosition: t.focus || 'center' }} />}
                    {t.name && <span>{t.name}</span>}
                  </div>
                ))}
              </div>}
            </div>
          </SlideWrap>
        ))}
      </div>
      <button className="bn-nav prev" onClick={() => go(i - 1)} aria-label="Previous slide">‹</button>
      <button className="bn-nav next" onClick={() => go(i + 1)} aria-label="Next slide">›</button>
      <div className="bn-dots" role="tablist">
        {slides.map((s, k) => (
          <button key={s.key} role="tab" aria-selected={k === i} className={k === i ? 'on' : ''} onClick={() => go(k)}>
            {s.label}
            {k === i && !paused && <span className="rail-bar" key={i} style={{ animationDuration: `${(s.ms || 6000) / 1000}s` }} />}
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
  useEffect(() => {
    const f = (e) => setCat(e.detail)
    window.addEventListener('tropicai-cat', f)
    return () => window.removeEventListener('tropicai-cat', f)
  }, [])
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
      <Shelf items={list} cart={cart} gridClass="grid" label="Products">
        {list.map((p) => <ProductCard key={p.id} p={p} qty={qtyOf(cart, p.id)} onAdd={add} onOpen={open} />)}
      </Shelf>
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


// ===== Phone shelves: a small tile menu of a section's products, opening into a swipeable carousel =====
// Desktop shows the normal grid; on phones the same cards become a carousel, so each card exists once.
const OPEN_SHELVES = new Set()
function Shelf({ items, cart = {}, gridClass, label, dark = false, menu = null, children }) {
  const [mode, setMode] = useState('menu')
  const [idx, setIdx] = useState(0)
  const wrap = useRef(null)
  const track = useRef(null)
  const ids = items.map((p) => p.id).join(',')
  useEffect(() => { setMode('menu'); setIdx(0) }, [ids])
  // While an open carousel is on screen, the floating Top button would cover Add to cart, so hide it.
  useEffect(() => {
    if (mode !== 'detail' || !track.current || !('IntersectionObserver' in window)) return
    const el = track.current
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) OPEN_SHELVES.add(el); else OPEN_SHELVES.delete(el)
      document.documentElement.classList.toggle('shelf-open', OPEN_SHELVES.size > 0)
    }, { threshold: 0.15 })
    io.observe(el)
    return () => { io.disconnect(); OPEN_SHELVES.delete(el); document.documentElement.classList.toggle('shelf-open', OPEN_SHELVES.size > 0) }
  }, [mode])
  const slides = () => (track.current ? [...track.current.children] : [])
  const goTo = (i, smooth = true) => {
    const el = slides()[i]
    if (el && track.current) track.current.scrollTo({ left: el.offsetLeft - track.current.offsetLeft, behavior: smooth ? 'smooth' : 'instant' })
  }
  const bringIntoView = () => {
    const w = wrap.current
    if (!w) return
    const top = w.getBoundingClientRect().top + window.scrollY - 140
    window.scrollTo({ top, behavior: 'smooth' })
  }
  const open = (i) => {
    setIdx(i); setMode('detail')
    requestAnimationFrame(() => requestAnimationFrame(() => { goTo(i, false); bringIntoView() }))
  }
  const back = () => { setMode('menu'); requestAnimationFrame(bringIntoView) }
  const onScroll = () => {
    const t = track.current
    if (!t) return
    const mid = t.scrollLeft + t.clientWidth / 2
    let best = 0, dist = Infinity
    slides().forEach((el, i) => { const c = el.offsetLeft - t.offsetLeft + el.clientWidth / 2; const d = Math.abs(c - mid); if (d < dist) { dist = d; best = i } })
    if (best !== idx) setIdx(best)
  }
  const step = (d) => { const n = Math.max(0, Math.min(items.length - 1, idx + d)); setIdx(n); goTo(n) }
  const from = (p) => { const pr = p.variants.map((v) => v.price).filter((x) => x != null); return pr.length ? (pr.length > 1 ? `from ${fmt(Math.min(...pr))}` : fmt(pr[0])) : 'Ask' }
  return (
    <div ref={wrap} className={`shelf ${mode}${dark ? ' dark' : ''}`}>
      {menu ? <div className="shelf-custom">{menu(open)}</div> : (
      <div className="shelf-menu" role="list" aria-label={label}>
        {items.map((p, i) => {
          const q = qtyOf(cart, p.id)
          return (
            <button key={p.id} role="listitem" className={isSoldOut(p.id) ? 'shelf-tile sold' : 'shelf-tile'} onClick={() => open(i)}>
              <span className="st-img"><img src={p.image} alt="" loading="lazy" decoding="async" />{q > 0 && <i className="st-q">{q} in cart</i>}</span>
              <b>{p.short && p.short.length < p.name.length ? p.short : p.name}</b>
              <small>{p.variants.map((v) => v.label).filter(Boolean).join(' · ') || ' '}</small>
              <em>{isSoldOut(p.id) ? 'Sold out' : from(p)}</em>
            </button>
          )
        })}
      </div>
      )}
      <div className="shelf-bar">
        <button className="sb-arrow" onClick={() => step(-1)} disabled={idx === 0} aria-label="Previous product">‹</button>
        <button className="sb-all" onClick={back}><span aria-hidden="true">▦</span> All {items.length} <small>· {idx + 1} of {items.length}</small></button>
        <button className="sb-arrow" onClick={() => step(1)} disabled={idx === items.length - 1} aria-label="Next product">›</button>
      </div>
      <div className={`${gridClass} shelf-track`} ref={track} onScroll={onScroll}>{children}</div>
    </div>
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
        <Shelf items={PEANUTS} cart={cart} gridClass="pn-grid" label="peanuts">
          {PEANUTS.map((p) => <PeanutCard key={p.id} p={p} qty={qtyOf(cart, p.id)} onAdd={add} onOpen={open} />)}
        </Shelf>
        <div className="pn-spreads-head">
          <h3>Peanut spreads</h3>
          <p>250g jars · No sugar added · Sweetened with bee honey</p>
        </div>
        <Shelf items={SPREADS} cart={cart} gridClass="pn-grid pn-spreads" label="spreads">
          {SPREADS.map((p) => <PeanutCard key={p.id} p={p} qty={qtyOf(cart, p.id)} onAdd={add} onOpen={open} />)}
        </Shelf>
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
        <Shelf items={CHOCOLATES} cart={cart} gridClass="pn-grid ch-grid" label="chocolates">
          {CHOCOLATES.map((p) => <PeanutCard key={p.id} p={p} qty={qtyOf(cart, p.id)} onAdd={add} onOpen={open} />)}
        </Shelf>
        <div className="pn-spreads-head">
          <h3>Gift boxes</h3>
          <p>Mixed for you · Tell us any favourites on WhatsApp</p>
        </div>
        <Shelf items={CHOCOLATE_BOXES} cart={cart} gridClass="pn-grid pn-spreads" label="chocolate_boxes">
          {CHOCOLATE_BOXES.map((p) => <PeanutCard key={p.id} p={p} qty={qtyOf(cart, p.id)} onAdd={add} onOpen={open} />)}
        </Shelf>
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
function Hampers({ onStart, building }) {
  const pcts = HAMPER_PRESETS.map((h) => Math.round(presetDisc(h) * 100))
  const pct = Math.max(0, ...pcts)
  const upTo = new Set(pcts).size > 1 ? 'up to ' : ''
  const nPresets = HAMPER_PRESETS.length
  return (
    <section className="hampers xmas" id="hampers">
      <div className="xmas-lights" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ animationDelay: `${(i % 7) * 0.45}s` }} />)}</div>
      <div className="hm-head">
        <p className="eyebrow">✦ Christmas gifting ✦</p>
        <h2>Christmas hampers</h2>
        <p>Healthy and festive, in one box. Pick a ready made hamper at <b>{upTo}{pct}% off</b>, or build your own.</p>
      </div>
      <div className="hm-diy">
        <div className="hm-art" aria-hidden="true">
          <img src="./media/hampers/grand-tropicai-photo.jpg" alt="The Grand Tropicai Christmas hamper" decoding="async" />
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
      <Shelf items={HAMPER_PRESETS} gridClass="hm-preset-grid hm-presets-track" label="Ready made hampers" dark
        menu={(open) => (
      <div className="hm-peek">
        <p className="hm-peek-title">Or pick one of our <b>{nPresets} ready made hampers</b> at {upTo}{pct}% off</p>
        <div className="hm-peek-row">
          {HAMPER_PRESETS.map((h, i) => (
            <a key={h.id} href={`#preset-${h.id}`} className="hm-peek-card" onClick={(e) => { e.preventDefault(); if (window.matchMedia('(max-width: 600px)').matches) open(i); else document.getElementById(`preset-${h.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>
              <img src={h.image} alt="" decoding="async" />
              <span><b>{h.name}</b><small>{fmt(Math.round(presetValue(h) * (1 - presetDisc(h))))}</small></span>
            </a>
          ))}
        </div>
        <span className="hm-peek-more" aria-hidden="true">See all {nPresets} below ↓</span>
      </div>
        )}>
          {HAMPER_PRESETS.map((h) => {
            const items = h.items.map(([id, vi, q]) => ({ p: ALL_ITEMS.find((x) => x.id === id), vi, q })).filter((x) => x.p)
            const count = items.reduce((t, x) => t + x.q, 0)
            const total = presetValue(h)
            const off = Math.round(total * (1 - presetDisc(h)))
            const hp = Math.round(presetDisc(h) * 100)
            return (
              <article key={h.id} id={`preset-${h.id}`} className="hm-preset">
                <div className="hm-preset-media">
                  <div className="hm-preset-img"><img src={h.image} alt={`${h.name}: ${items.map((x) => x.p.name).join(', ')}`} loading="lazy" /></div>
                  <h4 className="hm-sticker"><small>{h.emoji} Tropicai</small>{h.name}</h4>
                </div>
                <div className="hm-preset-body">
                  <p className="hm-kicker">{count} items</p>
                  <p className="hm-tag">{h.tagline}</p>
                  <p className="hm-contents">{h.contents}</p>
                  <div className="hm-preset-foot">
                    <div className="hm-price"><span className="hm-was"><s>{fmt(total)}</s><em>{hp}% off</em></span><strong>{fmt(off)}</strong><small>{h.box ? `+ ${boxOf(h).name.toLowerCase()} ${fmt(boxOf(h).price)}` : `+ box from ${fmt(MIN_BOX_PRICE)}`}</small></div>
                    <button className="btn small primary" onClick={() => onStart(h.id)}>Start with this</button>
                  </div>
                </div>
              </article>
            )
          })}
      </Shelf>
      <div className="hm-presets hm-note-wrap">
        <p className="hm-note">Add or remove anything after you start. The discount applies while everything in the ready made hamper stays in.</p>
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
  return all ? Math.round(presetValue(pr) * presetDisc(pr)) : 0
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
              <span>{Math.round(presetDisc(presetOf(draft)) * 100)}% ready made hamper discount</span>
              <strong>−{fmt(presetDiscount(draft))}</strong>
            </div>
          ) : (
            <p className="hd-lost">Add back everything from {draft.preset} to get {Math.round(presetDisc(presetOf(draft)) * 100)}% off.</p>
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
        <Shelf items={DRINKS} cart={cart} gridClass="fz-grid" label="Ginger bug sodas" dark>
          {DRINKS.map((p) => <FizzyCard key={p.id} p={p} qty={qtyOf(cart, p.id)} onAdd={add} onOpen={open} />)}
        </Shelf>
        <div className="fz-process">
          <div><b>01</b><h4>The ginger bug</h4><p><span className="fzp-long">Fresh grated ginger is fed and left to ferment until it becomes a lively, bubbling starter culture.</span><span className="fzp-short">Fresh ginger becomes a live, bubbly starter</span></p></div>
          <div><b>02</b><h4>Real fruit</h4><p><span className="fzp-long">Pineapple, mango, pomegranate, sweet orange, watermelon and lime, pressed fresh and sweetened only with bee honey.</span><span className="fzp-short">Fresh fruit, sweetened only with bee honey</span></p></div>
          <div><b>03</b><h4>Natural fizz</h4><p><span className="fzp-long">The bug ferments the fruit in the bottle, creating its own gentle sparkle. Best served chilled.</span><span className="fzp-short">Ferments in the bottle. Serve chilled</span></p></div>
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

function Modal({ p, section, onClose, onAdd, qty, counts = {}, onSetQty }) {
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
            (counts[keyOf(p.id, vi)] || 0) > 0 ? (
              <div className="m-step" role="group" aria-label="Quantity">
                <button onClick={() => onSetQty(keyOf(p.id, vi), counts[keyOf(p.id, vi)] - 1)} aria-label="One less">−</button>
                <span><b>{counts[keyOf(p.id, vi)]}</b><small>{building ? 'in hamper' : 'in cart'}</small></span>
                <button onClick={() => onAdd(p.id, vi)} aria-label="One more">+</button>
              </div>
            ) : (
            <button className="btn primary" onClick={() => onAdd(p.id, vi)}>{building ? '🎁 Add to hamper' : v.price == null ? 'Ask about this' : 'Add to cart'}</button>
            ))}
          </div>
          {(counts[keyOf(p.id, vi)] || 0) > 0 && <button className="btn m-done" onClick={onClose}>Done ✓</button>}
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
  if (FEATURES.cardPayments) out.push(`Payment: ${form.pay === 'card' ? 'Card (please send a PayHere link)' : 'Bank transfer or QR'}`)
  if (form.notes) out.push(`Notes: ${form.notes}`)
  out.push('', 'Please confirm availability, delivery charge and payment details. Thank you!')
  return out.join('\n')
}

function CartDrawer({ open, onClose, cart, setQty, clear, hampers = [], onEditHamper, onRemoveHamper, order = {}, onSent, onConfirmSent, onKeepCart, onReorder }) {
  const [form, setForm] = useState({ name: '', phone: '', method: 'delivery', address: '', notes: '', pay: 'bank' })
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
                      <small>{boxOf(h).name} ({fmt(boxOf(h).price)}) · {hamperCount(h)} items{presetDiscount(h) ? ` · ${Math.round(presetDisc(presetOf(h)) * 100)}% off` : ''}</small>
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
              {FEATURES.cardPayments && (
                <div className="pay-choice">
                  <span className="pay-label">How would you like to pay?</span>
                  <div className="seg">
                    <button className={form.pay !== 'card' ? 'on' : ''} onClick={() => setForm({ ...form, pay: 'bank' })}>Bank transfer or QR</button>
                    <button className={form.pay === 'card' ? 'on' : ''} onClick={() => setForm({ ...form, pay: 'card' })}>Card</button>
                  </div>
                  {form.pay === 'card' && <p className="note">We will send you a secure PayHere card payment link on WhatsApp once we confirm your order.</p>}
                </div>
              )}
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
  const [finder, setFinder] = useState(false)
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
    // On/off switches from the Features tab.
    const applyFeatures = (rows) => {
      setFeatures(rows)
      const h = document.documentElement.classList
      h.toggle('no-hampers', !FEATURES.hampers); h.toggle('no-sodas', !FEATURES.sodas); h.toggle('no-chocolates', !FEATURES.chocolates)
      setStockTick((n) => n + 1)
    }
    const cachedFeat = loadJSON('tropicai_features_v1', null)
    if (Array.isArray(cachedFeat)) applyFeatures(cachedFeat)
    loadFeatureRows().then((rows) => { if (Array.isArray(rows)) { saveJSON('tropicai_features_v1', rows); applyFeatures(rows) } })
    // Ready made hampers from the Hampers tab: last known version first, then the live sheet.
    const cachedRows = loadJSON('tropicai_hamper_rows_v1', null)
    if (Array.isArray(cachedRows)) { setLivePresets(presetsFromRows(cachedRows)); setStockTick((n) => n + 1) }
    loadHamperRows().then((rows) => {
      if (!Array.isArray(rows)) return
      setLivePresets(presetsFromRows(rows)); saveJSON('tropicai_hamper_rows_v1', rows); setStockTick((n) => n + 1)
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
    setDraft({ uid: Date.now().toString(36), items, box: (preset && preset.box) || HAMPER_BOXES[0].id, to: '', note: '', preset: preset ? preset.name : '', presetId: preset ? preset.id : '' })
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
    document.body.style.overflow = cartOpen || modal || certOpen || hamperOpen || finder ? 'hidden' : ''
  }, [cartOpen, modal, certOpen, hamperOpen, finder])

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
  useEffect(() => { document.documentElement.classList.toggle('has-hbar', !!(draft && FEATURES.hampers && !hamperOpen && !cartOpen)) }, [draft, hamperOpen, cartOpen])
  return (
    <HamperCtx.Provider value={!!draft}>
      <div className="announce">Fresh harvest from Lakshapana and Thanamalwila · {FEATURES.sodas && <><a href="#fizzy">New: Fizzy Corner sodas</a> · </>}Order on WhatsApp {WHATSAPP_DISPLAY}</div>
      <Header count={count} onCart={() => setCartOpen(true)} />
      <QuickNav onFind={() => setFinder(true)} />
      <Finder open={finder} onClose={() => setFinder(false)} onPick={(p) => { setFinder(false); openModal(p) }} />
      <main>
        <Banner />
        <Intro onViewCert={() => setCertOpen(true)} />
        <Shop cart={cart} add={add} open={openModal} />
        <Peanuts cart={cart} add={add} open={openModal} />
        {FEATURES.sodas && <FizzyCorner cart={cart} add={add} open={openModal} />}
        {FEATURES.chocolates && <Chocolates cart={cart} add={add} open={openModal} />}
        {FEATURES.hampers && <Hampers onStart={startHamper} building={!!draft} />}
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
      <Modal p={modal} section={section} qty={modal && qtyOf(cart, modal.id)} onClose={() => setModal(null)} onAdd={add}
        counts={draft ? draft.items : cart}
        onSetQty={(k, q) => (draft ? setDraft((d) => { const items = { ...d.items }; if (q <= 0) delete items[k]; else items[k] = q; return { ...d, items } }) : setQty(k, q))} />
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
      {draft && FEATURES.hampers && !hamperOpen && !cartOpen && (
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
