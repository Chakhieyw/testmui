// ตั้งค่าการเชื่อมต่อ PostgreSQL
// ค่า default มาจากการติดตั้ง PostgreSQL ผ่าน winget (user: postgres, password: ตั้งตอน install)
// ปรับได้ด้วย environment variable โดยไม่ต้องแก้โค้ด
export const dbConfig = {
  host: process.env.PGHOST ?? "localhost",
  port: Number(process.env.PGPORT ?? 5432),
  user: process.env.PGUSER ?? "postgres",
  password: process.env.PGPASSWORD ?? "postgres",
  database: process.env.PGDATABASE ?? "testmui",
};
