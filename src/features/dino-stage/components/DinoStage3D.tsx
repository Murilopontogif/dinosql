"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { disposeDinoScene, replaceDinoModel } from "./dinoModels";
import {
  Flag,
  OctagonX,
  Volume2,
  BookOpen,
  Maximize2,
  Minimize2,
  Sparkles,
  X,
} from "lucide-react";
import {
  DinoCode,
  FossilPartType,
  ReconstructionResult,
} from "@/types/dino.types";
import { DINOS_CATALOG, PART_LABELS } from "@/lib/dinosData";
import { soundEngine } from "@/lib/audio/soundEngine";

interface DinoStage3DProps {
  activeAwakenedDino: DinoCode | null;
  previewDino: DinoCode | null;
  unlockedTags: string[];
  lastResult: ReconstructionResult | null;
  isAssembling: boolean;
  isDinoFullyCombined?: boolean;
  onRunQuery: () => void;
  onStopStage: () => void;
}

/** Constrói malha 3D estilizada e articulada para cada um dos 5 dinossauros */
export function buildProceduralDino(
  codigo: DinoCode,
  wireframe: boolean
): {
  root: THREE.Group;
  animParts: {
    head?: THREE.Object3D;
    tail?: THREE.Object3D;
    leftWing?: THREE.Object3D;
    rightWing?: THREE.Object3D;
    body?: THREE.Object3D;
  };
} {
  const root = new THREE.Group();
  const animParts: {
    head?: THREE.Object3D;
    tail?: THREE.Object3D;
    leftWing?: THREE.Object3D;
    rightWing?: THREE.Object3D;
    body?: THREE.Object3D;
  } = {};

  const mat = (hex: string, emissive = "#000000") =>
    new THREE.MeshStandardMaterial({
      color: wireframe ? "#38BDF8" : hex,
      emissive: wireframe ? "#0284C7" : emissive,
      emissiveIntensity: wireframe ? 0.55 : 0.05,
      roughness: 0.45,
      metalness: 0.08,
      wireframe,
    });

  const addEyes = (parent: THREE.Group, x: number, y: number, zSpread: number) => {
    const whiteMat = mat("#FFFFFF");
    const pupilMat = mat("#0F172A");
    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 14), whiteMat);
      eye.position.set(x, y, side * zSpread);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), pupilMat);
      pupil.position.set(x + 0.09, y, side * (zSpread + 0.05));
      parent.add(eye, pupil);
    });
  };

  if (codigo === "TRIC") {
    // Triceratops Laranja Vibrante
    const bodyMat = mat("#F97316");
    const accentMat = mat("#FDBA74");
    const hornMat = mat("#FEF3C7");

    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.72, 1.15, 12, 20), bodyMat);
    body.rotation.z = Math.PI / 2;
    body.position.set(-0.1, 1.05, 0);
    root.add(body);
    animParts.body = body;

    // 4 Patas Robustas
    [
      [-0.55, 0.45, 0.45],
      [-0.55, 0.45, -0.45],
      [0.48, 0.45, 0.45],
      [0.48, 0.45, -0.45],
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.9, 14), bodyMat);
      leg.position.set(lx, ly, lz);
      root.add(leg);
    });

    // Cabeça + Escudo Ósseo (Frill) + 3 Chifres
    const headGroup = new THREE.Group();
    headGroup.position.set(0.95, 1.25, 0);

    const frill = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.14, 20), accentMat);
    frill.rotation.z = Math.PI / 2.6;
    frill.position.set(-0.18, 0.32, 0);
    headGroup.add(frill);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.55, 18, 18), bodyMat);
    skull.scale.set(1.25, 0.95, 0.95);
    skull.position.set(0.25, -0.05, 0);
    headGroup.add(skull);

    // 2 Chifres longos superiores + 1 chifre nasal
    [-0.28, 0.28].forEach((zPos) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.78, 12), hornMat);
      horn.rotation.z = -Math.PI / 3.2;
      horn.position.set(0.45, 0.42, zPos);
      headGroup.add(horn);
    });
    const noseHorn = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.42, 12), hornMat);
    noseHorn.rotation.z = -Math.PI / 4;
    noseHorn.position.set(0.86, 0.14, 0);
    headGroup.add(noseHorn);

    addEyes(headGroup, 0.45, 0.08, 0.42);
    root.add(headGroup);
    animParts.head = headGroup;

    // Cauda
    const tailGroup = new THREE.Group();
    tailGroup.position.set(-0.9, 1.05, 0);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.15, 14), bodyMat);
    tail.rotation.z = Math.PI / 2.2;
    tail.position.set(-0.45, -0.05, 0);
    tailGroup.add(tail);
    root.add(tailGroup);
    animParts.tail = tailGroup;
  } else if (codigo === "SPIN") {
    // Spinossauro Verde Esmeralda com Vela Dorsal Gigante
    const bodyMat = mat("#10B981");
    const sailMat = mat("#047857");
    const spineMat = mat("#6EE7B7");

    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.6, 1.25, 12, 20), bodyMat);
    body.rotation.z = Math.PI / 2.4;
    body.position.set(-0.05, 1.25, 0);
    root.add(body);
    animParts.body = body;

    // Vela Dorsal Icônica nas costas
    const sail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, 0.12, 24, 1, false, 0, Math.PI),
      sailMat
    );
    sail.rotation.x = Math.PI / 2;
    sail.rotation.z = -0.15;
    sail.position.set(-0.1, 1.65, 0);
    root.add(sail);

    for (let i = -2; i <= 2; i++) {
      const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 8), spineMat);
      rib.position.set(-0.1 + i * 0.28, 2.0 - Math.abs(i) * 0.1, 0);
      root.add(rib);
    }

    // Pernas traseiras e braços
    [-0.35, 0.35].forEach((zPos) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 1.1, 12), bodyMat);
      leg.position.set(-0.2, 0.55, zPos);
      root.add(leg);

      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.55, 10), bodyMat);
      arm.rotation.z = -Math.PI / 4;
      arm.position.set(0.55, 1.05, zPos * 0.85);
      root.add(arm);
    });

    // Cabeça alongada de crocodilo
    const headGroup = new THREE.Group();
    headGroup.position.set(0.85, 1.85, 0);
    const skull = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.42, 0.48), bodyMat);
    skull.position.set(0.35, 0, 0);
    headGroup.add(skull);
    addEyes(headGroup, 0.15, 0.15, 0.22);
    root.add(headGroup);
    animParts.head = headGroup;

    // Cauda em formato de remo
    const tailGroup = new THREE.Group();
    tailGroup.position.set(-0.85, 1.05, 0);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.48, 0.18), sailMat);
    tail.position.set(-0.65, 0, 0);
    tailGroup.add(tail);
    root.add(tailGroup);
    animParts.tail = tailGroup;
  } else if (codigo === "PTER") {
    // Pterodátilo Dourado Voador (Petrie)
    const bodyMat = mat("#F59E0B");
    const wingMat = mat("#D97706");
    const beakMat = mat("#FDE68A");

    const flyerGroup = new THREE.Group();
    flyerGroup.position.set(0, 1.75, 0);

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.7, 10, 16), bodyMat);
    torso.rotation.z = Math.PI / 2.3;
    flyerGroup.add(torso);

    // Cabeça + Crista + Bico Longo
    const headGroup = new THREE.Group();
    headGroup.position.set(0.55, 0.35, 0);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 16), bodyMat);
    headGroup.add(skull);

    const crest = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.85, 12), wingMat);
    crest.rotation.z = Math.PI / 1.65;
    crest.position.set(-0.42, 0.25, 0);
    headGroup.add(crest);

    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.95, 12), beakMat);
    beak.rotation.z = -Math.PI / 2;
    beak.position.set(0.62, -0.04, 0);
    headGroup.add(beak);

    addEyes(headGroup, 0.15, 0.1, 0.28);
    flyerGroup.add(headGroup);
    animParts.head = headGroup;

    // Asas articuladas esquerda e direita
    const leftWing = new THREE.Group();
    leftWing.position.set(0.05, 0.12, 0.28);
    const lwMesh = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.07, 1.65), wingMat);
    lwMesh.position.set(-0.08, 0, 0.82);
    leftWing.add(lwMesh);
    flyerGroup.add(leftWing);
    animParts.leftWing = leftWing;

    const rightWing = new THREE.Group();
    rightWing.position.set(0.05, 0.12, -0.28);
    const rwMesh = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.07, 1.65), wingMat);
    rwMesh.position.set(-0.08, 0, -0.82);
    rightWing.add(rwMesh);
    flyerGroup.add(rightWing);
    animParts.rightWing = rightWing;

    root.add(flyerGroup);
    animParts.body = flyerGroup;
  } else if (codigo === "MOSA") {
    // Mosassauro Azul Oceânico
    const bodyMat = mat("#0284C7");
    const bellyMat = mat("#BAE6FD");
    const finMat = mat("#0369A1");

    const swimmer = new THREE.Group();
    swimmer.position.set(0, 1.15, 0);

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.52, 1.55, 12, 20), bodyMat);
    torso.rotation.z = Math.PI / 2;
    swimmer.add(torso);

    const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.4, 10, 16), bellyMat);
    belly.rotation.z = Math.PI / 2;
    belly.position.set(0, -0.14, 0);
    swimmer.add(belly);

    // 4 Nadadeiras
    [
      [0.45, -0.25, 0.58],
      [0.45, -0.25, -0.58],
      [-0.45, -0.25, 0.48],
      [-0.45, -0.25, -0.48],
    ].forEach(([fx, fy, fz]) => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.68), finMat);
      fin.rotation.y = fz > 0 ? -0.35 : 0.35;
      fin.rotation.x = fz > 0 ? 0.3 : -0.3;
      fin.position.set(fx, fy, fz);
      swimmer.add(fin);
    });

    // Cabeça Marinha
    const headGroup = new THREE.Group();
    headGroup.position.set(1.05, 0.08, 0);
    const jaw = new THREE.Mesh(new THREE.ConeGeometry(0.44, 1.05, 16), bodyMat);
    jaw.rotation.z = -Math.PI / 2;
    jaw.position.set(0.35, 0, 0);
    headGroup.add(jaw);
    addEyes(headGroup, 0.15, 0.15, 0.31);
    swimmer.add(headGroup);
    animParts.head = headGroup;

    // Cauda propulsora
    const tailGroup = new THREE.Group();
    tailGroup.position.set(-1.05, 0, 0);
    const tailFluke = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.62, 0.14), finMat);
    tailFluke.position.set(-0.48, 0.06, 0);
    tailGroup.add(tailFluke);
    swimmer.add(tailGroup);
    animParts.tail = tailGroup;

    root.add(swimmer);
    animParts.body = swimmer;
  } else {
    // BRON — Brontossauro Gentil (Estilo Littlefoot)
    const bodyMat = mat("#65A30D");
    const spotMat = mat("#3F6212");

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.85, 20, 20), bodyMat);
    body.scale.set(1.25, 0.95, 0.92);
    body.position.set(-0.15, 1.15, 0);
    root.add(body);
    animParts.body = body;

    // 4 Patas de Elefante
    [
      [-0.6, 0.48, 0.45],
      [-0.6, 0.48, -0.45],
      [0.42, 0.48, 0.45],
      [0.42, 0.48, -0.45],
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.96, 14), bodyMat);
      leg.position.set(lx, ly, lz);
      root.add(leg);
    });

    // Pescoço Longo + Cabeça Fofa no Topo
    const neckGroup = new THREE.Group();
    neckGroup.position.set(0.55, 1.45, 0);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 1.55, 14), bodyMat);
    neck.rotation.z = -0.35;
    neck.position.set(0.28, 0.62, 0);
    neckGroup.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 16), bodyMat);
    head.scale.set(1.25, 0.95, 0.95);
    head.position.set(0.68, 1.32, 0);
    neckGroup.add(head);

    const snout = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 14), spotMat);
    snout.position.set(0.95, 1.25, 0);
    neckGroup.add(snout);

    addEyes(neckGroup, 0.72, 1.4, 0.28);
    root.add(neckGroup);
    animParts.head = neckGroup;

    // Cauda Longa Chicote
    const tailGroup = new THREE.Group();
    tailGroup.position.set(-1.05, 1.1, 0);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1.45, 14), bodyMat);
    tail.rotation.z = Math.PI / 2.35;
    tail.position.set(-0.62, -0.1, 0);
    tailGroup.add(tail);
    root.add(tailGroup);
    animParts.tail = tailGroup;
  }

  return { root, animParts };
}

