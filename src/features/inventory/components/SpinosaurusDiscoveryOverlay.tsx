"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { Backpack, Sparkles } from "lucide-react";
import { soundEngine } from "@/lib/audio/soundEngine";

export const SPINOSAURUS_STL_PARTS: Record<
  string,
  {
    stlUrl: string;
    titulo: string;
    subtitulo: string;
    rimColor: number;
  }
> = {
  // Triceratops
  TRIC_CRANIO: {
    stlUrl: "/assets/models/triceratops/cabeca.stl",
    titulo: "Crânio de Triceratops",
    subtitulo: "Chifres e Escudo Ósseo • Fóssil 3D",
    rimColor: 0xf97316,
  },
  TRIC_CORPO: {
    stlUrl: "/assets/models/triceratops/corpo.stl",
    titulo: "Corpo & Patas de Triceratops",
    subtitulo: "Torso e Patas Robustas • Fóssil 3D",
    rimColor: 0xf97316,
  },
  TRIC_CAUDA: {
    stlUrl: "/assets/models/triceratops/cauda.stl",
    titulo: "Cauda de Triceratops",
    subtitulo: "Cauda de Equilíbrio • Fóssil 3D",
    rimColor: 0xf97316,
  },

  // Spinossauro
  SPIN_CRANIO: {
    stlUrl: "/assets/models/espinossauro/cabeca.stl",
    titulo: "Crânio de Spinossauro",
    subtitulo: "Focinho de Pescador • Fóssil 3D",
    rimColor: 0x34d399,
  },
  SPIN_CORPO: {
    stlUrl: "/assets/models/espinossauro/corpo.stl",
    titulo: "Corpo & Patas de Spinossauro",
    subtitulo: "Vela Dorsal Gigante • Fóssil 3D",
    rimColor: 0x34d399,
  },
  SPIN_CAUDA: {
    stlUrl: "/assets/models/espinossauro/cauda.stl",
    titulo: "Cauda de Spinossauro",
    subtitulo: "Cauda em Remo • Fóssil 3D",
    rimColor: 0x34d399,
  },

  // Pterodátilo
  PTER_CRANIO: {
    stlUrl: "/assets/models/pterodatilo/cabeca.stl",
    titulo: "Crânio de Pterodátilo",
    subtitulo: "Bico Longo e Crista • Fóssil 3D",
    rimColor: 0xfbbf24,
  },
  PTER_CORPO: {
    stlUrl: "/assets/models/pterodatilo/corpo.stl",
    titulo: "Corpo & Patas de Pterodátilo",
    subtitulo: "Ossos Leves e Asas • Fóssil 3D",
    rimColor: 0xfbbf24,
  },
  PTER_CAUDA: {
    stlUrl: "/assets/models/pterodatilo/cauda.stl",
    titulo: "Cauda de Pterodátilo",
    subtitulo: "Garras e Leme Caudal • Fóssil 3D",
    rimColor: 0xfbbf24,
  },

  // Mosassauro
  MOSA_CRANIO: {
    stlUrl: "/assets/models/mosassauro/cabeca.stl",
    titulo: "Crânio de Mosassauro",
    subtitulo: "Mandíbula Marinha • Fóssil 3D",
    rimColor: 0x38bdf8,
  },
  MOSA_CORPO: {
    stlUrl: "/assets/models/mosassauro/corpo.stl",
    titulo: "Corpo & Patas de Mosassauro",
    subtitulo: "Costelas e Nadadeiras • Fóssil 3D",
    rimColor: 0x38bdf8,
  },
  MOSA_CAUDA: {
    stlUrl: "/assets/models/mosassauro/cauda.stl",
    titulo: "Cauda de Mosassauro",
    subtitulo: "Cauda Hidrodinâmica • Fóssil 3D",
    rimColor: 0x38bdf8,
  },

  // Brontossauro
  BRON_CRANIO: {
    stlUrl: "/assets/models/brontossauro/cabeca.stl",
    titulo: "Crânio de Brontossauro",
    subtitulo: "Cabeça e Pescoço Longo • Fóssil 3D",
    rimColor: 0x84cc16,
  },
  BRON_CORPO: {
    stlUrl: "/assets/models/brontossauro/corpo.stl",
    titulo: "Corpo & Patas de Brontossauro",
    subtitulo: "Tronco Gigante e Patas • Fóssil 3D",
    rimColor: 0x84cc16,
  },
  BRON_CAUDA: {
    stlUrl: "/assets/models/brontossauro/cauda.stl",
    titulo: "Cauda de Brontossauro",
    subtitulo: "Cauda Chicote • Fóssil 3D",
    rimColor: 0x84cc16,
  },
};

