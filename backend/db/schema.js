// โครงสร้างตาราง + seed ข้อมูลตัวอย่าง
// ensureSchema() รันทุกครั้งที่เริ่ม server — CREATE IF NOT EXISTS / seed เมื่อตารางว่าง
// ทำให้เปิดโปรเจกต์ใหม่บนเครื่องอื่นได้ทันที ไม่ต้องรัน SQL เอง
import { pool } from "./pool.js";
import { hashPassword } from "./password.js";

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
