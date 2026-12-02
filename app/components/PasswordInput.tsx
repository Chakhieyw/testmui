"use client";

// ช่องกรอกรหัสผ่านพร้อมปุ่มตา/ปิดตา (แสดง-ซ่อนรหัส)
// จัด state showPassword เอง หน้าอื่นจึงเอาไปใช้ได้เลยโดยไม่ต้องคิดเรื่อง toggle
import { useState } from "react";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

type PasswordInputProps = {
  autoFocus?: boolean; // โฟกัสอัตโนมัติไหม (เช่นตอนกรอกอีเมลแล้ว Tab มา)
};

export default function PasswordInput({ autoFocus = false }: PasswordInputProps) {
  // false = แสดงเป็น ●●●● (mode password), true = แสดงข้อความจริง
  const [showPassword, setShowPassword] = useState(false);

  return (
    <TextField
      id="password"
      name="password"
      label="Password"
      type={showPassword ? "text" : "password"} // สลับชนิดช่องตามปุ่ม
      autoComplete="current-password"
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
