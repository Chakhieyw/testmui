"use client";

// หน้า Profile (/profile) — ข้อมูลจริงจาก backend (GET /api/profile, ต้องล็อกอิน)
// ถ้าดึงไม่ได้ (backend ปิด/ยังไม่ล็อกอิน) จะแสดง Alert และใช้ข้อมูลตัวอย่างต่อ
import { useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import PageHeader from "../../components/PageHeader";
import ProfileCard from "../../components/ProfileCard";
import ProfileForm from "../../components/ProfileForm";
import ActivityPanel from "../../components/ActivityPanel";
import {
  profile as staticProfile,
  activity as staticActivity,
  type Profile,
  type Activity,
} from "../../data/profile";
import { apiGet } from "../../lib/api";

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile>(staticProfile);
  const [activity, setActivity] = useState<Activity[]>(staticActivity);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ดึง profile ของตัวเองจาก backend (endpoint ต้องล็อกอิน — helper ส่ง cookie ให้แล้ว)
  useEffect(() => {
    (async () => {
      try {
        const body = await apiGet<{ profile: Profile; activity: Activity[] }>(
          "/api/profile",
        );
        setProfile(body.profile);
        setActivity(body.activity);
        setError(null);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Cannot load your profile from the server.",
        );
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <Box sx={{ p: { xs: 2, sm: 3, lg: 4 } }}>
      <PageHeader
        title="Profile"
        subtitle="View and manage your personal information."
      />

      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {/* เตือนเมื่อใช้ข้อมูลตัวอย่าง (backend ปิด หรือยังไม่ได้ล็อกอิน) */}
      {error && !loading && (
        <Alert severity="warning" sx={{ mb: 2 }}>{error}</Alert>
      )}

      {/* การ์ดโปรไฟล์ซ้าย + ฟอร์ม/activity ขวา (จอเล็กเรียงซ้อนกัน) */}
      {!loading && (
        <Box
          sx={{
            display: "grid",
            gap: 2.5,
            gridTemplateColumns: { xs: "1fr", lg: "1fr 2fr" },
          }}
        >
          {/* ซ้าย: Avatar + ชื่อ + role + สถานะ */}
          <ProfileCard profile={profile} />

          {/* ขวา: ข้อมูลอ่านอย่างเดียว + ประวัติล่าสุด */}
          <Box sx={{ display: "grid", gap: 2.5 }}>
            <ProfileForm profile={profile} />
            <ActivityPanel items={activity} />
          </Box>
        </Box>
      )}
    </Box>
  );
}
