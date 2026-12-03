/* แจ้งเตือนแบบ SweetAlert2 ธีมเดียวกันทั้งเว็บ + ป้ายสถานะ 3 สี (เขียว อนุมัติ / เหลือง รอ / แดง ไม่อนุมัติ)
   ต้องโหลดหลัง https://cdn.jsdelivr.net/npm/sweetalert2@11 */
(function () {
  var css = document.createElement('style');
  css.textContent = [
    '.swal2-popup.icp{font-family:Sarabun,system-ui,sans-serif;border-radius:24px;padding:1.6em 1.4em 1.4em;box-shadow:0 30px 60px -20px rgba(0,40,35,.55)}',
    '.icp .swal2-title{font-size:24px;font-weight:800;line-height:1.3}',
    '.icp .swal2-html-container{font-size:16.5px;line-height:1.65;text-align:left}',
    '.icp .swal2-actions{gap:10px;flex-wrap:wrap}',
    '.icb{font:700 16px Sarabun,sans-serif;border:0;border-radius:14px;padding:11px 20px;min-height:46px;cursor:pointer;color:#fff;transition:transform .12s,box-shadow .12s}',
    '.icb:active{transform:translateY(3px)}',
    '.icb:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}',
    '.icb.g{background:linear-gradient(180deg,#22c55e,#15803d);box-shadow:0 4px 0 #14532d}',
    '.icb.r{background:linear-gradient(180deg,#ef4444,#b91c1c);box-shadow:0 4px 0 #7f1d1d}',
    '.icb.y{background:linear-gradient(180deg,#facc15,#ca8a04);box-shadow:0 4px 0 #854d0e;color:#1c1300}',
    '.icb.t{background:linear-gradient(180deg,#14b8a6,#0f766e);box-shadow:0 4px 0 #0b4f4a}',
    '.icb.n{background:#e2e8f0;color:#0f172a;box-shadow:0 4px 0 #94a3b8}',
    '.icrow{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;background:rgba(15,118,110,.08);border-radius:12px;padding:10px 14px;margin:10px 0}',
    '.icrow b{color:#0f766e}',
    '.stp{display:inline-flex;align-items:center;gap:6px;border-radius:99px;padding:4px 14px;font-weight:800;font-size:15px;white-space:nowrap}',
    '.stp::before{content:"";width:10px;height:10px;border-radius:50%;background:currentColor;box-shadow:0 0 0 3px rgba(255,255,255,.6)}',
    '.stp.ok{background:#dcfce7;color:#15803d}.stp.wait{background:#fef9c3;color:#a16207}.stp.no{background:#fee2e2;color:#b91c1c}',
    '.stp.wait::before{animation:icpulse 1.2s ease-in-out infinite}',
    '@keyframes icpulse{50%{opacity:.25}}',
    '@media (prefers-reduced-motion:reduce){.stp.wait::before{animation:none}}'
  ].join('\n');
  document.head.appendChild(css);

  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var kindOf = function (s) { s = String(s || ''); return (s === 'อนุมัติอัตโนมัติ' || s === 'อนุมัติ') ? 'ok' : s === 'ไม่อนุมัติ' ? 'no' : 'wait'; };
  var label = { ok: 'อนุมัติแล้ว', wait: 'รอการอนุมัติ', no: 'ไม่อนุมัติ' };

  window.icStatus = {
    kind: kindOf,
    pill: function (status, text) { var k = kindOf(status); return '<span class="stp ' + k + '">' + esc(text || status || label[k]) + '</span>'; }
  };

  var fire = function (o) {
    if (!window.Swal) { alert((o.title || '') + '\n' + String(o.text || o.html || '').replace(/<[^>]+>/g, ' ')); return Promise.resolve({ isConfirmed: true }); }
    return Swal.fire(Object.assign({ buttonsStyling: false, customClass: { popup: 'icp', confirmButton: 'icb ' + (o.okColor || 't'), denyButton: 'icb ' + (o.denyColor || 'y'), cancelButton: 'icb n' }, reverseButtons: false, focusConfirm: true }, o));
  };
  window.icAlert = {
    esc: esc,
    fire: fire,
    /** ชื่อไม่อยู่ในรายชื่อผู้ลงทะเบียน → พาไปลงทะเบียน */
    notRegistered: function (who, backTo) {
      return fire({ icon: 'error', title: 'ยังไม่พบชื่อในรายชื่อผู้ลงทะเบียน',
        html: '<div class="icrow"><span>ชื่อ</span><b>' + esc(who.first + ' ' + who.last) + '</b><span>โรงพยาบาล</span><b>' + esc(who.hospital) + '</b>' + (who.dept ? '<span>หน่วยงาน</span><b>' + esc(who.dept) + '</b>' : '') + '</div>' +
          'ต้อง<b>ลงทะเบียนเข้าใช้งาน</b>ก่อน แล้วกรอก ชื่อ นามสกุล โรงพยาบาล และหน่วยงาน <b>ให้ตรงกับที่ลงทะเบียนไว้ทุกครั้ง</b><br><small>ถ้าลงทะเบียนแล้ว ตรวจการสะกดชื่อ-สกุล และเลือกโรงพยาบาลให้ตรงกัน</small>',
        okColor: 'r', confirmButtonText: '📝 ไปลงทะเบียนก่อน', showCancelButton: true, cancelButtonText: 'แก้ไขข้อมูล'
      }).then(function (r) { if (r.isConfirmed) location.href = './?back=' + encodeURIComponent(backTo || location.pathname.split('/').pop() + location.search) + '#register'; return r; });
    }
  };
})();
