"use client";

// การ์ดสรุป 1 Role ของหน้า Roles: ไอคอนโล่ + ชื่อ role + จำนวนผู้ใช้ + สถานะ + คำอธิบาย
// หน้า role วน (map) เรียก component นี้ 1 ครั้งต่อ 1 role จาก app/data/roles.ts

import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ShieldRounded from "@mui/icons-material/ShieldRounded";
import StatusChip from "./StatusChip";
import type { Role } from "../data/roles";

type RoleCardProps = {
  role: Role;
};

export default function RoleCard({ role }: RoleCardProps) {
  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
      {/* แถวบน: กล่องไอคอนโล่ + ชื่อ/จำนวนผู้ใช้ + Chip สถานะ */}
      <Stack direction="row" spacing={1.5} sx={{ mb: 1.5, alignItems: "center" }}>
        {/* กล่องไอคอนพื้นสีหลัก */}
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: "primary.main",
            color: "primary.contrastText",
          }}
        >
          <ShieldRounded fontSize="small" />
        </Box>
        {/* ชื่อ role + จำนวนผู้ใช้ (ยืดเต็มพื้นที่ ดัน Chip ไปขวา) */}
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="body1" sx={{ fontWeight: 700 }}>
            {role.name}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {role.users} users
          </Typography>
        </Box>
        {/* สถานะ Active/Inactive */}
        <StatusChip status={role.status} />
      </Stack>
      {/* คำอธิบาย role */}
      <Typography variant="body2" color="text.secondary">
        {role.description}
      </Typography>
    </Paper>
  );
}
