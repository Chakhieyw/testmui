"use client";

// แผงเปลี่ยนรหัสผ่าน: รหัสเดิม + รหัสใหม่ + ยืนยันรหัสใหม่
// ใช้ PasswordInput ตัวเดียวกับหน้า login/signup (กำหนด name/label คนละช่อง)
// UI only — ตรวจว่ารหัสใหม่ 2 ช่องตรงกัน แล้วจำลองบันทึก ยังไม่เรียก API
import { useState, type FormEvent } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import LockRounded from "@mui/icons-material/LockRounded";
import PasswordInput from "./PasswordInput";

export default function PasswordPanel() {
  const [saving, setSaving] = useState(false); // ระหว่างจำลองบันทึก
  const [error, setError] = useState<string | null>(null); // ข้อความตรวจฟอร์ม
  const [saved, setSaved] = useState(false); // เอาไว้โชว์ว่าบันทึกสำเร็จแล้ว

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSaved(false);

    // อ่านค่าจากฟอร์มตาม name ของแต่ละช่อง
    const data = new FormData(event.currentTarget);
    const newPassword = String(data.get("newPassword"));
    const confirmPassword = String(data.get("confirmPassword"));

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    // UI only: จำลองการเปลี่ยนรหัสผ่าน — จริง ๆ จะยิง PATCH /api/password ที่นี่
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
      (event.currentTarget as HTMLFormElement).reset(); // เคลียร์ช่องทั้งหมด
    }, 800);
  };

  return (
    <Paper
      component="form"
      variant="outlined"
      sx={{ p: 3, borderRadius: 3 }}
      onSubmit={handleSubmit}
    >
      {/* หัวแผง */}
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 0.5 }}>
        <LockRounded fontSize="small" color="action" />
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Change password
        </Typography>
      </Stack>
      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 2.5 }}>
        Use at least 8 characters with a mix of letters, numbers and symbols.
      </Typography>

      <Stack spacing={2}>
        {/* ข้อความตรวจฟอร์ม / แจ้งสำเร็จ */}
        {error && (
          <Typography variant="body2" color="error">
            {error}
          </Typography>
        )}
        {saved && !error && (
          <Typography variant="body2" color="success.main">
            Password updated successfully.
          </Typography>
        )}

        {/* รหัสผ่าน 3 ช่อง — PasswordInput ตัวเดียวกัน กำหนด name/label คนละแบบ */}
        <PasswordInput name="currentPassword" label="Current password" />
        <PasswordInput name="newPassword" label="New password" autoComplete="new-password" />
        <PasswordInput
          name="confirmPassword"
          label="Confirm new password"
          autoComplete="new-password"
        />
      </Stack>

      {/* ปุ่มบันทึกชิดขวา */}
      <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2.5 }}>
        <Button type="submit" variant="contained" loading={saving}>
          Update password
        </Button>
      </Box>
    </Paper>
  );
}
