// จัดการ PostgreSQL: สร้างตาราง, seed ข้อมูลตัวอย่าง, ฟังก์ชันค้นหา
// ใช้ node-postgres (pg) — Pool คือกลุ่ม connection ที่ใช้ซ้ำได้
import { Pool } from "pg";
import { scryptSync, randomBytes, timingSafeEqual } from "node:crypto";
import { dbConfig } from "./dbConfig.js";

export const pool = new Pool(dbConfig);

// ===== hash รหัสผ่าน (scrypt มีใน Node ตัว ไม่ต้องลบเพิ่ม) =====
// format: salt:hash ทั้งคู่เป็น hex
export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  const [salt, hash] = String(stored).split(":");
  if (!salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

// ===== สร้างตาราง + seed (รันทุกครั้งที่เริ่ม server — CREATE IF NOT EXISTS ปลอดภัย) =====
export async function ensureSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id            SERIAL PRIMARY KEY,
      name          TEXT NOT NULL,
      email         TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role          TEXT NOT NULL DEFAULT 'Viewer',
      status        TEXT NOT NULL DEFAULT 'Active'
    );
    CREATE TABLE IF NOT EXISTS roles (
      id            TEXT PRIMARY KEY,          -- เช่น "#ROLE-001"
      name          TEXT NOT NULL UNIQUE,
      description   TEXT NOT NULL,
      permissions   JSONB NOT NULL,            -- เก็บ array เช่น ["Dashboard","Users"]
      users         INTEGER NOT NULL DEFAULT 0,
      status        TEXT NOT NULL DEFAULT 'Active'
    );
    CREATE TABLE IF NOT EXISTS orders (
      id            TEXT PRIMARY KEY,          -- เช่น "#ORD-1038"
      customer      TEXT NOT NULL,
      date          TEXT NOT NULL,
      amount        TEXT NOT NULL,
      status        TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS activities (
      id            SERIAL PRIMARY KEY,
      email         TEXT NOT NULL,             -- เจ้าของประวัติ (เชื่อมกับ users.email)
      action        TEXT NOT NULL,
      created_at    TEXT NOT NULL              -- แสดงเป็นข้อความ เช่น "Today, 09:15"
    );
  `);

  // เพิ่มคอลัมน์ profile ให้ users (IF NOT EXISTS รันซ้ำได้ปลอดภัย)
  await pool.query(`
    ALTER TABLE users ADD COLUMN IF NOT EXISTS phone  TEXT NOT NULL DEFAULT '';
    ALTER TABLE users ADD COLUMN IF NOT EXISTS bio    TEXT NOT NULL DEFAULT '';
    ALTER TABLE users ADD COLUMN IF NOT EXISTS joined TEXT NOT NULL DEFAULT 'Jan 2026';
  `);

  await seedUsers();
  await seedRoles();
  await seedOrders();
  await seedProfileExtras();
}

async function seedUsers() {
  const { rows } = await pool.query("SELECT COUNT(*)::int AS n FROM users");
  if (rows[0].n > 0) return;

  const seedUsers = [
    ["Somchai Jaidee", "somchai@example.com", "Admin", "Active"],
    ["Nisha Patel", "nisha@example.com", "Editor", "Active"],
    ["Anna Larsen", "anna@example.com", "Viewer", "Inactive"],
    ["Tanaka Ken", "tanaka@example.com", "Editor", "Active"],
    ["Maria Garcia", "maria@example.com", "Admin", "Active"],
    ["Liam Smith", "liam@example.com", "Viewer", "Inactive"],
    ["Sofia Rossi", "sofia@example.com", "Editor", "Active"],
    ["David Kim", "david@example.com", "Admin", "Active"],
  ];
  for (const [name, email, role, status] of seedUsers) {
    // $1..$4 = parameterized query ป้องกัน SQL injection เสมอ
    await pool.query(
      "INSERT INTO users (name, email, password_hash, role, status) VALUES ($1, $2, $3, $4, $5)",
      [name, email, hashPassword("password123"), role, status],
    );
  }
  console.log("Seeded 8 users (password: password123)");
}

async function seedRoles() {
  const { rows } = await pool.query("SELECT COUNT(*)::int AS n FROM roles");
  if (rows[0].n > 0) return;

  const seedRoles = [
    ["#ROLE-001", "Admin", "Full access to all settings and data.", ["Dashboard", "Users", "Orders", "Products", "Settings", "Roles"], 3, "Active"],
    ["#ROLE-002", "Editor", "Can manage content, orders and products.", ["Dashboard", "Orders", "Products"], 12, "Active"],
    ["#ROLE-003", "Viewer", "Read-only access to dashboards and reports.", ["Dashboard"], 28, "Active"],
    ["#ROLE-004", "Support", "Handles customer orders and returns.", ["Dashboard", "Orders"], 7, "Inactive"],
  ];
  for (const [id, name, description, permissions, users, status] of seedRoles) {
    // JSONB column — ส่ง object/array ตรง ๆ ได้เลย pg จะจัดการให้
    await pool.query(
      "INSERT INTO roles (id, name, description, permissions, users, status) VALUES ($1, $2, $3, $4, $5, $6)",
      [id, name, description, JSON.stringify(permissions), users, status],
    );
  }
  console.log("Seeded 4 roles");
}

async function seedOrders() {
  const { rows } = await pool.query("SELECT COUNT(*)::int AS n FROM orders");
  if (rows[0].n > 0) return;

  const seedOrders = [
    ["#ORD-1038", "Somchai Jaidee", "2026-11-30", "$412.00", "Paid"],
    ["#ORD-1039", "Anna Larsen", "2026-11-29", "$98.50", "Pending"],
    ["#ORD-1040", "Tanaka Ken", "2026-11-28", "$1,240.00", "Shipped"],
    ["#ORD-1041", "Nisha Patel", "2026-11-27", "$56.00", "Refunded"],
    ["#ORD-1042", "David Kim", "2026-11-26", "$310.75", "Paid"],
  ];
  for (const [id, customer, date, amount, status] of seedOrders) {
    await pool.query(
      "INSERT INTO orders (id, customer, date, amount, status) VALUES ($1, $2, $3, $4, $5)",
      [id, customer, date, amount, status],
    );
  }
  console.log("Seeded 5 orders");
}

// seed ข้อมูล profile (phone/bio) และประวัติกิจกรรม — ใส่ให้เฉพาะที่ยังว่าง
async function seedProfileExtras() {
  // ค่าเริ่มต้นของแต่ละคน (คนอื่น ๆ ใส่ phone สากลแบบสั้น ๆ)
  await pool.query(`
    UPDATE users SET phone = '+66 81 234 5678',
                     bio   = 'Product manager who loves dashboards, clean UI and a good cup of coffee.',
                     joined = 'Jan 2024'
    WHERE lower(email) = 'somchai@example.com' AND phone = ''
  `);
  await pool.query(
    `UPDATE users SET phone = '+66 60 000 000' || id::text
     WHERE phone = '' AND lower(email) <> 'somchai@example.com'`,
  );

  // ประวัติกิจกรรมตัวอย่างของ somchai (ใส่ครั้งเดียว)
  const { rows } = await pool.query(
    "SELECT COUNT(*)::int AS n FROM activities WHERE lower(email) = 'somchai@example.com'",
  );
  if (rows[0].n === 0) {
    const seed = [
      ["Updated role permissions for Editor", "Today, 09:15"],
      ["Added user Sofia Rossi", "Yesterday, 14:02"],
      ["Exported monthly revenue report", "Nov 28, 16:40"],
      ["Changed account password", "Nov 21, 11:05"],
    ];
    for (const [action, when] of seed) {
      await pool.query(
        "INSERT INTO activities (email, action, created_at) VALUES ($1, $2, $3)",
        ["somchai@example.com", action, when],
      );
    }
  }
}

// ===== ฟังก์ชันค้นหาที่ server.js เรียกใช้ =====

// profile ของผู้ใช้ 1 คน (สำหรับ GET /api/profile) — รวมประวัติกิจกรรมล่าสุดด้วย
export async function getProfileByEmail(email) {
  const { rows } = await pool.query(
    `SELECT name, email, phone, bio, joined, role, status
     FROM users WHERE lower(email) = lower($1)`,
    [email],
  );
  if (rows.length === 0) return null;

  const { rows: activity } = await pool.query(
    `SELECT id, action, created_at AS date FROM activities
     WHERE lower(email) = lower($1) ORDER BY id DESC LIMIT 8`,
    [email],
  );
  return { profile: rows[0], activity };
}

// ประวัติกิจกรรมของผู้ใช้ 1 คน (ล่าสุดก่อน) — ใช้ตอนเพิ่มกิจกรรมใหม่ก็ได้
export async function addActivity(email, action) {
  await pool.query(
    "INSERT INTO activities (email, action, created_at) VALUES ($1, $2, $3)",
    [email, action, new Date().toLocaleString("en-GB")],
  );
}

// ดึงสิทธิ์ของ role หนึ่ง (จากชื่อ role ของผู้ใช้ เช่น "Admin")
// คืน array เช่น ["Dashboard","Users"] — ใช้กับ requirePermission ใน server.js
export async function getPermissionsByRole(roleName) {
  const { rows } = await pool.query(
    "SELECT permissions FROM roles WHERE name = $1",
    [roleName],
  );
  return rows[0]?.permissions ?? [];
}

export async function findUserByEmail(email) {
  const { rows } = await pool.query(
    "SELECT * FROM users WHERE lower(email) = lower($1)",
    [String(email ?? "")],
  );
  return rows[0] ?? null;
}

// ผู้ใช้ทั้งหมด — ไม่ส่ง password_hash ออก (ความปลอดภัย)
export async function listUsers() {
  const { rows } = await pool.query(
    "SELECT id, name, email, role, status FROM users ORDER BY id",
  );
  return rows;
}

export async function insertUser({ name, email, passwordHash, role, status }) {
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash, role, status)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, name, email, role, status`, // RETURNING = ได้แถวที่เพิ่งเพิ่มกลับมาเลย
    [name, email.toLowerCase(), passwordHash, role, status],
  );
  return rows[0];
}

