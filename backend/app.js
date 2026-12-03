// ประกอบ Express app — middleware + mount routes (แยกจาก server.js เพื่อให้ทดสอบ/อ่านง่าย)
// เส้นทาง API ทั้งหมด:
//   POST /api/register       สมัครสมาชิก { name, email, password } → ล็อกอินทันที
//   POST /api/login          ตรวจ email/password → สร้าง session (cookie httpOnly)
//   GET  /api/me             ดูผู้ใช้ที่ล็อกอินอยู่ (จาก session) — 401 ถ้ายังไม่ล็อกอิน
//   POST /api/logout         ทำลาย session
//   GET  /api/permissions    สิทธิ์ของผู้ล็อกอิน — 🔒
//   GET  /api/profile        profile + ประวัติกิจกรรมของผู้ล็อกอิน — 🔒
//   GET  /api/users          รายชื่อผู้ใช้ — 🔒
//   POST /api/users          เพิ่มผู้ใช้ — 🔒 permission "Users"
//   DELETE /api/users/:email ลบผู้ใช้ — 🔒 permission "Users"
//   GET  /api/roles          role ทั้งหมด — 🔒
//   POST/PATCH/DELETE /api/roles(/:id) — 🔒 permission "Roles"
//   GET  /api/orders         คำสั่งซื้อ — 🔒
import express from "express";
import cors from "cors";
import session from "express-session";

import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import roleRoutes from "./routes/roles.js";
import profileRoutes from "./routes/misc.js";

const app = express();

// CORS — credentials: true จำเป็น เพื่อให้ browser ส่ง/รับ cookie ข้าม port ได้
app.use(
  cors({
    origin: "http://localhost:3000", // เดิมรับทุก origin; พอมี cookie ต้องระบุ origin เป๊ะ
    credentials: true,
  }),
);
app.use(express.json());

// Session — เก็บข้อมูลผู้ล็อกอินใน server (MemoryStore พอสำหรับ dev)
// browser จะถือ cookie "connect.sid" (httpOnly — JS อ่านไม่ได้ กัน XSS ขโมย session)
app.use(
  session({
    secret: "dev-secret-change-me", // ใช้เซ็น session id — เปลี่ยนใน production
    resave: false, // ไม่บันทึกซ้ำถ้าไม่แก้อะไร
    saveUninitialized: false, // ไม่สร้าง session ก่อนล็อกอิน
    cookie: {
      httpOnly: true,
      sameSite: "lax", // localhost:3000→4000 ถือเป็น same-site (port ไม่นับ)
      maxAge: 1000 * 60 * 60, // session อยู่ได้ 1 ชั่วโมง
    },
  }),
);

// Mount routes — auth (login/register/me/logout/permissions) กับ profile/orders อยู่ที่ /api ตรง ๆ
// (path ต้องเป๊ะเพราะหน้าเว็บเรียก /api/login ฯลฯ อยู่แล้ว), users/roles มี prefix ของตัวเอง
app.use("/api", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/roles", roleRoutes);
app.use("/api", profileRoutes);

export default app;
