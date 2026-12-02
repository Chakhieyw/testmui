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
import MoreVertRounded from "@mui/icons-material/MoreVertRounded";
import Chip from "@mui/material/Chip";
import StatusChip from "./StatusChip";
import type { Role } from "../data/roles";

type RolesTableProps = {
  roles: Role[];
};

export default function RolesTable({ roles }: RolesTableProps) {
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
                {/* ปุ่มเมนู ⋮ (ยังไม่ผูกการทำงาน) */}
                <TableCell align="right">
                  <IconButton size="small" aria-label={`Actions for ${role.name}`}>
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
