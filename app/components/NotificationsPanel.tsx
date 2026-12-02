"use client";

// แผงตั้งค่าการแจ้งเตือน: Switch เปิด/ปิดต่อรายการ จาก app/data/account.ts
// จัด state เอง (useState ตัว object ที่ copy จาก props) เพราะตัวเลือกเปลี่ยนได้ในหน้า
import { useState } from "react";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";
import NotificationsNoneRounded from "@mui/icons-material/NotificationsNoneRounded";
import type { NotificationOption } from "../data/account";

type NotificationsPanelProps = {
  options: NotificationOption[];
};

export default function NotificationsPanel({ options }: NotificationsPanelProps) {
  // copy ตัวเลือกมาเป็น state — สลับ switch แล้ว UI เปลี่ยนทันที (ยังไม่เรียก API)
  const [prefs, setPrefs] = useState(options);

  const handleToggle = (id: string) => {
    setPrefs((current) =>
      current.map((pref) =>
        pref.id === id ? { ...pref, enabled: !pref.enabled } : pref,
      ),
    );
  };

  return (
    <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
      {/* หัวแผง */}
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 0.5 }}>
        <NotificationsNoneRounded fontSize="small" color="action" />
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Notifications
        </Typography>
      </Stack>
      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1.5 }}>
        Choose what you want to be notified about.
      </Typography>

      {/* รายการตัวเลือก 1 แถวต่อ 1 ตัวเลือก */}
      <Stack spacing={0.5}>
        {prefs.map((pref) => (
          <Box
            key={pref.id}
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 2,
              py: 1,
            }}
          >
            {/* ข้อความซ้าย: ชื่อ + คำอธิบาย */}
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {pref.label}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {pref.description}
              </Typography>
            </Box>
            {/* Switch ขวา — สลับแล้วอัปเดต state */}
            <Switch
              checked={pref.enabled}
              onChange={() => handleToggle(pref.id)}
              edge="end"
            />
          </Box>
        ))}
      </Stack>
    </Paper>
  );
}
