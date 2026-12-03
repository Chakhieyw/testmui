// Backend แยกต่างหาก — Express + PostgreSQL + Session รันที่ port 4000
// เริ่มทำงาน: cd backend && npm start
// ข้อกำหนด: PostgreSQL รันอยู่ (default ตาม dbConfig.js หรือใช้ env PG*)
// API:
//   POST /api/register       สมัครสมาชิก { name, email, password } → ล็อกอินทันที
//   GET  /api/profile        profile ของผู้ล็อกอิน + ประวัติกิจกรรม — 🔒
//   POST /api/login          ตรวจ email/password → สร้าง session (cookie httpOnly)
//   GET  /api/me             ดูผู้ใช้ที่ล็อกอินอยู่ (จาก session) — 401 ถ้ายังไม่ล็อกอิน
//   POST /api/logout         ทำลาย session
//   GET  /api/users          รายชื่อผู้ใช้ (เปิดให้ทุกคนอ่านได้)
//   POST /api/users          เพิ่มผู้ใช้ — 🔒 ต้องล็อกอิน
//   DELETE /api/users/:email ลบผู้ใช้ — 🔒 ต้องล็อกอิน
//   GET  /api/roles          role ทั้งหมด (อ่านได้)
//   POST /api/roles          เพิ่ม role — 🔒 ต้องล็อกอิน
//   GET  /api/orders         คำสั่งซื้อทั้งหมด (อ่านได้)

import express from "express";
import cors from "cors";
import session from "express-session";
import {
  ensureSchema,
  findUserByEmail,
  verifyPassword,
  listUsers,
  insertUser,
  deleteUserByEmail,
  listRoles,
  insertRole,
  updateRole,
  deleteRole,
  countUsersWithRole,
  listOrders,
  hashPassword,
  getProfileByEmail,
  getPermissionsByRole,
} from "./db.js";

const app = express();
const PORT = 4000;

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

// Middleware กัน route ส่วนตัว — ไม่ล็อกอินแล้วตอบ 401
function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ error: "Please sign in first." });
  }
  next();
}

// Middleware ตรวจสิทธิ์ — ต้องล็อกอิน "และ" role ของผู้ใช้มี permission นั้น
// requirePermission("Users") = role ต้องมี permission "Users" (ดูในตาราง roles)
function requirePermission(permission) {
  return async (req, res, next) => {
    if (!req.session.user) {
      return res.status(401).json({ error: "Please sign in first." });
    }
    try {
      const permissions = await getPermissionsByRole(req.session.user.role);
      if (!permissions.includes(permission)) {
        return res
          .status(403)
          .json({ error: `Your role (${req.session.user.role}) lacks "${permission}" permission.` });
      }
      next();
    } catch (err) {
      console.error("permission error:", err.message);
      res.status(500).json({ error: "Server error." });
    }
  };
}

// สิทธิ์ของตัวเอง (จาก role ที่ล็อกอินอยู่) — หน้าเว็บใช้ซ่อน/ปิดปุ่มตามสิทธิ์
app.get("/api/permissions", requireAuth, async (req, res) => {
  try {
    const permissions = await getPermissionsByRole(req.session.user.role);
    res.json({ permissions });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// ===== Auth =====
// ล็อกอินสำเร็จ → เก็บข้อมูลผู้ใช้ใน session (browser ได้ cookie กลับไปถือ)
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
    req.session.user = { name: user.name, email: user.email, role: user.role };
    res.json({ user: req.session.user });
  } catch (err) {
    console.error("login error:", err.message);
    res.status(500).json({ error: "Server error. Is PostgreSQL running?" });
  }
});

// ดูตัวเอง — ใครล็อกอินอยู่ (จาก cookie session)
app.get("/api/me", (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: "Not signed in." });
  }
  res.json({ user: req.session.user });
});

// ล็อกเอาต์ — ทำลาย session และเคลียร์ cookie
app.post("/api/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ ok: true });
  });
});

