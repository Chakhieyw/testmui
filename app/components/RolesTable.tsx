"use client";

// ตาราง Roles ของหน้า role: ชื่อ/รหัส role, permission chips, จำนวนผู้ใช้, สถานะ, ปุ่ม ⋮
// คอลัมน์สถานะใช้ StatusChip ร่วมกับตารางอื่น ๆ

import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import EditRounded from "@mui/icons-material/EditRounded";
import DeleteRounded from "@mui/icons-material/DeleteRounded";
import Chip from "@mui/material/Chip";
import StatusChip from "./StatusChip";
import type { Role } from "../data/roles";

type RolesTableProps = {
  roles: Role[];
  canManage: boolean; // มี permission "Roles" — false = ไม่มีปุ่มแก้/ลบ
  onEdit: (role: Role) => void; // เปิด dialog แก้ไข
  onDelete: (role: Role) => void; // ลบ (backend จะกัน role ที่มีผู้ใช้อยู่เอง)
};

export default function RolesTable({ roles, canManage, onEdit, onDelete }: RolesTableProps) {
  return (
    <Paper variant="outlined" sx={{ borderRadius: 3, overflow: "hidden" }}>
      <TableContainer>
        <Table size="small" sx={{ minWidth: 640 }}>
          <TableHead>
            <TableRow sx={{ "& th": { bgcolor: "action.hover", fontWeight: 600 } }}>
              <TableCell>Role</TableCell>
              <TableCell>Permissions</TableCell>
              <TableCell align="right">Users</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right" />
            </TableRow>
          </TableHead>
          <TableBody>
            {roles.map((role) => (
              <TableRow key={role.id} hover>
                {/* คอลัมน์ Role: ชื่อตัวหนา + รหัส role เป็นรอง */}
                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {role.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {role.id}
                  </Typography>
                </TableCell>
                {/* คอลัมน์ Permissions: chips วางเรียงแล้วขึ้นบรรทัดใหม่เมื่อไม่พอ */}
                <TableCell>
                  <Stack
                    direction="row"
                    spacing={0.5}
                    useFlexGap
                    sx={{ flexWrap: "wrap" }}
                  >
                    {role.permissions.map((permission) => (
                      <Chip
                        key={permission}
                        label={permission}
                        size="small"
                        variant="outlined"
                      />
                    ))}
                  </Stack>
                </TableCell>
                {/* จำนวนผู้ใช้ที่ถือ role นี้ */}
                <TableCell align="right" sx={{ fontWeight: 600 }}>
                  {role.users}
                </TableCell>
                <TableCell>
                  <StatusChip status={role.status} />
                </TableCell>
                {/* ปุ่มแก้/ลบ — แสดงเฉพาะคนที่มี permission "Roles" */}
                <TableCell align="right">
                  {canManage && (
                    <Stack direction="row" spacing={0.5} sx={{ justifyContent: "flex-end" }}>
                      <IconButton
                        size="small"
                        aria-label={`Edit ${role.name}`}
                        onClick={() => onEdit(role)}
                      >
                        <EditRounded fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        aria-label={`Delete ${role.name}`}
                        onClick={() => onDelete(role)}
                      >
                        <DeleteRounded fontSize="small" />
                      </IconButton>
                    </Stack>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
