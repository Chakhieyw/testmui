"use client";

// การ์ดโปรไฟล์: Avatar ใหญ่ + ชื่อ/อีเมล/role + สถานะ + วันที่เริ่มใช้งาน
// รับข้อมูลทาง props (profile) จาก app/data/profile.ts
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import StatusChip from "./StatusChip";
import type { Profile } from "../data/profile";

type ProfileCardProps = {
  profile: Profile;
};

export default function ProfileCard({ profile }: ProfileCardProps) {
  return (
    <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
      <Stack spacing={2.5} sx={{ alignItems: "center", textAlign: "center" }}>
        {/* Avatar อักษรแรกของชื่อ, ใหญ่กว่า Avatar ในตาราง */}
        <Avatar
          sx={{ width: 84, height: 84, fontSize: 32, bgcolor: "primary.main" }}
        >
          {profile.name.charAt(0)}
        </Avatar>

        {/* ชื่อ + อีเมล */}
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {profile.name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {profile.email}
          </Typography>
        </Box>

        {/* role + สถานะ */}
        <Stack direction="row" spacing={1}>
          <Chip label={profile.role} size="small" color="primary" variant="outlined" />
          <StatusChip status={profile.status} />
        </Stack>

        {/* คำโปรย */}
        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 280 }}>
          {profile.bio}
        </Typography>

        {/* เข้าร่วมเมื่อไหร่ */}
        <Typography variant="caption" color="text.secondary">
          Member since {profile.joined}
        </Typography>
      </Stack>
    </Paper>
  );
}
