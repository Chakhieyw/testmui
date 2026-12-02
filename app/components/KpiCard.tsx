"use client";

// การ์ดตัวเลข KPI ของหน้า Dashboard (1 ใบ = 1 ตัวชี้วัด)
// รับข้อมูลทาง props (kpi) จาก app/data/dashboard.tsx — รู้จักแค่ข้อมูล ไม่รู้จักหน้า

import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import ArrowUpwardRounded from "@mui/icons-material/ArrowUpwardRounded";
import ArrowDownwardRounded from "@mui/icons-material/ArrowDownwardRounded";
import type { Kpi } from "../data/dashboard";

type KpiCardProps = {
  kpi: Kpi;
};

export default function KpiCard({ kpi }: KpiCardProps) {
  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
      {/* แถวบน: ชื่อ+ตัวเลข KPI (ซ้าย) กับกล่องไอคอน (ขวา) */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <Box>
          {/* ชื่อตัวชี้วัด เช่น Total Revenue */}
          <Typography variant="body2" color="text.secondary">
            {kpi.label}
          </Typography>
          {/* ตัวเลขหลัก เช่น $54,320 */}
          <Typography variant="h5" component="p" sx={{ fontWeight: 700, mt: 0.5 }}>
            {kpi.value}
          </Typography>
        </Box>
        {/* กล่องไอคอน: พื้นหลังสีตัวชี้วัดแบบโปร่ง (14 หลังสี = alpha hex) */}
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: `${kpi.color}14`,
            color: kpi.color,
          }}
        >
          {kpi.icon}
        </Box>
      </Box>

      {/* แถวล่าง: ลูกศร + การเปลี่ยนแปลงเทียบเดือนก่อน */}
      <Box sx={{ mt: 1.5, display: "flex", alignItems: "center", gap: 0.5 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.25,
            fontSize: 13,
            fontWeight: 600,
            color: kpi.up ? "success.main" : "error.main", // ขึ้น=เขียว ลง=แดง
          }}
        >
          {/* เลือกลูกศรตามทิศทาง */}
          {kpi.up ? (
            <ArrowUpwardRounded fontSize="inherit" />
          ) : (
            <ArrowDownwardRounded fontSize="inherit" />
          )}
          {kpi.change}
        </Box>
        <Typography variant="caption" color="text.secondary">
          vs last month
        </Typography>
      </Box>
    </Paper>
  );
}
