// query ด้าน profile + กิจกรรม + สิทธิ์ (activities / users / roles หลายตาราง)
import { pool } from "./pool.js";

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
// คืน array เช่น ["Dashboard","Users"] — ใช้กับ requirePermission ใน middleware/auth.js
export async function getPermissionsByRole(roleName) {
  const { rows } = await pool.query(
    "SELECT permissions FROM roles WHERE name = $1",
    [roleName],
  );
  return rows[0]?.permissions ?? [];
}
