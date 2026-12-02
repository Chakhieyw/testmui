"use client";

// หน้า Login (/) — ประกอบจาก 2 แพน: แผง brand ซ้าย + ฟอร์ม sign in ขวา
// logic ทั้งหมดอยู่ใน LoginForm / PasswordInput หน้านี้เหลือแค่จัด layout
import Box from "@mui/material/Box";
import LoginBrandPanel from "./components/LoginBrandPanel";
import LoginForm from "./components/LoginForm";

export default function LoginPage() {
  return (
    // grid 2 คอลัมน์บนจอกว้าง (brand 1 : ฟอร์ม 1.1) และคอลัมน์เดียวบนจอเล็ก
    <Box
      sx={{
        minHeight: "100dvh",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "1fr 1.1fr" },
      }}
    >
      {/* แผงซ้าย: gradient + สโลแกน (ซ่อนบนจอเล็ก) */}
      <LoginBrandPanel />

      {/* แผงขวา: จัดฟอร์มให้อยู่กลาง */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: { xs: 3, sm: 6 },
        }}
      >
        <LoginForm />
      </Box>
    </Box>
  );
}
