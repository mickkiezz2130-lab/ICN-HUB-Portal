/*
 * ICN HUB — ตั้งค่าสำหรับหน้าเว็บบน GitHub Pages
 * แก้เพียงบรรทัดเดียว: วางลิงก์ Web App (ลงท้ายด้วย /exec) ที่ได้จากการ Deploy Apps Script
 * ดูขั้นตอนใน README.md หัวข้อ "ขั้นที่ 2"
 */
window.ICN_CONFIG = {
  API_URL: "https://script.google.com/macros/s/วางรหัส_DEPLOYMENT_ID_ตรงนี้/exec",
  // เวลารอคำตอบสูงสุดต่อคำขอ (มิลลิวินาที) — Apps Script ทำงานได้ไม่เกิน 6 นาทีต่อคำขอ
  TIMEOUT_MS: 330000
};
