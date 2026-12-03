"use client";

// Dialog แก้ไข role — เปิดจากปุ่ม ✏️ ในตาราง, ค่าเริ่มต้นมาจาก role ที่เลือก
// PATCH เฉพาะฟิลด์ (backend รองรับ) — แก้ชื่อ/คำอธิบาย/permissions/status ได้ แต่ id คงที่
import { useState, type FormEvent } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import type { Role } from "../data/roles";

type EditRoleDialogProps = {
  role: Role; // role ที่กำลังแก้ (ใช้ใส่ค่าเริ่มต้น)
  open: boolean;
  onClose: () => void;
  onSave: (id: string, fields: Partial<Role>) => Promise<void>; // PATCH — throw ถ้า backend ปฏิเสธ
};

const PERMISSION_OPTIONS = [
  "Dashboard",
  "Users",
  "Orders",
  "Products",
  "Settings",
  "Roles",
  "Models",
];

export default function EditRoleDialog({
  role,
  open,
  onClose,
  onSave,
}: EditRoleDialogProps) {
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleClose = () => {
    setError(null);
    onClose();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);

    // เก็บ permission ที่ยังติ๊กอยู่ (ต้องมีอย่างน้อย 1)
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
      await onSave(role.id, {
        name: String(data.get("name")).trim(),
        description: String(data.get("description")).trim(),
        permissions,
        status: String(data.get("status")),
      });
      setError(null);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      {/* key={role.id} ในตำหน่งที่ใช้ ทำให้ค่าเริ่มต้นรีเฟรชทุกครั้งที่เปิด role คนละตัว */}
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <DialogTitle>Edit role — {role.id}</DialogTitle>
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
              defaultValue={role.name}
              autoFocus
              required
              fullWidth
            />
            <TextField
              name="description"
              label="Description"
              defaultValue={role.description}
              multiline
              rows={2}
              fullWidth
            />

            {/* checkbox ติ๊กค้างไว้ตาม permissions ปัจจุบันของ role */}
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                Permissions
              </Typography>
              {PERMISSION_OPTIONS.map((permission) => (
                <FormControlLabel
                  key={permission}
                  control={
                    <Checkbox
                      name={`perm-${permission}`}
                      size="small"
                      defaultChecked={role.permissions.includes(permission)}
                    />
                  }
                  label={permission}
                  sx={{ width: "50%", m: 0 }} // 2 คอลัมน์
                />
              ))}
            </Box>

            <TextField
              name="status"
              label="Status"
              defaultValue={role.status}
              select
              fullWidth
            >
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
            Save changes
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
