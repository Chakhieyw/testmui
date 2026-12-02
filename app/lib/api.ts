// Helper ติดต่อ backend ทั้งหมดจากจุดเดียว
// ทุก request ส่ง session cookie (credentials: "include") และแปลง error เป็น Error
// ที่มีข้อความอ่านได้จาก body ของ backend (เช่น "Please sign in first.")

export const API_BASE = "http://localhost:4000"; // backend Express (port 4000)

// ข้อความ error ที่เข้าใจง่ายเมื่อเรียกไม่ถึง server เลย
const UNREACHABLE = "Cannot reach the server. Is the backend running?";

// helper กลาง: ยิง request, ตรวจ status, แปลง error ให้เป็น Error ที่มี message ใช้ได้
async function request<T>(path: string, method: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      credentials: "include", // ส่ง session cookie ทุกครั้ง
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(UNREACHABLE); // fetch ล้ม = ถึง server ไม่ได้เลย
  }

  const data = await res.json().catch(() => null); // บาง response ไม่มี body

  if (!res.ok) {
    // backend ตอบกลับด้วย error message ใน body — ใช้มันเลย (เช่น 401, 409)
    throw new Error(data?.error ?? `Request failed (${res.status}).`);
  }
  return data as T;
}

// GET ข้อมูล เช่น apiGet<{ users: UserRow[] }>("/api/users")
export function apiGet<T>(path: string): Promise<T> {
  return request<T>(path, "GET");
}

// POST/PATCH/DELETE ส่งข้อมูล JSON เช่น apiSend("/api/users", "POST", newUser)
export function apiSend<T>(
  path: string,
  method: "POST" | "PATCH" | "DELETE",
  body?: unknown,
): Promise<T> {
  return request<T>(path, method, body);
}
