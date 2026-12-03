// Middleware ด้านสิทธิ์ — ใช้ครอบ route ส่วนตัว
import { getPermissionsByRole } from "../db/profile.js";

// กัน route ส่วนตัว — ไม่ล็อกอินแล้วตอบ 401
export function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ error: "Please sign in first." });
  }
  next();
}

// ตรวจสิทธิ์ — ต้องล็อกอิน "และ" role ของผู้ใช้มี permission นั้น
// requirePermission("Users") = role ต้องมี permission "Users" (ดูในตาราง roles)
export function requirePermission(permission) {
  return async (req, res, next) => {
    if (!req.session.user) {
      return res.status(401).json({ error: "Please sign in first." });
    }
    try {
      const permissions = await getPermissionsByRole(req.session.user.role);
      if (!permissions.includes(permission)) {
        return res
          .status(403)
          .json({ error: `Your role (${req.session.user.role}) lacks "${permission}" permission.` });
      }
      next();
    } catch (err) {
      console.error("permission error:", err.message);
      res.status(500).json({ error: "Server error." });
    }
  };
}
