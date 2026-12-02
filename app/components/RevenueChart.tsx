"use client";

// กราฟแท่งรายได้รายเดือน — วาดด้วย Box ล้วน ๆ ไม่ใช้ chart library
// ความสูงของแท่ง = value (%) ของแต่ละเดือน, เดือนล่าสุดถูกไฮไลต์สีเข้ม

import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import MoreVertRounded from "@mui/icons-material/MoreVertRounded";
import type { RevenuePoint } from "../data/dashboard";

type RevenueChartProps = {
  data: RevenuePoint[];
};

export default function RevenueChart({ data }: RevenueChartProps) {
  // เดือนสุดท้ายในข้อมูล = เดือนปัจจุบัน ใช้ไฮไลต์แท่งสุดท้าย
  const lastMonth = data[data.length - 1]?.month;

  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          mb: 2,
        }}
      >
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Revenue overview
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Monthly revenue for the last 12 months
          </Typography>
        </Box>
        <IconButton size="small" aria-label="Chart options">
          <MoreVertRounded fontSize="small" />
        </IconButton>
      </Box>

      {/* Bar chart built from plain boxes, no chart library */}
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-end",
          gap: { xs: 0.75, sm: 1.5 },
          height: 220,
        }}
      >
        {data.map((d) => {
          const isLast = d.month === lastMonth;
          return (
            <Box
              key={d.month}
              sx={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                height: "100%",
              }}
            >
              <Box
                sx={{
                  width: "100%",
                  maxWidth: 40,
                  flexGrow: 1,
                  display: "flex",
                  alignItems: "flex-end",
                }}
              >
                <Box
                  sx={{
                    width: "100%",
                    height: `${d.value}%`,
                    borderRadius: "8px 8px 4px 4px",
                    bgcolor: isLast ? "primary.main" : "primary.light",
                    opacity: isLast ? 1 : 0.55,
                    transition: "opacity 0.2s",
                    "&:hover": { opacity: 1 },
                  }}
                />
              </Box>
              <Typography
                variant="caption"
                sx={{
                  mt: 0.75,
                  color: isLast ? "text.primary" : "text.secondary",
                  fontWeight: isLast ? 600 : 400,
                }}
              >
                {d.month}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </Paper>
  );
}