// ===== Register =====
// สมัครสมาชิกใหม่: บันทึกลงตาราง users (role = Viewer เสมอ)
// สำเร็จแล้วสร้าง session ให้ทันที = สมัครเสร็จล็อกอินอยู่แล้ว ไม่ต้องพิมพ์รหัสผ่านซ้ำ
app.post("/api/register", async (req, res) => {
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

// ===== Profile =====
// ข้อมูลส่วนตัวของผู้ที่ล็อกอินอยู่ + ประวัติกิจกรรม — 🔒 ต้องล็อกอิน
app.get("/api/profile", requireAuth, async (req, res) => {
  try {
    const data = await getProfileByEmail(req.session.user.email);
    if (!data) return res.status(404).json({ error: "Profile not found." });
    res.json(data);
  } catch (err) {
    console.error("profile error:", err.message);
    res.status(500).json({ error: "Server error." });
  }
});

// ===== Users =====
// 🔒 การอ่านก็ต้องล็อกอินด้วย — ข้อมูลผู้ใช้ไม่เปิดให้คนแปลกหน้า
app.get("/api/users", requireAuth, async (_req, res) => {
  try {
    res.json({ users: await listUsers() });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

app.post("/api/users", requirePermission("Users"), async (req, res) => {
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

app.delete("/api/users/:email", requirePermission("Users"), async (req, res) => {
  try {
    const ok = await deleteUserByEmail(req.params.email);
    if (!ok) return res.status(404).json({ error: "User not found." });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// ===== Roles =====
app.get("/api/roles", requireAuth, async (_req, res) => {
  try {
    res.json({ roles: await listRoles() });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

app.post("/api/roles", requirePermission("Roles"), async (req, res) => {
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

// PATCH /api/roles/:id — แก้ไข role — 🔒 ต้องมี permission "Roles"
app.patch("/api/roles/:id", requirePermission("Roles"), async (req, res) => {
  const { name, description, permissions, status } = req.body ?? {};

  // เก็บเฉพาะฟิลด์ที่ส่งมาจริง — PATCH แก้เท่าที่ขอ ไม่ต้องส่งครบ
  const fields = {};
  if (name !== undefined) fields.name = name;
  if (description !== undefined) fields.description = description;
  if (permissions !== undefined) {
    if (!Array.isArray(permissions) || permissions.length === 0) {
      return res
        .status(400)
        .json({ error: "Permissions must be a non-empty array." });
    }
    fields.permissions = permissions;
  }
  if (status !== undefined) fields.status = status;

  if (Object.keys(fields).length === 0) {
    return res.status(400).json({ error: "Nothing to update." });
  }

  try {
    const role = await updateRole(req.params.id, fields);
    if (!role) return res.status(404).json({ error: "Role not found." });
    res.json({ role });
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "Role name already exists." });
    }
    console.error("update role error:", err.message);
    res.status(500).json({ error: "Server error." });
  }
});

// DELETE /api/roles/:id — ลบ role — 🔒 ต้องมี permission "Roles"
// กติกา: role ที่ยังมีผู้ใช้ถืออยู่ ลบไม่ได้ (กันผู้ใช้กลายเป็น role ที่ไม่มีอยู่)
app.delete("/api/roles/:id", requirePermission("Roles"), async (req, res) => {
  try {
    const role = await listRoles();
    const target = role.find((r) => r.id === req.params.id);
    if (!target) return res.status(404).json({ error: "Role not found." });

    const userCount = await countUsersWithRole(target.name);
    if (userCount > 0) {
      return res.status(409).json({
        error: `Cannot delete "${target.name}" — ${userCount} user(s) still have this role. Reassign them first.`,
      });
    }

    await deleteRole(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    console.error("delete role error:", err.message);
    res.status(500).json({ error: "Server error." });
  }
});

// ===== Orders =====
app.get("/api/orders", requireAuth, async (_req, res) => {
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
