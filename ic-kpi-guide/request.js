/* แบบขออนุญาตใช้ระบบ IC KPI: กรอกแบบฟอร์ม → บันทึกข้อความ (ตัวอย่างสด + PDF ฟอนต์ TH Sarabun New) → ส่งเก็บที่ Google Sheet/Drive ผู้ดูแล */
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
  const rows = (m.systems.length ? m.systems : ['']).concat(['']).map((s, i) => `<tr><td class="c">${s ? th(i + 1) : '&nbsp;'}</td><td>${esc(s)}</td>${METHODS.map((_, j) => `<td class="c">${s && m.methods.includes(j) ? '✓' : ''}</td>`).join('')}<td></td></tr>`).join('');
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
    <p class="kh" style="margin-top:8px"><b>๑. รายการที่ขอใช้และวิธีรับระบบ</b></p>
    <table><thead><tr><th rowspan="2" style="width:7%">ลำดับ</th><th rowspan="2">รายการระบบ / เอกสารที่ขอใช้</th><th colspan="4">วิธีรับระบบ</th><th rowspan="2" style="width:11%">หมายเหตุ</th></tr>
    <tr>${METHODS.map(x => `<th style="width:9%;font-size:16px">${esc(x[1])}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>
    <p class="kh" style="margin-top:8px"><b>๒. วัตถุประสงค์ในการนำไปใช้</b></p><ul class="ul">${purpList}</ul>
    <p class="kh" style="margin-top:8px"><b>๓. ขอบเขตและระยะเวลา</b></p><p>${esc(t.scope2)}</p><p>${esc(t.start2)}</p>
    <p class="kh" style="margin-top:8px"><b>๔. เงื่อนไขการใช้ระบบ</b></p>
    <ol style="margin:2px 0;padding-left:1.6em">${TERMS.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <p>☑ ข้าพเจ้ารับทราบและยินยอมปฏิบัติตามเงื่อนไขข้างต้นทุกประการ</p>
    <div class="box"><b>หมายเหตุ</b> ${esc(NOTE)}</div>
    <div class="sig" style="margin-top:14px">${sigHtml}<p>${esc(t.signName)}</p><p>${esc(t.signPos)}</p></div>
    <div class="box"><b>สำหรับผู้พัฒนาระบบ / ผู้อนุญาต (โรงพยาบาลบุรีรัมย์)</b><p>☐ อนุญาต &nbsp;&nbsp; ☐ ไม่อนุญาต เนื่องจาก ............................................................</p><p style="margin-top:10px">ลงชื่อ ...................................................... ผู้อนุญาต &nbsp; วันที่ .............................</p></div>
  </div>`;
  paginate($('paper'));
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

/* ---------- แบ่งหน้า A4: ถ้าเนื้อหาล้นหน้า ย้ายย่อหน้าท้ายไปหน้าถัดไป ---------- */
function paginate(root) {
  const pages = [...root.querySelectorAll('.page')];
  for (let i = 0; i < pages.length; i++) {
    const pg = pages[i]; let guard = 0;
    while (pg.scrollHeight > pg.clientHeight + 1 && guard++ < 60) {
      const kids = [...pg.children].filter(k => !k.matches('.coord,.hd,.more,.pno'));
      if (kids.length < 2) break;
      let next = pages[i + 1];
      if (!next || !next.dataset.cont) {
        const n = (+pg.dataset.n || 1) + 1;   // เลขหน้าต่อเนื่องในเอกสารเดียวกัน กลางบน "- ๒ -"
        next = document.createElement('div'); next.className = 'page'; next.dataset.cont = '1'; next.dataset.n = n;
        next.innerHTML = `<div class="pno">- ${th(n)} -</div>`;
        pg.after(next); pages.splice(i + 1, 0, next);
      }
      const pno = next.querySelector('.pno');
      let mv = kids.length - 1;
      while (mv > 1 && kids[mv - 1].matches('.kh')) mv--;   // หัวข้อไม่อยู่ท้ายหน้าเดี่ยวๆ
      kids.slice(mv).reverse().forEach(k => pno ? pno.after(k) : next.prepend(k));
    }
  }
}

/* ---------- PDF บันทึกข้อความ (ฝังฟอนต์ TH Sarabun New ตามที่แสดงบนจอ) ---------- */
const SAFARI = /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent);
async function buildPdf(m) {
  if (!window.htmlToImage || !window.jspdf) throw new Error('โหลดตัวสร้าง PDF ไม่สำเร็จ กรุณารีเฟรชหน้า');
  const area = $('pdfArea'); area.innerHTML = $('paper').innerHTML;
  await Promise.all([document.fonts.load('400 21px THSarabunNew'), document.fonts.load('700 21px THSarabunNew')]).catch(() => {});
  await document.fonts.ready;
  await Promise.all([...area.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  const pages = [...area.querySelectorAll('.page')];
  const fontEmbedCSS = await htmlToImage.getFontEmbedCSS(pages[0]).catch(() => undefined);
  const opt = { pixelRatio: 2.5, backgroundColor: '#ffffff', width: 794, height: 1123, fontEmbedCSS, style: { margin: '0', boxShadow: 'none' } };
  const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
  for (let i = 0; i < pages.length; i++) {
    if (SAFARI) await htmlToImage.toCanvas(pages[i], opt).catch(() => {}); // Safari ต้องวาดรอบแรกทิ้ง 1 ครั้ง
    const c = await htmlToImage.toCanvas(pages[i], opt);
    if (i) pdf.addPage('a4', 'portrait');
    pdf.addImage(c.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
  }
  pdf.setProperties({ title: 'บันทึกข้อความ ' + texts(m).subject, subject: m.no || '', creator: 'IC KPI System โรงพยาบาลบุรีรัมย์' });
  area.innerHTML = '';
  return pdf.output('blob');
}
const blobB64 = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(b); });
let lastBlob = null, lastName = '', memoNo = '', memoHosp = '';
function download() {
  if (!lastBlob) return;
  const a = document.createElement('a'); a.href = URL.createObjectURL(lastBlob); a.download = lastName;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function memoState(kind, text) { const e = $('memoSt'); e.className = 'memost ' + kind; e.textContent = text; $('retryMemo').hidden = kind !== 'bad'; }
/** ส่ง PDF เข้าไดรฟ์ผู้ดูแล (ลองซ้ำ 2 ครั้ง) */
async function storeMemo() {
  memoState('wait', '⏳ กำลังจัดเก็บบันทึกข้อความ (PDF) เข้าระบบ…');
  const pdf = await blobB64(lastBlob);
  for (let k = 0; k < 2; k++) {
    try { const r = await api({ action: 'attachMemo', no: memoNo, hospital: memoHosp, pdf }); if (r.ok) { memoState('ok', '✓ จัดเก็บบันทึกข้อความ (PDF) เข้าระบบแล้ว'); return true; } } catch (x) {}
    await new Promise(r => setTimeout(r, 1500));
  }
  memoState('bad', '⚠ จัดเก็บ PDF เข้าระบบไม่สำเร็จ กด “บันทึก PDF เข้าระบบอีกครั้ง”');
  return false;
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
    btn.textContent = 'กำลังจัดทำบันทึกข้อความ (PDF)…';
    lastBlob = await buildPdf(m);
    lastName = `บันทึกข้อความ ${String(no).replace(/\//g, '-')} ${chosen}.pdf`;
    memoNo = no; memoHosp = chosen;
    btn.textContent = 'กำลังจัดเก็บเข้าระบบ…';
    if (saved) await storeMemo(); else memoState('wait', 'โหมดทดสอบ: ยังไม่ได้จัดเก็บเข้าระบบ');
    try { localStorage.setItem('ick_requester', JSON.stringify({ first: m.first, last: m.last, hospital: chosen })); } catch (z) {}
    const ok = icStatus.kind(status) === 'ok';
    $('doneNo').textContent = th(no);
    $('doneIcon').textContent = ok ? '✅' : '⏳';
    $('doneSt').innerHTML = icStatus.pill(status, ok ? 'อนุมัติอัตโนมัติ · ดาวน์โหลดได้ทันที' : 'รอการอนุมัติจากผู้ดูแล');
    $('doneMsg').textContent = !saved ? 'โหมดทดสอบ: สร้าง PDF แล้ว แต่ยังไม่ได้บันทึกคำขอเข้าระบบ'
      : ok ? 'ข้อมูลตรงกับที่ลงทะเบียนไว้ครบถ้วน ระบบอนุมัติอัตโนมัติ ดาวน์โหลดระบบที่ขอได้ทันทีที่หน้า “ระบบอื่นๆ”'
      : 'บันทึกคำขอแล้ว แต่หน่วยงานไม่ตรงกับที่ลงทะเบียนไว้ ผู้ดูแลจะตรวจสอบก่อน เมื่ออนุมัติแล้วกด “ดาวน์โหลด” ที่หน้า “ระบบอื่นๆ” ได้เลย';
    $('formView').hidden = true; $('doneView').hidden = false; window.scrollTo(0, 0);
    if (saved) icAlert.fire(ok ? { icon: 'success', title: 'อนุมัติอัตโนมัติ', html: `เลขที่คำขอ <b>${esc(no)}</b><br>ข้อมูลตรงกับที่ลงทะเบียนครบ ${icStatus.pill(status)}<br>ไปดาวน์โหลดระบบที่ขอได้ทันที`, okColor: 'g', confirmButtonText: '🔓 ไปดาวน์โหลดระบบ', showCancelButton: true, cancelButtonText: 'อยู่หน้านี้' }
      : { icon: 'info', iconColor: '#ca8a04', title: 'ส่งคำขอแล้ว รอการอนุมัติ', html: `เลขที่คำขอ <b>${esc(no)}</b> ${icStatus.pill(status)}<br>ผู้ดูแลจะตรวจสอบหน่วยงานก่อน แล้วกดดาวน์โหลดได้เมื่ออนุมัติ`, okColor: 'y', confirmButtonText: 'รับทราบ' })
      .then(r => { if (ok && r.isConfirmed) location.href = 'systems.html'; });
  } catch (x) { fail(x.message === 'Failed to fetch' ? 'เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองอีกครั้ง' : x.message); }
  resetBtn();
}
function resetBtn() { const btn = $('submitBtn'); btn.disabled = false; btn.textContent = 'ส่งคำขอ และบันทึกบันทึกข้อความ (PDF)'; }
$('dlPdf').addEventListener('click', download);
$('retryMemo').addEventListener('click', storeMemo);

requestAnimationFrame(() => { sizePad(); preview(); });
}
