/*
 * ICN HUB — สะพานเชื่อม GitHub Pages ↔ Google Apps Script
 *
 * หน้าเว็บเดิมเรียกเซิร์ฟเวอร์ด้วย google.script.run ซึ่งมีเฉพาะตอนเปิดผ่าน Apps Script
 * ไฟล์นี้สร้าง google.script.run แบบเดียวกัน แต่ส่งคำขอเป็น HTTPS POST ไปที่ doPost ของ Code.gs
 * ทำให้โค้ดหน้าเว็บเดิมทำงานต่อได้โดยไม่ต้องแก้ทุกจุด
 *
 * - ส่งแบบ Content-Type: text/plain เพื่อไม่ให้เบราว์เซอร์ทำ CORS preflight (Apps Script ไม่รองรับ OPTIONS)
 * - ข้อมูลผู้ป่วยไม่ถูกเก็บในหน้า GitHub: ทุกครั้งดึงจาก Google Sheets ผ่าน token ที่หมดอายุเอง
 */
(function () {
  "use strict";
  var cfg = window.ICN_CONFIG || {};
  var API_URL = String(cfg.API_URL || "");
  var TIMEOUT = Number(cfg.TIMEOUT_MS || 330000);

  function configured() {
    return /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}\/exec$/.test(API_URL);
  }

  function callServer(fn, args) {
    if (!configured()) {
      return Promise.reject(new Error("ยังไม่ได้ตั้งค่า API_URL ในไฟล์ config.js (ลิงก์ Web App ที่ลงท้ายด้วย /exec)"));
    }
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, TIMEOUT) : 0;
    return fetch(API_URL, {
      method: "POST",
      redirect: "follow",
      cache: "no-store",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ fn: fn, args: args || [] }),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      if (!res.ok) throw new Error("เซิร์ฟเวอร์ตอบกลับผิดพลาด (HTTP " + res.status + ")");
      return res.text();
    }).then(function (text) {
      var data;
      try { data = JSON.parse(text); }
      catch (e) {
        throw new Error("เซิร์ฟเวอร์ไม่ได้ตอบเป็น JSON — ตรวจว่า Deploy เป็น Web app สิทธิ์ 'ทุกคน (Anyone)' และใช้ลิงก์ /exec ล่าสุด");
      }
      if (!data || data.ok !== true) throw new Error((data && data.error) || "คำขอไม่สำเร็จ");
      return data.result;
    }, function (err) {
      if (err && err.name === "AbortError") throw new Error("หมดเวลารอเซิร์ฟเวอร์ กรุณาลองใหม่");
      if (err instanceof TypeError) throw new Error("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ตรวจอินเทอร์เน็ต หรือ API_URL ใน config.js");
      throw err;
    }).finally(function () { if (timer) clearTimeout(timer); });
  }

  // จำลอง google.script.run: .withSuccessHandler(fn).withFailureHandler(fn).ชื่อฟังก์ชัน(...args)
  function makeRunner(onOk, onFail) {
    var target = {
      withSuccessHandler: function (h) { return makeRunner(h, onFail); },
      withFailureHandler: function (h) { return makeRunner(onOk, h); },
      withUserObject: function () { return makeRunner(onOk, onFail); }
    };
    return new Proxy(target, {
      get: function (t, prop) {
        if (prop in t) return t[prop];
        if (typeof prop !== "string" || prop === "then") return undefined;
        return function () {
          var args = Array.prototype.slice.call(arguments);
          callServer(prop, args).then(
            function (v) { if (onOk) onOk(v); },
            function (e) { if (onFail) onFail(e); else console.error("[ICN HUB]", prop, e); }
          );
        };
      }
    });
  }

  window.google = window.google || {};
  window.google.script = window.google.script || {};
  window.google.script.run = makeRunner(null, null);
  window.google.script.host = { close: function () {}, setHeight: function () {}, setWidth: function () {} };
  window.ICN_ON_GITHUB = true;
})();
