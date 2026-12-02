"use client";

// แผง Danger zone: จุดอันตรายของบัญชี เช่นลบบัญชีถาวร
// UI only — กดแล้วมี Dialog ยืนยัน (ยังไม่ลบจริง)
import { useState } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import WarningRounded from "@mui/icons-material/WarningRounded";

export default function DangerZonePanel() {
  // สถานะเปิด/ปิด dialog ยืนยันลบบัญชี
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <Paper
      variant="outlined"
      sx={{ p: 3, borderRadius: 3, borderColor: "error.main" }}
    >
      {/* หัวแผง — ใช้สีแดงเตือนว่าอันตราย */}
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 0.5 }}>
        <WarningRounded fontSize="small" color="error" />
        <Typography variant="h6" sx={{ fontWeight: 700, color: "error.main" }}>
          Danger zone
        </Typography>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Deleting your account is permanent. All data associated with your
        account will be removed.
      </Typography>

      {/* ปุ่มลบบัญชี — กดแล้วเปิด dialog ยืนยัน */}
      <Button
        variant="outlined"
        color="error"
        onClick={() => setConfirmOpen(true)}
      >
        Delete account
      </Button>

      {/* Dialog ยืนยัน — UI only ยังไม่ลบจริง */}
      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        aria-labelledby="delete-account-title"
      >
        <DialogTitle id="delete-account-title">
          Delete your account?
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            This action cannot be undone. All your data will be permanently
            removed.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button color="error" onClick={() => setConfirmOpen(false)}>
            Delete forever
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