export function isSpinosaurusAnimatedTag(tagUid: string): boolean {
  return Boolean(SPINOSAURUS_STL_PARTS[tagUid]);
}

interface SpinosaurusDiscoveryOverlayProps {
  tagUid: string | null;
  onArriveAtBackpack: () => void;
  onComplete: () => void;
}

type AnimPhase = "entering" | "showcase" | "flying";

export function SpinosaurusDiscoveryOverlay({
  tagUid,
  onArriveAtBackpack,
  onComplete,
}: SpinosaurusDiscoveryOverlayProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const phaseRef = useRef<AnimPhase>("entering");
  const [phase, setPhase] = useState<AnimPhase>("entering");
  const [flyOffset, setFlyOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });

  const onArriveRef = useRef(onArriveAtBackpack);
  const onCompleteRef = useRef(onComplete);
  onArriveRef.current = onArriveAtBackpack;
  onCompleteRef.current = onComplete;

  const partInfo = tagUid ? SPINOSAURUS_STL_PARTS[tagUid] : null;

  useEffect(() => {
    if (!tagUid || !partInfo) return;

    let cancelled = false;
    let animFrameId = 0;
    const timers: Array<ReturnType<typeof setTimeout>> = [];

    phaseRef.current = "entering";
    setPhase("entering");
    setFlyOffset({ x: 0, y: 0 });

    const enterRaf = requestAnimationFrame(() => {
      if (!cancelled) {
        phaseRef.current = "showcase";
        setPhase("showcase");
      }
    });

    soundEngine.playFossilDiscovery();

    // Configura cena 3D transparente para renderizar o STL real da peça
    const container = mountRef.current;
    let renderer: THREE.WebGLRenderer | null = null;
    let loadedGeometry: THREE.BufferGeometry | null = null;
    let loadedMaterial: THREE.MeshStandardMaterial | null = null;

    let sequenceStarted = false;
    const startFlightSequence = () => {
      if (sequenceStarted || cancelled) return;
      sequenceStarted = true;

      // Após exibir a peça 3D girando no centro, voa direto para o botão da Mochila
      const flyTimer = setTimeout(() => {
        if (cancelled) return;

        let dx = -window.innerWidth * 0.28;
        let dy = -window.innerHeight * 0.36;

        const backpackBtn =
          document.getElementById("dinosql-backpack-tab-btn") ||
          document.getElementById("dinosql-mobile-backpack-target");
        if (backpackBtn) {
          const rect = backpackBtn.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            dx = rect.left + rect.width / 2 - window.innerWidth / 2;
            dy = rect.top + rect.height / 2 - window.innerHeight / 2;
          }
        }

        setFlyOffset({ x: dx, y: dy });
        phaseRef.current = "flying";
        setPhase("flying");

        const arriveTimer = setTimeout(() => {
          if (cancelled) return;
          soundEngine.playBackpackStore();
          onArriveRef.current();
        }, 720);
        timers.push(arriveTimer);

        const doneTimer = setTimeout(() => {
          if (cancelled) return;
          onCompleteRef.current();
        }, 900);
        timers.push(doneTimer);
      }, 2200);

      timers.push(flyTimer);
    };

    // Fallback caso a rede demore mais de 1.2s para carregar o STL
    const fallbackStartTimer = setTimeout(() => {
      startFlightSequence();
    }, 1200);
    timers.push(fallbackStartTimer);

    if (container) {
      const size = 340;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      camera.position.set(0, 0, 4.4);
      camera.lookAt(0, 0, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(size, size);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      container.innerHTML = "";
      container.appendChild(renderer.domElement);

      // Iluminação dramática de museu/descoberta paleontológica
      const hemi = new THREE.HemisphereLight(0xfffbeb, 0x451a03, 1.4);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xffedd5, 2.2);
      keyLight.position.set(2.8, 3.6, 5.5);
      scene.add(keyLight);

      const rimLight = new THREE.PointLight(partInfo.rimColor, 1.7, 15);
      rimLight.position.set(-3.5, -1.8, 3.2);
      scene.add(rimLight);

      const warmBackLight = new THREE.PointLight(0xfbbf24, 1.4, 15);
      warmBackLight.position.set(2.5, -2.5, 2.5);
      scene.add(warmBackLight);

      const pivotGroup = new THREE.Group();
      scene.add(pivotGroup);

      const loader = new STLLoader();
      loader.load(
        partInfo.stlUrl,
        (geometry) => {
          if (cancelled) {
            geometry.dispose();
            return;
          }

          loadedGeometry = geometry;
          if (!geometry.attributes.normal) {
            geometry.computeVertexNormals();
          }

          geometry.computeBoundingBox();
          const bbox = geometry.boundingBox!;
          const minZ = bbox.min.z;

          // Aplica pintura paleontológica em duas cores reais:
          // Base rochosa marrom-arenito (z <= 10.35mm) e relevo ósseo marfim (z > 10.35mm)
          const posAttr = geometry.attributes.position;
          const normAttr = geometry.attributes.normal;
          const colors = new Float32Array(posAttr.count * 3);

          const boneTop = new THREE.Color("#FCF3DC");
          const boneSide = new THREE.Color("#E5CFA0");
          const rockTop = new THREE.Color("#8B5A2B");
          const rockSide = new THREE.Color("#5E3A1A");

          for (let i = 0; i < posAttr.count; i++) {
            const relZ = posAttr.getZ(i) - minZ;
            const nz = normAttr ? normAttr.getZ(i) : 1;
            let c: THREE.Color;

            if (relZ > 10.35) {
              c = nz > 0.55 ? boneTop : boneSide;
            } else {
              c = nz > 0.55 ? rockTop : rockSide;
            }

            colors[i * 3] = c.r;
            colors[i * 3 + 1] = c.g;
            colors[i * 3 + 2] = c.b;
          }

          geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

          // Centraliza e normaliza escala para caber perfeitamente no quadro 3D
          const dims = new THREE.Vector3();
          bbox.getSize(dims);
          const maxDim = Math.max(dims.x, dims.y, dims.z) || 100;
          geometry.center();

          loadedMaterial = new THREE.MeshStandardMaterial({
            vertexColors: true,
            roughness: 0.42,
            metalness: 0.08,
          });

          const mesh = new THREE.Mesh(geometry, loadedMaterial);
          const normalizedScale = 2.45 / maxDim;
          mesh.scale.setScalar(normalizedScale);

          pivotGroup.add(mesh);
          startFlightSequence();
        },
        undefined,
        () => {
          startFlightSequence();
        }
      );

      const startTime = performance.now();
      const animate = (now: number) => {
        if (cancelled || !renderer) return;
        animFrameId = requestAnimationFrame(animate);

        const elapsed = (now - startTime) / 1000;

        if (phaseRef.current === "flying") {
          // Gira mais rápido enquanto voa para dentro da Mochila
          pivotGroup.rotation.y += 0.16;
          pivotGroup.rotation.z -= 0.08;
        } else {
          // Entrada elástica nos primeiros 0.45s + vitrine 3D suave mostrando o relevo do osso
          const introProgress = Math.min(1, elapsed / 0.45);
          const easeOutBack =
            1 +
            2.2 * Math.pow(introProgress - 1, 3) +
            1.2 * Math.pow(introProgress - 1, 2);
          const currentScale = Math.max(0.1, easeOutBack);
          pivotGroup.scale.setScalar(currentScale);

          const introSpin = (1 - introProgress) * Math.PI * 1.2;
          pivotGroup.rotation.y = introSpin + Math.sin(elapsed * 2.3) * 0.52;
          pivotGroup.rotation.x = -0.18 + Math.cos(elapsed * 1.7) * 0.14;
          pivotGroup.position.y = Math.sin(elapsed * 3.2) * 0.08;
        }

        renderer.render(scene, camera);
      };

      animFrameId = requestAnimationFrame(animate);
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(enterRaf);
      cancelAnimationFrame(animFrameId);
      timers.forEach(clearTimeout);
      if (loadedGeometry) loadedGeometry.dispose();
      if (loadedMaterial) loadedMaterial.dispose();
      if (renderer) renderer.dispose();
    };
  }, [tagUid, partInfo]);

  if (!tagUid || !partInfo) return null;

  const isFlying = phase === "flying";
  const isEntering = phase === "entering";

  return (
    <div
      className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center overflow-hidden"
      aria-live="polite"
    >
      {/* Fundo escuro cinematográfico que some suavemente quando a peça voa para a Mochila */}
      <div
        className={`absolute inset-0 bg-slate-950/70 backdrop-blur-[3px] transition-opacity duration-500 ${
          isFlying || isEntering ? "opacity-0" : "opacity-100"
        }`}
      />

      {/* Container voador da peça 3D (Centro -> Botão da Mochila) */}
      <div
        style={{
          transform: isFlying
            ? `translate3d(${flyOffset.x}px, ${flyOffset.y}px, 0) scale(0.11)`
            : isEntering
            ? "translate3d(0px, 24px, 0) scale(0.35)"
            : "translate3d(0px, 0px, 0) scale(1)",
          transition: isFlying
            ? "transform 760ms cubic-bezier(0.34, 0, 0.18, 1), opacity 760ms ease-in"
            : "transform 420ms cubic-bezier(0.18, 1.25, 0.4, 1), opacity 300ms ease-out",
          opacity: isEntering ? 0 : 1,
        }}
        className="relative flex flex-col items-center justify-center"
      >
        {/* Halo luminoso dourado/esmeralda atrás do fóssil 3D */}
        <div
          className={`absolute w-72 h-72 rounded-full bg-gradient-to-tr from-amber-400/35 via-emerald-400/30 to-yellow-200/35 blur-2xl transition-opacity duration-300 ${
            isFlying ? "opacity-60 scale-75" : "opacity-100 animate-pulse"
          }`}
        />

        {/* Anel brilhante ao redor da peça */}
        <div
          className={`relative w-[320px] h-[320px] sm:w-[340px] sm:h-[340px] rounded-full flex items-center justify-center ${
            isFlying
              ? "ring-8 ring-amber-300/80 bg-amber-300/25"
              : "ring-2 ring-amber-300/40 bg-amber-400/10"
          }`}
        >
          <div
            ref={mountRef}
            className="w-[340px] h-[340px] flex items-center justify-center drop-shadow-[0_18px_28px_rgba(0,0,0,0.65)]"
          />
        </div>

        {/* Legenda de Descoberta (Some enquanto a peça voa para a Mochila) */}
        <div
          className={`-mt-3 bg-[#FDF8EC] border-4 border-amber-400 text-slate-900 px-6 py-3 rounded-3xl shadow-2xl text-center transition-all duration-300 ${
            isFlying
              ? "opacity-0 scale-75 -translate-y-4"
              : "opacity-100 scale-100"
          }`}
        >
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-3 py-0.5 rounded-full mb-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Fóssil Descoberto!</span>
          </div>
          <div className="font-display font-black text-lg sm:text-xl text-emerald-950 leading-tight">
            {partInfo.titulo}
          </div>
          <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-amber-800 mt-1">
            <Backpack className="w-3.5 h-3.5 text-amber-600" />
            <span>Indo para a sua Mochila...</span>
          </div>
        </div>
      </div>
    </div>
  );
}
