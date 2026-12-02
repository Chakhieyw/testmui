"use client";

// Dialog สำหรับเพิ่มผู้ใช้ใหม่: ชื่อ, อีเมล, role
// ตรวจว่าอีเมลไม่ซ้ำกับที่มีอยู่ (existingEmails) แล้วส่งผู้ใช้ใหม่กลับไปที่หน้าผ่าน onAdd
import { useState, type FormEvent } from "react";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import type { UserRow } from "../data/roles";

type AddUserDialogProps = {
  open: boolean;
  onClose: () => void;
  onAdd: (user: Omit<UserRow, "status">) => Promise<void>; // ยิง POST จริง (throw ถ้าพลาด)
  existingEmails: string[]; // รายชื่ออีเมลที่มีอยู่ ใช้กันอีเมลซ้ำ
};

const ROLE_OPTIONS = ["Admin", "Editor", "Viewer", "Support"];

export default function AddUserDialog({
  open,
  onClose,
  onAdd,
  existingEmails,
}: AddUserDialogProps) {
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false); // ระหว่างยิง POST ไป backend

  // ปิด dialog + เคลียร์ error (ค่าในช่องเคลียร์ด้วย reset ตอน submit)
  const handleClose = () => {
    setError(null);
    onClose();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name")).trim();
    const email = String(data.get("email")).trim().toLowerCase();
    const role = String(data.get("role"));

    // ตรวจอีเมลซ้ำก่อนฝั่ง client (backend ตรวจซ้ำอีกชั้นด้วย UNIQUE)
    if (existingEmails.some((e) => e.toLowerCase() === email)) {
      setError("This email is already in use.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      // onAdd จะ throw พร้อมข้อความจาก backend ถ้า API ปฏิเสธ (เช่น 409 อีเมลซ้ำ)
      await onAdd({ name, email, role });
      setError(null);
      onClose();
      (event.currentTarget as HTMLFormElement).reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      {/* ฟอร์มครอบทั้ง dialog — ปุ่ม Add ชนิด submit กด Enter ก็ได้ */}
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <DialogTitle>Add user</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 0.5 }}>
            {error && (
              <Typography variant="body2" color="error">
                {error}
              </Typography>
            )}
            <TextField
              name="name"
              label="Full name"
              autoComplete="off"
              autoFocus
              required
              fullWidth
            />
            <TextField
              name="email"
              label="Email address"
              type="email"
              autoComplete="off"
              required
              fullWidth
            />
            {/* เลือก role จากรายการที่กำหนด */}
            <TextField name="role" label="Role" defaultValue="Viewer" select fullWidth>
              {ROLE_OPTIONS.map((role) => (
                <MenuItem key={role} value={role}>
                  {role}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" loading={saving}>
            Add user
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
