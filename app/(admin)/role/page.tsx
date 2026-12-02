"use client";

// หน้า Roles (/role) — เก็บ state รายการ role + จัดการเพิ่ม
// การ์ด (RoleCard) และตาราง (RolesTable) วนจาก state เดียวกัน เพิ่มแล้วอัปเดตทันที
import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import AddRounded from "@mui/icons-material/AddRounded";
import PageHeader from "../../components/PageHeader";
import RoleCard from "../../components/RoleCard";
import RolesTable from "../../components/RolesTable";
import AddRoleDialog from "../../components/AddRoleDialog";
import { roles as initialRoles, type Role } from "../../data/roles";

export default function RolePage() {
  // รายการ role (เริ่มจากข้อมูลตัวอย่าง)
  const [roles, setRoles] = useState<Role[]>(initialRoles);
  const [addOpen, setAddOpen] = useState(false); // เปิด/ปิด dialog เพิ่ม role

  // รหัสถัดไป เช่นมี 4 แล้ว → "#ROLE-005" (แกะเลขจากรหัสเก่า เลขมากสุด + 1)
  const nextId = `#ROLE-${String(
    roles.reduce((max, r) => Math.max(max, Number(r.id.replace("#ROLE-", ""))) || 0, 0) + 1,
  ).padStart(3, "0")}`;

  // เพิ่ม role ใหม่ต่อท้ายรายการ
  const addRole = (role: Role) => setRoles((current) => [...current, role]);

  return (
    <Box sx={{ p: { xs: 2, sm: 3, lg: 4 } }}>
      <PageHeader
        title="Roles"
        subtitle="Define roles and what each of them can access."
        action={
          <Button
            variant="contained"
            startIcon={<AddRounded />}
            onClick={() => setAddOpen(true)}
          >
            Add role
          </Button>
        }
      />

      {/* Role summary cards — วน 1 การ์ดต่อ 1 role */}
      <Box
        sx={{
          display: "grid",
          gap: 2.5,
          gridTemplateColumns: {
            xs: "1fr",
            sm: "1fr 1fr",
            xl: "repeat(4, 1fr)",
          },
          mb: 3,
        }}
      >
        {roles.map((role) => (
          <RoleCard key={role.id} role={role} />
        ))}
      </Box>

      {/* Roles table */}
      <RolesTable roles={roles} />

      {/* Dialog เพิ่ม role — ส่งรหัสถัดไปให้ใช้เป็น id */}
      <AddRoleDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={addRole}
        nextId={nextId}
      />
    </Box>
  );
}
