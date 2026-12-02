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
  `);

  await seedUsers();
  await seedRoles();
  await seedOrders();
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

// ===== ฟังก์ชันค้นหาที่ server.js เรียกใช้ =====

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

export async function listOrders() {
  const { rows } = await pool.query("SELECT * FROM orders ORDER BY id");
  return rows;
}
