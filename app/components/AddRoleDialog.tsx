"use client";

// Dialog สำหรับเพิ่ม role ใหม่: ชื่อ, คำอธิบาย, เลือก permission ด้วย checkbox, สถานะ
// ส่ง role ใหม่กลับไปที่หน้าผ่าน onAdd — การ์ดและตารางจะอัปเดตทันที
import { useState, type FormEvent } from "react";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import type { Role } from "../data/roles";

type AddRoleDialogProps = {
  open: boolean;
  onClose: () => void;
  onAdd: (role: Role) => Promise<void>; // ยิง POST จริง (throw ถ้า backend ปฏิเสธ)
  nextId: string; // รหัสของ role ใหม่ เช่น "#ROLE-005" (หน้าคำนวณให้)
};

// permission ที่เลือกได้ (ตรงกับใน seed data)
const PERMISSION_OPTIONS = ["Dashboard", "Users", "Orders", "Products", "Settings", "Roles"];

export default function AddRoleDialog({ open, onClose, onAdd, nextId }: AddRoleDialogProps) {
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false); // ระหว่างยิง POST ไป backend

  const handleClose = () => {
    setError(null);
    onClose();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name")).trim();
    const description = String(data.get("description")).trim() || "No description.";
    const status = String(data.get("status"));

    // เก็บ permission ของช่องที่ติ๊กเท่านั้น (checkbox ที่ name ขึ้นต้นด้วย "perm-")
    const permissions = PERMISSION_OPTIONS.filter(
      (p) => data.get(`perm-${p}`) === "on",
    );

    if (permissions.length === 0) {
      setError("Select at least one permission.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onAdd({
        id: nextId,
        name,
        description,
        permissions,
        users: 0, // role ใหม่ยังไม่มีใครใช้
        status,
      });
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
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <DialogTitle>Add role</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 0.5 }}>
            {error && (
              <Typography variant="body2" color="error">
                {error}
              </Typography>
            )}
            <TextField
              name="name"
              label="Role name"
              autoComplete="off"
              autoFocus
              required
              fullWidth
            />
            <TextField
              name="description"
              label="Description"
              autoComplete="off"
              multiline
              rows={2}
              fullWidth
            />

            {/* เลือก permission — 1 checkbox ต่อ 1 permission */}
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                Permissions
              </Typography>
              {PERMISSION_OPTIONS.map((permission) => (
                <FormControlLabel
                  key={permission}
                  control={<Checkbox name={`perm-${permission}`} size="small" />}
                  label={permission}
                  sx={{ width: "50%", m: 0 }} // 2 คอลัมน์
                />
              ))}
            </Box>

            <TextField name="status" label="Status" defaultValue="Active" select fullWidth>
              <MenuItem value="Active">Active</MenuItem>
              <MenuItem value="Inactive">Inactive</MenuItem>
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" loading={saving}>
            Add role
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
