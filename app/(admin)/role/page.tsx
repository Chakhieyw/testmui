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
import { apiGet, apiSend } from "../../lib/api";
import type { Role } from "../../data/roles";

export default function RolePage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);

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

      {/* สถานะโหลด / error */}
      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      )}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {!loading && !error && (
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

          {/* Roles table */}
          <RolesTable roles={roles} />
        </>
      )}

      {/* Dialog เพิ่ม role */}
      <AddRoleDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={addRole}
        nextId={nextId}
      />
    </Box>
  );
}
