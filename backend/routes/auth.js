// Routes ด้านบัญชีผู้ใช้: register / login / logout / me / permissions
import { Router } from "express";
import { findUserByEmail, insertUser } from "../db/users.js";
import { hashPassword, verifyPassword } from "../db/password.js";
import { getPermissionsByRole } from "../db/profile.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// ล็อกอินสำเร็จ → เก็บข้อมูลผู้ใช้ใน session (browser ได้ cookie กลับไปถือ)
router.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }
  try {
    const user = await findUserByEmail(email);
    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    req.session.user = { name: user.name, email: user.email, role: user.role };
    res.json({ user: req.session.user });
  } catch (err) {
    console.error("login error:", err.message);
    res.status(500).json({ error: "Server error. Is PostgreSQL running?" });
  }
});

// สมัครสมาชิกใหม่: บันทึกลงตาราง users (role = Viewer เสมอ)
// สำเร็จแล้วสร้าง session ให้ทันที = สมัครเสร็จล็อกอินอยู่แล้ว ไม่ต้องพิมพ์รหัสผ่านซ้ำ
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body ?? {};

  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email and password are required." });
  }
  if (String(password).length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters." });
  }

  try {
    const user = await insertUser({
      name,
      email,
      role: "Viewer", // สมาชิกใหม่ได้สิทธิ์อ่านอย่างเดียว ไม่ให้ตั้ง Admin เอง
      status: "Active",
      passwordHash: hashPassword(password), // hash รหัสที่ผู้ใช้ตั้ง ไม่ใช่ default
    });

    // ล็อกอินให้เลย — เก็บ user ใน session เหมือน POST /api/login
    req.session.user = { name: user.name, email: user.email, role: user.role };
    res.status(201).json({ user: req.session.user });
  } catch (err) {
    if (err.code === "23505") {
      // UNIQUE constraint จับ email ซ้ำ
      return res.status(409).json({ error: "This email is already registered." });
    }
    console.error("register error:", err.message);
    res.status(500).json({ error: "Server error." });
  }
});

// ดูตัวเอง — ใครล็อกอินอยู่ (จาก cookie session)
router.get("/me", (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: "Not signed in." });
  }
  res.json({ user: req.session.user });
});

// ล็อกเอาต์ — ทำลาย session และเคลียร์ cookie
router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ ok: true });
  });
});

// สิทธิ์ของตัวเอง (จาก role ที่ล็อกอินอยู่) — หน้าเว็บใช้ซ่อน/ปิดปุ่มตามสิทธิ์
router.get("/permissions", requireAuth, async (req, res) => {
  try {
    const permissions = await getPermissionsByRole(req.session.user.role);
    res.json({ permissions });
  } catch (err) {
    console.error("permissions error:", err.message);
    res.status(500).json({ error: "Server error." });
  }
});

export default router;
