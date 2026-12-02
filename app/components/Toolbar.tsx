"use client";

// แถบด้านบน (AppBar + MUI Toolbar): ปุ่ม ☰ เปิด Drawer, ช่องค้นหา, กระดิ่งแจ้งเตือน, เมนูโปรไฟล์
// onMenuClick = callback ที่ layout ส่งเข้ามาเพื่อสั่งเปิด Drawer ฝั่งซ้าย
import { useState } from "react";
import { useRouter } from "next/navigation"; // hook ของ App Router — ต้องเรียกเป็นฟังก์ชัน ห้าม import object ตรง ๆ
import AppBar from "@mui/material/AppBar";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import Toolbar from "@mui/material/Toolbar";
import Tooltip from "@mui/material/Tooltip";
import MenuRounded from "@mui/icons-material/MenuRounded";
import NotificationsNoneRounded from "@mui/icons-material/NotificationsNoneRounded";
import SearchRounded from "@mui/icons-material/SearchRounded";

type AppToolbarProps = {
  onMenuClick?: () => void;
};

export default function AppToolbar({ onMenuClick }: AppToolbarProps) {
  const router = useRouter(); // ใช้สำหรับ router.push ในเมนูโปรไฟล์
  // ตำแหน่งจุดเปิดเมนูโปรไฟล์ (null = เมนูปิดอยู่)
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  return (
    <AppBar
      position="static" // ติดอยู่กับที่ ไม่ลอยเหนือเนื้อหา
      color="transparent" // ไม่ใช้สีพื้น AppBar ด้าน
      elevation={0} // ไม่มีเงา ใช้เส้นขอบล่างแทน
      sx={{
        borderBottom: 1, // เส้นแบ่งระหว่าง Toolbar กับเนื้อหา
        borderColor: "divider",
        bgcolor: "background.paper",
      }}
    >
      <Toolbar sx={{ gap: 1.5 }}>
        {/* ปุ่ม ☰ — กดเพื่อเปิด Drawer (Sidebar) */}
        <IconButton onClick={onMenuClick} aria-label="Toggle navigation">
          <MenuRounded />
        </IconButton>

        {/* ช่องค้นหา — ซ่อนบนจอเล็ก (xs), ไอคอนแว่นขยายใส่ทาง startAdornment */}
        <TextField
          placeholder="Search…"
          size="small"
          sx={{
            display: { xs: "none", sm: "block" },
            width: 280,
            "& .MuiOutlinedInput-root": { bgcolor: "background.default" },
          }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRounded fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
        />

        {/* ตัวคั่นที่ยืดหยุ่น ดันของฝั่งขวาไปชนขอบ */}
        <Box sx={{ flexGrow: 1 }} />

        {/* กระดิ่งแจ้งเตือน (ยังไม่ผูกการทำงาน) */}
        <Tooltip title="Notifications">
          <IconButton aria-label="Notifications">
            <NotificationsNoneRounded />
          </IconButton>
        </Tooltip>

        {/* รูปโปรไฟล์ — กดเพื่อเปิดเมนู (เก็บ element ที่กดเป็น anchorEl) */}
        <IconButton
          onClick={(e) => setAnchorEl(e.currentTarget)}
          aria-label="Account menu"
        >
          <Avatar sx={{ width: 34, height: 34, bgcolor: "secondary.main" }}>
            M
          </Avatar>
        </IconButton>

        {/* เมนูโปรไฟล์: เปิดเมื่อ anchorEl ไม่เป็น null, ปิดโดยเซ็ตเป็น null */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <MenuItem onClick={() => setAnchorEl(null)}>Profile</MenuItem>
          <MenuItem onClick={() => setAnchorEl(null)}>
            Account settings
          </MenuItem>
          <MenuItem onClick={() => router.push("/")}>Sign out</MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
}
