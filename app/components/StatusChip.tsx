"use client";

// Chip แสดงสถานะ: map ชื่อสถานะ -> สีของ MUI
// ใช้ร่วมทุกตาราง (OrdersTable, RolesTable, หน้า Users) เพื่อให้สีสถานะเหมือนกันทุกที่
// สถานะที่ไม่อยู่ใน map จะ fallback เป็น "default" (เทา)

import Chip from "@mui/material/Chip";

// ตาราง map สถานะ → สี Chip ของ MUI
const statusColors: Record<string, "success" | "warning" | "info" | "default"> = {
  Active: "success", // เขียว
  Paid: "success", // เขียว
  Pending: "warning", // เหลือง
  Shipped: "info", // น้ำเงิน
  Refunded: "default", // เทา
  Inactive: "default", // เทา
};

type StatusChipProps = {
  status: string;
};

export default function StatusChip({ status }: StatusChipProps) {
  return (
    // ?? "default" = ถ้าสถานะไม่อยู่ใน map ให้เป็นสีเทา ไม่พัง
    <Chip
      label={status}
      size="small"
      color={statusColors[status] ?? "default"}
      variant="outlined"
    />
  );
}
