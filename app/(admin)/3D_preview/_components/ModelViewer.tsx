"use client";

// ModelViewer — canvas + ฉาก 3D ด้วย three.js (ไม่มี UI อื่น)
// โหลดโมเดลจาก modelUrl, หมุนด้วยเมาส์ได้ (OrbitControls), ขนาดตาม container
import { useEffect, useRef } from "react";
import {
  AmbientLight,
  DirectionalLight,
  Fog,
  GridHelper,
  Group,
  Material,
  Mesh,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { fitModel } from "../_lib/fitModel";
import { loadModel } from "../_lib/loadModel";

type ModelViewerProps = {
  modelUrl: string; // URL ไฟล์ .glb/.gltf/.stl/.obj
  autoRotate?: boolean; // หมุนโมเดลเองไหม
  onError?: (message: string) => void; // เรียกเมื่อโหลดไฟล์ล้มเหลว
};

// ===== ฉาก =====

function createScene() {
  const scene = new Scene();
  scene.fog = new Fog(0x111318, 8, 26); // หมอกให้ขอบฉากจางออกเนียน

  scene.add(new AmbientLight(0xffffff, 0.5)); // แสงรอบทิศ ให้ทุกด้านไม่ดำ

  const keyLight = new DirectionalLight(0xffffff, 2.2); // แสงหลักจากบนขวา
  keyLight.position.set(5, 8, 5);
  scene.add(keyLight);

  const fillLight = new DirectionalLight(0x93c5fd, 0.8); // แสงเติมสีฟ้าจากซ้าย
  fillLight.position.set(-6, 2, -3);
  scene.add(fillLight);

  scene.add(new GridHelper(12, 24, 0x555866, 0x2a2d35)); // พื้นกริดช่วยรับมิติ
  return scene;
}

// ปล่อย geometry/material ของทุก mesh (material อาจเป็น array ใน GLB/OBJ)
function disposeScene(scene: Scene) {
  scene.traverse((obj) => {
    if (!(obj instanceof Mesh)) return;
    obj.geometry.dispose();
    const materials: Material[] = Array.isArray(obj.material)
      ? obj.material
      : [obj.material];
    materials.forEach((m) => m.dispose());
  });
}

// ===== Component =====

export default function ModelViewer({
  modelUrl,
  autoRotate = true,
  onError,
}: ModelViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // สร้างฉากตอน mount และสร้างใหม่เมื่อ props เปลี่ยน
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false; // กัน callback ของไฟล์ที่โหลดเสร็จหลังถูกถอดออก

    // กล้อง + renderer
    const camera = new PerspectiveCamera(
      45,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100,
    );
    camera.position.set(4.5, 3.5, 5.5); // มุมสามส่วนสี่

    const renderer = new WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // กันการ์ดจอโหลดหนัก
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    // ฉาก + กลุ่มที่ใส่โมเดล
    const scene = createScene();
    const group = new Group();
    group.position.y = 1; // ยกให้ลอยเหนือกริดนิดหนึ่ง
    scene.add(group);

    // ควบคุมกล้องด้วยเมาส์
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 1.5;

    // วาดเฉพาะเมื่อมีอะไรเปลี่ยน (on-demand) — นิ่งอยู่ = GPU แทบไม่ทำงาน
    let needsRender = true;
    const invalidate = () => {
      needsRender = true;
    };
    controls.addEventListener("change", invalidate);

    // โหลดโมเดล
    loadModel(
      modelUrl,
      (object) => {
        if (disposed) return;
        group.add(fitModel(object));
        invalidate();
      },
      (error) => {
        if (disposed) return;
        console.error("Failed to load model:", error);
        onError?.("Failed to load model. Check the URL, file and CORS.");
      },
    );

    // render loop
    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      if (autoRotate || needsRender) {
        controls.update(); // ต้องเรียกเพื่อให้ damping/autoRotate ต่อเนื่อง
        renderer.render(scene, camera);
        needsRender = false;
      }
    };
    animate();

    // ปรับกล้อง/canvas เมื่อ container เปลี่ยนขนาด
    const resizeObserver = new ResizeObserver(() => {
      const width = container.clientWidth;
      const height = Math.max(container.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      invalidate();
    });
    resizeObserver.observe(container);

    // เก็บกวาดเมื่อถอด component (กัน memory leak)
    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener("change", invalidate);
      controls.dispose();
      disposeScene(scene);
      renderer.dispose();
      container.removeChild(renderer.domElement);
    };
  }, [modelUrl, autoRotate, onError]);

  return <div ref={containerRef} style={{ width: "100%", height: "100%" }} />;
}
