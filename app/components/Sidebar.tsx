"use client";

// เมนูนำทางฝั่งซ้าย อยู่ใน Drawer ของ (admin)/layout.tsx
// ไฮไลต์รายการปัจจุบันด้วย usePathname() (เทียบกับ path ของแต่ละเมนู) ทำให้ highlight ไม่หายเวลาสลับหน้า
// onNavigate = callback หลังกดเมนู (ใช้ปิด Drawer บนจอเล็ก)
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";
import DashboardRounded from "@mui/icons-material/DashboardRounded";
import PersonIcon from "@mui/icons-material/Person";
import SupervisorAccountIcon from "@mui/icons-material/SupervisorAccount";
import { useAuth } from "./AuthContext";
import ViewInArIcon from '@mui/icons-material/ViewInAr';

// รายการเมนู: label = ชื่อที่แสดง, path = URL ปลายทาง, icon = ไอคอน, permission ที่ต้องมี
// permission = null หมายถึงเข้าได้ทุกคนที่ล็อกอิน (ไม่ยึด role) เช่นหน้า Account settings ของตัวเอง
const navItems = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: <DashboardRounded />,
    permission: "Dashboard",
  },
  { label: "Users", path: "/user", icon: <PersonIcon />, permission: "Users" },
  {
    label: "Roles",
    path: "/role",
    icon: <SupervisorAccountIcon />,
    permission: "Roles",
  },
  {
    label: "3D Models",
    path: "/3D_preview",
    icon: <ViewInArIcon />,
    permission: "Models",
  }
];
type SidebarProps = {
  onNavigate?: () => void;
};

export default function Sidebar({ onNavigate }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname(); // URL ปัจจุบัน เช่น "/user"
  const { me, permissions } = useAuth(); // ตัวตน + สิทธิ์ มาจาก AuthContext

  // เมนูที่จะแสดง: มี permission ต้องตรงกับ role / permission = null เข้าได้เมื่อล็อกอิน
  const visibleItems = navItems.filter(
    (item) =>
      item.permission === null ||
      (me !== null && permissions.includes(item.permission)),
  );

  // หาเมนูที่ path เริ่มด้วย URL ปัจจุบัน เพื่อไฮไลต์รายการนั้น (เช่น /user → Users)
  const active =
    visibleItems.find((item) => pathname.startsWith(item.path))?.label ??
    "Dashboard";

  return (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      {/* ส่วนหัว: โลโก้ + ชื่อบริษัท */}
      <Box
        sx={{
          px: 3,
          py: 2.5,
          display: "flex",
          alignItems: "center",
          gap: 1.25,
        }}
      >
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: 1.5,
            bgcolor: "primary.main",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "primary.contrastText",
            fontWeight: 700,
            fontSize: 16,
          }}
        >
          A
        </Box>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Acme Inc.
        </Typography>
      </Box>
      <Divider /> {/* เส้นแบ่งหัวออกจากเมนู */}
      {/* รายการเมนูหลัก */}
      <List sx={{ px: 1.5, py: 1.5, flexGrow: 1 }}>
        {/* แสดงเฉพาะเมนูที่มีสิทธิ์ (visibleItems) */}
        {visibleItems.map((item) => {
          const selected = item.label === active; // เมนูนี้ตรงกับหน้าปัจจุบัน?
          return (
            <ListItemButton
              key={item.label}
              selected={selected}
              onClick={() => {
                router.push(item.path); // นำทางแบบ client-side ไม่ reload
                onNavigate?.(); // ให้ layout ปิด Drawer (บนจอเล็ก)
              }}
              sx={{
                borderRadius: 1.5,
                py: 1,
                mb: 0.5,
                "&.Mui-selected": { bgcolor: "action.selected" },
                "&.Mui-selected .MuiListItemIcon-root": {
                  color: "primary.main", // ไอคอนเมนูที่เลือกเป็นสีหลัก
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
              <ListItemText
                primary={item.label}
                slotProps={{
                  primary: {
                    variant: "body2",
                    sx: { fontWeight: selected ? 600 : 500 }, // ตัวหนาเมื่อถูกเลือก
                  },
                }}
              />
            </ListItemButton>
          );
        })}
      </List>
      <Divider /> {/* เส้นแบ่งเมนูออกจากกล่องโปรโมชั่น */}
      {/* กล่อง "Upgrade to Pro" ตรึงอยู่ล่างสุดของ sidebar */}
      <Box sx={{ p: 3 }}>
        <Box
          sx={{
            p: 2,
            borderRadius: 2,
            color: "primary.contrastText",
            background: (t) =>
              `linear-gradient(135deg, ${t.palette.primary.dark}, ${t.palette.primary.main})`,
          }}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }} gutterBottom>
            Upgrade to Pro
          </Typography>
          <Typography
            variant="caption"
            sx={{ display: "block", opacity: 0.85, mb: 1.5 }}
          >
            Unlock advanced analytics and unlimited projects.
          </Typography>
          <Chip
            label="Upgrade now"
            size="small"
            sx={{
              bgcolor: "background.paper",
              color: "primary.main",
              fontWeight: 600,
            }}
          />
        </Box>
      </Box>
    </Box>
  );
}
