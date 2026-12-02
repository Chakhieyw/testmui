"use client";

// แถบด้านบน (AppBar + MUI Toolbar): ปุ่ม ☰ เปิด Drawer, ช่องค้นหา, กระดิ่งแจ้งเตือน, เมนูโปรไฟล์
// onMenuClick = callback ที่ layout ส่งเข้ามาเพื่อสั่งเปิด Drawer ฝั่งซ้าย
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiGet, apiSend } from "../lib/api";

// รูปข้อมูลตัวเองที่ได้จาก GET /api/me
type MeUser = { name: string; email: string; role: string }; // hook ของ App Router — ต้องเรียกเป็นฟังก์ชัน ห้าม import object ตรง ๆ
import AppBar from "@mui/material/AppBar";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Typography from "@mui/material/Typography";
import Toolbar from "@mui/material/Toolbar";
import Tooltip from "@mui/material/Tooltip";
import MenuRounded from "@mui/icons-material/MenuRounded";
import NotificationsNoneRounded from "@mui/icons-material/NotificationsNoneRounded";
type AppToolbarProps = {
  onMenuClick?: () => void;
};

export default function AppToolbar({ onMenuClick }: AppToolbarProps) {
  const router = useRouter(); // ใช้สำหรับ router.push ในเมนูโปรไฟล์
  // ตำแหน่งจุดเปิดเมนูโปรไฟล์ (null = เมนูปิดอยู่)
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  // ผู้ใช้ที่ล็อกอินอยู่ (จาก /api/me) — null = ยังไม่ได้ล็อกอิน
  const [me, setMe] = useState<MeUser | null>(null);

  // ถาม backend ว่าใครล็อกอินอยู่ — helper ส่ง session cookie ให้แล้ว, 401 = ยังไม่ล็อกอิน
  useEffect(() => {
    (async () => {
      try {
        const body = await apiGet<{ user: MeUser }>("/api/me");
        setMe(body.user);
      } catch {
        setMe(null); // ยังไม่ล็อกอิน / backend ปิด — แสดงเป็น Guest
      }
    })();
  }, []);

  // ล็อกเอาต์: ทำลาย session ฝั่ง server แล้วกลับหน้า login
  const handleSignOut = async () => {
    try {
      await apiSend("/api/logout", "POST");
    } finally {
      router.push("/");
    }
  };

  // อักษรแรกของชื่อใน Avatar — ยังไม่ล็อกอินแสดง G (Guest)
  const initial = me ? me.name.charAt(0).toUpperCase() : "G";

  return (
    <AppBar
      position="static" // ติดอยู่กับที่ ไม่ลอยเหนือเนื้อหา
      color="transparent" // ไม่ใช้สีพื้น AppBar ด้าน
      elevation={0} // ไม่มีเงา ใช้เส้นขอบล่างแทน
      sx={{
        borderBottom: 1, // เส้นแบ่งระหว่าง Toolbar กับเนื้อหา
        borderColor: "divider",
        bgcolor: "background.paper",
      }}
    >
      <Toolbar sx={{ gap: 1.5 }}>
        {/* ปุ่ม ☰ — กดเพื่อเปิด Drawer (Sidebar) */}
        <IconButton onClick={onMenuClick} aria-label="Toggle navigation">
          <MenuRounded />
        </IconButton>
        {/* ตัวคั่นที่ยืดหยุ่น ดันของฝั่งขวาไปชนขอบ */}
        <Box sx={{ flexGrow: 1 }} />
        {/* กระดิ่งแจ้งเตือน (ยังไม่ผูกการทำงาน) */}
        <Tooltip title="Notifications">
          <IconButton aria-label="Notifications">
            <NotificationsNoneRounded />
          </IconButton>
        </Tooltip>
        {/* รูปโปรไฟล์ — กดเพื่อเปิดเมนู (เก็บ element ที่กดเป็น anchorEl) */}
        <IconButton
          onClick={(e) => setAnchorEl(e.currentTarget)}
          aria-label="Account menu"
        >
          <Avatar sx={{ width: 34, height: 34, bgcolor: "secondary.main" }}>
            {initial}
          </Avatar>
        </IconButton>
        {/* เมนูโปรไฟล์: เปิดเมื่อ anchorEl ไม่เป็น null, ปิดโดยเซ็ตเป็น null */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "right" }}
        >
          {/* แถวข้อมูลตัวเอง อ่านอย่างเดียว (กดแล้วปิดเมนู) */}
          <Box sx={{ px: 2, py: 1, minWidth: 200 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {me ? me.name : "Guest"}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {me ? `${me.email} · ${me.role}` : "Not signed in"}
            </Typography>
          </Box>
          <Divider />
          <MenuItem onClick={() => router.push("/profile")}>Profile</MenuItem>
          <MenuItem onClick={() => router.push("/settings")}>
            Account settings
          </MenuItem>
          <MenuItem onClick={handleSignOut}>Sign out</MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
}
