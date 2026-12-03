// query ที่เกี่ยวกับตาราง users
import { pool } from "./pool.js";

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

// นับผู้ใช้ที่ถือ role นี้อยู่ (users.role เก็บชื่อ role) — ใช้กันลบ role ที่ยังมีคนใช้
export async function countUsersWithRole(roleName) {
  const { rows } = await pool.query(
    "SELECT COUNT(*)::int AS n FROM users WHERE role = $1",
    [roleName],
  );
  return rows[0].n;
}
