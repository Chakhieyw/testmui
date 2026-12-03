// hash รหัสผ่าน (scrypt มีใน Node ตัว ไม่ต้องลงเพิ่ม)
// format: salt:hash ทั้งคู่เป็น hex — salt สุ่มใหม่ทุกครั้ง กัน rainbow table
import { scryptSync, randomBytes, timingSafeEqual } from "node:crypto";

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
  // timingSafeEqual เปรียบเทียบแบบ constant-time — กันการจับเวลาเดาทีละตัวอักษร
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}
