// Reads the "Website feed" tab of the Tropicai stock Google Sheet and returns the ids marked Yes.
// Tries Google's JSONP feed first (no CORS needed), then the CSV export. Resolves [] on any failure.
import { STOCK_SHEET_ID } from './data.js'

const BASE = `https://docs.google.com/spreadsheets/d/${STOCK_SHEET_ID}/gviz/tq`
const SHEET = encodeURIComponent('Website feed')
const yes = (v) => String(v || '').trim().toLowerCase() === 'yes'

function viaJsonp(timeout = 6000) {
  return new Promise((resolve, reject) => {
    const cb = '__tropicaiStock' + Date.now()
    const s = document.createElement('script')
    const done = (fn, v) => { clearTimeout(t); delete window[cb]; s.remove(); fn(v) }
    const t = setTimeout(() => done(reject, new Error('timeout')), timeout)
    window[cb] = (res) => {
      try {
        const rows = (res && res.table && res.table.rows) || []
        done(resolve, rows.map((r) => r.c || []).filter((c) => c[0] && yes(c[1] && c[1].v)).map((c) => String(c[0].v).trim()))
      } catch (e) { done(reject, e) }
    }
    s.src = `${BASE}?tqx=out:json;responseHandler:${cb}&sheet=${SHEET}&headers=1&_=${Date.now()}`
    s.onerror = () => done(reject, new Error('script error'))
    document.head.appendChild(s)
  })
}

async function viaCsv() {
  const r = await fetch(`${BASE}?tqx=out:csv&sheet=${SHEET}&headers=1&_=${Date.now()}`)
  if (!r.ok) throw new Error('csv ' + r.status)
  const text = await r.text()
  return text.split(/\r?\n/).slice(1).map((l) => l.split(',').map((x) => x.replace(/^"|"$/g, '')))
    .filter((c) => c[0] && yes(c[1])).map((c) => c[0].trim())
}

export async function loadSoldOut() {
  if (!STOCK_SHEET_ID || typeof window === 'undefined') return null
  try { return await viaJsonp() } catch { /* fall through */ }
  try { return await viaCsv() } catch { return null }
}
