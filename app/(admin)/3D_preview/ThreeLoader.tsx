"use client";

// ThreeLoader — ผนังกันชนระหว่างหน้ากับ three.js
// ใช้ next/dynamic + ssr:false ตามหลัก 3D client boundary:
//   1. three.js (~600KB) ไม่ถูก bundle ลง server/หน้า HTML แรกเลย
//   2. โหลดเป็น chunk แยก เฉพาะเมื่อหน้านี้ถูก render
//   3. ระหว่างโหลดแสดง spinner แทนช่องว่าง
import dynamic from "next/dynamic";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";

// ssr: false = บังคับว่า component นี้ render ฝั่ง browser เท่านั้น
// (three.js ใช้ window/WebGL ที่ไม่มีบน server — และผู้ใช้ก็ยังไม่เห็น canvas อยู่ดีตอน SSR)
const ThreeResult = dynamic(() => import("../../3D_preview/3D_result"), {
  ssr: false,
  // ตอน chunk กำลังโหลด — spinner กลางพื้นที่แทน canvas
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

// ส่งต่อ props ทุกอย่างเหมือนใช้ ThreeResult ตรง ๆ
export type { ModelType } from "../../3D_preview/3D_result";

type ThreeLoaderProps = {
  modelType?: "cube" | "sphere" | "torus" | "knot"; // รูปทรงเดโม่ (เหมือน ThreeResult)
  autoRotate?: boolean;
  modelUrl?: string; // URL ไฟล์ .glb/.gltf — ใส่แล้วโหลดไฟล์จริงแทนรูปทรง
  onError?: (message: string) => void;
};

export default function ThreeLoader(props: ThreeLoaderProps) {
  return <ThreeResult {...props} />;
}
