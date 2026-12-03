// Routes จัดการผู้ใช้: GET/POST/DELETE /api/users
import { Router } from "express";
import { listUsers, insertUser, deleteUserByEmail } from "../db/users.js";
import { hashPassword } from "../db/password.js";
import { requireAuth, requirePermission } from "../middleware/auth.js";

const router = Router();

// 🔒 การอ่านก็ต้องล็อกอินด้วย — ข้อมูลผู้ใช้ไม่เปิดให้คนแปลกหน้า
router.get("/", requireAuth, async (_req, res) => {
  try {
    res.json({ users: await listUsers() });
  } catch (err) {
    console.error("list users error:", err.message);
    res.status(500).json({ error: "Server error." });
  }
});

router.post("/", requirePermission("Users"), async (req, res) => {
  const { name, email, role, status } = req.body ?? {};
  if (!name || !email || !role) {
    return res.status(400).json({ error: "Name, email and role are required." });
  }
  try {
    // อีเมลซ้ำ → UNIQUE constraint ใน DB จะโยน error 23505
    const user = await insertUser({
      name,
      email,
      role,
      status: status ?? "Active",
      passwordHash: hashPassword("password123"), // รหัสเริ่มต้นสำหรับผู้ใช้ใหม่
    });
    res.status(201).json({ user });
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "This email is already in use." });
    }
    console.error("create user error:", err.message);
    res.status(500).json({ error: "Server error." });
  }
});

router.delete("/:email", requirePermission("Users"), async (req, res) => {
  try {
    const ok = await deleteUserByEmail(req.params.email);
    if (!ok) return res.status(404).json({ error: "User not found." });
    res.json({ ok: true });
  } catch (err) {
    console.error("delete user error:", err.message);
    res.status(500).json({ error: "Server error." });
  }
});

export default router;
