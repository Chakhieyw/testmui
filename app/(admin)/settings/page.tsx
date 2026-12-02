"use client";

// หน้า Account Settings (/settings) — ประกอบจาก 3 แผง: รหัสผ่าน, การแจ้งเตือน, danger zone
// layout: จอเล็กเรียงแนวตั้ง, จอกว้างแบ่ง 2 คอลัมน์ (รหัสผ่านซ้าย / ที่เหลือขวา)
import Box from "@mui/material/Box";
import PageHeader from "../../components/PageHeader";
import PasswordPanel from "../../components/PasswordPanel";
import NotificationsPanel from "../../components/NotificationsPanel";
import DangerZonePanel from "../../components/DangerZonePanel";
import { notificationOptions } from "../../data/account";

export default function SettingsPage() {
  return (
    <Box sx={{ p: { xs: 2, sm: 3, lg: 4 } }}>
      <PageHeader
        title="Account settings"
        subtitle="Manage your password, notifications and account actions."
      />

      <Box
        sx={{
          display: "grid",
          gap: 2.5,
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
        }}
      >
        {/* ซ้าย: เปลี่ยนรหัสผ่าน */}
        <PasswordPanel />

        {/* ขวา: การแจ้งเตือน + danger zone เรียงแนวตั้ง */}
        <Box sx={{ display: "grid", gap: 2.5 }}>
          <NotificationsPanel options={notificationOptions} />
          <DangerZonePanel />
        </Box>
      </Box>
    </Box>
  );
}