export function DinoStage3D({
  activeAwakenedDino,
  previewDino,
  unlockedTags,
  lastResult,
  isAssembling,
  isDinoFullyCombined = false,
  onRunQuery,
  onStopStage,
}: DinoStage3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const roarBoostRef = useRef<number>(0);

  useEffect(() => {
    if (lastResult && !isAssembling) {
      setToastVisible(true);
      const timer = setTimeout(() => {
        setToastVisible(false);
      }, 4200);
      return () => clearTimeout(timer);
    } else {
      setToastVisible(false);
    }
  }, [lastResult, isAssembling]);

  const displayedCode: DinoCode =
    activeAwakenedDino ?? previewDino ?? "TRIC";
  const dinoData = DINOS_CATALOG[displayedCode];
  const isAwakened = Boolean(activeAwakenedDino);
  // O dinossauro NUNCA aparece sem o comando Visualizar Dino e sem a bandeira ser clicada com sucesso!
  const canShowDino = Boolean(activeAwakenedDino);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 400;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(3.4, 2.6, 4.4);
    camera.lookAt(0, 1.15, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Iluminação quente estilo animação Vale Encantado
    const hemi = new THREE.HemisphereLight(0xffffff, 0x3f6212, 1.25);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfffbeb, 1.45);
    sun.position.set(5, 8, 5);
    scene.add(sun);

    // Ilha Pré-Histórica (Pedestal do Palco)
    const islandGroup = new THREE.Group();
    const baseGrass = new THREE.Mesh(
      new THREE.CylinderGeometry(2.15, 2.35, 0.28, 32),
      new THREE.MeshStandardMaterial({
        color: displayedCode === "MOSA" ? "#0EA5E9" : "#4ADE80",
        roughness: 0.7,
      })
    );
    baseGrass.position.y = -0.14;
    islandGroup.add(baseGrass);

    const baseEarth = new THREE.Mesh(
      new THREE.CylinderGeometry(2.35, 1.85, 0.45, 32),
      new THREE.MeshStandardMaterial({ color: "#8B5A2B", roughness: 0.85 })
    );
    baseEarth.position.y = -0.5;
    islandGroup.add(baseEarth);

    // Pedrinhas decorativas no pedestal
    [
      [-1.4, 0.06, 0.9],
      [1.35, 0.06, -0.95],
      [-1.1, 0.05, -1.2],
    ].forEach(([rx, ry, rz]) => {
      const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.22, 0),
        new THREE.MeshStandardMaterial({ color: "#94A3B8", roughness: 0.8 })
      );
      rock.position.set(rx, ry, rz);
      islandGroup.add(rock);
    });

    scene.add(islandGroup);

    // O DINOSSAURO SÓ APARECE SE AS 3 PARTES FOREM COMBINADAS CORRETAMENTE
    let dinoRoot: THREE.Group | null = null;
    let animParts: ReturnType<typeof buildProceduralDino>["animParts"] = {};
    let importedModel: THREE.Group | undefined;
    let mixer: THREE.AnimationMixer | undefined;
    let cancelModel = () => {};

    if (canShowDino) {
      const wireframe = !isAwakened;
      const built = buildProceduralDino(displayedCode, wireframe);
      dinoRoot = built.root;
      animParts = built.animParts;
      scene.add(dinoRoot);
      cancelModel = replaceDinoModel(displayedCode, dinoRoot, (model, modelMixer) => {
        animParts = {};
        importedModel = model;
        mixer = modelMixer;
      });
    }

    // Controle de rotação orbital com mouse/toque
    let isDragging = false;
    let prevX = 0;
    let manualYaw = -0.45;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      prevX = e.clientX;
      manualYaw += dx * 0.012;
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 400;
      const h = container.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const t = clock.elapsedTime;
      mixer?.update(delta);

      if (!isDragging) {
        manualYaw += isAwakened ? 0.0065 : 0.0035;
      }

      islandGroup.rotation.y = manualYaw;
      if (dinoRoot) {
        dinoRoot.rotation.y = manualYaw;
      }

      // Animação orgânica de respiração, cauda, asas e rugido quando o dino está ativo
      const roarAmp = roarBoostRef.current > 0 ? 2.6 : 1;
      if (roarBoostRef.current > 0) {
        roarBoostRef.current = Math.max(0, roarBoostRef.current - 0.025);
      }

      if (importedModel) {
        importedModel.position.y = displayedCode === "MOSA"
          ? 0.4 + Math.sin(t * 2.4) * 0.08
          : Math.max(0, Math.sin(t * 3)) * 0.025 * roarAmp;
        importedModel.rotation.z = Math.sin(t * 2.4) * 0.025 * roarAmp;
      }

      if (animParts.head) {
        animParts.head.rotation.z = Math.sin(t * 3.2) * 0.07 * roarAmp;
      }
      if (animParts.tail) {
        animParts.tail.rotation.y = Math.sin(t * 3.8) * 0.18 * roarAmp;
      }
      if (animParts.leftWing && animParts.rightWing) {
        const flap = Math.sin(t * 5.2) * 0.42;
        animParts.leftWing.rotation.x = flap;
        animParts.rightWing.rotation.x = -flap;
        if (animParts.body) {
          animParts.body.position.y = 1.75 + Math.sin(t * 2.6) * 0.18;
        }
      } else if (displayedCode === "MOSA" && animParts.body) {
        animParts.body.position.y = 1.15 + Math.sin(t * 2.4) * 0.12;
        animParts.body.rotation.z = Math.sin(t * 2.4) * 0.05;
      } else if (animParts.body) {
        animParts.body.position.y += Math.sin(t * 3) * 0.0015 * roarAmp;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", handleResize);
      cancelModel();
      disposeDinoScene(scene);
      renderer.dispose();
      dom.remove();
    };
  }, [displayedCode, isAwakened, canShowDino, fullscreen]);

  const handleRoarClick = () => {
    roarBoostRef.current = 1.2;
    soundEngine.playDinoRoar(displayedCode);
  };

  return (
    <div
      className={`${
        fullscreen
          ? "fixed inset-4 z-50 bg-white rounded-3xl border-4 border-[#1B5E3A] shadow-2xl flex flex-col"
          : "bg-white rounded-3xl border-2 border-emerald-900/15 shadow-sm flex flex-col w-full aspect-square max-w-[480px] xl:max-w-[520px] mx-auto overflow-hidden"
      }`}
    >
      {/* Barra de Controles do Palco Estilo Scratch 3.0 */}
      <div className="flex items-center justify-between px-3 py-2 bg-[#E8F3EC] border-b border-emerald-900/15 gap-2 shrink-0">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onRunQuery}
            className="p-1.5 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-700 border border-emerald-300 transition"
            title="Executar reconstrução SQL (Bandeira Verde)"
          >
            <Flag className="w-4 h-4 fill-emerald-600" />
          </button>
          <button
            type="button"
            onClick={onStopStage}
            className="p-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-600 border border-rose-300 transition"
            title="Parar / Resetar palco"
          >
            <OctagonX className="w-4 h-4" />
          </button>
          <span className="font-display font-extrabold text-xs text-emerald-950 ml-1 truncate">
            {canShowDino
              ? `✨ ${dinoData.nomePopular} Reconstruído!`
              : `📡 Scanner Holográfico (Vazio)`}
          </span>
        </div>

        {/* Botão Tela Cheia */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setFullscreen((f) => !f);
            }}
            className="p-1.5 rounded-lg bg-white/80 hover:bg-white text-slate-700 ml-1 transition"
            title={fullscreen ? "Sair da tela cheia" : "Expandir palco em tela cheia"}
          >
            {fullscreen ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Viewport Quadrado do Palco */}
      <div
        className={`relative flex-1 min-h-0 ${
          !isAwakened
            ? "bg-gradient-to-b from-slate-900 via-sky-950 to-emerald-950"
            : "bg-gradient-to-b from-[#A8E3FF] via-[#DDF6D2] to-[#8CD17D]"
        } overflow-hidden`}
      >
        <div
          ref={mountRef}
          className="w-full h-full cursor-grab active:cursor-grabbing"
          title="Arraste com o mouse ou dedo para girar em 360°!"
        />

        {/* Mensagem quando o scanner ainda não combinou as 3 peças */}
        {!canShowDino && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center pointer-events-none z-10">
            <div className="w-14 h-14 rounded-2xl bg-sky-950/60 border border-sky-400/30 flex items-center justify-center text-2xl mb-2.5 backdrop-blur-sm shadow-inner animate-pulse">
              📡
            </div>
            <div className="font-display font-extrabold text-sm text-sky-200 drop-shadow">
              Scanner Holográfico Vazio
            </div>
            <p className="text-[11px] text-sky-300/80 max-w-xs mt-1.5 leading-relaxed font-sans">
              Combine as <strong>3 partes</strong> (Crânio, Corpo e Cauda) do mesmo dinossauro nos blocos para projetar o holograma 3D!
            </p>
          </div>
        )}

        {/* Animação de Reconstrução em Andamento */}
        {isAssembling && (
          <div className="absolute inset-0 bg-amber-400/30 backdrop-blur-[2px] flex flex-col items-center justify-center z-20 animate-pulse">
            <Sparkles className="w-12 h-12 text-amber-200 animate-spin mb-2" />
            <span className="font-display font-extrabold text-lg text-white drop-shadow">
              ✨ Despertando o Dinossauro...
            </span>
          </div>
        )}

        {/* Banner de Feedback (Aparece com a resposta e some automaticamente após alguns segundos) */}
        {toastVisible && lastResult && !isAssembling && (
          <div
            className={`absolute top-2.5 left-2.5 right-2.5 px-3.5 py-2.5 rounded-2xl border text-xs shadow-lg backdrop-blur-md z-30 transition-all duration-300 animate-in fade-in slide-in-from-top-2 flex items-start justify-between gap-2 ${
              lastResult.success
                ? "bg-emerald-900/90 border-emerald-400 text-emerald-50"
                : "bg-amber-950/95 border-amber-400 text-amber-100"
            }`}
          >
            <div className="flex-1 min-w-0 pr-1">
              <div className="font-display font-extrabold text-xs sm:text-sm">{lastResult.messageTitle}</div>
              <div className="text-[11px] opacity-95 leading-snug mt-0.5">{lastResult.messageBody}</div>
            </div>
            <button
              type="button"
              onClick={() => setToastVisible(false)}
              className="p-1 rounded-lg hover:bg-white/20 text-white/80 hover:text-white transition shrink-0"
              title="Fechar aviso"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Botões Flutuantes Inferiores no Palco: Rugir & Ficha Científica */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-black/35 text-white backdrop-blur-sm">
            🔄 Arraste para girar 360°
          </span>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            {canShowDino && (
              <button
                type="button"
                onClick={handleRoarClick}
                className="flex items-center gap-1 bg-orange-500 hover:bg-orange-600 text-white font-display font-extrabold text-xs px-3 py-1.5 rounded-xl shadow-chunky transition"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Rugir!</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setInfoOpen((o) => !o);
              }}
              className="flex items-center gap-1 bg-white/95 hover:bg-white text-emerald-950 font-display font-extrabold text-xs px-3 py-1.5 rounded-xl shadow-chunky transition"
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
              <span>Ficha</span>
            </button>
          </div>
        </div>

        {/* Gaveta de Informações Científicas do Dinossauro */}
        {infoOpen && (
          <div className="absolute inset-x-3 bottom-12 bg-[#FDF8EC]/95 backdrop-blur-md border-2 border-[#8B5A2B] rounded-2xl p-3.5 shadow-xl z-20 text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-display font-extrabold text-base text-slate-900">
                  {dinoData.nomePopular}{" "}
                  <span className="italic font-normal text-slate-500 text-xs">
                    ({dinoData.nomeCientifico})
                  </span>
                </h4>
                <div className="text-[11px] font-bold text-orange-700">
                  {dinoData.apelidoCarinhoso}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInfoOpen(false)}
                className="text-slate-500 hover:text-slate-800 font-bold px-2 py-0.5"
              >
                ✕
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1.5 pt-1 text-[11px]">
              <div className="bg-amber-100/70 px-2 py-1 rounded-lg">
                <strong className="block text-amber-900">Dieta:</strong> {dinoData.dieta}
              </div>
              <div className="bg-emerald-100/70 px-2 py-1 rounded-lg">
                <strong className="block text-emerald-900">Tamanho:</strong> {dinoData.tamanho}
              </div>
              <div className="bg-sky-100/70 px-2 py-1 rounded-lg">
                <strong className="block text-sky-900">Período:</strong>{" "}
                {dinoData.periodo.split("(")[0]}
              </div>
            </div>
            <p className="text-slate-700 leading-relaxed pt-1">{dinoData.curiosidade}</p>
          </div>
        )}
      </div>
    </div>
  );
}
