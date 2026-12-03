// Routes ด้าน profile และ orders
import { Router } from "express";
import { getProfileByEmail } from "../db/profile.js";
import { listOrders } from "../db/orders.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// ข้อมูลส่วนตัวของผู้ที่ล็อกอินอยู่ + ประวัติกิจกรรม — 🔒 ต้องล็อกอิน
router.get("/profile", requireAuth, async (req, res) => {
  try {
    const data = await getProfileByEmail(req.session.user.email);
    if (!data) return res.status(404).json({ error: "Profile not found." });
    res.json(data);
  } catch (err) {
    console.error("profile error:", err.message);
    res.status(500).json({ error: "Server error." });
  }
});

router.get("/orders", requireAuth, async (_req, res) => {
  try {
    res.json({ orders: await listOrders() });
  } catch (err) {
    console.error("orders error:", err.message);
    res.status(500).json({ error: "Server error." });
  }
});

export default router;
