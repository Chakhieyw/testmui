"use client";

// หน้า Users (/user) — ข้อมูลจริงจาก backend (GET/POST/DELETE /api/users)
// เก็บ state รายชื่อ + loading + error; ตารางและ dialog อยู่ใน component แยก
import { useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import AddRounded from "@mui/icons-material/AddRounded";
import PageHeader from "../../components/PageHeader";
import UsersTable from "../../components/UsersTable";
import AddUserDialog from "../../components/AddUserDialog";
import type { UserRow } from "../../data/roles";

const API = "http://localhost:4000/api/users";

export default function UserPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true); // ระหว่าง GET ครั้งแรก
  const [error, setError] = useState<string | null>(null); // error จาก API
  const [addOpen, setAddOpen] = useState(false);

  // ดึงรายชื่อจาก backend เมื่อเปิดหน้า — setState ทั้งหมดอยู่หลัง await
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(API);
        if (!res.ok) throw new Error("Failed to load users.");
        const body = await res.json();
        setUsers(body.users);
        setError(null);
      } catch {
        setError("Cannot reach the server. Is the backend running?");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // เพิ่มผู้ใช้: POST → สำเร็จค่อยเพิ่มใน state (ข้อมูล = ที่ backend สร้างจริง)
  const addUser = async (input: Omit<UserRow, "status">) => {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error ?? "Failed to add user.");
    setUsers((current) => [...current, body.user]);
  };

  // ลบผู้ใช้: DELETE → สำเร็จค่อยเอาออกจาก state
  const deleteUser = async (email: string) => {
    const res = await fetch(`${API}/${encodeURIComponent(email)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setError("Failed to delete user.");
      return;
    }
    setUsers((current) => current.filter((u) => u.email !== email));
  };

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

      {/* สถานะโหลด / error */}
      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      )}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {/* ตาราง — แสดงเมื่อโหลดเสร็จ (ไม่ว่าจะมีข้อมูลหรือไม่) */}
      {!loading && !error && (
        <UsersTable users={users} onDelete={deleteUser} />
      )}

      {/* Dialog เพิ่มผู้ใช้ — onAdd เป็น async ที่ยิง POST จริง */}
      <AddUserDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={addUser}
        existingEmails={users.map((u) => u.email)}
      />
    </Box>
  );
}
