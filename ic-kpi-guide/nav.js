/* แถบเมนูกลางของทุกหน้า: คู่มือ | ขออนุญาตใช้ระบบ (แดง กระพริบ 3 มิติ) | ระบบอื่นๆ | สรุปผล (ผู้ดูแล) */
{
const here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
const items = [
  ['./', 'index.html', 'คู่มือติดตั้ง', ''],
  ['request.html', 'request.html', 'ขออนุญาตใช้ระบบ', 'hot'],
  ['systems.html', 'systems.html', 'ระบบอื่นๆ', ''],
  ['stats.html', 'stats.html', 'สรุปผล 🔒', ''],
  ['admin.html', 'admin.html', 'แอดมิน ⚙', '']
];
const css = `
.icbar{background:#0a3a36;color:#fff;font-family:Sarabun,system-ui,sans-serif;position:relative;z-index:60;box-shadow:0 2px 10px rgba(0,0,0,.25)}
.icbar .in{max-width:1320px;margin:0 auto;display:flex;align-items:center;gap:8px;padding:8px max(4vw,12px);overflow-x:auto;scrollbar-width:none}
.icbar .in::-webkit-scrollbar{display:none}
.icbar .brand{font-weight:800;font-size:15px;white-space:nowrap;margin-right:auto;color:#99f6e4;text-decoration:none;padding-right:8px}
.icbar a.it{flex:none;color:#e6fffa;text-decoration:none;font-weight:700;font-size:15px;padding:8px 14px;border-radius:12px;min-height:40px;display:inline-flex;align-items:center;white-space:nowrap}
.icbar a.it:hover{background:rgba(255,255,255,.12)}
.icbar a.it[aria-current=page]{background:rgba(255,255,255,.18);box-shadow:inset 0 -3px 0 #5eead4}
.icbar a.it:focus-visible{outline:3px solid #fbbf24;outline-offset:2px}
.icbar a.hot{color:#fff;background:linear-gradient(180deg,#f87171 0%,#dc2626 55%,#b91c1c 100%);border:1px solid #fecaca;
  text-shadow:0 1px 0 #7f1d1d,0 2px 3px rgba(0,0,0,.35);transform:translateY(-2px);
  box-shadow:inset 0 2px 0 rgba(255,255,255,.45),0 4px 0 #7f1d1d,0 8px 16px rgba(220,38,38,.55);animation:icblink 1.1s ease-in-out infinite}
.icbar a.hot::before{content:"!";display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:#fff;color:#dc2626;font-weight:900;margin-right:8px;font-size:13px;box-shadow:0 1px 0 #7f1d1d}
.icbar a.hot:hover{background:linear-gradient(180deg,#fca5a5 0%,#ef4444 55%,#b91c1c 100%)}
.icbar a.hot:active{transform:translateY(2px);box-shadow:inset 0 2px 0 rgba(255,255,255,.4),0 1px 0 #7f1d1d}
.icbar a.hot[aria-current=page]{animation-duration:2.2s;background:linear-gradient(180deg,#f87171 0%,#dc2626 55%,#b91c1c 100%);outline:2px solid #fde68a;outline-offset:2px}
@keyframes icblink{0%,100%{filter:brightness(1);box-shadow:inset 0 2px 0 rgba(255,255,255,.45),0 4px 0 #7f1d1d,0 8px 16px rgba(220,38,38,.55)}
  50%{filter:brightness(1.3) saturate(1.2);box-shadow:inset 0 2px 0 rgba(255,255,255,.6),0 4px 0 #7f1d1d,0 0 26px 8px rgba(248,113,113,.95)}}
@media (prefers-reduced-motion:reduce){.icbar a.hot{animation:none;box-shadow:inset 0 2px 0 rgba(255,255,255,.45),0 4px 0 #7f1d1d,0 0 18px 4px rgba(248,113,113,.8)}}
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
const nav = document.createElement('nav');
nav.className = 'icbar'; nav.setAttribute('aria-label', 'เมนูหลัก');
nav.innerHTML = `<div class="in"><a class="brand" href="./">IC KPI · โรงพยาบาลบุรีรัมย์</a>` +
  items.map(([href, file, label, cls]) => `<a class="it ${cls}" href="${href}"${here === file ? ' aria-current="page"' : ''}>${label}</a>`).join('') + `</div>`;
document.body.prepend(nav);
}
