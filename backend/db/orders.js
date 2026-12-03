// query ที่เกี่ยวกับตาราง orders
import { pool } from "./pool.js";

export async function listOrders() {
  const { rows } = await pool.query("SELECT * FROM orders ORDER BY id");
  return rows;
}
