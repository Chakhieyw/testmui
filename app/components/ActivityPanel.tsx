"use client";

// แผงประวัติการทำงานล่าสุด (activity log) — รายการเก่าใหม่ตามลำดับใน data
// รับข้อมูลทาง props (items) จาก app/data/profile.ts
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import HistoryRounded from "@mui/icons-material/HistoryRounded";
import type { Activity } from "../data/profile";

type ActivityPanelProps = {
  items: Activity[];
};

export default function ActivityPanel({ items }: ActivityPanelProps) {
  return (
    <Paper variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
      {/* หัวแผง: ชื่อหัวข้อ + Chip นับจำนวนรายการ */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 1.5,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Recent activity
        </Typography>
        <Chip
          icon={<HistoryRounded fontSize="small" />}
          label={`${items.length} events`}
          size="small"
          variant="outlined"
        />
      </Box>

      {/* รายการ 1 แถวต่อ 1 เหตุการณ์ เว้นด้วยเส้น Divider บาง ๆ */}
      <Stack spacing={0}>
        {items.map((item, index) => (
          <Box key={item.id}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                py: 1.25,
                gap: 1.5,
              }}
            >
              {/* สิ่งที่ทำ */}
              <Typography variant="body2">{item.action}</Typography>
              {/* เวลา — หดไม่ให้ขึ้นบรรทัดใหม่ */}
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ whiteSpace: "nowrap" }}
              >
                {item.date}
              </Typography>
            </Box>
            {/* เส้นคั่นระหว่างรายการ (รายการสุดท้ายไม่ต้องมี) */}
            {index < items.length - 1 && <Divider />}
          </Box>
        ))}
      </Stack>
    </Paper>
  );
}
