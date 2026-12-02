// ข้อมูลตัวอย่างของหน้า Profile (ไม่มี JSX จึงเป็น .ts)
// profile = ผู้ใช้ที่ล็อกอินอยู่, activity = ประวัติการทำงานล่าสุด
export type Profile = {
  name: string;
  email: string;
  phone: string;
  role: string;
  status: string;
  bio: string;
  joined: string;
};

export const profile: Profile = {
  name: "Mongkol P.",
  email: "mongkol@example.com",
  phone: "+66 81 234 5678",
  role: "Admin",
  status: "Active",
  bio: "Product manager who loves dashboards, clean UI and a good cup of coffee.",
  joined: "Jan 2024",
};

export type Activity = {
  id: string;
  action: string;
  date: string;
};

export const activity: Activity[] = [
  { id: "A1", action: "Updated role permissions for Editor", date: "Today, 09:15" },
  { id: "A2", action: "Added user Sofia Rossi", date: "Yesterday, 14:02" },
  { id: "A3", action: "Exported monthly revenue report", date: "Nov 28, 16:40" },
  { id: "A4", action: "Changed account password", date: "Nov 21, 11:05" },
];
