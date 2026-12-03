"use client";

// หน้า 3D Preview (/3D_preview) — แสดงโมเดล 3D ด้วย three.js (ผ่าน component 3D_result)
// แผงควบคุม: เลือกรูปทรง, เปิด/ปิดหมุนอัตโนมัติ, รีเซ็ตมุมกล้อง
// 🔒 ต้องมี permission "Models" ถึงเห็นเมนู/เข้าหน้า (เหมือนหน้า Users/Roles)
import { useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import FormControlLabel from "@mui/material/FormControlLabel";
import Paper from "@mui/material/Paper";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import RestartAltRounded from "@mui/icons-material/RestartAltRounded";
import PageHeader from "../../components/PageHeader";
// โหลด three.js แบบ dynamic (next/dynamic ssr:false) ผ่าน ThreeLoader
// — three ไม่โดน bundle ลง server/หน้าอื่น, เป็น chunk แยกโหลดเมื่อหน้านี้แสดงเท่านั้น
import ThreeLoader, { type ModelType } from "./ThreeLoader";
import { useAuth } from "../../components/AuthContext";

// ตัวเลือกรูปทรงเดโม่ — label แสดงบนปุ่ม, value ส่งเข้า ThreeResult
const MODEL_OPTIONS: { label: string; value: ModelType }[] = [
  { label: "Cube", value: "cube" },
  { label: "Sphere", value: "sphere" },
  { label: "Torus", value: "torus" },
  { label: "Knot", value: "knot" },
];

export default function ThreePreviewPage() {
  const { hasPermission, loading } = useAuth();
  const canAccess = hasPermission("Models");

  const [modelType, setModelType] = useState<ModelType>("cube");
  const [autoRotate, setAutoRotate] = useState(true);
  const [resetKey, setResetKey] = useState(0); // เปลี่ยน key = สร้างฉากใหม่ = กล้องกลับจุดเริ่ม

  // URL โมเดล .glb — ช่องพิมพ์ + ค่าที่ "กดโหลดแล้วจริง" (กันโหลดใหม่ทุกครั้งที่พิมพ์)
  const [urlInput, setUrlInput] = useState("");
  const [modelUrl, setModelUrl] = useState<string | undefined>(undefined);
  const [loadError, setLoadError] = useState<string | null>(null);

  // ล้าง URL = กลับไปแสดงรูปทรงเดโม่
  const useDemoShapes = () => {
    setUrlInput("");
    setModelUrl(undefined);
    setLoadError(null);
    setResetKey((k) => k + 1);
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3, lg: 4 } }}>
      <PageHeader
        title="3D Preview"
        subtitle="Preview 3D models rendered with Three.js — drag to orbit, scroll to zoom."
      />

      {/* รอตรวจสิทธิ์ */}
      {loading && <Box sx={{ height: 480 }} />}

      {/* ไม่มี permission "Models" → block หน้า */}
      {!loading && !canAccess && (
        <Alert severity="warning">
          You don&apos;t have permission to view this page.
        </Alert>
      )}

      {!loading && canAccess && (
        <>
          {/* แถบควบคุม */}
          <Paper variant="outlined" sx={{ p: 2, borderRadius: 3, mb: 2.5 }}>
            <Box
              sx={{
                display: "flex",
                gap: 2,
                flexWrap: "wrap",
                alignItems: "center",
              }}
            >
              {/* เลือกรูปทรงโมเดล */}
              <ToggleButtonGroup
                value={modelType}
                exclusive
                onChange={(_, value) => value && setModelType(value)}
                size="small"
              >
                {MODEL_OPTIONS.map((option) => (
                  <ToggleButton key={option.value} value={option.value}>
                    {option.label}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>

              {/* สวิตช์หมุนอัตโนมัติ */}
              <FormControlLabel
                control={
                  <Switch
                    checked={autoRotate}
                    onChange={(e) => setAutoRotate(e.target.checked)}
                    size="small"
                  />
                }
                label="Auto rotate"
              />

              {/* รีเซ็ตมุมกล้อง — สั่งผ่าน key ที่ทำให้ฉากสร้างใหม่ */}
              <Button
                variant="outlined"
                size="small"
                startIcon={<RestartAltRounded />}
                onClick={() => setResetKey((k) => k + 1)}
                sx={{ ml: "auto" }}
              >
                Reset camera
              </Button>
            </Box>

            {/* แถวโหลดโมเดลจาก URL (.glb/.gltf) — วางไฟล์ใน public/models/ แล้วใช้ /models/xxx.glb
                หรือใส่ URL เว็บอื่น (ต้องเปิด CORS ฝั่งเจ้าของไฟล์) */}
            <Box sx={{ display: "flex", gap: 1.5, mt: 2, flexWrap: "wrap" }}>
              <TextField
                size="small"
                placeholder="/models/helmet.glb or https://…"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                sx={{ flexGrow: 1, minWidth: 280 }}
              />
              <Button
                variant="contained"
                size="small"
                onClick={() => {
                  setModelUrl(urlInput.trim() || undefined);
                  setLoadError(null);
                  setResetKey((k) => k + 1);
                }}
                disabled={!urlInput.trim()}
              >
                Load model
              </Button>
              <Button variant="text" size="small" onClick={useDemoShapes}>
                Use demo shapes
              </Button>
            </Box>
          </Paper>

          {/* error จากการโหลดไฟล์ (callback onError ของ ThreeResult ส่งมา) */}
          {loadError && (
            <Alert severity="error" sx={{ mb: 2 }}>{loadError}</Alert>
          )}

          {/* พื้นที่แสดงผล 3D — key เปลี่ยน = remount = รีเซ็ตกล้องด้วย */}
          <Paper
            variant="outlined"
            sx={{ borderRadius: 3, overflow: "hidden", height: 560 }}
          >
            <ThreeLoader
              key={`${modelType}-${resetKey}-${modelUrl ?? "demo"}`}
              modelType={modelType}
              autoRotate={autoRotate}
              modelUrl={modelUrl}
              onError={setLoadError}
            />
          </Paper>
        </>
      )}
    </Box>
  );
}
