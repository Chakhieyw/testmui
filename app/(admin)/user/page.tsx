"use client";

// หน้า Users (/user) — เก็บ state รายชื่อผู้ใช้ + จัดการเพิ่ม/ลบ
// ตาราง (ค้นหา/เรียง/pagination) อยู่ใน UsersTable, ฟอร์มเพิ่มอยู่ใน AddUserDialog
import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import AddRounded from "@mui/icons-material/AddRounded";
import PageHeader from "../../components/PageHeader";
import UsersTable from "../../components/UsersTable";
import AddUserDialog from "../../components/AddUserDialog";
import { users as initialUsers, type UserRow } from "../../data/roles";

export default function UserPage() {
  // รายชื่อผู้ใช้ (เริ่มจากข้อมูลตัวอย่าง) — เพิ่ม/ลบแล้วตารางอัปเดตทันที
  const [users, setUsers] = useState<UserRow[]>(initialUsers);
  const [addOpen, setAddOpen] = useState(false); // เปิด/ปิด dialog เพิ่มผู้ใช้

  // เพิ่มผู้ใช้ใหม่ต่อท้ายรายการ
  const addUser = (user: UserRow) => setUsers((current) => [...current, user]);

  // ลบผู้ใช้ด้วย email (unique key ของแต่ละแถว)
  const deleteUser = (email: string) =>
    setUsers((current) => current.filter((u) => u.email !== email));

  return (
    <Box sx={{ p: { xs: 2, sm: 3, lg: 4 } }}>
      <PageHeader
        title="Users"
        subtitle="Manage user accounts and their permissions."
        action={
          <Button
            variant="contained"
            startIcon={<AddRounded />}
            onClick={() => setAddOpen(true)}
          >
            Add user
          </Button>
        }
      />

      {/* ตาราง: ค้นหา/เรียง/pagination/ลบ */}
      <UsersTable users={users} onDelete={deleteUser} />

      {/* Dialog เพิ่มผู้ใช้ — ส่งอีเมลที่มีอยู่ไปเช็คซ้ำ */}
      <AddUserDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={addUser}
        existingEmails={users.map((u) => u.email)}
      />
    </Box>
  );
}
