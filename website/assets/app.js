// Shared helpers: API endpoint config, formatting, nav.
export const UNIT = 1_000_000_000n;
// ---- RPC endpoints with automatic failover ---------------------------------------------
// Order: user override (?rpc= / footer "change"), this page's own origin (when served by a node),
// then every endpoint listed in rpc-endpoints.json (several independent hosts). The first endpoint
// that answers like a QuantaVeil node is used and remembered; on network error / timeout / 5xx the
// next one is tried automatically, so the site keeps working when any single host is down.
let ENDPOINTS = null, ACTIVE = 0, LOADING = null, NETWORK = null;
const VERIFIED = new Set();
const clean = u => String(u).trim().replace(/\/$/, '');
async function loadEndpoints() {
  if (ENDPOINTS) return ENDPOINTS;
  if (LOADING) return LOADING;
  LOADING = (async () => {
    const list = [];
    const q = new URLSearchParams(location.search).get('rpc');
    if (q) localStorage.setItem('qv_rpc', q);
    const saved = localStorage.getItem('qv_rpc');
    if (saved) list.push(saved);
    if (window.QV_DEFAULT_RPC) list.push(window.QV_DEFAULT_RPC);
    if (location.protocol !== 'file:') list.push(location.origin);
    try {
      const r = await fetch(new URL('rpc-endpoints.json', location.href), { cache: 'no-store' });
      if (r.ok) { const j = await r.json(); if (j.network) NETWORK = j.network; for (const e of (j.endpoints || j)) list.push(typeof e === 'string' ? e : e.url); }
    } catch { }
    if (location.protocol === 'file:' || !list.length) list.push('http://127.0.0.1:8545');
    ENDPOINTS = [...new Set(list.filter(Boolean).map(clean))];
    const a = sessionStorage.getItem('qv_rpc_active');
    if (a && ENDPOINTS.includes(a)) ACTIVE = ENDPOINTS.indexOf(a);
    return ENDPOINTS;
  })();
  return LOADING;
}
export function apiBase() {
  if (ENDPOINTS) return ENDPOINTS[ACTIVE];
  const saved = localStorage.getItem('qv_rpc');
  return saved ? clean(saved) : (location.protocol === 'file:' ? 'http://127.0.0.1:8545' : location.origin);
}
export async function rpcEndpoints() { await loadEndpoints(); return { endpoints: ENDPOINTS.slice(), active: ENDPOINTS[ACTIVE] }; }
export function setApiBase(v) { if (v) localStorage.setItem('qv_rpc', clean(v)); else localStorage.removeItem('qv_rpc'); sessionStorage.removeItem('qv_rpc_active'); }
async function fetchFailover(path, opts = {}) {
  await loadEndpoints();
  let lastErr = null;
  for (let k = 0; k < ENDPOINTS.length; k++) {
    const i = (ACTIVE + k) % ENDPOINTS.length, base = ENDPOINTS[i];
    const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 10000);
    try {
      if (!VERIFIED.has(base)) { // must really be a QuantaVeil node (and on the expected network)
        const pr = await fetch(base + '/api/status', { signal: ctl.signal });
        const st = await pr.json();
        if (!pr.ok || !st.chain_id || !st.genesis_hash) throw new Error(base + ': not a QuantaVeil node');
        if (NETWORK && st.chain_id !== NETWORK) throw new Error(base + ': wrong network ' + st.chain_id);
        if (st.halted) throw new Error(base + ': node halted');
        VERIFIED.add(base);
      }
      const r = await fetch(base + path, { ...opts, signal: ctl.signal });
      if (r.status >= 500) throw new Error(base + ': HTTP ' + r.status);
      const ct = r.headers.get('content-type') || '';
      if (!ct.includes('json')) throw new Error(base + ': not a QuantaVeil node');
      if (i !== ACTIVE) { ACTIVE = i; sessionStorage.setItem('qv_rpc_active', base); const el = document.getElementById('rpcShow'); if (el) el.textContent = base; }
      return r;
    } catch (e) { lastErr = e; VERIFIED.delete(base); } finally { clearTimeout(timer); }
  }
  throw new Error('No RPC endpoint reachable (' + ENDPOINTS.length + ' tried): ' + (lastErr && lastErr.message));
}
export async function api(path, opts = {}) {
  const r = await fetchFailover(path, { ...opts, headers: { 'Content-Type': 'application/json' } });
  const t = await r.text();
  let j; try { j = JSON.parse(t); } catch { j = { raw: t }; }
  if (!r.ok) throw new Error(j.error || ('HTTP ' + r.status));
  return j;
}
export async function apiText(path) { const r = await fetchFailover(path); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }
export function qvl(base) {
  const b = BigInt(base || 0); const w = b / UNIT; const f = (b % UNIT).toString().padStart(9, '0').replace(/0+$/, '');
  return w.toLocaleString('en-US') + (f ? '.' + f : '') + ' QVL';
}
export const short = (h, n = 10) => h ? (h.slice(0, n) + '…' + h.slice(-6)) : '';
export function ago(ms) { const s = Math.max(0, Math.round((Date.now() - ms) / 1000)); return s < 60 ? s + 's ago' : s < 3600 ? Math.round(s / 60) + 'm ago' : Math.round(s / 3600) + 'h ago'; }
export function toast(msg, ms = 3500) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = msg; document.body.appendChild(d); setTimeout(() => d.remove(), ms); }
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function nav(active) {
  const links = [['index.html', 'Home'], ['explorer.html', 'Explorer'], ['wallet.html', 'Wallet'], ['guide.html', 'User guide'], ['status.html', 'Project status']];
  document.body.insertAdjacentHTML('afterbegin', `<header class="nav"><div class="in"><a class="brand" href="index.html"><span class="logo"></span>QuantaVeil <span class="badge warn">testnet · prototype</span></a><nav>${links.map(([h, t]) => `<a href="${h}" class="${h === active ? 'on' : ''}">${t}</a>`).join('')}</nav></div></header>`);
  document.body.insertAdjacentHTML('beforeend', `<footer>QuantaVeil — experimental post-quantum private L1. Testnet tokens have no value. Not audited. · RPC: <span class="mono" id="rpcShow"></span> <a href="#" id="rpcChange">change</a></footer>`);
  document.getElementById('rpcShow').textContent = apiBase(); loadEndpoints().then(() => { document.getElementById('rpcShow').textContent = apiBase() + (ENDPOINTS.length > 1 ? ` (+${ENDPOINTS.length - 1} fallback)` : ''); });
  document.getElementById('rpcChange').onclick = e => { e.preventDefault(); const v = prompt('RPC endpoint URL (empty = default)', apiBase()); if (v !== null) { setApiBase(v.trim()); location.reload(); } };
}
