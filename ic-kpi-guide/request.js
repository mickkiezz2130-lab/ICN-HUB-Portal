/* แบบขออนุญาตใช้ระบบ IC KPI: กรอกแบบฟอร์ม → บันทึกข้อความ (ตัวอย่างสด + ไฟล์ Word) → ส่งเก็บที่ Google Sheet/Drive */
{
const API = ((window.IC_CONFIG && window.IC_CONFIG.API_URL) || '').trim();
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const TD = '๐๑๒๓๔๕๖๗๘๙';
const th = s => String(s ?? '').replace(/\d/g, d => TD[d]);
const MONTHS = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
const thaiDate = iso => { const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? th(`${+m[3]} ${MONTHS[+m[2] - 1]} ${+m[1] + 543}`) : '..........................................'; };
const isoLocal = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const DOTS = '....................................................';

let SYSTEMS = ['ระบบ IC KPI System (บันทึกตัวชี้วัดงาน IC ๔ หมวด และแดชบอร์ด)', 'คู่มือการติดตั้งและการใช้งานระบบ IC KPI', 'อื่นๆ'];
const METHODS = [['ลิงก์ทำสำเนา (Google Sheet)', 'ลิงก์ทำสำเนา'], ['ไฟล์โค้ด (Code.gs / index.html)', 'ไฟล์โค้ด'], ['คู่มือการติดตั้ง', 'คู่มือ'], ['ขอคำปรึกษา / อบรมการใช้งาน', 'อบรม/ปรึกษา']];
const PURPOSES = ['เพื่อพัฒนาคุณภาพงาน', 'เพื่อศึกษารายละเอียดโปรแกรม', 'เพื่อนำไปใช้ในหน่วยงาน', 'เพื่อนำไปใช้ทั้งโรงพยาบาล', 'เพื่อใช้เป็นต้นแบบในการพัฒนาระบบของหน่วยงาน', 'เพื่อใช้ประกอบการเตรียมรับการประเมินคุณภาพ (HA / NQA)', 'เพื่อใช้ในการเรียนการสอน การอบรม หรือการนิเทศงาน', 'เพื่อจัดทำผลงานวิชาการ นวัตกรรม หรือ R2R (โดยอ้างอิงผู้พัฒนา)', 'อื่นๆ'];
const TERMS = [
  'ใช้ระบบเพื่อประโยชน์ในงานราชการและการพัฒนาคุณภาพบริการ โดยไม่แสวงหาผลกำไร',
  'ไม่จำหน่าย ให้เช่า หรือดัดแปลงระบบเพื่อการค้า และไม่นำไปอ้างเป็นผลงานของตนเองหรือของหน่วยงานอื่น',
  'คงไว้ซึ่งชื่อผู้พัฒนาต้นแบบในระบบ และอ้างอิงที่มา “IC KPI System โรงพยาบาลบุรีรัมย์” ทุกครั้งที่นำเสนอหรือเผยแพร่ผลงาน',
  'ไม่เผยแพร่หรือแจกจ่ายระบบต่อให้หน่วยงานอื่นโดยไม่ได้รับอนุญาต หน่วยงานอื่นที่สนใจต้องกรอกแบบขออนุญาตเอง',
  'คุ้มครองข้อมูลส่วนบุคคลของผู้ป่วยและบุคลากรตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. ๒๕๖๒ และดูแลความปลอดภัยของข้อมูลในระบบของหน่วยงานตนเอง',
  'ยินดีให้ข้อมูลผลการใช้งานแก่ผู้พัฒนา เพื่อการพัฒนาระบบและการรายงานผลการดำเนินงาน',
  'ผู้พัฒนาสงวนสิทธิ์ในการยกเลิกการอนุญาต หากพบว่าไม่ปฏิบัติตามเงื่อนไข'
];
const NOTE = 'ระบบ IC KPI System เป็นระบบที่ใช้ในงานราชการ และมีลิขสิทธิ์ของงานป้องกันและควบคุมการติดเชื้อ กลุ่มภารกิจด้านการพยาบาล โรงพยาบาลบุรีรัมย์ การนำข้อมูลหรือระบบไปใช้ทุกกรณี จำเป็นต้องกรอกแบบฟอร์มขออนุญาตและได้รับอนุญาตก่อน';
const PROVINCES = 'กรุงเทพมหานคร กระบี่ กาญจนบุรี กาฬสินธุ์ กำแพงเพชร ขอนแก่น จันทบุรี ฉะเชิงเทรา ชลบุรี ชัยนาท ชัยภูมิ ชุมพร เชียงราย เชียงใหม่ ตรัง ตราด ตาก นครนายก นครปฐม นครพนม นครราชสีมา นครศรีธรรมราช นครสวรรค์ นนทบุรี นราธิวาส น่าน บึงกาฬ บุรีรัมย์ ปทุมธานี ประจวบคีรีขันธ์ ปราจีนบุรี ปัตตานี พระนครศรีอยุธยา พะเยา พังงา พัทลุง พิจิตร พิษณุโลก เพชรบุรี เพชรบูรณ์ แพร่ ภูเก็ต มหาสารคาม มุกดาหาร แม่ฮ่องสอน ยะลา ยโสธร ร้อยเอ็ด ระนอง ระยอง ราชบุรี ลพบุรี ลำปาง ลำพูน เลย ศรีสะเกษ สกลนคร สงขลา สตูล สมุทรปราการ สมุทรสงคราม สมุทรสาคร สระแก้ว สระบุรี สิงห์บุรี สุโขทัย สุพรรณบุรี สุราษฎร์ธานี สุรินทร์ หนองคาย หนองบัวลำภู อ่างทอง อุดรธานี อุตรดิตถ์ อุทัยธานี อุบลราชธานี อำนาจเจริญ'.split(' ');

/* ---------- สร้างตัวเลือก ---------- */
const checks = (box, items, name, checked = []) => { $(box).innerHTML = items.map((t, i) => { const label = Array.isArray(t) ? t[0] : t; return `<label><input type="checkbox" name="${name}" value="${i}" ${checked.includes(i) ? 'checked' : ''}><span>${esc(label)}</span></label>`; }).join(''); };
const wantSys = new URLSearchParams(location.search).get('sys') || '';
function renderSys() {
  const pre = wantSys ? SYSTEMS.map((s, i) => s === wantSys ? i : -1).filter(i => i >= 0) : [0, 1];
  checks('sysBox', SYSTEMS, 'sys', pre.length ? pre : [0, 1]);
  document.querySelectorAll('input[name=sys]').forEach(i => i.addEventListener('change', () => { $('sysOther').hidden = !sel('sys').includes(SYSTEMS.length - 1); }));
}
renderSys();
if (API) fetch(API + '?action=systems').then(r => r.json()).then(x => {
  if (!x.ok || !x.list.length) return;
  SYSTEMS = SYSTEMS.slice(0, 2).concat(x.list.map(s => s.name)).concat(['อื่นๆ']);
  renderSys(); queue();
}).catch(() => {});
checks('methBox', METHODS, 'meth', [0, 2]);
checks('purpBox', PURPOSES, 'purp', []);
$('termList').innerHTML = TERMS.map(t => `<li>${esc(t)}</li>`).join('');
$('fProv').innerHTML = '<option value="">เลือกจังหวัด…</option>' + PROVINCES.map(p => `<option>${p}</option>`).join('');
const today = new Date(); $('fDate').value = isoLocal(today); $('fStart').value = isoLocal(new Date(today.getTime() + 14 * 864e5));
$('apiWarn').hidden = !!API;
const sel = name => [...document.querySelectorAll(`input[name="${name}"]:checked`)].map(i => +i.value);

/* ---------- โรงพยาบาล ---------- */
const keyOf = s => String(s).replace(/[\s.\-​]/g, '').replace(/^รพ/, 'โรงพยาบาล').toLowerCase();
let HOS = [], HOSKEY = new Map(), chosen = '', results = [], active = -1;
(async () => {
  try { HOS = await (await fetch('hospitals.json')).json(); } catch (e) {}
  if (API) { try { const x = await (await fetch(API + '?action=extraHospitals')).json(); if (x.ok) HOS = HOS.concat(x.list); } catch (e) {} }
  HOSKEY = new Map(HOS.map(h => [keyOf(h), h]));
  prefill();
})();
/* ---------- ดึงข้อมูลจากการลงทะเบียน (เครื่องเดียวกัน) ---------- */
let me = null; try { me = JSON.parse(localStorage.getItem('ick_learner')); } catch (e) {}
function prefill() {
  if (!me || !me.first) return;
  const set = (id, v) => { if (v && !$(id).value.trim()) $(id).value = v; };
  if (me.title && !$('fTitle').value) {
    if ([...$('fTitle').options].some(o => o.value === me.title)) $('fTitle').value = me.title;
    else { $('fTitle').value = 'อื่นๆ'; $('fTitleOther').hidden = false; set('fTitleOther', me.title); }
  }
  set('fFirst', me.first); set('fLast', me.last); set('fPos', me.position); set('fDept', me.dept);
  if (me.hospital && !hosIn.value.trim()) { hosIn.value = me.hospital; hosState(); }
  const b = $('regBox'); b.className = 'regbox ok';
  b.innerHTML = `<span class="ic" aria-hidden="true">✅</span><div><b>ลงทะเบียนแล้ว: ${esc((me.title || '') + me.first + ' ' + me.last)}</b> · ${esc(me.hospital)}${me.dept ? ' · ' + esc(me.dept) : ''}<br>กรอกข้อมูลให้แล้ว ถ้าข้อมูลตรงกับที่ลงทะเบียนครบ ระบบ<b>อนุมัติอัตโนมัติ</b> <button type="button" id="notMe">ไม่ใช่ฉัน</button></div>`;
  $('notMe').addEventListener('click', () => { ['fFirst', 'fLast', 'fPos', 'fDept'].forEach(i => $(i).value = ''); hosIn.value = ''; hosState(); me = null;
    b.className = 'regbox need'; b.innerHTML = '<span class="ic" aria-hidden="true">🪪</span><div><b>กรอกชื่อให้ตรงกับที่ลงทะเบียนไว้</b> <a href="./?back=request.html#register">ยังไม่ได้ลงทะเบียน? ลงทะเบียนที่นี่</a></div>'; queue(); $('fFirst').focus(); });
  if (typeof queue === 'function') queue();
}
const hosIn = $('hosIn'), list = $('hosList');
function search(q) {
  const t = q.replace(/^(โรงพยาบาล|รพ\.?)/, '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!t.length) return [];
  const out = []; for (const h of HOS) { if (t.every(w => h.toLowerCase().includes(w))) { out.push(h); if (out.length > 60) break; } }
  return out.sort((a, b) => a.length - b.length).slice(0, 8);
}
function drawList() {
  if (!results.length) { list.hidden = true; hosIn.setAttribute('aria-expanded', 'false'); return; }
  list.innerHTML = results.map((h, i) => `<li role="option" id="ho${i}" aria-selected="${i === active}" data-v="${esc(h)}">${esc(h)}</li>`).join('');
  list.hidden = false; hosIn.setAttribute('aria-expanded', 'true');
}
function hosState() {
  const v = hosIn.value.trim(), hit = HOSKEY.get(keyOf(v)), st = $('hosStat'); chosen = hit || '';
  if (!v) { st.textContent = ''; st.className = 'hstat'; hosIn.classList.remove('ok', 'bad'); }
  else if (hit) { st.textContent = '✓ พบในทะเบียนโรงพยาบาลของประเทศไทย'; st.className = 'hstat ok'; hosIn.classList.add('ok'); hosIn.classList.remove('bad'); }
  else { st.textContent = 'กรุณาเลือกจากรายการที่ขึ้นมา'; st.className = 'hstat bad'; hosIn.classList.remove('ok'); }
}
hosIn.addEventListener('input', () => { active = -1; results = search(hosIn.value); drawList(); hosState(); queue(); });
hosIn.addEventListener('keydown', e => {
  if (list.hidden) return;
  if (e.key === 'ArrowDown') { active = Math.min(results.length - 1, active + 1); drawList(); e.preventDefault(); }
  else if (e.key === 'ArrowUp') { active = Math.max(0, active - 1); drawList(); e.preventDefault(); }
  else if (e.key === 'Enter' && active >= 0) { pick(results[active]); e.preventDefault(); }
  else if (e.key === 'Escape') { results = []; drawList(); }
});
function pick(h) { hosIn.value = h; results = []; drawList(); hosState(); queue(); }
list.addEventListener('mousedown', e => { const li = e.target.closest('li'); if (li) { e.preventDefault(); pick(li.dataset.v); } });
hosIn.addEventListener('blur', () => setTimeout(() => { results = []; drawList(); }, 120));

/* ---------- ลายมือชื่อ ---------- */
const pad = $('sigPad'), ctx = pad.getContext('2d');
let inked = false, drawing = false, last = null, mode = 'draw', uploaded = '', sigCache = '';
function sizePad() {
  const r = pad.getBoundingClientRect(), d = window.devicePixelRatio || 1;
  if (!r.width || pad.width === Math.round(r.width * d)) return;
  pad.width = Math.round(r.width * d); pad.height = Math.round(r.height * d);
  ctx.setTransform(d, 0, 0, d, 0, 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0b1f3a'; ctx.lineWidth = 2.6;
  inked = false; $('sigHint').hidden = false;
}
const pos = e => { const r = pad.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
pad.addEventListener('pointerdown', e => { sizePad(); drawing = true; last = pos(e); pad.setPointerCapture(e.pointerId); });
pad.addEventListener('pointermove', e => {
  if (!drawing) return; const p = pos(e);
  ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke(); last = p;
  if (!inked) { inked = true; $('sigHint').hidden = true; }
});
['pointerup', 'pointercancel'].forEach(t => pad.addEventListener(t, () => { if (drawing) { drawing = false; sigCache = ''; queue(); } }));
$('sigClear').addEventListener('click', () => { ctx.clearRect(0, 0, pad.width, pad.height); inked = false; sigCache = ''; $('sigHint').hidden = false; queue(); });
document.querySelectorAll('[data-sig]').forEach(b => b.addEventListener('click', () => {
  mode = b.dataset.sig; sigCache = '';
  document.querySelectorAll('[data-sig]').forEach(x => x.setAttribute('aria-pressed', x === b));
  $('sigDraw').hidden = mode !== 'draw'; $('sigUpload').hidden = mode !== 'upload';
  if (mode === 'draw') requestAnimationFrame(sizePad); queue();
}));
$('sigFile').addEventListener('change', e => {
  const f = e.target.files[0], msg = $('upMsg'); uploaded = '';
  if (!f) return;
  if (!/^image\//.test(f.type) || f.size > 8 * 1024 * 1024) { msg.textContent = 'กรุณาเลือกรูปภาพ JPG หรือ PNG ไม่เกิน 8 MB'; return; }
  const img = new Image();
  img.onload = () => {
    const s = Math.min(1, 900 / img.width, 400 / img.height), c = document.createElement('canvas');
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    uploaded = trimSig(c).toDataURL('image/jpeg', 0.88); $('upPrev').src = uploaded; $('upPrev').hidden = false; msg.textContent = '✓ แนบลายเซ็นแล้ว'; queue();
  };
  img.src = URL.createObjectURL(f);
});
/* ตัดขอบว่างรอบลายเซ็นออก ให้ลายเซ็นอยู่กึ่งกลางและชิดชื่อ ไม่ลอย */
function trimSig(c) {
  const x = c.getContext('2d'), w = c.width, h = c.height, d = x.getImageData(0, 0, w, h).data;
  const lum = i => d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114;
  const corners = [0, (w - 1) * 4, (h - 1) * w * 4, ((h - 1) * w + w - 1) * 4].map(lum).sort((a, b) => a - b);
  const cut = (corners[1] + corners[2]) / 2 - 60;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y += 2) for (let xx = 0; xx < w; xx += 2) {
    if (lum((y * w + xx) * 4) < cut) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 < 0 || x1 - x0 < 10) return c;
  const p = 10; x0 = Math.max(0, x0 - p); y0 = Math.max(0, y0 - p); x1 = Math.min(w, x1 + p); y1 = Math.min(h, y1 + p);
  const o = document.createElement('canvas'); o.width = x1 - x0; o.height = y1 - y0;
  o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
  return o;
}
function signature() {
  if (mode === 'upload') return uploaded;
  if (!inked) return '';
  if (sigCache) return sigCache;
  const c = document.createElement('canvas'), s = Math.min(1, 900 / pad.width);
  c.width = Math.round(pad.width * s); c.height = Math.round(pad.height * s);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(pad, 0, 0, c.width, c.height);
  return (sigCache = trimSig(c).toDataURL('image/png'));
}

/* ---------- รวบรวมข้อมูล ---------- */
$('fTitle').addEventListener('change', e => { $('fTitleOther').hidden = e.target.value !== 'อื่นๆ'; });
document.querySelectorAll('input[name=purp]').forEach(i => i.addEventListener('change', () => { $('purpOther').hidden = !sel('purp').includes(PURPOSES.length - 1); }));
let reqNo = '', partDirty = false;
const autoPart = () => [$('fDept').value.trim(), chosen || $('hosIn').value.trim(), $('fProv').value ? 'จังหวัด' + $('fProv').value : ''].filter(Boolean).join(' ');
$('fPart').addEventListener('input', () => { partDirty = $('fPart').value.trim() !== ''; });
function syncPart() { if (!partDirty) $('fPart').value = autoPart(); }
function model() {
  const v = id => $(id).value.trim();
  const tSel = v('fTitle'), title = tSel === 'อื่นๆ' ? v('fTitleOther') : tSel;
  const systems = sel('sys').map(i => i === SYSTEMS.length - 1 ? (v('sysOther') ? v('sysOther') : '') : SYSTEMS[i]).filter(Boolean);
  const purposes = sel('purp').map(i => i === PURPOSES.length - 1 ? (v('purpOther') ? (/^เพื่อ/.test(v('purpOther')) ? v('purpOther') : 'เพื่อ' + v('purpOther')) : '') : PURPOSES[i]).filter(Boolean);
  return {
    title, first: v('fFirst'), last: v('fLast'), pos: v('fPos'), dept: v('fDept'), hospital: chosen || v('hosIn'), province: v('fProv'),
    part: v('fPart'), phone: v('fPhone'), email: v('fEmail'), docNo: v('fNo'), date: v('fDate'), to: v('fTo'), systems, methods: sel('meth'),
    purpIdx: sel('purp'), purpOther: v('purpOther'), purposes, scope: v('fScope'), start: v('fStart'), coord: v('fCoord'), coordPhone: v('fCoordPhone'),
    sig: signature(), no: reqNo
  };
}
const fullName = m => m.first ? `${m.title}${m.first} ${m.last}` : '';
function texts(m) {
  const name = fullName(m) || DOTS, hosp = m.hospital || DOTS, prov = m.province ? `จังหวัด${m.province}` : 'จังหวัด..............';
  const sys = m.systems.length ? m.systems.join(' และ') : DOTS;
  const purp = !m.purposes.length ? 'เพื่อ' + DOTS : m.purposes.length === 1 ? m.purposes[0] : m.purposes.map((p, i) => `(${th(i + 1)}) ${p}`).join(' ');
  return {
    part: `${m.part || DOTS} โทร ${m.phone ? th(m.phone) : '..................'}`,
    no: m.docNo ? th(m.docNo) : '......................................', date: thaiDate(m.date),
    subject: 'ขออนุญาตใช้ระบบสารสนเทศ IC KPI System ของโรงพยาบาลบุรีรัมย์',
    to: m.to || DOTS,
    attach: 'รายละเอียดการขออนุญาตใช้ระบบ  จำนวน ๑ ฉบับ',
    p1: `ด้วยข้าพเจ้า ${name} ตำแหน่ง${m.pos || DOTS} ${m.dept || DOTS} ${hosp} ${prov} ได้ศึกษาระบบสารสนเทศ “IC KPI System” ระบบบันทึกและติดตามตัวชี้วัดงานป้องกันและควบคุมการติดเชื้อในโรงพยาบาล ซึ่งพัฒนาโดยงานป้องกันและควบคุมการติดเชื้อ กลุ่มภารกิจด้านการพยาบาล โรงพยาบาลบุรีรัมย์ พบว่าเป็นระบบที่เป็นประโยชน์ต่อการพัฒนาคุณภาพงานป้องกันและควบคุมการติดเชื้อ และสามารถประยุกต์ใช้ในหน่วยงานได้`,
    p2: `ในการนี้ ข้าพเจ้าจึงขออนุญาตนำ${sys} ไปใช้ โดยมีวัตถุประสงค์${purp} ขอบเขตการใช้งาน ได้แก่ ${th(m.scope) || DOTS} กำหนดเริ่มใช้งานประมาณวันที่ ${thaiDate(m.start)} ทั้งนี้ ข้าพเจ้าขอรับรองว่าจะปฏิบัติตามเงื่อนไขการใช้ระบบตามรายละเอียดที่ส่งมาพร้อมนี้ทุกประการ`,
    p3: 'จึงเรียนมาเพื่อโปรดพิจารณาอนุญาต',
    signName: `(${fullName(m) || '                                        '})`, signPos: `ตำแหน่ง ${m.pos || DOTS}`,
    coord: `ผู้ประสานงาน ${m.coord || fullName(m) || DOTS}  โทร ${th(m.coordPhone || m.phone) || '..................'}${m.email ? '  อีเมล ' + m.email : ''}`,
    email: m.email ? `อีเมล ${m.email}` : '',
    reqLine: m.no ? `เลขที่คำขอในระบบ ${th(m.no)}` : '',
    head2: 'รายละเอียดการขออนุญาตใช้ระบบสารสนเทศ IC KPI System',
    sub2: `แนบท้ายบันทึกข้อความ ลงวันที่ ${thaiDate(m.date)}${m.no ? '  เลขที่คำขอ ' + th(m.no) : ''}`,
    who2: `ผู้ขออนุญาต ${name}  ตำแหน่ง${m.pos || DOTS}`,
    org2: `หน่วยงาน ${m.dept || DOTS}  ${hosp}  ${prov}`,
    scope2: `ขอบเขตการใช้งาน ${th(m.scope) || DOTS}`, start2: `วันที่คาดว่าจะเริ่มใช้ ${thaiDate(m.start)}`
  };
}

/* ---------- ตัวอย่างบนหน้าจอ ---------- */
function preview() {
  syncPart();
  const m = model(), t = texts(m);
  const rows = (m.systems.length ? m.systems : ['']).concat(['']).map((s, i) => `<tr><td class="c">${s ? th(i + 1) : ''}</td><td>${esc(s)}</td>${METHODS.map((_, j) => `<td class="c">${s && m.methods.includes(j) ? '✓' : ''}</td>`).join('')}<td></td></tr>`).join('');
  const purpList = PURPOSES.map((p, i) => `<li>${m.purpIdx.includes(i) ? '☑' : '☐'} ${esc(i === PURPOSES.length - 1 ? 'อื่นๆ ' + (m.purpOther || '......................................') : p)}</li>`).join('');
  const sigHtml = m.sig ? `<img src="${m.sig}" alt="">` : '<div class="blank"></div>';
  $('paper').innerHTML = `
  <div class="page">
    <div class="hd"><img src="garuda.png" alt=""><h1>บันทึกข้อความ</h1></div>
    <div class="ln"><span class="k">ส่วนราชการ</span><span>${esc(t.part)}</span></div>
    <div class="ln"><div class="two"><span><span class="k">ที่</span> ${esc(t.no)}</span><span><span class="k">วันที่</span> ${esc(t.date)}</span></div></div>
    <div class="ln"><span class="k">เรื่อง</span><span>${esc(t.subject)}</span></div>
    <p style="margin-top:14px">เรียน  ${esc(t.to)}</p>
    <p style="margin-top:6px">สิ่งที่ส่งมาด้วย  ${esc(t.attach)}</p>
    <p class="ind">${esc(t.p1)}</p>
    <p class="ind">${esc(t.p2)}</p>
    <p class="ind">${esc(t.p3)}</p>
    <div class="sig">${sigHtml}<p>${esc(t.signName)}</p><p>${esc(t.signPos)}</p></div>
    <div class="coord">${esc(t.coord)}</div>
  </div>
  <div class="page">
    <h3>${esc(t.head2)}</h3>
    <p style="text-align:center">${esc(t.sub2)}</p>
    <p style="margin-top:10px">${esc(t.who2)}</p><p>${esc(t.org2)}</p>
    <p style="margin-top:8px"><b>๑. รายการที่ขอใช้และวิธีรับระบบ</b></p>
    <table><thead><tr><th rowspan="2" style="width:7%">ลำดับ</th><th rowspan="2">รายการระบบ / เอกสารที่ขอใช้</th><th colspan="4">วิธีรับระบบ</th><th rowspan="2" style="width:11%">หมายเหตุ</th></tr>
    <tr>${METHODS.map(x => `<th style="width:9%;font-size:16px">${esc(x[1])}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>
    <p style="margin-top:8px"><b>๒. วัตถุประสงค์ในการนำไปใช้</b></p><ul class="ul">${purpList}</ul>
    <p style="margin-top:8px"><b>๓. ขอบเขตและระยะเวลา</b></p><p>${esc(t.scope2)}</p><p>${esc(t.start2)}</p>
    <p style="margin-top:8px"><b>๔. เงื่อนไขการใช้ระบบ</b></p>
    <ol style="margin:2px 0;padding-left:1.6em">${TERMS.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <p>☑ ข้าพเจ้ารับทราบและยินยอมปฏิบัติตามเงื่อนไขข้างต้นทุกประการ</p>
    <div class="box"><b>หมายเหตุ</b> ${esc(NOTE)}</div>
    <div class="sig" style="margin-top:14px">${sigHtml}<p>${esc(t.signName)}</p><p>${esc(t.signPos)}</p></div>
    <div class="box"><b>สำหรับผู้พัฒนาระบบ / ผู้อนุญาต (โรงพยาบาลบุรีรัมย์)</b><p>☐ อนุญาต &nbsp;&nbsp; ☐ ไม่อนุญาต เนื่องจาก ............................................................</p><p style="margin-top:10px">ลงชื่อ ...................................................... ผู้อนุญาต &nbsp; วันที่ .............................</p></div>
  </div>`;
  fit();
}
function fit() {
  const sc = $('scaler'), w = $('paperwrap').clientWidth - 28, s = Math.min(1, w / 794);
  sc.style.width = '794px'; sc.style.transform = `scale(${s})`;
  sc.style.marginRight = `${-(1 - s) * 794}px`; sc.style.marginBottom = `${-(1 - s) * sc.offsetHeight}px`;
}
let raf = 0; function queue() { cancelAnimationFrame(raf); raf = requestAnimationFrame(preview); }
$('useForm').addEventListener('input', queue); $('useForm').addEventListener('change', queue);
window.addEventListener('resize', () => { fit(); if (!inked) sizePad(); });

/* ---------- ไฟล์ Word (บันทึกข้อความ) ---------- */
/* ใส่จุดตัดคำที่มองไม่เห็น (U+200B) ระหว่างคำไทย เพื่อให้ Word ตัดบรรทัดตรงคำ ไม่ยืดตัวอักษรจนห่าง */
const SEG = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('th', { granularity: 'word' }) : null;
const THAI = /[\u0E00-\u0E7F]/;
function brk(text) {
  if (!SEG || !text || !THAI.test(text)) return text;
  let out = '', prev = '';
  for (const { segment } of SEG.segment(text)) {
    if (prev && THAI.test(prev.slice(-1)) && THAI.test(segment[0])) out += '\u200B';
    out += segment; prev = segment;
  }
  return out;
}
const dataUrlBytes = u => { const b = atob(u.split(',')[1]); const a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
const imgSize = u => new Promise(r => { const i = new Image(); i.onload = () => r([i.width, i.height]); i.onerror = () => r([300, 100]); i.src = u; });
async function buildDocx(m) {
  const D = window.docx; if (!D) throw new Error('โหลดตัวสร้างไฟล์ Word ไม่สำเร็จ กรุณารีเฟรชหน้า');
  const { Document, Packer, Paragraph, TextRun, ImageRun, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle, PageBreak, Tab, TabStopType,
    HorizontalPositionRelativeFrom, VerticalPositionRelativeFrom, TextWrappingType, VerticalAlign } = D;
  const t = texts(m), FONT = 'TH SarabunIT๙', F = { ascii: FONT, hAnsi: FONT, cs: FONT, eastAsia: FONT };
  const LANG = { value: 'th-TH', bidirectional: 'th-TH', eastAsia: 'th-TH' };
  const R = (text, o = {}) => new TextRun({ text: brk(text), font: F, size: o.size || 32, sizeComplexScript: o.size || 32, bold: !!o.bold, boldComplexScript: !!o.bold, language: LANG });
  const P = (kids, o = {}) => new Paragraph({ children: [].concat(kids), alignment: o.al, indent: o.ind, spacing: { before: o.b || 0, after: o.a || 0 }, tabStops: o.tabs, border: o.dot ? { bottom: { style: BorderStyle.DOTTED, size: 6, color: '000000', space: o.dot } } : o.border ? { top: { style: BorderStyle.SINGLE, size: 4, color: '999999', space: 2 } } : undefined, pageBreakBefore: !!o.pb, keepNext: !!o.kn });
  const SP = () => new Paragraph({ children: [new TextRun({ text: '', size: 2 })], spacing: { before: 0, after: 0, line: 40, lineRule: 'exact' } });
  const garuda = new Uint8Array(await (await fetch('garuda.png')).arrayBuffer());
  let sigRun = R(' ');
  if (m.sig) { const [w, h] = await imgSize(m.sig); const s = Math.min(150 / w, 48 / h); sigRun = new ImageRun({ type: m.sig.startsWith('data:image/png') ? 'png' : 'jpg', data: dataUrlBytes(m.sig), transformation: { width: Math.round(w * s), height: Math.round(h * s) } }); }
  const SIG = 3969, body = { firstLine: 1418 };
  const sigBlock = () => [P(sigRun, { al: AlignmentType.CENTER, ind: { left: SIG }, b: 480, kn: true }), P(R(t.signName), { al: AlignmentType.CENTER, ind: { left: SIG }, kn: true }), P(R(t.signPos), { al: AlignmentType.CENTER, ind: { left: SIG } })];
  const W = [700, 3971, 850, 850, 850, 850, 1000];
  const cell = (text, w, o = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, columnSpan: o.cs, rowSpan: o.rs, verticalAlign: VerticalAlign.CENTER, children: [P(R(text, { size: o.size || 28, bold: o.bold }), { al: o.al ?? AlignmentType.CENTER })] });
  const sysRows = (m.systems.length ? m.systems : ['']).concat(['']).map((s, i) => new TableRow({ children: [cell(s ? th(i + 1) : '', W[0]), cell(s, W[1], { al: AlignmentType.LEFT }), ...METHODS.map((_, j) => cell(s && m.methods.includes(j) ? '✓' : '', W[2 + j])), cell('', W[6])] }));
  const table = new Table({ width: { size: 9071, type: WidthType.DXA }, columnWidths: W, rows: [
    new TableRow({ tableHeader: true, children: [cell('ลำดับ', W[0], { rs: 2, bold: true }), cell('รายการระบบ / เอกสารที่ขอใช้', W[1], { rs: 2, bold: true }), cell('วิธีรับระบบ', 3400, { cs: 4, bold: true }), cell('หมายเหตุ', W[6], { rs: 2, bold: true })] }),
    new TableRow({ tableHeader: true, children: METHODS.map((x, j) => cell(x[1], W[2 + j], { bold: true, size: 24 })) }),
    ...sysRows] });
  const box = paras => new Table({ width: { size: 9071, type: WidthType.DXA }, columnWidths: [9071], rows: [new TableRow({ children: [new TableCell({ width: { size: 9071, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 140, right: 140 }, children: paras })] })] });

  const doc = new Document({
    creator: 'IC KPI System โรงพยาบาลบุรีรัมย์', title: 'บันทึกข้อความ ' + t.subject,
    styles: { default: { document: { run: { font: F, size: 32, sizeComplexScript: 32, language: { value: 'th-TH', bidirectional: 'th-TH', eastAsia: 'th-TH' } } } } },
    sections: [{
      properties: { titlePage: true, page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, right: 1134, bottom: 1134, left: 1701, footer: 567 } } },
      // ผู้ประสานงาน = ท้ายกระดาษหน้าแรก บรรทัดเดียว ตัวเล็ก ไม่ทับลายเซ็น
      footers: { first: new D.Footer({ children: [P(R(t.coord, { size: 22 }), { border: true, al: AlignmentType.CENTER, ind: { left: -567, right: -567 } })] }), default: new D.Footer({ children: [P(R(''))] }) },
      children: [
        P([new ImageRun({ type: 'png', data: garuda, transformation: { width: 57, height: 64 }, floating: { horizontalPosition: { relative: HorizontalPositionRelativeFrom.MARGIN, offset: 0 }, verticalPosition: { relative: VerticalPositionRelativeFrom.PARAGRAPH, offset: 0 }, wrap: { type: TextWrappingType.NONE }, allowOverlap: true } }), R('บันทึกข้อความ', { size: 58, bold: true })], { al: AlignmentType.CENTER, b: 160, a: 160 }),
        P([R('ส่วนราชการ', { size: 40, bold: true }), R('  ' + t.part)], { dot: 1 }),
        SP(),
        P([R('ที่', { size: 40, bold: true }), R('  ' + t.no), new TextRun({ children: [new Tab()] }), R('วันที่', { size: 40, bold: true }), R('  ' + t.date)], { dot: 2, tabs: [{ type: TabStopType.LEFT, position: 4535 }] }),
        SP(),
        P([R('เรื่อง', { size: 40, bold: true }), R('  ' + t.subject)], { dot: 1 }),
        P(R('เรียน  ' + t.to), { b: 240 }),
        P(R('สิ่งที่ส่งมาด้วย  ' + t.attach), { b: 120 }),
        P(R(t.p1), { al: AlignmentType.THAI_DISTRIBUTE, ind: body, b: 120 }),
        P(R(t.p2), { al: AlignmentType.THAI_DISTRIBUTE, ind: body, b: 120 }),
        P(R(t.p3), { ind: body, b: 120 }),
        ...sigBlock(),

        P(R(t.head2, { size: 36, bold: true }), { al: AlignmentType.CENTER, pb: true }),
        P(R(t.sub2), { al: AlignmentType.CENTER, a: 120 }),
        P(R(t.who2)), P(R(t.org2), { a: 120 }),
        P(R('๑. รายการที่ขอใช้และวิธีรับระบบ', { bold: true }), { a: 60, kn: true }),
        table,
        P(R('๒. วัตถุประสงค์ในการนำไปใช้', { bold: true }), { b: 160 }),
        ...PURPOSES.map((p, i) => P(R(`${m.purpIdx.includes(i) ? '☑' : '☐'} ${i === PURPOSES.length - 1 ? 'อื่นๆ ' + (m.purpOther || '......................................') : p}`), { ind: { left: 360 } })),
        P(R('๓. ขอบเขตและระยะเวลา', { bold: true }), { b: 160 }),
        P(R(t.scope2), { ind: { left: 360 } }), P(R(t.start2), { ind: { left: 360 } }),
        P(R('๔. เงื่อนไขการใช้ระบบ', { bold: true }), { b: 160 }),
        ...TERMS.map((x, i) => P(R(`${th(i + 1)}. ${x}`), { ind: { left: 720, hanging: 360 }, al: AlignmentType.THAI_DISTRIBUTE })),
        P(R('☑ ข้าพเจ้ารับทราบและยินยอมปฏิบัติตามเงื่อนไขข้างต้นทุกประการ'), { ind: { left: 360 }, a: 120 }),
        box([P([R('หมายเหตุ ', { bold: true }), R(NOTE, { size: 28 })], { al: AlignmentType.THAI_DISTRIBUTE })]),
        ...sigBlock(),
        P(R(' '), { a: 120 }),
        box([P(R('สำหรับผู้พัฒนาระบบ / ผู้อนุญาต (โรงพยาบาลบุรีรัมย์)', { bold: true })),
          P(R('☐ อนุญาต      ☐ ไม่อนุญาต เนื่องจาก ............................................................')),
          P(R('ลงชื่อ ...................................................... ผู้อนุญาต    วันที่ .............................'), { b: 240 })])
      ]
    }]
  });
  return Packer.toBlob(doc);
}
const blobB64 = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(b); });
let lastBlob = null, lastName = '';
function download() {
  if (!lastBlob) return;
  const a = document.createElement('a'); a.href = URL.createObjectURL(lastBlob); a.download = lastName;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
async function api(payload) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) });
  return r.json();
}

/* ---------- ส่งคำขอ ---------- */
$('useForm').addEventListener('submit', async e => {
  e.preventDefault();
  hosState();
  const m = model(), err = $('err'), btn = $('submitBtn');
  const fail = (msg, el) => { err.textContent = msg; err.hidden = false; if (el) el.focus(); };
  err.hidden = true;
  if (!m.title) return fail('กรุณาเลือกหรือระบุคำนำหน้า', $('fTitle'));
  if (!m.first || !m.last) return fail('กรุณากรอกชื่อและนามสกุล', m.first ? $('fLast') : $('fFirst'));
  if (!m.pos) return fail('กรุณากรอกตำแหน่ง', $('fPos'));
  if (!m.dept) return fail('กรุณากรอกกลุ่มงาน / หน่วยงาน', $('fDept'));
  if (!m.part) return fail('กรุณากรอกส่วนราชการ', $('fPart'));
  if (!chosen) return fail('กรุณาเลือกโรงพยาบาลจากรายการ (ต้องเป็นโรงพยาบาลที่มีอยู่จริงในประเทศไทย)', hosIn);
  if (!m.province) return fail('กรุณาเลือกจังหวัด', $('fProv'));
  if (!m.phone) return fail('กรุณากรอกโทรศัพท์', $('fPhone'));
  if (!m.date || !m.to) return fail('กรุณากรอกวันที่และ “เรียน”', m.date ? $('fTo') : $('fDate'));
  if (!m.systems.length) return fail('กรุณาเลือกระบบที่ขอใช้', $('sysBox').querySelector('input'));
  if (!m.methods.length) return fail('กรุณาเลือกวิธีรับระบบอย่างน้อย 1 ข้อ', $('methBox').querySelector('input'));
  if (!m.purposes.length) return fail('กรุณาเลือกวัตถุประสงค์อย่างน้อย 1 ข้อ', $('purpBox').querySelector('input'));
  if (!m.scope || !m.start) return fail('กรุณากรอกขอบเขตการใช้งานและวันที่คาดว่าจะเริ่มใช้', m.scope ? $('fStart') : $('fScope'));
  if (!$('fAgree').checked) return fail('กรุณาติ๊กยอมรับเงื่อนไขการใช้ระบบ', $('fAgree'));
  if (!m.sig) return fail('กรุณาลงลายมือชื่อ', mode === 'draw' ? pad : $('sigFile'));

  await send(m, false);
});
async function send(m, allowPending) {
  const err = $('err'), btn = $('submitBtn');
  const fail = msg => { err.textContent = msg; err.hidden = false; };
  btn.disabled = true; btn.textContent = 'กำลังตรวจสอบกับข้อมูลลงทะเบียน…';
  let status = 'อนุมัติอัตโนมัติ';
  try {
    let no, saved = false;
    if (API) {
      const r = await api({ action: 'useRequest', website: $('fWeb').value, title: m.title, first: m.first, last: m.last, position: m.pos, dept: m.dept,
        hospital: chosen, province: m.province, phone: m.phone, email: m.email, to: m.to, systems: m.systems.join(' / '),
        methods: m.methods.map(i => METHODS[i][0]).join(', '), purposes: m.purposes.join(' | '), scope: m.scope, start: thaiDate(m.start),
        coord: m.coord || fullName(m), coordPhone: m.coordPhone || m.phone, signature: m.sig, agree: true, allowPending });
      if (!r.ok && r.reason === 'notregistered') {
        resetBtn();
        await icAlert.notRegistered({ first: m.first, last: m.last, hospital: chosen, dept: m.dept }, 'request.html' + location.search);
        return;
      }
      if (!r.ok && r.reason === 'deptmismatch') {
        resetBtn();
        const a = await icAlert.fire({ icon: 'warning', title: 'หน่วยงานไม่ตรงกับที่ลงทะเบียนไว้',
          html: `<div class="icrow"><span>ที่ลงทะเบียนไว้</span><b>${esc(r.regDept)}</b><span>ที่กรอกตอนนี้</span><b style="color:#b45309">${esc(m.dept)}</b></div>
            ชื่อ นามสกุล และโรงพยาบาลตรงแล้ว<br>• ใช้หน่วยงานที่ลงทะเบียนไว้ → <span class="stp ok">อนุมัติอัตโนมัติ</span><br>• ส่งตามที่กรอก → <span class="stp wait">รอการอนุมัติ</span> จากผู้ดูแล`,
          okColor: 'g', confirmButtonText: '✓ ใช้หน่วยงานที่ลงทะเบียนไว้', showDenyButton: true, denyButtonText: 'ส่งตามที่กรอก (รออนุมัติ)', showCancelButton: true, cancelButtonText: 'ยกเลิก' });
        if (a.isConfirmed) { $('fDept').value = r.regDept; partDirty = false; syncPart(); queue(); return send(model(), false); }
        if (a.isDenied) return send(m, true);
        return;
      }
      if (!r.ok) throw new Error(r.error || 'ส่งคำขอไม่สำเร็จ');
      no = r.no; saved = true; status = r.status || status;
    } else no = `ICKPI ${new Date().getFullYear() + 543}/ทดสอบ`;
    reqNo = no; m.no = no; preview();
    btn.textContent = 'กำลังจัดทำบันทึกข้อความ…';
    lastBlob = await buildDocx(m);
    lastName = `บันทึกข้อความ ขออนุญาตใช้ระบบ IC KPI - ${chosen}.docx`;
    download();
    if (saved) { try { await api({ action: 'attachMemo', no, hospital: chosen, docx: await blobB64(lastBlob) }); } catch (x) {} }
    try { localStorage.setItem('ick_requester', JSON.stringify({ first: m.first, last: m.last, hospital: chosen })); } catch (z) {}
    const ok = icStatus.kind(status) === 'ok';
    $('doneNo').textContent = th(no);
    $('doneIcon').textContent = ok ? '✅' : '⏳';
    $('doneSt').innerHTML = icStatus.pill(status, ok ? 'อนุมัติอัตโนมัติ · ดาวน์โหลดได้ทันที' : 'รอการอนุมัติจากผู้ดูแล');
    $('doneMsg').textContent = !saved ? 'โหมดทดสอบ: ดาวน์โหลดไฟล์ Word แล้ว แต่ยังไม่ได้บันทึกคำขอเข้าระบบ'
      : ok ? 'ข้อมูลตรงกับที่ลงทะเบียนไว้ครบถ้วน ระบบอนุมัติอัตโนมัติ ดาวน์โหลดระบบที่ขอได้ทันทีที่หน้า “ระบบอื่นๆ” (ไฟล์ Word บันทึกข้อความอยู่ในโฟลเดอร์ดาวน์โหลดของเครื่อง)'
      : 'บันทึกคำขอแล้ว แต่หน่วยงานไม่ตรงกับที่ลงทะเบียนไว้ ผู้ดูแลจะตรวจสอบก่อน เมื่ออนุมัติแล้วกด “ดาวน์โหลด” ที่หน้า “ระบบอื่นๆ” ได้เลย';
    $('formView').hidden = true; $('doneView').hidden = false; window.scrollTo(0, 0);
    if (saved) icAlert.fire(ok ? { icon: 'success', title: 'อนุมัติอัตโนมัติ', html: `เลขที่คำขอ <b>${esc(no)}</b><br>ข้อมูลตรงกับที่ลงทะเบียนครบ ${icStatus.pill(status)}<br>ไปดาวน์โหลดระบบที่ขอได้ทันที`, okColor: 'g', confirmButtonText: '🔓 ไปดาวน์โหลดระบบ', showCancelButton: true, cancelButtonText: 'อยู่หน้านี้' }
      : { icon: 'info', iconColor: '#ca8a04', title: 'ส่งคำขอแล้ว รอการอนุมัติ', html: `เลขที่คำขอ <b>${esc(no)}</b> ${icStatus.pill(status)}<br>ผู้ดูแลจะตรวจสอบหน่วยงานก่อน แล้วกดดาวน์โหลดได้เมื่ออนุมัติ`, okColor: 'y', confirmButtonText: 'รับทราบ' })
      .then(r => { if (ok && r.isConfirmed) location.href = 'systems.html'; });
  } catch (x) { fail(x.message === 'Failed to fetch' ? 'เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองอีกครั้ง' : x.message); }
  resetBtn();
}
function resetBtn() { const btn = $('submitBtn'); btn.disabled = false; btn.textContent = 'ส่งคำขอ และดาวน์โหลดบันทึกข้อความ (Word)'; }
$('dlAgain').addEventListener('click', download);
$('printBtn').addEventListener('click', () => { $('printArea').innerHTML = $('paper').innerHTML; try { window.print(); } catch (e) {} });

requestAnimationFrame(() => { sizePad(); preview(); });
}
