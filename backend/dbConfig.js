// ตั้งค่าการเชื่อมต่อ PostgreSQL
// ตอนนี้ชี้ไปที่ Local PostgreSQL Container (Docker) — port 5433 เพราะ 5432 ถูก
// PostgreSQL ตัว native ยึดอยู่ ปรับได้ด้วย environment variable โดยไม่ต้องแก้โค้ด
export const dbConfig = {
  host: process.env.PGHOST ?? "localhost",
  port: Number(process.env.PGPORT ?? 5433), // Docker container: 5433 / native: 5432
  user: process.env.PGUSER ?? "postgres",
  password: process.env.PGPASSWORD ?? "postgres",
  database: process.env.PGDATABASE ?? "testmui",
};
