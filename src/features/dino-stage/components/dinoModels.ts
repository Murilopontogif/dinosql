import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import type { DinoCode } from "@/types/dino.types";

const models: Partial<Record<DinoCode, { name: string; size: number }>> = {
  TRIC: { name: "triceratops", size: 3.2 },
  SPIN: { name: "espinossauro", size: 3.5 },
  MOSA: { name: "mosassauro", size: 3.6 },
  BRON: { name: "brontossauro", size: 3.7 },
};

export function disposeDinoScene(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (mesh.geometry) geometries.add(mesh.geometry);
    if (mesh.material) {
      for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        materials.add(material);
        for (const value of Object.values(material)) {
          if (value instanceof THREE.Texture) textures.add(value);
        }
      }
    }
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
  const images = new Set<ImageBitmap>();
  textures.forEach((texture) => {
    if (typeof ImageBitmap !== "undefined" && texture.image instanceof ImageBitmap) {
      images.add(texture.image);
    }
    texture.dispose();
  });
  images.forEach((image) => image.close());
}

export function replaceDinoModel(
  code: DinoCode,
  root: THREE.Group,
  onReplaced: (model: THREE.Group) => void
): () => void {
  const entry = models[code];
  if (!entry) return () => {};

  disposeDinoScene(root);
  root.clear();

  let cancelled = false;
  const url = `/assets/models/${entry.name}/${entry.name}.glb`;
  new GLTFLoader().load(url, ({ scene }) => {
    if (cancelled) {
      disposeDinoScene(scene);
      return;
    }

    const bounds = new THREE.Box3().setFromObject(scene);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    const scale = entry.size / Math.max(size.x, size.y, size.z);
    scene.scale.multiplyScalar(scale);
    scene.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);

    const model = new THREE.Group();
    model.add(scene);
    root.add(model);
    onReplaced(model);
  }, undefined, (error) => {
    if (!cancelled) console.warn("Falha ao carregar o modelo do DinoSQL", url, error);
  });

  return () => { cancelled = true; };
}
