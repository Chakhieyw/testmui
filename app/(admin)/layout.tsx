"use client";

// Layout ร่วมของทุกหน้า admin (route group (admin) ไม่กระทบ URL)
// มี Drawer ที่เปิดจากปุ่ม ☰ ใน Toolbar เท่านั้น — ทุกหน้าที่วางในโฟลเดอร์นี้ได้ sidebar+toolbar อัตโนมัติ
import { useState } from "react";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import Sidebar from "../components/Sidebar";
import AppToolbar from "../components/Toolbar";
import { AuthProvider } from "../components/AuthContext";

const SIDEBAR_WIDTH = 248;

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false); // สถานะเปิด/ปิด Drawer

  return (
    // AuthProvider โหลดตัวตน+สิทธิ์จาก backend ครั้งเดียว ให้ทุกหน้าใน (admin) ใช้ร่วมกัน
    <AuthProvider>
      <Box sx={{ display: "flex", minHeight: "100dvh" }}>
        {/* Sidebar (drawer toggled from the toolbar) */}
        <Drawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)} // กดปิด (คลิกนอก / กด Esc)
          ModalProps={{ keepMounted: true }} // เก็บ DOM ไว้เสมอ เพื่อ animation ตอนเปิด
          sx={{
            "& .MuiDrawer-paper": {
              width: SIDEBAR_WIDTH, // ความกว้างของ sidebar
              boxSizing: "border-box",
              borderRight: 1, // เส้นขอบขวาแบ่งกับเนื้อหา
              borderColor: "divider",
              bgcolor: "background.paper",
            },
          }}
        >
          {/* กดเมนูใน Sidebar แล้วปิด Drawer ตาม */}
          <Sidebar onNavigate={() => setDrawerOpen(false)} />
        </Drawer>

        {/* Main */}
        <Box sx={{ flexGrow: 1, minWidth: 0, bgcolor: "background.default" }}>
          {/* ปุ่ม ☰ ใน Toolbar ส่งมาเปิด Drawer */}
          <AppToolbar onMenuClick={() => setDrawerOpen(true)} />
          {children} {/* เนื้อหาของแต่ละหน้า */}
        </Box>
      </Box>
    </AuthProvider>
  );
}
