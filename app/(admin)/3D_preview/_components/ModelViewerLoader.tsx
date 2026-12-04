"use client";

// ModelViewerLoader — โหลด ModelViewer แบบ dynamic (ssr: false)
// three.js ใช้ window/WebGL ที่ไม่มีบน server และมีขนาดใหญ่ (~600KB)
// จึงแยกเป็น chunk โหลดเฉพาะตอนหน้านี้แสดง และมี spinner ระหว่างรอ
import dynamic from "next/dynamic";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";

const ModelViewerLoader = dynamic(() => import("./ModelViewer"), {
  ssr: false,
  loading: () => (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <CircularProgress />
    </Box>
  ),
});

export default ModelViewerLoader;
