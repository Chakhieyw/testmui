// รายการไฟล์โมเดลใน public/models/ — แก้ที่นี่ที่เดียวเมื่อเพิ่ม/ลบไฟล์
// label = ข้อความบนปุ่ม, value = URL ที่ส่งให้ ModelViewer
export type ModelOption = { label: string; value: string };

export const MODEL_OPTIONS: ModelOption[] = [
  { label: "Cassini (GLB)", value: "/models/cassini.glb" },
  { label: "Shell occlusion (STL)", value: "/models/shell_occlusion_u.stl" },
  { label: "Teeth (OBJ)", value: "/models/teeth.obj" },
];

export const DEFAULT_MODEL_URL = MODEL_OPTIONS[0].value;
