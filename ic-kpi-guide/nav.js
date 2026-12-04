/* แถบเมนูกลางของทุกหน้า: คู่มือ | ขออนุญาตใช้ระบบ (แดง กระพริบ 3 มิติ) | ระบบอื่นๆ | สรุปผล (ผู้ดูแล) */
{
const here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
const items = [
  ['./', 'index.html', 'คู่มือติดตั้ง', ''],
  ['request.html', 'request.html', 'ขออนุญาตใช้ระบบ', 'hot'],
  ['systems.html', 'systems.html', 'ระบบอื่นๆ', ''],
  ['kit.html', 'kit.html', 'คู่มือทุกระบบ 📘', ''],
  ['stats.html', 'stats.html', 'สรุปผล 🔒', ''],
  ['admin.html', 'admin.html', 'แอดมิน ⚙', '']
];
const css = `
.icbar{background:#0a3a36;color:#fff;font-family:Sarabun,system-ui,sans-serif;position:relative;z-index:60;box-shadow:0 2px 10px rgba(0,0,0,.25)}
.icbar .in{max-width:1320px;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;gap:10px 8px;padding:8px max(4vw,12px)}
@media(max-width:760px){.icbar .brand{flex-basis:100%;margin-right:0}.icbar a.it{font-size:14px;padding:7px 12px;min-height:38px}}
.icbar .in::-webkit-scrollbar{display:none}
.icbar .brand{flex:none;font-weight:800;font-size:15px;white-space:nowrap;margin-right:auto;color:#99f6e4;text-decoration:none;padding-right:8px}
.icbar{background:linear-gradient(180deg,#0f4c46,#0a3a36 60%,#072b28)}
.icbar .in{padding-top:10px;padding-bottom:12px}
.icbar a.it{flex:none;color:#e6fffa;text-decoration:none;font-weight:700;font-size:15px;padding:8px 15px;border-radius:13px;min-height:40px;display:inline-flex;align-items:center;white-space:nowrap;
  background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.05));border:1px solid rgba(255,255,255,.14);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 3px 0 #04201d,0 6px 12px rgba(0,0,0,.25);transform:translateY(-1px);
  transition:transform .18s cubic-bezier(.3,1.6,.5,1),box-shadow .18s,background .2s}
.icbar a.it:hover{transform:translateY(-3px);background:linear-gradient(180deg,rgba(255,255,255,.26),rgba(255,255,255,.08));box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 5px 0 #04201d,0 12px 18px rgba(0,0,0,.3)}
.icbar a.it:active{transform:translateY(2px);box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 1px 0 #04201d}
.icbar a.it[aria-current=page]:not(.hot){color:#042f2b;background:linear-gradient(180deg,#99f6e4,#2dd4bf 60%,#14b8a6);border-color:#ccfbf1;text-shadow:0 1px 0 rgba(255,255,255,.5);
  box-shadow:inset 0 2px 0 rgba(255,255,255,.7),0 4px 0 #0f766e,0 8px 18px rgba(45,212,191,.45)}
.icbar a.it:focus-visible{outline:3px solid #fbbf24;outline-offset:2px}
.icbar a.hot{color:#fff;background:linear-gradient(180deg,#f87171 0%,#dc2626 55%,#b91c1c 100%);border:1px solid #fecaca;
  text-shadow:0 1px 0 #7f1d1d,0 2px 3px rgba(0,0,0,.35);transform:translateY(-2px);
  box-shadow:inset 0 2px 0 rgba(255,255,255,.45),0 4px 0 #7f1d1d,0 8px 16px rgba(220,38,38,.55);animation:icblink 1.1s ease-in-out infinite}
.icbar a.hot::before{content:"!";display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:#fff;color:#dc2626;font-weight:900;margin-right:8px;font-size:13px;box-shadow:0 1px 0 #7f1d1d}
.icbar a.hot::after{content:none!important;display:none!important}
.icbar a.hot:hover{background:linear-gradient(180deg,#fca5a5 0%,#ef4444 55%,#b91c1c 100%)}
.icbar a.hot:active{transform:translateY(2px);box-shadow:inset 0 2px 0 rgba(255,255,255,.4),0 1px 0 #7f1d1d}
.icbar a.hot[aria-current=page]{animation-duration:2.2s;background:linear-gradient(180deg,#f87171 0%,#dc2626 55%,#b91c1c 100%);outline:2px solid #fde68a;outline-offset:2px}
@keyframes icblink{0%,100%{filter:brightness(1);box-shadow:inset 0 2px 0 rgba(255,255,255,.45),0 4px 0 #7f1d1d,0 8px 16px rgba(220,38,38,.55)}
  50%{filter:brightness(1.3) saturate(1.2);box-shadow:inset 0 2px 0 rgba(255,255,255,.6),0 4px 0 #7f1d1d,0 0 26px 8px rgba(248,113,113,.95)}}
/* เปลี่ยนหน้า: เข้า = เลื่อนขึ้นจางเข้า, ออก = ยุบลงจางออก + แถบโหลดวิ่ง */
.icpage-in>*:not(.icbar):not(script):not(style){animation:icIn .55s cubic-bezier(.2,.8,.2,1) both}
.icpage-in>*:nth-child(3){animation-delay:.06s}.icpage-in>*:nth-child(4){animation-delay:.12s}.icpage-in>*:nth-child(n+5){animation-delay:.18s}
@keyframes icIn{from{opacity:0;transform:translateY(18px) scale(.985);filter:blur(4px)}to{opacity:1;transform:none;filter:none}}
.icpage-out>*:not(.icbar):not(.icload){transition:opacity .22s ease,transform .22s ease,filter .22s;opacity:0;transform:translateY(-10px) scale(.98);filter:blur(3px)}
.icload{position:fixed;left:0;top:0;height:4px;width:0;z-index:999;background:linear-gradient(90deg,#5eead4,#fbbf24,#f87171);box-shadow:0 0 12px #5eead4;transition:width .5s cubic-bezier(.2,.8,.2,1)}
.icpage-out .icload{width:85%}
@media (prefers-reduced-motion:reduce){.icpage-in>*,.icpage-out>*{animation:none!important;transition:none!important;filter:none!important;transform:none!important}
.icbar a.it{transition:none}
.icbar a.hot{animation:none;box-shadow:inset 0 2px 0 rgba(255,255,255,.45),0 4px 0 #7f1d1d,0 0 18px 4px rgba(248,113,113,.8)}}
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
const nav = document.createElement('nav');
nav.className = 'icbar'; nav.setAttribute('aria-label', 'เมนูหลัก');
nav.innerHTML = `<div class="in"><a class="brand" href="./">IC KPI · โรงพยาบาลบุรีรัมย์</a>` +
  items.map(([href, file, label, cls]) => `<a class="it ${cls}" href="${href}"${here === file ? ' aria-current="page"' : ''}>${label}</a>`).join('') + `</div>`;
document.body.prepend(nav);
const bar = document.createElement('div'); bar.className = 'icload'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
document.body.classList.add('icpage-in');
setTimeout(() => document.body.classList.remove('icpage-in'), 1200);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
// ลิงก์ภายในเว็บ: เล่นเอฟเฟคออกก่อน แล้วค่อยเปลี่ยนหน้า
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || still || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || !/\.html$|\/$/.test(u.pathname) || (u.pathname === location.pathname && u.search === location.search)) return;
  e.preventDefault();
  document.body.classList.add('icpage-out');
  setTimeout(() => { location.href = u.href; }, 240);
});
addEventListener('pageshow', ev => { if (ev.persisted) document.body.classList.remove('icpage-out'); });
}
