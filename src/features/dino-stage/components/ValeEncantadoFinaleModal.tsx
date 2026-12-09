"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { Database, Trophy, X } from "lucide-react";
import { DinoCode, ExpeditionSession } from "@/types/dino.types";
import { DINO_LIST } from "@/lib/dinosData";
import { DinoAvatarSvg } from "@/components/ui/DinoAvatarSvg";
import { buildProceduralDino } from "./DinoStage3D";
import { disposeDinoScene, replaceDinoModel } from "./dinoModels";
import { soundEngine } from "@/lib/audio/soundEngine";

interface ValeEncantadoFinaleModalProps {
  open: boolean;
  session: ExpeditionSession;
  onClose: () => void;
}

export function ValeEncantadoFinaleModal({
  open,
  session,
  onClose,
}: ValeEncantadoFinaleModalProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) return soundEngine.startValeMusic();
  }, [open]);

  // Cena 3D Panorâmica com os 5 Dinossauros Vivos Juntos no Grande Vale
  useEffect(() => {
    if (!open) return;
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 900;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xcffafe, 0.022);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 120);
    camera.position.set(0, 5.2, 11.2);
    camera.lookAt(0, 1.1, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Iluminação dourada de fim de tarde estilo "Em Busca do Vale Encantado"
    const hemi = new THREE.HemisphereLight(0xfffbeb, 0x3f6212, 1.35);
    scene.add(hemi);

    const sunLight = new THREE.DirectionalLight(0xfef08a, 1.65);
    sunLight.position.set(8, 12, 7);
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0xbae6fd, 0.65);
    fillLight.position.set(-8, 6, -6);
    scene.add(fillLight);

    // Grupo global giratório em 360°
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // 1. Ilha Principal do Grande Vale
    const cliffBase = new THREE.Mesh(
      new THREE.CylinderGeometry(6.3, 5.5, 1.2, 48),
      new THREE.MeshStandardMaterial({ color: "#78350F", roughness: 0.9 })
    );
    cliffBase.position.y = -0.62;
    worldGroup.add(cliffBase);

    const grassMain = new THREE.Mesh(
      new THREE.CylinderGeometry(6.35, 6.25, 0.28, 48),
      new THREE.MeshStandardMaterial({ color: "#74C365", roughness: 0.78 })
    );
    grassMain.position.y = -0.05;
    worldGroup.add(grassMain);

    // Colinas verdes suaves ao fundo
    [
      { x: -2.8, z: -3.2, r: 2.1, h: 1.1, c: "#52A765" },
      { x: 0.6, z: -3.8, r: 2.5, h: 1.4, c: "#48995A" },
      { x: 3.3, z: -2.6, r: 1.8, h: 0.95, c: "#5BB36E" },
    ].forEach((hill) => {
      const hMesh = new THREE.Mesh(
        new THREE.SphereGeometry(hill.r, 20, 16),
        new THREE.MeshStandardMaterial({ color: hill.c, roughness: 0.85 })
      );
      hMesh.scale.set(1.2, hill.h / hill.r, 0.9);
      hMesh.position.set(hill.x, 0.05, hill.z);
      worldGroup.add(hMesh);
    });

    // 2. Lagoa Cristalina Pré-Histórica (Habitat do Mosassauro e Spinossauro)
    const sandRim = new THREE.Mesh(
      new THREE.CylinderGeometry(2.55, 2.55, 0.12, 32),
      new THREE.MeshStandardMaterial({ color: "#FDE68A", roughness: 0.85 })
    );
    sandRim.scale.set(1.15, 1, 0.9);
    sandRim.position.set(2.15, 0.03, 1.35);
    worldGroup.add(sandRim);

    const lagoon = new THREE.Mesh(
      new THREE.CylinderGeometry(2.3, 2.1, 0.16, 32),
      new THREE.MeshStandardMaterial({
        color: "#0EA5E9",
        emissive: "#0284C7",
        emissiveIntensity: 0.18,
        roughness: 0.18,
        metalness: 0.15,
      })
    );
    lagoon.scale.set(1.15, 1, 0.9);
    lagoon.position.set(2.15, 0.06, 1.35);
    worldGroup.add(lagoon);

    // 3. Árvores Estrela Pré-Históricas
    const createPrehistoricTree = (tx: number, tz: number, scale = 1) => {
      const tree = new THREE.Group();
      tree.position.set(tx, 0, tz);
      tree.scale.setScalar(scale);

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.28, 2.3, 10),
        new THREE.MeshStandardMaterial({ color: "#7C2D12", roughness: 0.9 })
      );
      trunk.position.y = 1.15;
      tree.add(trunk);

      const crownColors = ["#15803D", "#16A34A", "#65A30D"];
      crownColors.forEach((col, i) => {
        const foliage = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.85 - i * 0.14),
          new THREE.MeshStandardMaterial({ color: col, roughness: 0.7 })
        );
        foliage.position.set(
          (i - 1) * 0.28,
          2.35 + i * 0.25,
          (i % 2 === 0 ? 1 : -1) * 0.18
        );
        tree.add(foliage);
      });

      // Estrela dourada (Folha Estrela do Vale Encantado)
      const starLeaf = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.22),
        new THREE.MeshStandardMaterial({
          color: "#FBBF24",
          emissive: "#F59E0B",
          emissiveIntensity: 0.4,
        })
      );
      starLeaf.position.set(0.35, 2.55, 0.35);
      tree.add(starLeaf);

      worldGroup.add(tree);
    };

    createPrehistoricTree(-4.1, -1.6, 1.15);
    createPrehistoricTree(-1.2, -3.5, 0.95);
    createPrehistoricTree(3.9, -1.5, 1.05);
    createPrehistoricTree(-3.8, 2.5, 0.85);

    // Pedras decorativas pelo Vale
    [
      [-0.4, 2.9, 0.28],
      [0.3, 3.2, 0.2],
      [4.3, 0.2, 0.32],
      [-4.6, 0.4, 0.26],
    ].forEach(([rx, rz, rs]) => {
      const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(rs),
        new THREE.MeshStandardMaterial({ color: "#64748B", roughness: 0.85 })
      );
      rock.position.set(rx, rs * 0.6, rz);
      worldGroup.add(rock);
    });

    // Sol Dourado ao Fundo
    const sunOrb = new THREE.Mesh(
      new THREE.SphereGeometry(1.4, 24, 24),
      new THREE.MeshBasicMaterial({ color: "#FDE047" })
    );
    sunOrb.position.set(6.5, 7.2, -12);
    scene.add(sunOrb);

    // Partículas mágicas flutuantes (vagalumes dourados do Vale)
    const particleCount = 80;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.0 + Math.random() * 5.2;
      pPositions[i * 3] = Math.cos(angle) * radius;
      pPositions[i * 3 + 1] = 0.5 + Math.random() * 3.8;
      pPositions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: "#FEF08A",
      size: 0.13,
      transparent: true,
      opacity: 0.85,
    });
    const particles = new THREE.Points(pGeo, pMat);
    worldGroup.add(particles);

    // 4. Instancia TODOS OS 5 DINOSSAUROS VIVOS juntos no Parque!
    const dinoPlacements: Array<{
      code: DinoCode;
      x: number;
      y: number;
      z: number;
      rotY: number;
      scale: number;
      phaseOffset: number;
    }> = [
      // Brontossauro perto das Árvores Estrela
      { code: "BRON", x: -2.4, y: 0.08, z: -0.9, rotY: 0.55, scale: 0.88, phaseOffset: 0.0 },
      // Triceratops pastando na campina frontal esquerda
      { code: "TRIC", x: -1.7, y: 0.08, z: 1.95, rotY: 0.85, scale: 0.82, phaseOffset: 1.3 },
      // Spinossauro imponente na margem do rio/lagoa
      { code: "SPIN", x: 0.85, y: 0.08, z: -1.35, rotY: -0.95, scale: 0.86, phaseOffset: 2.4 },
      // Mosassauro nadando na lagoa cristalina
      { code: "MOSA", x: 2.15, y: -0.42, z: 1.4, rotY: -2.1, scale: 0.78, phaseOffset: 3.6 },
      // Pterodátilo voando em círculos no céu acima do Vale
      { code: "PTER", x: 0, y: 2.6, z: 0, rotY: 0, scale: 0.82, phaseOffset: 0.8 },
    ];

    const spawnedDinos = dinoPlacements.map((cfg) => {
      const built = buildProceduralDino(cfg.code, false);
      built.root.position.set(cfg.x, cfg.y, cfg.z);
      built.root.rotation.y = cfg.rotY;
      built.root.scale.setScalar(cfg.scale);
      worldGroup.add(built.root);
      const dino = { ...cfg, ...built, importedModel: undefined as THREE.Group | undefined, mixer: undefined as THREE.AnimationMixer | undefined };
      const cancelModel = replaceDinoModel(cfg.code, built.root, (model, mixer) => {
        dino.animParts = {};
        dino.importedModel = model;
        dino.mixer = mixer;
      });
      return { dino, cancelModel };
    });

    // Controle orbital interativo em 360° (mouse e touch)
    let isDragging = false;
    let prevX = 0;
    let userAngleY = 0;

    const dom = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      prevX = e.clientX;
      userAngleY += dx * 0.009;
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const t = clock.elapsedTime;

      if (!isDragging) {
        userAngleY += 0.0022;
      }
      worldGroup.rotation.y = userAngleY;


      // Anima individualmente cada um dos 5 gigantes no seu habitat!
      spawnedDinos.forEach(({ dino: d }) => {
        const localT = t + d.phaseOffset;
        d.mixer?.update(delta);

        if (d.code === "PTER") {
          // Voo circular majestoso sobre o Vale Encantado
          const orbitRadius = 3.1;
          const orbitAngle = t * 0.75;
          d.root.position.x = Math.cos(orbitAngle) * orbitRadius;
          d.root.position.z = Math.sin(orbitAngle) * orbitRadius;
          d.root.position.y = 2.45 + Math.sin(t * 2.5) * 0.22;
          d.root.rotation.y = -orbitAngle + (d.importedModel ? 0 : Math.PI);
          d.root.rotation.z = 0.14;

          if (d.animParts.leftWing && d.animParts.rightWing) {
            const flap = Math.sin(t * 7.5) * 0.52;
            d.animParts.leftWing.rotation.x = flap;
            d.animParts.rightWing.rotation.x = -flap;
          }
        } else if (d.code === "MOSA") {
          // Nado ondulante na lagoa azul
          d.root.position.y = (d.importedModel ? 0.14 : -0.44) + Math.sin(localT * 2.6) * 0.09;
          if (d.importedModel) {
            d.importedModel.rotation.y = Math.sin(localT * 2.6) * 0.12;
          }
          if (d.animParts.tail) {
            d.animParts.tail.rotation.y = Math.sin(localT * 4.2) * 0.35;
          }
          if (d.animParts.head) {
            d.animParts.head.rotation.z = Math.sin(localT * 2.2) * 0.12;
          }
        } else {
          // Dinossauros terrestres respirando, balançando cauda e olhando ao redor
          d.root.position.y =
            d.y + Math.abs(Math.sin(localT * 2.2)) * 0.04;
          if (d.animParts.head) {
            d.animParts.head.rotation.z =
              Math.sin(localT * 1.9) * 0.1;
            d.animParts.head.rotation.y = Math.cos(localT * 1.3) * 0.14;
          }
          if (d.animParts.tail) {
            d.animParts.tail.rotation.y = Math.sin(localT * 3.4) * 0.26;
          }
        }
      });

      particles.rotation.y = -t * 0.08;

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 900;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", handleResize);
      spawnedDinos.forEach(({ cancelModel }) => cancelModel());
      disposeDinoScene(scene);
      renderer.dispose();
      dom.remove();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-5 overflow-y-auto print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-[#FDF8EC] border-4 border-amber-400 rounded-3xl max-w-6xl w-full overflow-hidden shadow-2xl flex flex-col max-h-[94vh] print:max-h-none print:border-none print:shadow-none">
        {/* Barra de Topo do Modal Final Épico (Oculta na impressão) */}
        <div className="bg-gradient-to-r from-[#134229] via-[#1B5E3A] to-[#134229] text-white px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b-4 border-amber-400 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-400 text-amber-950 flex items-center justify-center shadow-md shrink-0">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-extrabold uppercase tracking-wider bg-amber-400/20 text-amber-300 px-2 py-0.5 rounded-full border border-amber-300/40">
                  SELECT COUNT(*) = 5 • PARQUE COMPLETO
                </span>
              </div>
              <h2 className="font-display font-extrabold text-lg sm:text-xl text-white">
                Grande Vale Encantado dos Gigantes!
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              className="p-2 rounded-xl bg-white/15 hover:bg-rose-500 text-white transition ml-1"
              title="Voltar ao Laboratório"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

          <div className="relative flex-1 min-h-[440px] sm:min-h-[540px] bg-gradient-to-b from-[#7DD3FC] via-[#BAE6FD] to-[#BBF7D0] overflow-hidden flex flex-col">
            <div
              ref={mountRef}
              className="w-full flex-1 min-h-[440px] sm:min-h-[540px] cursor-grab active:cursor-grabbing"
              title="Arraste para girar o Vale Encantado em 360°!"
            />

            {/* Pílulas dos 5 Dinossauros Vivos no Topo do Parque */}
            <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
              <div className="flex flex-wrap items-center gap-1.5 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-2xl border-2 border-emerald-800/20 shadow-md">
                {DINO_LIST.map((dino) => (
                  <span
                    key={dino.codigo}
                    className="inline-flex items-center gap-1 text-[11px] font-display font-bold text-emerald-950 bg-emerald-50 px-2 py-0.5 rounded-xl border border-emerald-200"
                  >
                    <DinoAvatarSvg codigo={dino.codigo} size={18} />
                    <span className="hidden sm:inline">{dino.nomePopular}</span>
                  </span>
                ))}
              </div>

              <span className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-slate-900/65 text-white backdrop-blur-sm">
                🔄 Arraste para explorar o Parque em 360°
              </span>
            </div>

            {/* Rodapé Interativo do Parque: Explicação COUNT(*) = 5 + Botões */}
            <div className="absolute bottom-3 left-3 right-3 flex flex-col md:flex-row items-stretch md:items-end justify-between gap-3 pointer-events-none">
              {/* Card Pedagógico de Agregação SQL */}
              <div className="bg-slate-950/85 backdrop-blur-md text-white px-4 py-3 rounded-2xl border border-amber-400/50 shadow-xl max-w-lg pointer-events-auto">
                <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-300 mb-1">
                  <Database className="w-3.5 h-3.5" />
                  <span>Função de Agregação Concluída!</span>
                </div>
                <code className="block font-mono text-xs text-emerald-300 bg-black/40 px-2.5 py-1 rounded-lg border border-white/10">
                  SELECT COUNT(*) FROM dinossauros WHERE vivo = TRUE; -- Resultado: 5
                </code>
                <p className="text-[11px] text-slate-200 mt-1.5 leading-snug">
                  Parabéns, <strong>{session.nomePaleontologo}</strong>! Todos os{" "}
                  <strong>5 dinossauros</strong> foram reconstruídos e vivem livres juntos no Vale!
                </p>
              </div>

            </div>
          </div>
      </div>
    </div>
  );
}
