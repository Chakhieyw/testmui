"use client";

// หัวหน้าของทุกหน้า: ชื่อหน้า + คำอธิบาย + ปุ่ม action (ถ้ามี)
// ใช้ร่วมกันทุกหน้าใน (admin) เพื่อไม่ต้องเขียน Typography ซ้ำ ๆ

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
};

export default function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    // แถวเดียว: ด้านซ้ายชื่อ+คำอธิบาย, ด้านขวาปุ่ม action (ถ้ามี)
    <Box
      sx={{
        mb: 3, // เว้นระยะท้ายก่อนเนื้อหาถัดไป
        display: "flex",
        justifyContent: "space-between", // ดันปุ่ม action ไปชนขอบขวา
        alignItems: "flex-start",
        gap: 2,
      }}
    >
      <Box>
        {/* ชื่อหน้า ใช้ h4 ตัวหนา */}
        <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }} gutterBottom>
          {title}
        </Typography>
        {/* คำอธิบาย แสดงเฉพาะเมื่อส่ง subtitle เข้ามา */}
        {subtitle && (
          <Typography variant="body1" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </Box>
      {/* ปุ่ม/element เพิ่มเติมจากหน้า เช่น <Button>Add role</Button> */}
      {action}
    </Box>
  );
}
