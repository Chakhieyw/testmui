// โหลดไฟล์โมเดล 3D — เลือก loader ตามนามสกุล (.glb/.gltf, .stl, .obj)
import {
  BufferGeometry,
  Mesh,
  MeshStandardMaterial,
  Object3D,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";

// วัสดุสำหรับไฟล์ที่ไม่มีวัสดุในตัว (STL / OBJ ที่ไม่มี .mtl)
function createMaterial() {
  return new MeshStandardMaterial({
    color: "#6366f1", // สีม่วง-น้ำเงิน ใกล้สี primary ของธีม
    roughness: 0.35,
    metalness: 0.2,
  });
}

// ดึงนามสกุลไฟล์จาก URL (ตัด ?query และ #hash ออกก่อน)
function getExtension(url: string) {
  return url.split(/[?#]/)[0].split(".").pop()?.toLowerCase();
}

export function loadModel(
  url: string,
  onLoad: (object: Object3D) => void,
  onError: (error: unknown) => void,
) {
  switch (getExtension(url)) {
    case "stl":
      new STLLoader().load(
        url,
        (geometry: BufferGeometry) => {
          geometry.computeVertexNormals(); // กันกรณี STL ไม่มี normal
          onLoad(new Mesh(geometry, createMaterial()));
        },
        undefined,
        onError,
      );
      break;

    case "obj":
      new OBJLoader().load(
        url,
        (obj) => {
          // OBJ ไม่มี .mtl → ใส่วัสดุให้ทุก mesh
          obj.traverse((child) => {
            if (child instanceof Mesh) child.material = createMaterial();
          });
          onLoad(obj);
        },
        undefined,
        onError,
      );
      break;

    default: // .glb / .gltf
      new GLTFLoader().load(url, (gltf) => onLoad(gltf.scene), undefined, onError);
  }
}
