"use client";

// หน้าสมัครสมาชิก (/signup) — ประกอบจากแพนเดียวกับหน้า login:
// แผง brand ซ้าย (ใช้ LoginBrandPanel ร่วมกัน) + การ์ด SignupForm ขวา
import Box from "@mui/material/Box";
import LoginBrandPanel from "../components/LoginBrandPanel";
import SignupForm from "../components/SignupForm";

export default function SignupPage() {
  return (
    // grid 2 คอลัมน์เหมือนหน้า login — brand 1 : ฟอร์ม 1.1, จอเล็กเหลือคอลัมน์เดียว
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
        <SignupForm />
      </Box>
    </Box>
  );
}
