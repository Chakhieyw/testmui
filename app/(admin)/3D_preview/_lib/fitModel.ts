// ปรับโมเดลให้พอดีฉาก: scale ให้ด้านยาวสุด ≈ 2.2 หน่วย + จัดกึ่งกลาง + วางก้นบนพื้นกริด
// (ไฟล์จากภายนอกมีขนาดต่างกันมาก บางไฟล์ใช้หน่วยเซนติเมตร — ต้อง normalize เสมอ)
import { Box3, Object3D, Vector3 } from "three";

const TARGET_SIZE = 2.2;

export function fitModel(model: Object3D) {
  const size = new Box3().setFromObject(model).getSize(new Vector3());
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  model.scale.setScalar(TARGET_SIZE / maxDim);

  // วัดกล่องใหม่หลัง scale แล้วเลื่อนให้อยู่กลางแกน x/z และก้นแตะพื้น
  const box = new Box3().setFromObject(model);
  const center = box.getCenter(new Vector3());
  model.position.x -= center.x;
  model.position.z -= center.z;
  model.position.y -= box.min.y;
  return model;
}
