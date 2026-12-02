// Backend แยกต่างหาก — Express + PostgreSQL รันที่ port 4000
// เริ่มทำงาน: cd backend && npm start
// ข้อกำหนด: PostgreSQL รันอยู่ (default ตาม dbConfig.js หรือใช้ env PG*)
// API:
//   POST /api/login          ตรวจ email/password จาก DB (hash scrypt)
//   GET  /api/users          รายชื่อผู้ใช้
//   POST /api/users          เพิ่มผู้ใช้ { name, email, role, password? }
//   DELETE /api/users/:email ลบผู้ใช้ด้วยอีเมล
//   GET  /api/roles          role ทั้งหมด
//   POST /api/roles          เพิ่ม role { name, description, permissions[], status }
//   GET  /api/orders         คำสั่งซื้อทั้งหมด

import express from "express";
import cors from "cors";
import {
  ensureSchema,
  findUserByEmail,
  verifyPassword,
  listUsers,
  insertUser,
  deleteUserByEmail,
  listRoles,
  insertRole,
  listOrders,
  hashPassword,
} from "./db.js";

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

// ===== Auth =====
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }
  try {
    const user = await findUserByEmail(email);
    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    res.json({ user: { name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error("login error:", err.message);
    res.status(500).json({ error: "Server error. Is PostgreSQL running?" });
  }
});

// ===== Users =====
app.get("/api/users", async (_req, res) => {
  try {
    res.json({ users: await listUsers() });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

app.post("/api/users", async (req, res) => {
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

app.delete("/api/users/:email", async (req, res) => {
  try {
    const ok = await deleteUserByEmail(req.params.email);
    if (!ok) return res.status(404).json({ error: "User not found." });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// ===== Roles =====
app.get("/api/roles", async (_req, res) => {
  try {
    res.json({ roles: await listRoles() });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

app.post("/api/roles", async (req, res) => {
  const { id, name, description, permissions, status } = req.body ?? {};
  if (!id || !name || !Array.isArray(permissions) || permissions.length === 0) {
    return res
      .status(400)
      .json({ error: "Id, name and at least one permission are required." });
  }
  try {
    const role = await insertRole({
      id,
      name,
      description: description ?? "No description.",
      permissions,
      status: status ?? "Active",
    });
    res.status(201).json({ role });
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "Role name or id already exists." });
    }
    console.error("create role error:", err.message);
    res.status(500).json({ error: "Server error." });
  }
});

// ===== Orders =====
app.get("/api/orders", async (_req, res) => {
  try {
    res.json({ orders: await listOrders() });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// เริ่ม server — สร้างตาราง/seed ก่อนรับ request แรก
ensureSchema()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Backend API running at http://localhost:${PORT} (PostgreSQL)`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to PostgreSQL:", err.message);
    console.error("ตรวจว่า service PostgreSQL รันอยู่ และรหัสผ่านใน dbConfig.js ถูกต้อง");
    process.exit(1);
  });
