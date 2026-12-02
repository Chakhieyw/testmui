"use client";

// ช่องกรอกรหัสผ่านพร้อมปุ่มตา/ปิดตา (แสดง-ซ่อนรหัส)
// จัด state showPassword เอง หน้าอื่นจึงเอาไปใช้ได้เลยโดยไม่ต้องคิดเรื่อง toggle
// รับ props เพิ่มได้ (name/label/id) เพื่อใช้ซ้ำได้หลายจุด เช่นหน้า signup ที่มีช่อง 2 ช่อง
import { useState } from "react";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

type PasswordInputProps = {
  name?: string; // ชื่อช่อง ใช้ตอนอ่านค่าจาก FormData (default "password")
  label?: string;
  id?: string;
  autoComplete?: string;
  autoFocus?: boolean; // โฟกัสอัตโนมัติไหม
};

export default function PasswordInput({
  name = "password",
  label = "Password",
  id,
  autoComplete = "current-password",
  autoFocus = false,
}: PasswordInputProps) {
  // false = แสดงเป็น ●●●● (mode password), true = แสดงข้อความจริง
  const [showPassword, setShowPassword] = useState(false);

  return (
    <TextField
      id={id ?? name}
      name={name}
      label={label}
      type={showPassword ? "text" : "password"} // สลับชนิดช่องตามปุ่ม
      autoComplete={autoComplete}
      autoFocus={autoFocus}
      fullWidth
      required
      slotProps={{
        input: {
          // ปุ่มไอคอนตาวางท้ายช่อง
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                aria-label={showPassword ? "Hide password" : "Show password"}
                edge="end"
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
}
