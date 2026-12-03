"use client";

// หน้า Roles (/role) — ข้อมูลจริงจาก backend
// โครง: fetch เมื่อเปิดหน้า → การ์ด RoleCard + ตาราง RolesTable (state เดียวกัน) + AddRoleDialog (POST)
import { useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import AddRounded from "@mui/icons-material/AddRounded";
import PageHeader from "../../components/PageHeader";
import RoleCard from "../../components/RoleCard";
import RolesTable from "../../components/RolesTable";
import AddRoleDialog from "../../components/AddRoleDialog";
import EditRoleDialog from "../../components/EditRoleDialog";
import { apiGet, apiSend } from "../../lib/api";
import { useAuth } from "../../components/AuthContext";
import type { Role } from "../../data/roles";

export default function RolePage() {
  // สิทธิ์จาก AuthContext — role ที่มี permission "Roles" ถึงจะเข้าหน้านี้ได้
  const { hasPermission, loading: authLoading } = useAuth();
  const canManage = hasPermission("Roles");
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null); // role ที่กำลังแก้ (null = ปิด dialog)

  // โหลด roles จาก backend เมื่อเปิดหน้า
  useEffect(() => {
    (async () => {
      try {
        const body = await apiGet<{ roles: Role[] }>("/api/roles");
        setRoles(body.roles);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load roles.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // รหัสถัดไป เช่นมี 4 → "#ROLE-005" (เลขมากสุด + 1, รูปแบบ 3 หลัก)
  const nextId = `#ROLE-${String(
    roles.reduce(
      (max, r) => Math.max(max, Number(r.id.replace("#ROLE-", "")) || 0),
      0,
    ) + 1,
  ).padStart(3, "0")}`;

  // เพิ่ม role: POST จริง → สำเร็จค่อยเพิ่มใน state (throw ให้ dialog โชว์ error)
  const addRole = async (role: Role) => {
    const body = await apiSend<{ role: Role }>("/api/roles", "POST", role);
    setRoles((current) => [...current, body.role]);
  };

  // แก้ไข role: PATCH → สำเร็จค่อยแทนที่ใน state (throw ให้ dialog โชว์ error)
  const saveRole = async (id: string, fields: Partial<Role>) => {
    const body = await apiSend<{ role: Role }>(
      `/api/roles/${encodeURIComponent(id)}`,
      "PATCH",
      fields,
    );
    setRoles((current) => current.map((r) => (r.id === id ? body.role : r)));
  };

  // ลบ role: DELETE → สำเร็จค่อยเอาออกจาก state
  // backend จะปฏิเสธ (409) ถ้ายังมีผู้ใช้ถือ role นี้ — แสดงข้อความจาก backend ให้ผู้ใช้เห็น
  const deleteRole = async (role: Role) => {
    try {
      await apiSend(`/api/roles/${encodeURIComponent(role.id)}`, "DELETE");
      setRoles((current) => current.filter((r) => r.id !== role.id));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete role.");
    }
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3, lg: 4 } }}>
      <PageHeader
        title="Roles"
        subtitle="Define roles and what each of them can access."
        action={
          // ซ่อนปุ่มเพิ่ม role ถ้า role ไม่มี permission "Roles"
          canManage && (
            <Button
              variant="contained"
              startIcon={<AddRounded />}
              onClick={() => setAddOpen(true)}
            >
              Add role
            </Button>
          )
        }
      />

      {/* ไม่มี permission "Roles" → แสดงข้อความแทนเนื้อหาทั้งหมด */}
      {authLoading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      )}
      {!authLoading && !canManage && (
        <Alert severity="warning">
          You don&apos;t have permission to view this page.
        </Alert>
      )}

      {/* สถานะโหลด / error */}
      {!authLoading && canManage && loading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      )}
      {!authLoading && canManage && error && (
        <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
      )}

      {!authLoading && canManage && !loading && !error && (
        <>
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

          {/* Roles table — ส่งสิทธิ์ + callback แก้/ลบ */}
          <RolesTable
            roles={roles}
            canManage={canManage}
            onEdit={(role) => setEditingRole(role)}
            onDelete={deleteRole}
          />
        </>
      )}

      {/* Dialog เพิ่ม role */}
      <AddRoleDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={addRole}
        nextId={nextId}
      />

      {/* Dialog แก้ไข role — key={editingRole.id} ให้ค่าเริ่มต้นใหม่ทุกครั้งที่เปิด role คนละตัว */}
      {editingRole && (
        <EditRoleDialog
          key={editingRole.id}
          role={editingRole}
          open
          onClose={() => setEditingRole(null)}
          onSave={saveRole}
        />
      )}
    </Box>
  );
}
