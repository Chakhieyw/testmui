"use client";

// แผงข้อมูลส่วนตัวแบบ read-only — แสดงข้อมูลจาก data/profile.ts อย่างเดียว แก้ไขไม่ได้
// ทุกช่อง TextField ตั้ง readOnly เพื่อกันการพิมพ์ (ค่ายังเลือก/คัดลอกได้)
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import type { Profile } from "../data/profile";

type ProfileFormProps = {
  profile: Profile;
};

export default function ProfileForm({ profile }: ProfileFormProps) {
  return (
    <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
      {/* หัวแผง: หัวข้อ + หมายเหตุว่าอ่านอย่างเดียว */}
      <Box sx={{ mb: 2.5 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Account details
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Read-only — your account details cannot be edited here.
        </Typography>
      </Box>

      {/* ช่องแสดงข้อมูล — readOnly ทุกช่อง
          ใช้ value (controlled) ไม่ใช่ defaultValue เพื่อให้ค่าอัปเดตตาม props เสมอ
          (defaultValue ยึดค่าแรกตอน render แรก — ถ้าข้อมูลจาก API มาทีหลังจะไม่เปลี่ยน) */}
      <Stack spacing={2}>
        <TextField
          label="Full name"
          value={profile.name}
          fullWidth
          slotProps={{ input: { readOnly: true } }}
        />
        <TextField
          label="Email address"
          type="email"
          value={profile.email}
          fullWidth
          slotProps={{ input: { readOnly: true } }}
        />
        <TextField
          label="Phone number"
          value={profile.phone}
          fullWidth
          slotProps={{ input: { readOnly: true } }}
        />
        <TextField
          label="Bio"
          value={profile.bio}
          multiline
          rows={3}
          fullWidth
          slotProps={{ input: { readOnly: true } }}
        />
      </Stack>
    </Paper>
  );
}
