"use client";

// หน้า Profile (/profile) — ประกอบจาก components + data (เหมือนหน้า dashboard/role/user)
// layout: ซ้ายการ์ดโปรไฟล์ (ยาว 1 ส่วน), ขวาฟอร์ม + activity (ยาว 2 ส่วน)
import Box from "@mui/material/Box";
import PageHeader from "../../components/PageHeader";
import ProfileCard from "../../components/ProfileCard";
import ProfileForm from "../../components/ProfileForm";
import ActivityPanel from "../../components/ActivityPanel";
import { profile, activity } from "../../data/profile";

export default function ProfilePage() {
  return (
    <Box sx={{ p: { xs: 2, sm: 3, lg: 4 } }}>
      <PageHeader
        title="Profile"
        subtitle="View and manage your personal information."
      />

      {/* การ์ดโปรไฟล์ซ้าย + ฟอร์ม/activity ขวา (จอเล็กเรียงซ้อนกัน) */}
      <Box
        sx={{
          display: "grid",
          gap: 2.5,
          gridTemplateColumns: { xs: "1fr", lg: "1fr 2fr" },
        }}
      >
        {/* ซ้าย: Avatar + ชื่อ + role + ปุ่มแก้ไข */}
        <ProfileCard profile={profile} />

        {/* ขวา: ฟอร์มข้อมูล + ประวัติล่าสุด (เรียงแนวตั้ง) */}
        <Box
          sx={{
            display: "grid",
            gap: 2.5,
            gridTemplateRows: "auto auto",
          }}
        >
          <ProfileForm profile={profile} />
          <ActivityPanel items={activity} />
        </Box>
      </Box>
    </Box>
  );
}
