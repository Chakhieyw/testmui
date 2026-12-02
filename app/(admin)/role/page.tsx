"use client";

// หน้า Roles (/role) — ข้อมูลจริงจาก backend (GET/POST /api/roles)
// การ์ด RoleCard และตาราง RolesTable วนจาก state เดียวกัน เพิ่มแล้วอัปเดตทันที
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
import type { Role } from "../../data/roles";

const API = "http://localhost:4000/api/roles";

export default function RolePage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  // ดึง roles จาก backend เมื่อเปิดหน้า — setState ทั้งหมดอยู่หลัง await
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(API);
        if (!res.ok) throw new Error("Failed to load roles.");
        const body = await res.json();
        setRoles(body.roles);
        setError(null);
      } catch {
        setError("Cannot reach the server. Is the backend running?");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // รหัสถัดไป เช่นมี 4 → "#ROLE-005" (เลขมากสุด + 1)
  const nextId = `#ROLE-${String(
    roles.reduce(
      (max, r) => Math.max(max, Number(r.id.replace("#ROLE-", "")) || 0),
      0,
    ) + 1,
  ).padStart(3, "0")}`;

  // เพิ่ม role: POST → สำเร็จค่อยเพิ่มใน state (throw ข้อความ error ให้ dialog โชว์)
  const addRole = async (role: Role) => {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(role),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error ?? "Failed to add role.");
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

      {/* การ์ด + ตาราง — แสดงเมื่อโหลดเสร็จ */}
      {!loading && !error && (
        <>
          {/* Role summary cards */}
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
