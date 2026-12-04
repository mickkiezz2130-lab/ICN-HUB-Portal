/* ระบบลงทะเบียนผู้เรียน: ตรวจชื่อโรงพยาบาลจริง + ลายมือชื่อ + ส่งยอดการเรียนไป Google Sheet */
{
const API = ((window.IC_CONFIG && window.IC_CONFIG.API_URL) || '').trim();
const LS_KEY = 'ick_learner', Q_KEY = 'ick_queue';
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ls = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch (e) { return d } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} }, del(k) { try { localStorage.removeItem(k) } catch (e) {} } };
const keyOf = s => String(s).replace(/[\s.\-​]/g, '').replace(/^รพ/, 'โรงพยาบาล').toLowerCase();

let learner = ls.get(LS_KEY, null);
let HOS = [], HOSKEY = new Map(), chosen = '';

/* ---------- เชื่อมต่อ API ---------- */
async function api(payload) {
  const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload), redirect: 'follow' });
  return r.json();
}
async function flushQueue() {
  if (!API || !learner) return;
  const q = ls.get(Q_KEY, []); if (!q.length) return;
  const left = [];
  for (const p of q) { try { const r = await api(p); if (!r.ok && !r.error) left.push(p) } catch (e) { left.push(p) } }
  ls.set(Q_KEY, left);
}
window.icTrack = function (p) {
  if (!learner || !API) return;
  const payload = Object.assign({ action: 'progress', id: learner.id }, p);
  api(payload).catch(() => { const q = ls.get(Q_KEY, []); q.push(payload); ls.set(Q_KEY, q.slice(-50)); });
};

/* ---------- แสดงหน้า ---------- */
function render() {
  const on = !!learner;
  $('reg').hidden = on; $('course').hidden = !on;
  if (on) {
    $('whoName').textContent = `${learner.title || 'คุณ'}${learner.first} ${learner.last}`;
    $('whoHos').textContent = learner.hospital;
    $('whoId').textContent = learner.id;
    $('demoNote').hidden = !!API;
  }
  window.scrollTo(0, 0);
}
$('logout').addEventListener('click', () => { ls.del(LS_KEY); learner = null; render(); });

