"use client";

// AuthContext — เก็บ "ใครล็อกอินอยู่" และ "มีสิทธิ์อะไร" ให้ทุก component ใช้ร่วมกัน
// โหลดครั้งเดียวตอนเปิด (admin)/layout แล้วแจกผ่าน useAuth() — ไม่ต้อง fetch ซ้ำในแต่ละหน้า
// สิทธิ์ (permissions) มาจาก backend ซึ่งอ่านจากตาราง roles เช่น ["Dashboard","Users"]
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { apiGet } from "../lib/api";

type Me = { name: string; email: string; role: string };

type AuthState = {
  me: Me | null; // null = ยังไม่ได้ล็อกอิน (หรือ backend ปิด)
  loading: boolean; // กำลังตรวจ session อยู่ไหม (หน้ารอสถานะนี้ก่อนแสดงผล)
  permissions: string[]; // สิทธิ์ของ role ปัจจุบัน เช่น ["Dashboard"]
  hasPermission: (permission: string) => boolean; // เช็คสั้น ๆ: hasPermission("Users")
};

const AuthContext = createContext<AuthState>({
  me: null,
  loading: true,
  permissions: [],
  hasPermission: () => false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const [permissions, setPermissions] = useState<string[]>([]);

  useEffect(() => {
    (async () => {
      try {
        // ถามตัวตนก่อน ถ้า 401 (ยังไม่ล็อกอิน) ก็หยุดที่ Guest
        const meBody = await apiGet<{ user: Me }>("/api/me");
        setMe(meBody.user);

        // ได้ตัวตนแล้วค่อยถามสิทธิ์ของ role นั้น
        const permBody = await apiGet<{ permissions: string[] }>(
          "/api/permissions",
        );
        setPermissions(permBody.permissions);
      } catch {
        setMe(null);
        setPermissions([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Route guard: ตรวจเสร็จแล้วยังไม่ล็อกอิน → โยนกลับหน้า login
  // (หน้าทั้งหมดใน (admin) ครอบด้วย AuthProvider ตัวนี้จึงครอบคลุมทุกหน้า)
  useEffect(() => {
    if (!loading && !me) {
      router.replace("/"); // replace = ไม่เก็บหน้า admin ไว้ใน history กันย้อนกลับเข้ามาใหม่
    }
  }, [loading, me, router]);

  const hasPermission = (permission: string) => permissions.includes(permission);

  return (
    <AuthContext.Provider value={{ me, loading, permissions, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
}

// hook ที่ component ทุกตัวเรียกใช้: const { me, hasPermission } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
