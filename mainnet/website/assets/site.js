// QuantaVeil v2 site: network badge + switch (with confirmation), RPC failover, release links.
const QV = {cfg: null, net: localStorage.getItem('qv.network') || 'testnet'};
async function qvCfg() {
  if (!QV.cfg) QV.cfg = await fetch(qvRoot() + 'network.json', {cache: 'no-store'}).then(r => r.json());
  return QV.cfg;
}
function qvRoot() { const s = document.currentScript || document.querySelector('script[src*="site.js"]'); return (s && s.dataset.root) || './'; }
function qvMainState(m) {
  if (m.status === 'live') return {s: 'live', txt: 'MAINNET: live'};
  if (m.launch_time_ms && Date.now() < m.launch_time_ms) return {s: 'countdown', txt: 'MAINNET: starts ' + new Date(m.launch_time_ms).toUTCString()};
  if (m.launch_time_ms) return {s: 'live', txt: 'MAINNET: live'};
  return {s: 'tba', txt: 'Mainnet: launch date TBA'};
}
function qvCountdown(ms) {
  let d = Math.max(0, Math.floor((ms - Date.now()) / 1000));
  const D = Math.floor(d / 86400); d %= 86400; const H = Math.floor(d / 3600); d %= 3600;
  return `${D}d ${H}h ${Math.floor(d / 60)}m ${d % 60}s`;
}
async function qvHeader(active) {
  const c = await qvCfg();
  if (QV.net === 'mainnet' && qvMainState(c.mainnet).s !== 'live') QV.net = 'testnet';
  const isMain = QV.net === 'mainnet';
  const h = document.createElement('header'); h.className = 'top';
  const pages = [['index.html', 'Home'], ['technology.html', 'Technology'], ['download.html', 'Download'], ['explorer.html', 'Explorer'], ['forge.html', 'Forge'], ['rwa.html', 'RWA'], ['dex.html', 'DEX'], ['pool.html', 'Pool'], ['wallet/', 'Web wallet'], ['roadmap.html', 'Roadmap'], ['docs.html', 'Docs']];
  h.innerHTML = `<div class="wrap"><a class="brand" href="${qvRoot()}index.html">QuantaVeil <span class="pill pq" title="Signatures ML-DSA-65 (FIPS 204), note encryption ML-KEM-768 (FIPS 203), hashing BLAKE3">POST-QUANTUM READY</span></a>
    <span id="qv-badge" class="badge ${isMain ? 'mainnet' : 'testnet'}" title="Click to switch network">${isMain ? '&#9679; MAINNET: real value' : '&#9679; TESTNET v2 (beta): coins have NO value'} &#9662;</span>
    <nav>${pages.map(([u, t]) => `<a href="${qvRoot()}${u}" class="${active === u ? 'on' : ''}">${t}</a>`).join('')}</nav></div>`;
  const bar = document.createElement('div'); bar.className = 'netbar ' + (isMain ? 'mainnet' : 'testnet');
  bar.textContent = isMain ? 'You are on MAINNET. Coins have real value. Double-check every address and amount.' :
    'Public beta testnet. Coins have NO monetary value and the chain may be reset. Testnet addresses start with qvt1.';
  document.body.prepend(bar); document.body.prepend(h);
  document.getElementById('qv-badge').onclick = qvSwitchDialog;
}
async function qvSwitchDialog() {
  const c = await qvCfg(); const ms = qvMainState(c.mainnet);
  const d = document.createElement('dialog');
  d.innerHTML = `<h3>Choose network</h3>
    <p><label style="color:inherit"><input type="radio" name="n" value="testnet" style="width:auto" ${QV.net === 'testnet' ? 'checked' : ''}> <b>Testnet v2 (beta)</b>: coins have NO value</label></p>
    <p><label style="color:inherit"><input type="radio" name="n" value="mainnet" style="width:auto" ${ms.s !== 'live' ? 'disabled' : ''} ${QV.net === 'mainnet' ? 'checked' : ''}> <b>Mainnet</b>: real value ${ms.s !== 'live' ? '<span class="pill tba">' + ms.txt + '. Not launched yet</span>' : ''}</label></p>
    <p class="mut">Networks never share wallets, keys, addresses, data folders or ports. Switching reloads every page on the other network.</p>
    <button class="btn" id="ok">Switch</button> <button class="btn sec" id="no">Cancel</button>`;
  document.body.append(d); d.showModal();
  d.querySelector('#no').onclick = () => d.close();
  d.querySelector('#ok').onclick = () => {
    const v = d.querySelector('input[name=n]:checked').value;
    if (v === QV.net) return d.close();
    const msg = v === 'mainnet' ? 'Switch to MAINNET? Coins there have REAL value.' : 'Switch to TESTNET v2? Coins there have NO value.';
    if (!confirm(msg)) return;
    localStorage.setItem('qv.network', v); location.reload();
  };
}
// GET from the first answering endpoint of the selected network (RPC failover)
async function qvApi(path) {
  const c = await qvCfg(); const eps = [...(c[QV.net].endpoints || [])];
  if (location.protocol.startsWith('http') && !location.hostname.endsWith('github.io') && !location.hostname.endsWith('surge.sh') && !location.hostname.endsWith('hf.space') && QV.net === 'testnet') eps.unshift(location.origin);
  let last;
  for (const e of [...new Set(eps)]) {
    try { const r = await fetch(e + path, {signal: AbortSignal.timeout(8000)}); if (r.ok) { QV.endpoint = e; return await r.json(); } last = r.status; } catch (x) { last = x.message; }
  }
  throw new Error('no endpoint answered (' + last + ')');
}
function qvFmt(base) { return (Number(base) / 1e9).toLocaleString('en-US', {maximumFractionDigits: 4}) + ' QVL'; }
function qvOS() { const u = navigator.userAgent; if (/Windows/i.test(u)) return 'windows'; if (/Mac/i.test(u)) return 'macos'; if (/aarch64|arm64/i.test(u)) return 'linux-arm64'; if (/Android|iPhone|iPad/i.test(u)) return 'mobile'; return 'linux'; }
function qvFooter() {
  const f = document.createElement('footer');
  f.innerHTML = `<div class="wrap">QuantaVeil v2 public beta. Prototype software, not audited. Testnet coins have no monetary value. No premine, no token sale: coins are created only by mining.
  Privacy proofs on testnet v2 are still a placeholder (see release notes). Open source.</div>`;
  document.body.append(f);
}
// light animations: reveal on scroll, roadmap bars, hero network background (no libraries)
const QV_RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function qvAnimate() {
  const els = document.querySelectorAll('.card,.reveal,section h2');
  const show = e => { e.classList.add('reveal', 'in'); e.querySelectorAll('.fill').forEach(f => f.style.width = f.dataset.pct + '%'); };
  if (QV_RM || !('IntersectionObserver' in window)) return els.forEach(show);
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { show(x.target); io.unobserve(x.target); } }), {threshold: .12});
  els.forEach(e => { if (!e.classList.contains('in')) { e.classList.add('reveal'); io.observe(e); } });
}
function qvHeroNet() {
  const h = document.querySelector('.hero'); if (!h || QV_RM) return;
  const c = document.createElement('canvas'); c.id = 'qv-net'; h.prepend(c); const x = c.getContext('2d');
  let W, H, P; const N = innerWidth < 640 ? 28 : 60;
  const size = () => { W = c.width = h.offsetWidth; H = c.height = h.offsetHeight; P = Array.from({length: N}, () => ({x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3})); };
  size(); addEventListener('resize', size);
  let vis = true; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(h);
  (function f() {
    if (vis && !document.hidden) {
      x.clearRect(0, 0, W, H);
      for (const p of P) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const a = P[i], b = P[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (d < 120) { x.strokeStyle = `rgba(92,200,255,${(1 - d / 120) * .35})`; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); } }
      x.fillStyle = 'rgba(92,200,255,.8)'; for (const p of P) { x.beginPath(); x.arc(p.x, p.y, 1.6, 0, 7); x.fill(); }
    }
    requestAnimationFrame(f);
  })();
}
document.addEventListener('DOMContentLoaded', () => { setTimeout(() => { qvAnimate(); qvHeroNet(); }, 50); });
