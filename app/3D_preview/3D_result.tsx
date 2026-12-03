"use client";

// ThreeResult — ตัวแสดงผล 3D ด้วย three.js (ไม่มี UI อื่น แค่ canvas + ฉาก 3D)
// รับ modelType เลือกรูปทรงเดโม่ (cube/sphere/torus/knot) — เปลี่ยนแล้วแทนที่ mesh ให้เอง
// หมุนด้วยเมาส์ได้ (OrbitControls), หมุนเองได้ (autoRotate), ยืดหยุ่นตามขนาดจริงของ container
import { useEffect, useRef } from "react";
import {
  AmbientLight,
  Box3,
  BoxGeometry,
  DirectionalLight,
  Fog,
  GridHelper,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  TorusGeometry,
  TorusKnotGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export type ModelType = "cube" | "sphere" | "torus" | "knot";

type ThreeResultProps = {
  modelType?: ModelType; // รูปทรงเดโม่ (ใช้เมื่อไม่ได้ส่ง modelUrl)
  autoRotate?: boolean; // หมุนโมเดลเองไหม
  modelUrl?: string; // URL ไฟล์โมเดล .glb/.gltf — ใส่มา = โหลดไฟล์จริงแทนรูปทรงเดโม่
  onError?: (message: string) => void; // callback เมื่อโหลดไฟล์ล้มเหลว
};

// ฟังก์ชันสร้าง mesh ตามชนิด — แยกออกมาเพื่อให้ useEffect อ่านง่าย
function createMesh(modelType: ModelType): Mesh {
  const material = new MeshStandardMaterial({
    color: "#6366f1", // สีม่วง-น้ำเงิน ใกล้สี primary ของธีม
    roughness: 0.35,
    metalness: 0.2,
  });

  switch (modelType) {
    case "sphere":
      return new Mesh(new SphereGeometry(1.2, 48, 48), material);
    case "torus":
      return new Mesh(new TorusGeometry(1, 0.4, 32, 96), material);
    case "knot":
      return new Mesh(new TorusKnotGeometry(0.9, 0.3, 160, 24), material);
    default:
      return new Mesh(new BoxGeometry(1.8, 1.8, 1.8), material);
  }
}

export default function ThreeResult({
  modelType = "cube",
  autoRotate = true,
  modelUrl,
  onError,
}: ThreeResultProps) {
  const containerRef = useRef<HTMLDivElement>(null); // div ครอบ canvas — ใช้ขนาดจริงจาก CSS

  // ปรับโมเดลที่โหลดมาให้พอดีฉาก: scale ให้ยาวสุด ≈ 2.2 หน่วย + จัดกึ่งกลาง + ยกเหนือกริด
  // (ไฟล์จากภายนอกมีขนาดแตกต่างกันมาก หน่วยบางไฟล์เป็นเซนติเมตร — ต้อง normalize เสมอ)
  const fitModel = (model: Group) => {
    const box = new Box3().setFromObject(model); // กล่องครอบโมเดลทั้งหมด
    const size = box.getSize(new Vector3()); // ขนาดกว้าง×สูง×ลึก
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 2.2 / maxDim;
    model.scale.setScalar(scale);

    // จัดกึ่งกลางแกน x/z และวางก้นโมเดลที่พื้นกริด
    const box2 = new Box3().setFromObject(model);
    const center = box2.getCenter(new Vector3());
    model.position.x -= center.x;
    model.position.z -= center.z;
    model.position.y -= box2.min.y;
    return model;
  };

  // สร้างฉากครั้งเดียวตอน mount + สร้าง mesh ใหม่เมื่อเปลี่ยน modelType
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // ===== ฉาก / กล้อง / ผู้เรนเดอร์ =====
    const scene = new Scene();
    scene.fog = new Fog(0x111318, 8, 26); // หมอกด้านหลังให้ขอบฉากจางออกเนียน

    const camera = new PerspectiveCamera(
      45,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100,
    );
    camera.position.set(4.5, 3.5, 5.5); // มุมมองสามส่วนสี่ (เห็นทั้งด้านบนและด้านข้าง)

    const renderer = new WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // จำกัด pixel ratio กันการ์ดจอโหลดหนักเกิน
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    // ===== แสง =====
    scene.add(new AmbientLight(0xffffff, 0.5)); // แสงรอบทิศ ให้ทุกด้านไม่ดำ
    const keyLight = new DirectionalLight(0xffffff, 2.2); // แสงหลักจากบนขวา
    keyLight.position.set(5, 8, 5);
    scene.add(keyLight);
    const fillLight = new DirectionalLight(0x93c5fd, 0.8); // แสงเติมสีฟ้าจากซ้าย ให้เงามีมิติ
    fillLight.position.set(-6, 2, -3);
    scene.add(fillLight);

    // ===== พื้นกริด + โมเดล =====
    const grid = new GridHelper(12, 24, 0x555866, 0x2a2d35); // พื้นเส้นตารางช่วยรับมิติ
    grid.position.y = 0;
    scene.add(grid);
    const group = new Group();
    group.position.y = 0.2; // ยกกลุ่มให้ลอยเหนือกริดนิดหนึ่ง
    scene.add(group);

    // ===== ใส่โมเดล: โหลดไฟล์ GLB ถ้ามี modelUrl, ไม่งั้นใช้รูปทรงเดโม่ =====
    if (modelUrl) {
      const loader = new GLTFLoader();
      loader.load(
        modelUrl,
        // onLoad — GLTF อาจมีหลาย object ซ้อน จึงห่อเป็น Group เดียวแล้ว fit ให้พอดีฉาก
        (gltf) => {
          group.add(fitModel(gltf.scene));
        },
        undefined,
        // onError — URL ผิด/ไฟล์เสีย/CORS โดนบล็อก มาจบที่นี่
        (error) => {
          console.error("Failed to load model:", error);
          onError?.("Failed to load model. Check the URL, file and CORS.");
          // แสดงกล่องแทน เพื่อให้เห็นว่าฉากยังทำงาน (ไม่ใช่หน้าว่าง)
          group.add(createMesh("cube"));
        },
      );
    } else {
      group.add(createMesh(modelType));
    }

    // ===== ควบคุมกล้องด้วยเมาส์ =====
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; // หมุนแล้วหน่วงนุ่ม ๆ ไม่กระชาก
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 1.5;

    // ===== วนเรนเดอร์แบบ "demand" — วาดเฉพาะเมื่อมีอะไรเปลี่ยน ไม่วาดถ้านิ่ง =====
    // (แนวคิดเดียวกับ frameloop="demand" ของ react-three-fiber แต่ทำเองใน vanilla)
    // - needsRender = ธงว่า "เฟรมนี้มีอะไรเปลี่ยน ต้องวาดใหม่"
    // - OrbitControls ยิง event "change" ทุกครั้งที่มุมกล้องเปลี่ยน (ลากเมาส์/หมุน damping/autoRotate)
    // - ผลคือ: ปิด autoRotate แล้วไม่ลากเมาส์ = loop ยังรันแต่ไม่วาดภาพ = GPU ทำงาน ~0
    let needsRender = true; // เฟรมแรกต้องวาดเสมอ
    const invalidate = () => {
      needsRender = true;
    };
    controls.addEventListener("change", invalidate);

    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      if (autoRotate || needsRender) {
        controls.update(); // ต้องเรียกเมื่อวาด เพื่อ damping/autoRotate ทำงานต่อเนื่อง
        renderer.render(scene, camera);
        needsRender = false;
      }
    };
    animate();

    // ResizeObserver = ปรับกล้อง/canvas เมื่อ container ถูกย่อ-ขยาย
    const resizeObserver = new ResizeObserver(() => {
      const width = container.clientWidth;
      const height = Math.max(container.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      invalidate(); // ขนาดเปลี่ยน = ต้องวาดใหม่อีกเฟรม
    });
    resizeObserver.observe(container);

    // ===== เก็บกวาดเมื่อ component ถูกถอดออก (กัน memory leak) =====
    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener("change", invalidate);
      controls.dispose();
      renderer.dispose();
      container.removeChild(renderer.domElement);
      scene.traverse((obj) => {
        // ปล่อย geometry/material ทุกชิ้นที่สร้างไว้
        if (obj instanceof Mesh) {
          obj.geometry.dispose();
          (obj.material as MeshStandardMaterial).dispose();
        }
      });
    };
  }, [modelType, autoRotate, modelUrl, onError]);

  // div นี้ยืดเต็ม parent (page กำหนดความสูงให้) — canvas จะถูกยัดเข้ามาข้างใน
  return <div ref={containerRef} style={{ width: "100%", height: "100%" }} />;
}
