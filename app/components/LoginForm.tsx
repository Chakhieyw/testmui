"use client";

// การ์ดฟอร์ม Sign in: ปุ่ม Google, ช่องอีเมล+รหัสผ่าน, remember me, ปุ่ม submit, ข้อความเงื่อนไข
// ส่วนแพนพื้นหลัง gradient แยกอยู่ที่ LoginBrandPanel
import { useState, type FormEvent } from "react";
import Link from "@mui/material/Link";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import LockOutlined from "@mui/icons-material/LockOutlined";
import Google from "@mui/icons-material/Google";
import { useRouter } from "next/navigation";
import PasswordInput from "./PasswordInput";
import Alert from "@mui/material/Alert";

export default function LoginForm() {
  const [rememberMe, setRememberMe] = useState(true); // สถานะ checkbox
  const [submitting, setSubmitting] = useState(false); // ระหว่างเรียก API
  const [error, setError] = useState<string | null>(null); // ข้อความ error จาก backend
  const router = useRouter();

  // ยิง API จริงที่ backend Express (localhost:4000) — สำเร็จไปหน้า dashboard, พลาดแสดง Alert
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    // อ่านค่าจากช่องในฟอร์มตาม name
    const data = new FormData(event.currentTarget);

    try {
      const res = await fetch("http://localhost:4000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.get("email"),
          password: data.get("password"),
        }),
      });

      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error ?? "Sign in failed.");
      }

      // สำเร็จ → ไปหน้า dashboard
      router.push("/dashboard");
    } catch (err) {
      // "Failed to fetch" = เรียกไม่ถึง server (backend ปิด) แสดงข้อความเข้าใจง่าย
      setError(
        err instanceof Error && err.message !== "Failed to fetch"
          ? err.message
          : "Cannot reach the server. Is the backend running?",
      );
      setSubmitting(false);
    }
  };

  return (
    <Card sx={{ width: "100%", maxWidth: 420, boxShadow: 4 }}>
      <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
        <Stack spacing={3}>
          {/* หัวการ์ด: ไอคอนกุญแจ + ชื่อ Sign in + ลิงก์สมัครสมาชิก */}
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
              <LockOutlined />
            </Box>
            <Typography variant="h4" component="h1" gutterBottom>
              Sign in
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Don&apos;t have an account?{" "}
              <Link href="/signup" underline="hover" sx={{ fontWeight: 600 }}>
                Sign up
              </Link>
            </Typography>
          </Box>

          {/* ล็อกอินผ่าน Google (ยังไม่ผูกการทำงาน) */}
          <Button
            fullWidth
            variant="outlined"
            startIcon={<Google />}
            disabled={submitting}
          >
            Continue with Google
          </Button>

          {/* เส้นแบ่งกลางคำว่า "or sign in with email" */}
          <Divider>
            <Typography variant="caption" color="text.secondary">
              or sign in with email
            </Typography>
          </Divider>

          {/* ฟอร์มอีเมล + รหัสผ่าน */}
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Stack spacing={2}>
              {/* Alert error จาก backend — แสดงเมื่อรหัสผ่านผิดหรือ backend เข้าไม่ถึง */}
              {error && <Alert severity="error">{error}</Alert>}

              <TextField
                id="email"
                name="email"
                label="Email address"
                type="email"
                autoComplete="email"
                autoFocus // โฟกัสช่องอีเมลทันทีเมื่อเปิดหน้า
                fullWidth
                required
              />
              {/* ช่องรหัสผ่าน + ปุ่มตา อยู่ใน component ย่อย */}
              <PasswordInput />

              {/* Remember me กับ Forgot password วางคนละฝั่ง */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      color="primary"
                      size="small"
                    />
                  }
                  label="Remember me"
                />
                <Link href="#" underline="hover" variant="body2">
                  Forgot password?
                </Link>
              </Box>

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                loading={submitting}
                // หมุนตอนกำลัง submit
              >
                Sign in
              </Button>
            </Stack>
          </Box>

          {/* เงื่อนไขการใช้งานท้ายการ์ด */}
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ textAlign: "center" }}
          >
            By continuing you agree to our{" "}
            <Link href="#" underline="hover">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="#" underline="hover">
              Privacy Policy
            </Link>
            .
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}
