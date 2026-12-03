// query ที่เกี่ยวกับตาราง roles
import { pool } from "./pool.js";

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
