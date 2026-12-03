// Pool = กลุ่ม connection ที่ใช้ซ้ำได้ — ทุกไฟล์ query ดึงจากที่นี่เพื่อใช้ pool เดียวกัน
// (สร้าง Pool หลายรอบ = เปิด connection เยอะโดยไม่จำเป็น)
import { Pool } from "pg";
import { dbConfig } from "../config/dbConfig.js";

export const pool = new Pool(dbConfig);
