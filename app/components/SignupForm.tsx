"use client";

// การ์ดฟอร์มสมัครสมาชิก: ชื่อ, อีเมล, รหัสผ่าน + ยืนยันรหัสผ่าน, ตรง terms, ปุ่ม Create account
// ใช้ PasswordInput ร่วมกับหน้า login แต่เรียก 2 ช่องด้วย name คนละช่อง
import { useState, type FormEvent } from "react";
import Link from "@mui/material/Link";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import PersonAddRounded from "@mui/icons-material/PersonAddRounded";
import { useRouter } from "next/navigation";
import PasswordInput from "./PasswordInput";
import { apiSend } from "../lib/api";

export default function SignupForm() {
  const [submitting, setSubmitting] = useState(false); // ระหว่างเรียก API
  const [agree, setAgree] = useState(false); // checkbox ยอมรับเงื่อนไข
  const [error, setError] = useState<string | null>(null); // ข้อความตรวจใน form
  const router = useRouter();

  // ยิง POST /api/register จริง — สำเร็จ backend สร้าง session ให้เลย
  // จึงเข้า /dashboard ได้ทันทีโดยไม่ต้องล็อกอินซ้ำ
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    // อ่านค่าจากช่องในฟอร์มตาม name ของแต่ละช่อง
    const data = new FormData(event.currentTarget);
    const password = String(data.get("password"));
    const confirmPassword = String(data.get("confirmPassword"));

    // ตรวจฝั่ง client ก่อน (backend ตรวจอีกชั้นเสมอ — ฝั่ง client เพื่อ UX)
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await apiSend("/api/register", "POST", {
        name: data.get("name"),
        email: data.get("email"),
        password,
      });
      router.push("/dashboard"); // สำเร็จ = ล็อกอินอยู่แล้ว เข้า dashboard เลย
    } catch (err) {
      // เช่น 409 อีเมลซ้ำ หรือ backend ปิด — helper จัดข้อความให้แล้ว
      setError(err instanceof Error ? err.message : "Sign up failed.");
      setSubmitting(false);
    }
  };

  return (
    <Card sx={{ width: "100%", maxWidth: 420, boxShadow: 4 }}>
      <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
        <Stack spacing={3}>
          {/* หัวการ์ด: ไอคอน + ชื่อ Create account + ลิงก์ไปหน้า login */}
          <Box sx={{ textAlign: "center" }}>
            <Box
              sx={{
                mx: "auto",
                mb: 2,
                width: 48,
                height: 48,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "primary.main",
                color: "primary.contrastText",
              }}
            >
              <PersonAddRounded />
            </Box>
            <Typography variant="h4" component="h1" gutterBottom>
              Create account
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Already have an account?{" "}
              <Link href="/" underline="hover" sx={{ fontWeight: 600 }}>
                Sign in
              </Link>
            </Typography>
          </Box>

          {/* ฟอร์มสมัคร */}
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Stack spacing={2}>
              {/* ข้อความตรวจฟอร์ม (เช่น รหัสผ่านไม่ตรง) */}
              {error && (
                <Typography variant="body2" color="error" sx={{ textAlign: "center" }}>
                  {error}
                </Typography>
              )}

              {/* ช่องชื่อเต็ม */}
              <TextField
                id="name"
                name="name"
                label="Full name"
                autoComplete="name"
                autoFocus
                fullWidth
                required
              />

              {/* ช่องอีเมล */}
              <TextField
                id="email"
                name="email"
                label="Email address"
                type="email"
                autoComplete="email"
                fullWidth
                required
              />

              {/* รหัสผ่าน 2 ช่อง — PasswordInput ตัวเดียวกับหน้า login แต่กำหนด name/label คนละแบบ */}
              <PasswordInput name="password" autoComplete="new-password" />
              <PasswordInput
                name="confirmPassword"
                label="Confirm password"
                autoComplete="new-password"
              />

              {/* checkbox ยอมรับเงื่อนไข — ต้องติ๊กก่อนถึงสมัครได้ */}
              <FormControlLabel
                control={
                  <Checkbox
                    checked={agree}
                    onChange={(e) => setAgree(e.target.checked)}
                    color="primary"
                    size="small"
                  />
                }
                label={
                  <Typography variant="body2">
                    I agree to the{" "}
                    <Link href="#" underline="hover">
                      Terms
                    </Link>{" "}
                    and{" "}
                    <Link href="#" underline="hover">
                      Privacy Policy
                    </Link>
                  </Typography>
                }
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                loading={submitting}
                disabled={!agree} // ยังไม่ติ๊กยอมรับ = กดไม่ได้
              >
                Create account
              </Button>
            </Stack>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