/* ---------- รายชื่อโรงพยาบาล ---------- */
async function loadHospitals() {
  try { HOS = await (await fetch('hospitals.json', { cache: 'no-cache' })).json(); } catch (e) { HOS = []; }
  if (API) { try { const x = await (await fetch(API + '?action=extraHospitals')).json(); if (x.ok) HOS = HOS.concat(x.list); } catch (e) {} }
  HOSKEY = new Map(HOS.map(h => [keyOf(h), h]));
  $('hosCount').textContent = HOS.length.toLocaleString('th-TH');
}
const hosIn = $('hosIn'), list = $('hosList');
let active = -1, results = [];
function search(q) {
  const t = q.replace(/^(โรงพยาบาล|รพ\.?)/, '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!t.length) return [];
  const out = [];
  for (const h of HOS) { const l = h.toLowerCase(); if (t.every(w => l.includes(w))) { out.push(h); if (out.length > 60) break; } }
  return out.sort((a, b) => a.length - b.length).slice(0, 8);
}
function drawList() {
  if (!results.length) { list.hidden = true; hosIn.setAttribute('aria-expanded', 'false'); return; }
  list.innerHTML = results.map((h, i) => `<li role="option" id="ho${i}" aria-selected="${i === active}" data-v="${esc(h)}">${esc(h)}</li>`).join('');
  list.hidden = false; hosIn.setAttribute('aria-expanded', 'true');
  hosIn.setAttribute('aria-activedescendant', active >= 0 ? 'ho' + active : '');
}
function pick(h) { hosIn.value = h; chosen = h; results = []; drawList(); setHosState(); }
function setHosState() {
  const v = hosIn.value.trim(); const hit = HOSKEY.get(keyOf(v));
  chosen = hit || '';
  const st = $('hosStat');
  if (!v) { st.textContent = ''; st.className = 'hstat'; hosIn.classList.remove('ok', 'bad'); return; }
  if (hit) { st.textContent = '✓ พบในทะเบียนโรงพยาบาลของประเทศไทย'; st.className = 'hstat ok'; hosIn.classList.add('ok'); hosIn.classList.remove('bad'); }
  else { st.textContent = 'ยังไม่ตรงกับรายชื่อ กรุณาเลือกจากรายการที่ขึ้นมา'; st.className = 'hstat bad'; hosIn.classList.remove('ok'); }
}
hosIn.addEventListener('input', () => { active = -1; results = search(hosIn.value); drawList(); setHosState(); });
hosIn.addEventListener('keydown', e => {
  if (list.hidden) return;
  if (e.key === 'ArrowDown') { active = Math.min(results.length - 1, active + 1); drawList(); e.preventDefault(); }
  else if (e.key === 'ArrowUp') { active = Math.max(0, active - 1); drawList(); e.preventDefault(); }
  else if (e.key === 'Enter' && active >= 0) { pick(results[active]); e.preventDefault(); }
  else if (e.key === 'Escape') { results = []; drawList(); }
});
list.addEventListener('mousedown', e => { const li = e.target.closest('li'); if (li) { e.preventDefault(); pick(li.dataset.v); } });
hosIn.addEventListener('blur', () => setTimeout(() => { results = []; drawList(); if (!chosen && hosIn.value.trim()) hosIn.classList.add('bad'); }, 120));

/* ขอเพิ่มชื่อโรงพยาบาล */
$('reqSend').addEventListener('click', async () => {
  const name = $('reqName').value.trim(), prov = $('reqProv').value, msg = $('reqMsg');
  if (!name || !prov) { msg.textContent = 'กรุณากรอกชื่อโรงพยาบาลและเลือกจังหวัด'; msg.className = 'hstat bad'; return; }
  $('reqSend').disabled = true; msg.textContent = 'กำลังส่ง…'; msg.className = 'hstat';
  try {
    if (API) { const r = await api({ action: 'requestHospital', name, province: prov, requester: `${$('fFirst').value} ${$('fLast').value}`.trim() }); if (!r.ok) throw new Error(r.error); }
    msg.textContent = 'ส่งคำขอแล้ว ผู้ดูแลจะตรวจสอบว่ามีอยู่จริง แล้วเพิ่มให้ภายหลัง กลับมาลงทะเบียนอีกครั้งได้เลยค่ะ'; msg.className = 'hstat ok';
  } catch (e) { msg.textContent = 'ส่งไม่สำเร็จ: ' + e.message; msg.className = 'hstat bad'; }
  $('reqSend').disabled = false;
});

/* ---------- ลายมือชื่อ ---------- */
const pad = $('sigPad'), ctx = pad.getContext('2d');
let inked = false, drawing = false, last = null, mode = 'draw', uploaded = '';
function sizePad() {
  const r = pad.getBoundingClientRect(), d = window.devicePixelRatio || 1;
  if (pad.width === Math.round(r.width * d)) return;
  pad.width = Math.round(r.width * d); pad.height = Math.round(r.height * d);
  ctx.setTransform(d, 0, 0, d, 0, 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0b1f3a'; ctx.lineWidth = 2.6;
  inked = false; $('sigHint').hidden = false;
}
const pos = e => { const r = pad.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
pad.addEventListener('pointerdown', e => { sizePad(); drawing = true; last = pos(e); pad.setPointerCapture(e.pointerId); ctx.beginPath(); ctx.arc(last.x, last.y, 1.2, 0, Math.PI * 2); ctx.fillStyle = '#0b1f3a'; ctx.fill(); });
pad.addEventListener('pointermove', e => {
  if (!drawing) return; const p = pos(e);
  ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.quadraticCurveTo(last.x, last.y, (last.x + p.x) / 2, (last.y + p.y) / 2); ctx.lineTo(p.x, p.y); ctx.stroke();
  last = p; if (!inked) { inked = true; $('sigHint').hidden = true; }
});
['pointerup', 'pointercancel', 'pointerleave'].forEach(t => pad.addEventListener(t, () => drawing = false));
$('sigClear').addEventListener('click', () => { ctx.clearRect(0, 0, pad.width, pad.height); inked = false; $('sigHint').hidden = false; });
window.addEventListener('resize', () => { if (!inked) sizePad(); });

document.querySelectorAll('[data-sig]').forEach(b => b.addEventListener('click', () => {
  mode = b.dataset.sig;
  document.querySelectorAll('[data-sig]').forEach(x => x.setAttribute('aria-pressed', x === b));
  $('sigDraw').hidden = mode !== 'draw'; $('sigUpload').hidden = mode !== 'upload';
  if (mode === 'draw') requestAnimationFrame(sizePad);
}));
$('sigFile').addEventListener('change', e => {
  const f = e.target.files[0]; const msg = $('upMsg'); uploaded = '';
  if (!f) return;
  if (!/^image\//.test(f.type)) { msg.textContent = 'กรุณาเลือกไฟล์รูปภาพ'; return; }
  if (f.size > 8 * 1024 * 1024) { msg.textContent = 'ไฟล์ใหญ่เกิน 8 MB'; return; }
  const img = new Image();
  img.onload = () => {
    const s = Math.min(1, 900 / img.width, 400 / img.height), c = document.createElement('canvas');
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    uploaded = c.toDataURL('image/jpeg', 0.88); $('upPrev').src = uploaded; $('upPrev').hidden = false; msg.textContent = '✓ แนบลายเซ็นแล้ว';
    URL.revokeObjectURL(img.src);
  };
  img.onerror = () => { msg.textContent = 'เปิดรูปนี้ไม่ได้ ลองไฟล์ JPG หรือ PNG'; };
  img.src = URL.createObjectURL(f);
});
function signature() {
  if (mode === 'upload') return uploaded;
  if (!inked) return '';
  const c = document.createElement('canvas'), s = Math.min(1, 900 / pad.width);
  c.width = Math.round(pad.width * s); c.height = Math.round(pad.height * s);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(pad, 0, 0, c.width, c.height);
  return c.toDataURL('image/png');
}

/* ---------- ส่งฟอร์ม ---------- */
$('regForm').addEventListener('submit', async e => {
  e.preventDefault();
  const err = $('regErr'), btn = $('regBtn'); err.hidden = true;
  const tSel = $('fTitle').value, title = tSel === 'อื่นๆ' ? $('fTitleOther').value.trim() : tSel;
  const f = { title, first: $('fFirst').value.trim(), last: $('fLast').value.trim(), position: $('fPos').value.trim(), dept: $('fDept').value.trim() };
  setHosState();
  const sig = signature();
  const fail = (m, el) => { err.textContent = m; err.hidden = false; if (el) el.focus(); };
  if (!f.title) return fail(tSel === 'อื่นๆ' ? 'กรุณาระบุคำนำหน้า' : 'กรุณาเลือกคำนำหน้า', tSel === 'อื่นๆ' ? $('fTitleOther') : $('fTitle'));
  if (!f.first) return fail('กรุณากรอกชื่อ', $('fFirst'));
  if (!f.last) return fail('กรุณากรอกนามสกุล', $('fLast'));
  if (!f.position) return fail('กรุณากรอกตำแหน่ง', $('fPos'));
  if (!chosen) return fail('กรุณาเลือกโรงพยาบาลจากรายการ (ต้องเป็นโรงพยาบาลที่มีอยู่จริงในประเทศไทย)', hosIn);
  if (!f.dept) return fail('กรุณากรอกหน่วยงาน', $('fDept'));
  if (!sig) return fail(mode === 'draw' ? 'กรุณาวาดลายมือชื่อในกรอบ' : 'กรุณาแนบรูปลายมือชื่อ', mode === 'draw' ? pad : $('sigFile'));
  if (!$('fConsent').checked) return fail('กรุณาติ๊กยินยอมการเก็บข้อมูล', $('fConsent'));

  btn.disabled = true; btn.textContent = 'กำลังลงทะเบียน…';
  try {
    let res;
    if (API) res = await api(Object.assign({ action: 'register', hospital: chosen, signature: sig, signMethod: mode, consent: true, website: $('fWeb').value, ua: navigator.userAgent.slice(0, 120) }, f));
    else res = { ok: true, id: 'DEMO-' + Date.now().toString(36).toUpperCase(), hospital: chosen };
    if (!res.ok) throw new Error(res.error || 'ลงทะเบียนไม่สำเร็จ');
    learner = { id: res.id, title: f.title, first: f.first, last: f.last, hospital: res.hospital || chosen, position: res.position || f.position, dept: res.dept || f.dept };
    ls.set(LS_KEY, learner);
    try { sessionStorage.setItem('ick_visit', '1'); } catch (x) {}
    const back = new URLSearchParams(location.search).get('back') || '';
    if (/^(request|systems|kit)\.html(\?[^#]*)?$/.test(back)) {
      const go = () => { location.href = back; };
      if (window.icAlert) icAlert.fire({ icon: 'success', title: 'ลงทะเบียนสำเร็จ', html: 'รหัสผู้เรียน <b>' + esc(learner.id) + '</b><br>กำลังพากลับไปหน้าเดิม ข้อมูลของท่านจะถูกกรอกให้อัตโนมัติ', okColor: 'g', confirmButtonText: 'ไปต่อ', timer: 2600, timerProgressBar: true }).then(go);
      else go();
      return;
    }
    render();
  } catch (x) { fail(x.message === 'Failed to fetch' ? 'เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองอีกครั้ง' : x.message); }
  btn.disabled = false; btn.textContent = 'ลงทะเบียนและเข้าเรียน';
});

$('fTitle').addEventListener('change', e => { const o = e.target.value === 'อื่นๆ'; $('fTitleOther').hidden = !o; if (o) $('fTitleOther').focus(); });

/* ---------- เริ่มต้น ---------- */
const PROVINCES = 'กรุงเทพมหานคร กระบี่ กาญจนบุรี กาฬสินธุ์ กำแพงเพชร ขอนแก่น จันทบุรี ฉะเชิงเทรา ชลบุรี ชัยนาท ชัยภูมิ ชุมพร เชียงราย เชียงใหม่ ตรัง ตราด ตาก นครนายก นครปฐม นครพนม นครราชสีมา นครศรีธรรมราช นครสวรรค์ นนทบุรี นราธิวาส น่าน บึงกาฬ บุรีรัมย์ ปทุมธานี ประจวบคีรีขันธ์ ปราจีนบุรี ปัตตานี พระนครศรีอยุธยา พะเยา พังงา พัทลุง พิจิตร พิษณุโลก เพชรบุรี เพชรบูรณ์ แพร่ ภูเก็ต มหาสารคาม มุกดาหาร แม่ฮ่องสอน ยะลา ยโสธร ร้อยเอ็ด ระนอง ระยอง ราชบุรี ลพบุรี ลำปาง ลำพูน เลย ศรีสะเกษ สกลนคร สงขลา สตูล สมุทรปราการ สมุทรสงคราม สมุทรสาคร สระแก้ว สระบุรี สิงห์บุรี สุโขทัย สุพรรณบุรี สุราษฎร์ธานี สุรินทร์ หนองคาย หนองบัวลำภู อ่างทอง อุดรธานี อุตรดิตถ์ อุทัยธานี อุบลราชธานี อำนาจเจริญ'.split(' ');
$('reqProv').innerHTML = '<option value="">เลือกจังหวัด…</option>' + PROVINCES.map(p => `<option>${p}</option>`).join('');
$('apiWarn').hidden = !!API;
render();
loadHospitals();
requestAnimationFrame(sizePad);
{ // มาจากหน้าแบบขออนุญาต/ระบบอื่นๆ เพราะชื่อไม่อยู่ในรายชื่อผู้ลงทะเบียน
  const back = new URLSearchParams(location.search).get('back') || '';
  if (/^(request|systems|kit)\.html/.test(back) && learner && window.icAlert) {
    icAlert.fire({ icon: 'question', title: 'เครื่องนี้ลงทะเบียนไว้แล้ว',
      html: 'ลงทะเบียนในชื่อ <b>' + esc((learner.title || '') + learner.first + ' ' + learner.last) + '</b><br>' + esc(learner.hospital) + (learner.dept ? ' · ' + esc(learner.dept) : '') + '<br><br>ใช้ข้อมูลนี้กรอกแบบขออนุญาต หรือลงทะเบียนชื่อใหม่?',
      okColor: 'g', confirmButtonText: '✓ ใช้ชื่อนี้ กลับไปกรอกต่อ', showDenyButton: true, denyButtonText: 'ลงทะเบียนชื่อใหม่' })
      .then(r => { if (r.isConfirmed) location.href = back; else if (r.isDenied) $('logout').click(); });
  }
}
if (learner && API) {
  let seen = false; try { seen = sessionStorage.getItem('ick_visit'); } catch (x) {}
  if (!seen) {
    try { sessionStorage.setItem('ick_visit', '1'); } catch (x) {}
    api({ action: 'visit', id: learner.id }).then(r => { if (r && r.unknown) { ls.del(LS_KEY); learner = null; render(); } }).catch(() => {});
  }
  flushQueue();
}
}
