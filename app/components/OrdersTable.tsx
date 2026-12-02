"use client";

// ตาราง "คำสั่งซื้อล่าสุด" ของหน้า Dashboard — ข้อมูลอยู่ใน app/data/dashboard.tsx
// คอลัมน์สถานะใช้ StatusChip ร่วมกับตารางอื่น ๆ

import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import MoreVertRounded from "@mui/icons-material/MoreVertRounded";
import StatusChip from "./StatusChip";
import type { Order } from "../data/dashboard";

type OrdersTableProps = {
  orders: Order[];
};

export default function OrdersTable({ orders }: OrdersTableProps) {
  return (
    <Paper variant="outlined" sx={{ borderRadius: 3, overflow: "hidden" }}>
      {/* หัวตาราง: ชื่อ + ปุ่ม View all */}
      <Box
        sx={{
          p: 2.5,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Recent orders
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Latest orders across all channels
          </Typography>
        </Box>
        <Chip label="View all" size="small" clickable />
      </Box>
      <TableContainer>
        <Table size="small" sx={{ minWidth: 640 }}>
          <TableHead>
            <TableRow sx={{ "& th": { bgcolor: "action.hover", fontWeight: 600 } }}>
              <TableCell>Order</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Date</TableCell>
              <TableCell align="right">Amount</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right" />
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id} hover>
                <TableCell sx={{ fontWeight: 600 }}>{order.id}</TableCell>
                <TableCell>{order.customer}</TableCell>
                <TableCell sx={{ color: "text.secondary" }}>
                  {order.date}
                </TableCell>
                <TableCell align="right" sx={{ fontWeight: 600 }}>
                  {order.amount}
                </TableCell>
                <TableCell>
                  <StatusChip status={order.status} />
                </TableCell>
                <TableCell align="right">
                  <IconButton size="small" aria-label={`Actions for ${order.id}`}>
                    <MoreVertRounded fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
