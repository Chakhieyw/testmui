"use client";

// หน้า Users (/user) — ข้อมูลจริงจาก backend
// โครง: fetch เมื่อเปิดหน้า → UsersTable (ค้นหา/เรียง/pagination) + AddUserDialog (POST)
import { useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import AddRounded from "@mui/icons-material/AddRounded";
import PageHeader from "../../components/PageHeader";
import UsersTable from "../../components/UsersTable";
import AddUserDialog from "../../components/AddUserDialog";
import { apiGet, apiSend } from "../../lib/api";
import type { UserRow } from "../../data/roles";

export default function UserPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true); // ระหว่าง GET ครั้งแรก
  const [error, setError] = useState<string | null>(null); // error จาก API
  const [addOpen, setAddOpen] = useState(false);

  // โหลดรายชื่อจาก backend เมื่อเปิดหน้า
  useEffect(() => {
    (async () => {
      try {
        const body = await apiGet<{ users: UserRow[] }>("/api/users");
        setUsers(body.users);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load users.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // เพิ่มผู้ใช้: POST จริง → สำเร็จค่อยเพิ่มใน state (ข้อมูล = ที่ backend สร้าง)
  const addUser = async (input: Omit<UserRow, "status">) => {
    const body = await apiSend<{ user: UserRow }>("/api/users", "POST", input);
    setUsers((current) => [...current, body.user]);
  };

  // ลบผู้ใช้: DELETE จริง → สำเร็จค่อยเอาออกจาก state
  const deleteUser = async (email: string) => {
    try {
      await apiSend(`/api/users/${encodeURIComponent(email)}`, "DELETE");
      setUsers((current) => current.filter((u) => u.email !== email));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete user.");
    }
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
      {!loading && !error && <UsersTable users={users} onDelete={deleteUser} />}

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
