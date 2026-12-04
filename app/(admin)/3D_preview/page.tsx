"use client";

// หน้า 3D Preview (/3D_preview) — แสดงโมเดลจาก public/models/ หรือ URL ที่พิมพ์เอง
// หน้านี้ทำหน้าที่ประกอบ: ตรวจสิทธิ์ + เก็บ state + วาง ModelControls กับ ModelViewer
// 🔒 ต้องมี permission "Models" ถึงเห็นเมนู/เข้าหน้า (เหมือนหน้า Users/Roles)
import { useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import PageHeader from "../../components/PageHeader";
import { useAuth } from "../../components/AuthContext";
import ModelControls from "./_components/ModelControls";
import ModelViewerLoader from "./_components/ModelViewerLoader";
import { DEFAULT_MODEL_URL } from "./_lib/models";

export default function ThreePreviewPage() {
  const { hasPermission, loading } = useAuth();
  const canAccess = hasPermission("Models");

  // --- state ---
  const [selectedModel, setSelectedModel] = useState(DEFAULT_MODEL_URL);
  const [customUrl, setCustomUrl] = useState<string | undefined>(undefined); // URL ที่กด Load แล้วจริง
  const [urlInput, setUrlInput] = useState(""); // ข้อความในช่องพิมพ์ (ยังไม่โหลด)
  const [autoRotate, setAutoRotate] = useState(true);
  const [resetKey, setResetKey] = useState(0); // เปลี่ยน key = remount ฉาก = กล้องกลับจุดเริ่ม
  const [loadError, setLoadError] = useState<string | null>(null);

  // URL ที่ใช้แสดงจริง: ถ้ามี URL ที่พิมพ์เองใช้อันนั้น ไม่งั้นใช้ไฟล์ที่เลือก
  const modelUrl = customUrl ?? selectedModel;

  // --- handlers ---
  const resetCamera = () => setResetKey((k) => k + 1);

  const selectModel = (url: string) => {
    setSelectedModel(url);
    clearCustomUrl();
  };

  const loadCustomUrl = () => {
    setCustomUrl(urlInput.trim() || undefined);
    setLoadError(null);
    resetCamera();
  };

  function clearCustomUrl() {
    setUrlInput("");
    setCustomUrl(undefined);
    setLoadError(null);
    resetCamera();
  }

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
          <ModelControls
            selectedModel={selectedModel}
            isCustomUrl={customUrl !== undefined}
            onSelectModel={selectModel}
            autoRotate={autoRotate}
            onAutoRotateChange={setAutoRotate}
            onResetCamera={resetCamera}
            urlInput={urlInput}
            onUrlInputChange={setUrlInput}
            onLoadUrl={loadCustomUrl}
            onClearUrl={clearCustomUrl}
          />

          {loadError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {loadError}
            </Alert>
          )}

          {/* พื้นที่แสดงผล 3D — key เปลี่ยน = remount = รีเซ็ตกล้อง */}
          <Paper
            variant="outlined"
            sx={{ borderRadius: 3, overflow: "hidden", height: 560 }}
          >
            <ModelViewerLoader
              key={`${resetKey}-${modelUrl}`}
              modelUrl={modelUrl}
              autoRotate={autoRotate}
              onError={setLoadError}
            />
          </Paper>
        </>
      )}
    </Box>
  );
}
