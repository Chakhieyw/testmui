"use client";

// ModelControls — แผงควบคุมของหน้า 3D Preview (ไม่มี state ของตัวเอง ทุกอย่างรับผ่าน props)
// แถวบน: เลือกไฟล์โมเดล / Auto rotate / Reset camera
// แถวล่าง: โหลดโมเดลจาก URL ที่พิมพ์เอง
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import FormControlLabel from "@mui/material/FormControlLabel";
import Paper from "@mui/material/Paper";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import RestartAltRounded from "@mui/icons-material/RestartAltRounded";
import { MODEL_OPTIONS } from "../_lib/models";

type ModelControlsProps = {
  selectedModel: string;
  isCustomUrl: boolean; // true = ใช้ URL ที่พิมพ์เอง → ไม่ไฮไลต์ปุ่มไฟล์
  onSelectModel: (url: string) => void;

  autoRotate: boolean;
  onAutoRotateChange: (value: boolean) => void;
  onResetCamera: () => void;

  urlInput: string;
  onUrlInputChange: (value: string) => void;
  onLoadUrl: () => void;
  onClearUrl: () => void;
};

export default function ModelControls({
  selectedModel,
  isCustomUrl,
  onSelectModel,
  autoRotate,
  onAutoRotateChange,
  onResetCamera,
  urlInput,
  onUrlInputChange,
  onLoadUrl,
  onClearUrl,
}: ModelControlsProps) {
  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 3, mb: 2.5 }}>
      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", alignItems: "center" }}>
        <ToggleButtonGroup
          value={isCustomUrl ? null : selectedModel}
          exclusive
          size="small"
          onChange={(_, value: string | null) => {
            if (value) onSelectModel(value); // กดปุ่มเดิมซ้ำ = null → ไม่ทำอะไร
          }}
        >
          {MODEL_OPTIONS.map((option) => (
            <ToggleButton key={option.value} value={option.value}>
              {option.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        <FormControlLabel
          label="Auto rotate"
          control={
            <Switch
              size="small"
              checked={autoRotate}
              onChange={(e) => onAutoRotateChange(e.target.checked)}
            />
          }
        />

        <Button
          variant="outlined"
          size="small"
          startIcon={<RestartAltRounded />}
          onClick={onResetCamera}
          sx={{ ml: "auto" }}
        >
          Reset camera
        </Button>
      </Box>

      {/* วางไฟล์ใน public/models/ แล้วใช้ /models/xxx.glb หรือใส่ URL เว็บอื่น (ต้องเปิด CORS) */}
      <Box sx={{ display: "flex", gap: 1.5, mt: 2, flexWrap: "wrap" }}>
        <TextField
          size="small"
          placeholder="/models/cassini.glb or https://…"
          value={urlInput}
          onChange={(e) => onUrlInputChange(e.target.value)}
          sx={{ flexGrow: 1, minWidth: 280 }}
        />
        <Button
          variant="contained"
          size="small"
          onClick={onLoadUrl}
          disabled={!urlInput.trim()}
        >
          Load model
        </Button>
        <Button variant="text" size="small" onClick={onClearUrl}>
          Use model files
        </Button>
      </Box>
    </Paper>
  );
}
