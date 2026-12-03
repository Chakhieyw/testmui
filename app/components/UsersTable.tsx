"use client";

// ตารางผู้ใช้แบบมีชีวิต: ค้นหา, จัดเรียงคอลัมน์, pagination, ลบแถว
// ข้อมูลเข้าทาง props (users) จากหน้า — หน้าเป็นคนเก็บ state และรับ onDelete ไปลบ
import { useMemo, useState } from "react";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import TableSortLabel from "@mui/material/TableSortLabel";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import SearchRounded from "@mui/icons-material/SearchRounded";
import DeleteRounded from "@mui/icons-material/DeleteRounded";
import StatusChip from "./StatusChip";
import type { UserRow } from "../data/roles";

type UsersTableProps = {
  users: UserRow[];
  onDelete: (email: string) => void; // callback ลบผู้ใช้ (กลับไปหาหน้า)
  canDelete: boolean; // มี permission "Users" ไหม — false = ซ่อนปุ่มลบทุกแถว
};

type SortKey = "name" | "role" | "status";

export default function UsersTable({ users, onDelete, canDelete }: UsersTableProps) {
  // ค้นหา
  const [search, setSearch] = useState("");
  // จัดเรียง: คอลัมน์ที่เรียง + ทิศทาง
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [order, setOrder] = useState<"asc" | "desc">("asc");
  // pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  // กรองตามคำค้น (ชื่อ/อีเมล/role) — useMemo ให้คำนวณใหม่เมื่อข้อมูล/คำค้นเปลี่ยนเท่านั้น
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q),
    );
  }, [users, search]);

  // เรียงตามคอลัมน์ที่เลือก (ถ้ามี)
  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) => {
      const result = a[sortKey].localeCompare(b[sortKey]);
      return order === "asc" ? result : -result;
    });
  }, [filtered, sortKey, order]);

  // แถวที่แสดงในหน้าปัจจุบัน (pagination)
  const visible = sorted.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  // กดหัวคอลัมน์: เริ่มเรียง asc, กดซ้ำสลับ desc
  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setOrder((o) => (o === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setOrder("asc");
    }
  };

  return (
    <Paper variant="outlined" sx={{ borderRadius: 3, overflow: "hidden" }}>
      {/* หัวตาราง: ช่องค้นหา + นับจำนวน */}
      <Box
        sx={{
          p: 2.5,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 2,
          flexWrap: "wrap",
        }}
      >
        <TextField
          placeholder="Search name, email or role…"
          size="small"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0); // ค้นหาใหม่ = กลับไปหน้าแรก กันอยู่หน้าเก่าที่ว่าง
          }}
          sx={{ width: 280 }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRounded fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
        />
        <Typography variant="caption" color="text.secondary">
          {filtered.length} of {users.length} users
        </Typography>
      </Box>

      <TableContainer>
        <Table size="small" sx={{ minWidth: 560 }}>
          <TableHead>
            <TableRow sx={{ "& th": { bgcolor: "action.hover", fontWeight: 600 } }}>
              {/* คอลัมน์เรียงได้ — ใช้ TableSortLabel กดเพื่อสลับ asc/desc */}
              <TableCell>
                <TableSortLabel
                  active={sortKey === "name"}
                  direction={sortKey === "name" ? order : "asc"}
                  onClick={() => handleSort("name")}
                >
                  User
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={sortKey === "role"}
                  direction={sortKey === "role" ? order : "asc"}
                  onClick={() => handleSort("role")}
                >
                  Role
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={sortKey === "status"}
                  direction={sortKey === "status" ? order : "asc"}
                  onClick={() => handleSort("status")}
                >
                  Status
                </TableSortLabel>
              </TableCell>
              <TableCell align="right" />
            </TableRow>
          </TableHead>
          <TableBody>
            {visible.map((user) => (
              <TableRow key={user.email} hover>
                {/* คอลัมน์ User: Avatar + ชื่อ/อีเมลซ้อนกัน */}
                <TableCell>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <Avatar sx={{ width: 32, height: 32, bgcolor: "primary.main", fontSize: 14 }}>
                      {user.name.charAt(0)}
                    </Avatar>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {user.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {user.email}
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>{user.role}</TableCell>
                <TableCell>
                  <StatusChip status={user.status} />
                </TableCell>
                {/* ปุ่มลบแถว — แสดงเฉพาะคนที่มี permission "Users" */}
                <TableCell align="right">
                  {canDelete && (
                    <IconButton
                      size="small"
                      color="error"
                      aria-label={`Delete ${user.name}`}
                      onClick={() => onDelete(user.email)}
                    >
                      <DeleteRounded fontSize="small" />
                    </IconButton>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {/* ค้นหาแล้วไม่เจอ — แสดงแถวว่างแทนตารางโล่ง ๆ */}
            {visible.length === 0 && (
              <TableRow>
                <TableCell colSpan={4}>
                  <Stack sx={{ alignItems: "center", py: 4 }}>
                    <Typography variant="body2" color="text.secondary">
                      No users found.
                    </Typography>
                  </Stack>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* แถบ pagination — เปลี่ยนหน้า/จำนวนแถวต่อหน้า */}
      <TablePagination
        component="div"
        count={sorted.length}
        page={page}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[5, 10, 25]}
        onPageChange={(_, newPage) => setPage(newPage)}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(Number(e.target.value));
          setPage(0);
        }}
      />
    </Paper>
  );
}
