"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  Award,
  CheckCircle2,
  Database,
  Printer,
  Sparkles,
  Trees,
  Trophy,
  Volume2,
  X,
} from "lucide-react";
import { DinoCode, ExpeditionSession } from "@/types/dino.types";
import { DINO_LIST } from "@/lib/dinosData";
import { DinoAvatarSvg } from "@/components/ui/DinoAvatarSvg";
import { buildProceduralDino } from "./DinoStage3D";
import { soundEngine } from "@/lib/audio/soundEngine";

interface ValeEncantadoFinaleModalProps {
  open: boolean;
  session: ExpeditionSession;
  onClose: () => void;
}

type FinaleTab = "park" | "certificate";

export function ValeEncantadoFinaleModal({
  open,
  session,
  onClose,
}: ValeEncantadoFinaleModalProps) {
  const [activeTab, setActiveTab] = useState<FinaleTab>("park");
  const mountRef = useRef<HTMLDivElement | null>(null);
  const roarBoostRef = useRef<number>(0);

  useEffect(() => {
    if (open) {
      setActiveTab("park");
      soundEngine.playVictoryFanfare();
    }
  }, [open]);

  // Cena 3D Panorâmica com os 5 Dinossauros Vivos Juntos no Grande Vale
  useEffect(() => {
    if (!open || activeTab !== "park") return;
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
      return { ...cfg, ...built };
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
      const t = clock.getElapsedTime();

      if (!isDragging) {
        userAngleY += 0.0022;
      }
      worldGroup.rotation.y = userAngleY;

      if (roarBoostRef.current > 0) {
        roarBoostRef.current = Math.max(0, roarBoostRef.current - 0.02);
      }
      const boost = 1 + roarBoostRef.current * 2.4;

      // Anima individualmente cada um dos 5 gigantes no seu habitat!
      spawnedDinos.forEach((d) => {
        const localT = t * boost + d.phaseOffset;

        if (d.code === "PTER") {
          // Voo circular majestoso sobre o Vale Encantado
          const orbitRadius = 3.1;
          const orbitAngle = t * 0.75;
          d.root.position.x = Math.cos(orbitAngle) * orbitRadius;
          d.root.position.z = Math.sin(orbitAngle) * orbitRadius;
          d.root.position.y = 2.45 + Math.sin(t * 2.5) * 0.22;
          d.root.rotation.y = -orbitAngle + Math.PI;
          d.root.rotation.z = 0.14;

          if (d.animParts.leftWing && d.animParts.rightWing) {
            const flap = Math.sin(t * 7.5 * boost) * 0.52;
            d.animParts.leftWing.rotation.x = flap;
            d.animParts.rightWing.rotation.x = -flap;
          }
        } else if (d.code === "MOSA") {
          // Nado ondulante na lagoa azul
          d.root.position.y = -0.44 + Math.sin(localT * 2.6) * 0.09;
          if (d.animParts.tail) {
            d.animParts.tail.rotation.y = Math.sin(localT * 4.2) * 0.35;
          }
          if (d.animParts.head) {
            d.animParts.head.rotation.z = Math.sin(localT * 2.2) * 0.12 + roarBoostRef.current * 0.25;
          }
        } else {
          // Dinossauros terrestres respirando, balançando cauda e olhando ao redor
          d.root.position.y =
            d.y + Math.abs(Math.sin(localT * 2.2)) * (0.04 + roarBoostRef.current * 0.18);
          if (d.animParts.head) {
            d.animParts.head.rotation.z =
              Math.sin(localT * 1.9) * 0.1 + roarBoostRef.current * 0.28;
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
      pGeo.dispose();
      pMat.dispose();
      renderer.dispose();
    };
  }, [open, activeTab]);

  if (!open) return null;

  const handleRoarAll = () => {
    roarBoostRef.current = 1.25;
    const order: DinoCode[] = ["TRIC", "SPIN", "PTER", "MOSA", "BRON"];
    order.forEach((code, idx) => {
      setTimeout(() => {
        soundEngine.playDinoRoar(code);
      }, idx * 260);
    });
  };

  const formattedDate = new Date().toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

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

          {/* Seletor de Abas: Parque 3D vs Certificado Oficial */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveTab("park");
              }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-display font-extrabold text-xs sm:text-sm transition ${
                activeTab === "park"
                  ? "bg-amber-400 text-amber-950 shadow-chunky"
                  : "bg-white/15 hover:bg-white/25 text-white"
              }`}
            >
              <Trees className="w-4 h-4" />
              <span>Parque 3D (5/5)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playVictoryFanfare();
                setActiveTab("certificate");
              }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-display font-extrabold text-xs sm:text-sm transition ${
                activeTab === "certificate"
                  ? "bg-amber-400 text-amber-950 shadow-chunky"
                  : "bg-white/15 hover:bg-white/25 text-white"
              }`}
            >
              <Award className="w-4 h-4" />
              <span>Certificado Oficial</span>
            </button>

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

        {/* ABA 1: PARQUE 3D PANORÂMICO COM OS 5 DINOSSAUROS VIVOS JUNTOS */}
        {activeTab === "park" && (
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

              {/* Botões de Ação no Parque */}
              <div className="flex items-center justify-end gap-2 pointer-events-auto">
                <button
                  type="button"
                  onClick={handleRoarAll}
                  className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-display font-extrabold text-xs sm:text-sm px-4 py-3 rounded-2xl shadow-chunky active:translate-y-0.5 transition"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Sinfonia do Vale (Rugir Todos!)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playVictoryFanfare();
                    setActiveTab("certificate");
                  }}
                  className="flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-amber-950 font-display font-extrabold text-xs sm:text-sm px-4 py-3 rounded-2xl shadow-chunky active:translate-y-0.5 transition"
                >
                  <Award className="w-4 h-4" />
                  <span>Ver Meu Certificado!</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ABA 2: CERTIFICADO DE MESTRE PALEONTÓLOGO(A) DE DADOS */}
        {activeTab === "certificate" && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-[#F5EFE0] flex flex-col items-center justify-center print:bg-white print:p-0">
            <div
              id="dinosql-certificate-card"
              className="relative bg-[#FFFDF7] border-[6px] border-double border-[#B45309] rounded-3xl max-w-3xl w-full p-6 sm:p-10 shadow-xl text-center space-y-5"
            >
              {/* Ornamentos de Canto */}
              <div className="flex items-center justify-between text-amber-600/60 text-xs font-extrabold uppercase tracking-widest">
                <span>✦ EXPEDIÇÃO DINOSQL</span>
                <span>COUNT(*) = 5 GIGANTES ✦</span>
              </div>

              {/* Selo Central Superior */}
              <div className="space-y-2">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 border-4 border-amber-100 shadow-lg mx-auto flex items-center justify-center text-amber-950">
                  <Award className="w-9 h-9" />
                </div>
                <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-emerald-800">
                  Instituto Paleontológico do Vale Encantado
                </div>
                <h1 className="font-display font-black text-2xl sm:text-3xl text-slate-900 leading-tight">
                  Certificado de Mestre Paleontólogo(a) de Dados
                </h1>
              </div>

              {/* Nome do Aluno / Jogador em Destaque */}
              <div className="py-2">
                <p className="text-xs uppercase tracking-wider font-bold text-slate-500 mb-1">
                  Concedido com honra a
                </p>
                <div className="inline-block border-b-4 border-amber-400 px-6 pb-1">
                  <span className="font-display font-black text-3xl sm:text-4xl text-[#14472C]">
                    {session.nomePaleontologo}
                  </span>
                </div>
              </div>

              {/* Texto de Reconhecimento Pedagógico */}
              <p className="text-xs sm:text-sm text-slate-700 max-w-xl mx-auto leading-relaxed">
                Por concluir com excelência a missão no <strong>DinoSQL</strong>, escavando e
                catalogando os <strong>15 fósseis 3D</strong>, relacionando corretamente as tabelas
                de Crânios, Corpos e Caudas com comandos lógicos (<code className="font-mono font-bold text-emerald-800">INNER JOIN</code> e{" "}
                <code className="font-mono font-bold text-sky-800">SELECT</code>), e atingindo{" "}
                <code className="font-mono font-bold text-amber-800">COUNT(*) = 5</code> ao despertar
                todos os cinco Gigantes do Vale Encantado!
              </p>

              {/* Galeria dos 5 Dinossauros Despertados */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
                {DINO_LIST.map((dino) => (
                  <div
                    key={dino.codigo}
                    className="bg-amber-50/80 border-2 border-amber-300/70 rounded-2xl p-2.5 flex flex-col items-center gap-1"
                  >
                    <div className="w-11 h-11 rounded-full bg-white border border-amber-200 flex items-center justify-center shadow-xs">
                      <DinoAvatarSvg codigo={dino.codigo} size={34} />
                    </div>
                    <span className="font-display font-extrabold text-xs text-slate-900">
                      {dino.nomePopular}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Vivo</span>
                    </span>
                  </div>
                ))}
              </div>

              {/* Rodapé Oficial do Certificado */}
              <div className="pt-4 border-t border-amber-900/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
                <div>
                  <span className="font-bold text-slate-800">Data da Descoberta:</span>{" "}
                  {formattedDate}
                </div>
                <div className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-900 font-extrabold px-3 py-1 rounded-full">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>15/15 Fósseis • 5/5 Dinossauros</span>
                </div>
                <div>
                  <span className="font-bold text-slate-800">Expedição:</span>{" "}
                  <span className="font-mono font-bold">{session.salaCodigo}</span>
                </div>
              </div>
            </div>

            {/* Ações abaixo do Certificado (Ocultas ao imprimir) */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 print:hidden">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab("park");
                }}
                className="flex items-center gap-2 bg-[#1B5E3A] hover:bg-[#14472C] text-white font-display font-extrabold text-xs sm:text-sm px-5 py-3 rounded-2xl shadow-chunky transition"
              >
                <Trees className="w-4 h-4" />
                <span>Voltar ao Parque 3D</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  window.print();
                }}
                className="flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-amber-950 font-display font-extrabold text-xs sm:text-sm px-5 py-3 rounded-2xl shadow-chunky transition"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir / Salvar em PDF</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
