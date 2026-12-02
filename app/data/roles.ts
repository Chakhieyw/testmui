// ข้อมูลตัวอย่างของหน้า Roles และหน้า Users (ไม่มี JSX จึงเป็น .ts ไม่ใช่ .tsx)
// Role = บทบาทหนึ่งอัน (ชื่อ, permission ที่อนุญาต, จำนวนผู้ใช้, สถานะ)
// UserRow = ผู้ใช้หนึ่งคนของหน้า /user (ชื่อ, อีเมล, role ที่ถือ, สถานะ)
export type Role = {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  users: number;
  status: string;
};

export const roles: Role[] = [
  {
    id: "#ROLE-001",
    name: "Admin",
    description: "Full access to all settings and data.",
    permissions: ["Dashboard", "Users", "Orders", "Products", "Settings", "Roles"],
    users: 3,
    status: "Active",
  },
  {
    id: "#ROLE-002",
    name: "Editor",
    description: "Can manage content, orders and products.",
    permissions: ["Dashboard", "Orders", "Products"],
    users: 12,
    status: "Active",
  },
  {
    id: "#ROLE-003",
    name: "Viewer",
    description: "Read-only access to dashboards and reports.",
    permissions: ["Dashboard"],
    users: 28,
    status: "Active",
  },
  {
    id: "#ROLE-004",
    name: "Support",
    description: "Handles customer orders and returns.",
    permissions: ["Dashboard", "Orders"],
    users: 7,
    status: "Inactive",
  },
];

export type UserRow = {
  name: string;
  email: string;
  role: string;
  status: string;
};

export const users: UserRow[] = [
  { name: "Somchai Jaidee", email: "somchai@example.com", role: "Admin", status: "Active" },
  { name: "Nisha Patel", email: "nisha@example.com", role: "Editor", status: "Active" },
  { name: "Anna Larsen", email: "anna@example.com", role: "Viewer", status: "Inactive" },
  { name: "Tanaka Ken", email: "tanaka@example.com", role: "Editor", status: "Active" },
  { name: "Maria Garcia", email: "maria@example.com", role: "Admin", status: "Active" },
  { name: "Liam Smith", email: "liam@example.com", role: "Viewer", status: "Inactive" },
  { name: "Sofia Rossi", email: "sofia@example.com", role: "Editor", status: "Active" },
  { name: "David Kim", email: "david@example.com", role: "Admin", status: "Active" },
  { name: "Emma Johnson", email: "emma@example.com", role: "Viewer", status: "Inactive" },
  { name: "Lucas Brown", email: "lucas@example.com", role: "Editor", status: "Active" },
  { name: "Olivia Martinez", email: "olivia@example.com", role: "Viewer", status: "Inactive" }
];
