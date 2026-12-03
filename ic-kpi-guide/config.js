/*
 * ตั้งค่าการเชื่อมต่อ Google Sheet
 * วางลิงก์เว็บแอป (/exec) ที่ได้จากการ Deploy โค้ดลงทะเบียน (Code.gs) ไว้ระหว่างเครื่องหมาย ' '
 * ถ้าเว้นว่าง หน้าเว็บจะทำงานแบบ "โหมดทดสอบ" (ไม่บันทึกลง Google Sheet)
 */
window.IC_CONFIG = {
  API_URL: 'https://script.google.com/macros/s/AKfycbwLebwz6WV51aYwLbOyIsdGqiPqApqo-ISClrvqOjqDD-foNYV876yY7WvHHuw8Oahr/exec'
};