export async function deleteUserByEmail(email) {
  const { rowCount } = await pool.query(
    "DELETE FROM users WHERE lower(email) = lower($1)",
    [email],
  );
  return rowCount > 0;
}

export async function listRoles() {
  const { rows } = await pool.query("SELECT * FROM roles ORDER BY id");
  return rows;
}

export async function insertRole({ id, name, description, permissions, status }) {
  const { rows } = await pool.query(
    `INSERT INTO roles (id, name, description, permissions, users, status)
     VALUES ($1, $2, $3, $4, 0, $5)
     RETURNING *`,
    [id, name, description, JSON.stringify(permissions), status],
  );
  return rows[0];
}

// แก้ไข role — อัปเดตเฉพาะฟิลด์ที่ส่งมา (name/description/permissions/status)
export async function updateRole(id, fields) {
  const sets = [];
  const values = [];
  for (const [key, value] of Object.entries(fields)) {
    values.push(key === "permissions" ? JSON.stringify(value) : value);
    // COALESCE ไม่จำเป็นตรงนี้ เพราะเราสร้าง SET เองจากฟิลด์ที่ส่งมาเท่านั้น
    sets.push(`${key} = $${values.length}`);
  }
  values.push(id);
  const { rows } = await pool.query(
    `UPDATE roles SET ${sets.join(", ")} WHERE id = $${values.length} RETURNING *`,
    values,
  );
  return rows[0] ?? null;
}

// ลบ role — คืน true เมื่อลบสำเร็จ, false เมื่อไม่พบ
export async function deleteRole(id) {
  const { rowCount } = await pool.query("DELETE FROM roles WHERE id = $1", [id]);
  return rowCount > 0;
}

// นับผู้ใช้ที่ถือ role นี้อยู่ (users.role เก็บชื่อ role) — ใช้กันลบ role ที่ยังมีคนใช้
export async function countUsersWithRole(roleName) {
  const { rows } = await pool.query(
    "SELECT COUNT(*)::int AS n FROM users WHERE role = $1",
    [roleName],
  );
  return rows[0].n;
}

export async function listOrders() {
  const { rows } = await pool.query("SELECT * FROM orders ORDER BY id");
  return rows;
}
