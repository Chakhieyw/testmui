"use client";

// แผงซ้ายของหน้า Login: พื้นหลัง gradient + ชื่อบริษัท + สโลแกน + copyright
// เป็น UI นิ่ง ๆ ไม่มี state — แสดงเฉพาะจอกว้าง (md ขึ้นไป)
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";

export default function LoginBrandPanel() {
  return (
    // ครึ่งซ้ายของ grid — ซ่อนบนจอเล็กเพื่อโฟกัสที่ฟอร์ม
    <Box
      sx={{
        display: { xs: "none", md: "flex" },
        flexDirection: "column",
        justifyContent: "space-between", // ดัน 3 บล็อกไปบน-กลาง-ล่าง
        p: 6,
        color: "primary.contrastText",
        background: (t) =>
          `linear-gradient(135deg, ${t.palette.primary.dark} 0%, ${t.palette.primary.main} 55%, ${t.palette.secondary.main} 130%)`,
      }}
    >
      {/* ชื่อบริษัทมุมบน */}
      <Typography variant="h6" sx={{ fontWeight: 700 }}>
        Acme Inc.
      </Typography>

      {/* สโลแกนกลางแผง */}
      <Box>
        <Typography
          variant="h3"
          component="h2"
          sx={{ fontWeight: 700 }}
          gutterBottom
        >
          Welcome back
        </Typography>
        <Typography variant="body1" sx={{ opacity: 0.85, maxWidth: 420 }}>
          Sign in to manage your projects, track your progress and pick up
          right where you left off.
        </Typography>
      </Box>

      {/* copyright มุมล่าง */}
      <Typography variant="caption" sx={{ opacity: 0.7 }}>
        © 2026 Acme Inc. All rights reserved.
      </Typography>
    </Box>
  );
}
