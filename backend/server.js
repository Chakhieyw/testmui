// Backend แยกต่างหน้าเว็บ — Express + PostgreSQL + Session รันที่ port 4000
// เริ่มทำงาน: cd backend && npm start
// ไฟล์นี้ทำอย่างเดียว: เชื่อม DB → สร้างตาราง/seed → เปิด server
// (app และ routes อยู่ใน app.js, routes/, db/ ดูโครงสร้างใน README.md)
import app from "./app.js";
import { ensureSchema } from "./db/schema.js";

const PORT = 4000;

// เริ่ม server — สร้างตาราง/seed ก่อนรับ request แรก
ensureSchema()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Backend API running at http://localhost:${PORT} (PostgreSQL)`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to PostgreSQL:", err.message);
    console.error("ตรวจว่า service PostgreSQL รันอยู่ และรหัสผ่านใน config/dbConfig.js ถูกต้อง");
    process.exit(1);
  });
