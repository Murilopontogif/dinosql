"use client";

import React, { useState } from "react";
import {
  Play,
  Trash2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Flag,
  Database,
  Blocks,
  Backpack,
  X,
  Code2,
  CheckCircle2,
  Lock,
} from "lucide-react";
import {
  DinoCode,
  FossilPartType,
  SqlWorkspaceState,
} from "@/types/dino.types";
import {
  ALL_FOSSILS,
  DINOS_CATALOG,
  DINO_LIST,
  PART_LABELS,
  getDinoFossils,
} from "@/lib/dinosData";
import { DinoAvatarSvg } from "@/components/ui/DinoAvatarSvg";
import { soundEngine } from "@/lib/audio/soundEngine";
import { FossilInventory } from "@/features/inventory/components/FossilInventory";

interface ScratchSqlStudioProps {
  workspace: SqlWorkspaceState;
  unlockedTags: string[];
  onChangeWorkspace: (next: SqlWorkspaceState) => void;
  onExecuteQuery: () => void;
  isHackerMode?: boolean;
  onOpenScannerModal?: () => void;
  backpackPulse?: boolean;
}

type LeftTab = "blocks" | "backpack" | "tables";
type BlockCategory =
  | "all"
  | "events"
  | "cranio"
  | "corpo"
  | "cauda"
  | "dinos"
  | "select";

export function ScratchSqlStudio({
  workspace,
  unlockedTags,
  onChangeWorkspace,
  onExecuteQuery,
  isHackerMode = false,
  onOpenScannerModal,
  backpackPulse = false,
}: ScratchSqlStudioProps) {
  const [activeTab, setActiveTab] = useState<LeftTab>("blocks");
  const [activeCategory, setActiveCategory] = useState<BlockCategory>("all");
  const [zoom, setZoom] = useState<number>(1);
  const [activeSlotPicker, setActiveSlotPicker] = useState<
    "CRANIO" | "CORPO" | "CAUDA" | "VISUALIZE" | null
  >(null);

  const handleClearWorkspace = () => {
    soundEngine.playClick();
    onChangeWorkspace({
      hasStartHat: false,
      cranioSlot: { active: false, dino: null },
      corpoSlot: { active: false, dino: null },
      caudaSlot: { active: false, dino: null },
      visualizeSlot: { active: false, dino: null },
      whereUnlockedOnly: false,
      wherePeriodo: null,
    });
  };

  const showCategory = (cat: Exclude<BlockCategory, "all">) =>
    activeCategory === "all" || activeCategory === cat;

  // Handlers para ativar blocos via clique ou drop no canvas
  const handleAddBlock = (blockType: string) => {
    soundEngine.playSnap();
    if (blockType === "event") {
      onChangeWorkspace({ ...workspace, hasStartHat: true });
    } else if (blockType === "cranio") {
      onChangeWorkspace({
        ...workspace,
        cranioSlot: { ...workspace.cranioSlot, active: true },
      });
    } else if (blockType === "corpo") {
      onChangeWorkspace({
        ...workspace,
        corpoSlot: { ...workspace.corpoSlot, active: true },
      });
    } else if (blockType === "cauda") {
      onChangeWorkspace({
        ...workspace,
        caudaSlot: { ...workspace.caudaSlot, active: true },
      });
    } else if (blockType === "visualize") {
      onChangeWorkspace({
        ...workspace,
        visualizeSlot: { ...workspace.visualizeSlot, active: true },
      });
    }
  };

  const handleSetSlotDino = (
    target: "CRANIO" | "CORPO" | "CAUDA" | "VISUALIZE",
    dinoCode: DinoCode | null
  ) => {
    soundEngine.playSnap();
    setActiveSlotPicker(null);
    if (target === "CRANIO") {
      onChangeWorkspace({
        ...workspace,
        cranioSlot: { ...workspace.cranioSlot, dino: dinoCode },
      });
    } else if (target === "CORPO") {
      onChangeWorkspace({
        ...workspace,
        corpoSlot: { ...workspace.corpoSlot, dino: dinoCode },
      });
    } else if (target === "CAUDA") {
      onChangeWorkspace({
        ...workspace,
        caudaSlot: { ...workspace.caudaSlot, dino: dinoCode },
      });
    } else if (target === "VISUALIZE") {
      onChangeWorkspace({
        ...workspace,
        visualizeSlot: { ...workspace.visualizeSlot, dino: dinoCode },
      });
    }
  };

  const isCanvasEmpty =
    !workspace.hasStartHat &&
    !workspace.cranioSlot?.active &&
    !workspace.corpoSlot?.active &&
    !workspace.caudaSlot?.active &&
    !workspace.visualizeSlot?.active;

  // Verificações de presença do fóssil na mochila para mudar de cor
  const hasCranioFossil = workspace.cranioSlot?.dino
    ? unlockedTags.includes(`${workspace.cranioSlot.dino}_CRANIO`)
    : null;

  const hasCorpoFossil = workspace.corpoSlot?.dino
    ? unlockedTags.includes(`${workspace.corpoSlot.dino}_CORPO`)
    : null;

  const hasCaudaFossil = workspace.caudaSlot?.dino
    ? unlockedTags.includes(`${workspace.caudaSlot.dino}_CAUDA`)
    : null;

  return (
    <div className="flex flex-col h-full bg-white rounded-3xl border-2 border-emerald-900/15 shadow-sm overflow-hidden">
      {/* Abas Superiores: Blocos / Mochila / Tabelas */}
      <div className="flex items-center justify-between bg-[#E8F3EC] px-3 pt-1.5 border-b border-emerald-900/15">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActiveTab("blocks");
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-t-xl font-display font-bold text-xs border-t-2 border-x-2 transition ${
              activeTab === "blocks"
                ? "bg-white text-emerald-950 border-emerald-900/15 -mb-[1px]"
                : "bg-emerald-900/5 text-slate-600 border-transparent hover:bg-white/60"
            }`}
          >
            <Blocks className="w-3.5 h-3.5 text-sky-600" />
            <span>{isHackerMode ? "🦖 Monster Mode" : "🥚 Baby Mode"}</span>
          </button>

          <button
            id="dinosql-backpack-tab-btn"
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActiveTab("backpack");
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-t-xl font-display font-bold text-xs border-t-2 border-x-2 transition-all duration-300 ${
              backpackPulse
                ? "bg-amber-200 text-amber-950 border-amber-500 ring-4 ring-amber-400/70 scale-110 -mb-[1px] z-10 shadow-md"
                : activeTab === "backpack"
                ? "bg-white text-emerald-950 border-emerald-900/15 -mb-[1px]"
                : "bg-emerald-900/5 text-slate-600 border-transparent hover:bg-white/60"
            }`}
          >
            <Backpack
              className={`w-3.5 h-3.5 text-amber-600 transition-transform ${
                backpackPulse ? "scale-125 animate-bounce" : ""
              }`}
            />
            <span>Mochila ({unlockedTags.length}/15)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActiveTab("tables");
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-t-xl font-display font-bold text-xs border-t-2 border-x-2 transition ${
              activeTab === "tables"
                ? "bg-white text-emerald-950 border-emerald-900/15 -mb-[1px]"
                : "bg-emerald-900/5 text-slate-600 border-transparent hover:bg-white/60"
            }`}
          >
            <Database className="w-3.5 h-3.5 text-orange-600" />
            <span>Tabelas</span>
          </button>
        </div>

        {/* Atalhos Rápidos da Bancada */}
        {activeTab === "blocks" && (
          <div className="flex items-center gap-2 pb-1">
            <span
              className={`hidden sm:inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border ${
                isHackerMode
                  ? "bg-violet-100 text-violet-800 border-violet-300"
                  : "bg-emerald-100 text-emerald-800 border-emerald-300"
              }`}
            >
              {isHackerMode ? <Code2 className="w-3 h-3" /> : <span>🥚</span>}
              <span>{isHackerMode ? "MONSTER MODE (SQL ATIVO)" : "BABY MODE (MODO CRIANÇA)"}</span>
            </span>

            <button
              type="button"
              onClick={handleClearWorkspace}
              className="flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-rose-700 hover:bg-rose-50 px-2.5 py-1 rounded-lg transition"
              title="Limpar todos os blocos da bancada"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Limpar</span>
            </button>
          </div>
        )}
      </div>

      {/* ABA 1: EDITOR DE BLOCOS (Com Drag & Drop Real e Feedback de Cor por Fóssil) */}
      {activeTab === "blocks" && (
        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* Trilho Vertical de Categorias */}
          <aside className="w-14 sm:w-16 bg-[#F8FAFC] border-r border-slate-200 flex flex-col items-center py-2.5 gap-1.5 select-none shrink-0 overflow-y-auto">
            {[
              { id: "all", label: "Todos", color: "#2E9E5B" },
              { id: "events", label: "Bandeira", color: "#FFBF00" },
              { id: "cranio", label: "Crânio", color: "#FF8C1A" },
              { id: "corpo", label: "Corpo", color: "#F97316" },
              { id: "cauda", label: "Cauda", color: "#EA580C" },
              { id: "dinos", label: "Dinos", color: "#38B000" },
              { id: "select", label: "Visualizar", color: "#4C97FF" },
            ].map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveCategory(cat.id as BlockCategory);
                  }}
                  className={`w-12 sm:w-14 py-1 px-0.5 rounded-lg flex flex-col items-center gap-0.5 transition ${
                    active ? "bg-emerald-100 ring-2 ring-emerald-500/40" : "hover:bg-slate-100"
                  }`}
                  title={cat.label}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/15 shadow-sm"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span className="text-[9px] font-extrabold text-slate-700 leading-none truncate max-w-full">
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </aside>

          {/* Gaveta de Blocos (Flyout - Todos os blocos são ARRASTÁVEIS) */}
          <div className="w-52 sm:w-56 xl:w-60 bg-[#FBFDFB] border-r border-slate-200 p-2.5 overflow-y-auto space-y-3 shrink-0 select-none">
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider text-center">
              ✋ Arraste os blocos
            </div>

            {/* Categoria 1: Bandeira (Início) */}
            {showCategory("events") && (
              <div>
                <div className="text-[9px] font-extrabold uppercase tracking-wider text-amber-700 mb-1.5">
                  Início (Bandeira)
                </div>
                <div
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("application/dinosql-block", "event");
                  }}
                  onClick={() => handleAddBlock("event")}
                  className="cursor-grab active:cursor-grabbing w-full bg-[#FFBF00] hover:brightness-105 text-amber-950 font-display font-bold text-[11px] px-2.5 py-2 rounded-lg shadow-sm border border-amber-600/40 flex items-center justify-between gap-1.5 transition active:scale-[0.98]"
                  title="Arraste para a bancada para iniciar a execução"
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <Flag className="w-3.5 h-3.5 fill-emerald-600 text-emerald-700 shrink-0" />
                    <span>{isHackerMode ? "BEGIN TRANSACTION;" : "QUANDO CLICAR NA BANDEIRA"}</span>
                  </div>
                  <span className="text-[9px] bg-black/15 px-1 py-0.2 rounded font-sans shrink-0">
                    Arrastar
                  </span>
                </div>
              </div>
            )}

            {/* Categoria 2: Tabela Crânios */}
            {showCategory("cranio") && (
              <div>
                <div className="text-[9px] font-extrabold uppercase tracking-wider text-orange-700 mb-1.5">
                  {isHackerMode ? "Tabela Crânios (JOIN)" : "Tabela de Crânios"}
                </div>
                <div
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("application/dinosql-block", "cranio");
                  }}
                  onClick={() => handleAddBlock("cranio")}
                  className="cursor-grab active:cursor-grabbing w-full bg-[#FF8C1A] hover:brightness-105 text-white font-display font-bold text-[11px] p-2 rounded-lg shadow-sm border border-orange-800/35 transition active:scale-[0.98]"
                  title="Arraste para a bancada para puxar o Crânio"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span>💀 {isHackerMode ? "JOIN tabela_cranios" : "Puxar Crânio da espécie:"}</span>
                    <span className="text-[9px] bg-black/20 px-1 py-0.2 rounded">Arrastar</span>
                  </div>
                  <div className="border border-dashed border-white/60 bg-white/20 rounded px-2 py-0.5 text-[9px] text-center">
                    [ Escolher Dinossauro ]
                  </div>
                </div>
              </div>
            )}

            {/* Categoria 3: Tabela Corpos */}
            {showCategory("corpo") && (
              <div>
                <div className="text-[9px] font-extrabold uppercase tracking-wider text-orange-700 mb-1.5">
                  {isHackerMode ? "Tabela Corpos (JOIN)" : "Tabela de Corpos"}
                </div>
                <div
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("application/dinosql-block", "corpo");
                  }}
                  onClick={() => handleAddBlock("corpo")}
                  className="cursor-grab active:cursor-grabbing w-full bg-[#F97316] hover:brightness-105 text-white font-display font-bold text-[11px] p-2 rounded-lg shadow-sm border border-orange-800/35 transition active:scale-[0.98]"
                  title="Arraste para a bancada para puxar o Corpo"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span>🦴 {isHackerMode ? "JOIN tabela_corpos" : "Puxar Corpo da espécie:"}</span>
                    <span className="text-[9px] bg-black/20 px-1 py-0.2 rounded">Arrastar</span>
                  </div>
                  <div className="border border-dashed border-white/60 bg-white/20 rounded px-2 py-0.5 text-[9px] text-center">
                    [ Escolher Dinossauro ]
                  </div>
                </div>
              </div>
            )}

            {/* Categoria 4: Tabela Caudas */}
            {showCategory("cauda") && (
              <div>
                <div className="text-[9px] font-extrabold uppercase tracking-wider text-orange-700 mb-1.5">
                  {isHackerMode ? "Tabela Caudas (JOIN)" : "Tabela de Caudas"}
                </div>
                <div
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("application/dinosql-block", "cauda");
                  }}
                  onClick={() => handleAddBlock("cauda")}
                  className="cursor-grab active:cursor-grabbing w-full bg-[#EA580C] hover:brightness-105 text-white font-display font-bold text-[11px] p-2 rounded-lg shadow-sm border border-orange-800/35 transition active:scale-[0.98]"
                  title="Arraste para a bancada para puxar a Cauda"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span>🦎 {isHackerMode ? "JOIN tabela_caudas" : "Puxar Cauda da espécie:"}</span>
                    <span className="text-[9px] bg-black/20 px-1 py-0.2 rounded">Arrastar</span>
                  </div>
                  <div className="border border-dashed border-white/60 bg-white/20 rounded px-2 py-0.5 text-[9px] text-center">
                    [ Escolher Dinossauro ]
                  </div>
                </div>
              </div>
            )}

            {/* Categoria 5: Dinossauros para soltar nas caixas */}
            {showCategory("dinos") && (
              <div>
                <div className="text-[9px] font-extrabold uppercase tracking-wider text-emerald-700 mb-1.5">
                  {isHackerMode ? "Tabelas Dinossauros (5)" : "Dinossauros (5)"}
                </div>
                <div className="space-y-1.5">
                  {DINO_LIST.map((dino) => (
                    <div
                      key={dino.codigo}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData("application/dinosql-dino", dino.codigo);
                      }}
                      className="cursor-grab active:cursor-grabbing flex items-center justify-between gap-1.5 px-2 py-1 rounded-lg font-display font-bold text-[11px] text-white shadow-sm border bg-[#38B000] hover:brightness-105 border-emerald-900/25 transition"
                      title="Arraste para soltar na caixa de Crânio, Corpo, Cauda ou Visualizar"
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0 shadow-inner">
                          <DinoAvatarSvg codigo={dino.codigo} size={18} />
                        </div>
                        <span className="truncate">
                          {isHackerMode ? `'${dino.codigo}'` : dino.nomePopular}
                        </span>
                      </div>
                      <span className="text-[9px] bg-black/20 px-1 py-0.2 rounded font-sans">
                        Arrastar
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Categoria 6: Visualizar Dinossauro */}
            {showCategory("select") && (
              <div>
                <div className="text-[9px] font-extrabold uppercase tracking-wider text-sky-700 mb-1.5">
                  {isHackerMode ? "Visualizar (SELECT)" : "Visualizar Dinossauro"}
                </div>
                <div
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("application/dinosql-block", "visualize");
                  }}
                  onClick={() => handleAddBlock("visualize")}
                  className="cursor-grab active:cursor-grabbing w-full bg-[#4C97FF] hover:brightness-105 text-white font-display font-bold text-[11px] p-2 rounded-lg shadow-sm border border-sky-700/30 transition active:scale-[0.98]"
                  title="Arraste para o final da bancada para projetar o dinossauro"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span>👁️ {isHackerMode ? "SELECT WHERE dino =" : "Visualizar Dinossauro da espécie:"}</span>
                    <span className="text-[9px] bg-sky-900/40 px-1 py-0.2 rounded">Arrastar</span>
                  </div>
                  <div className="border border-dashed border-white/60 bg-white/20 rounded px-2 py-0.5 text-[9px] text-center">
                    [ Escolher Dinossauro ]
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* CANVAS CENTRAL PONTILHADO (Drop zone para montagem da query) */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
            }}
            onDrop={(e) => {
              e.preventDefault();
              const blockType = e.dataTransfer.getData("application/dinosql-block");
              if (blockType) {
                handleAddBlock(blockType);
              }
            }}
            className="relative flex-1 scratch-grid-bg p-3 sm:p-4 overflow-auto flex flex-col justify-between"
          >
            {/* Estado 100% em branco sem sugestões quando vazio */}
            {isCanvasEmpty ? (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 select-none p-6 text-center">
                <div className="w-14 h-14 rounded-2xl bg-white/80 border-2 border-dashed border-slate-300 flex items-center justify-center text-3xl mb-2.5 shadow-sm">
                  🧩
                </div>
                <div className="font-display font-extrabold text-sm text-slate-600">
                  Bancada de Códigos em Branco
                </div>
                <p className="text-xs text-slate-500 max-w-xs mt-1 leading-relaxed">
                  Arraste a <strong>Bandeira</strong>, as <strong>Partes</strong> (Crânio, Corpo, Cauda) e o <strong>Visualizar</strong> das categorias à esquerda!
                </p>
              </div>
            ) : (
              /* Pilha de Blocos Conectados */
              <div
                className="origin-top-left transition-transform duration-150 space-y-1 max-w-lg w-full"
                style={{ transform: `scale(${zoom})` }}
              >
                {/* 1. Bloco Chapéu de Bandeira */}
                {workspace.hasStartHat && (
                  <div className="scratch-notch bg-[#FFBF00] text-amber-950 font-display font-extrabold text-xs px-3 py-2 rounded-t-2xl rounded-b-lg shadow-sm border border-amber-600/40 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Flag className="w-4 h-4 fill-emerald-600 text-emerald-700 shrink-0" />
                      <span className={isHackerMode ? "font-mono" : ""}>
                        {isHackerMode
                          ? "BEGIN TRANSACTION; -- Iniciar reconstrução"
                          : "QUANDO CLICAR NA BANDEIRA (INICIAR)"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeWorkspace({ ...workspace, hasStartHat: false })
                      }
                      className="p-0.5 rounded hover:bg-black/15 text-amber-950/70 hover:text-amber-950 transition"
                      title="Remover bloco"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* 2. Bloco Puxar Crânio (Muda de cor conforme tem o fóssil escaneado ou não!) */}
                {workspace.cranioSlot?.active && (
                  <div
                    className={`scratch-notch text-white font-display font-extrabold text-xs px-3 py-2 rounded-lg shadow-sm border flex items-center justify-between gap-2 transition-colors ${
                      hasCranioFossil === true
                        ? "bg-[#1E7B44] border-emerald-400"
                        : hasCranioFossil === false
                        ? "bg-[#C0392B] border-rose-400"
                        : "bg-[#FF8C1A] border-orange-800/35"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="bg-black/25 px-1.5 py-0.5 rounded font-mono text-[11px]">
                        {isHackerMode ? "INNER JOIN" : "💀 CRÂNIO"}
                      </span>
                      <span>
                        {isHackerMode
                          ? "tabela_cranios ON dino ="
                          : "Puxar Crânio da espécie:"}
                      </span>

                      {/* Caixa/Slot do Dinossauro */}
                      <DinoDropSlot
                        currentDino={workspace.cranioSlot.dino}
                        hasFossil={hasCranioFossil}
                        isHackerMode={isHackerMode}
                        onDropDino={(code) => handleSetSlotDino("CRANIO", code)}
                        onClearDino={() => handleSetSlotDino("CRANIO", null)}
                        onOpenPicker={() => setActiveSlotPicker("CRANIO")}
                      />

                      {/* Badge visual do estado do fóssil */}
                      {hasCranioFossil !== null && (
                        <span
                          className={`text-[9px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1 border ${
                            hasCranioFossil
                              ? "bg-emerald-300 text-emerald-950 border-emerald-200"
                              : "bg-rose-200 text-rose-950 border-rose-300"
                          }`}
                        >
                          {hasCranioFossil ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                              <span>✓ Fóssil na Mochila</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3 h-3 text-rose-700" />
                              <span>🔒 Falta Escanear</span>
                            </>
                          )}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeWorkspace({
                          ...workspace,
                          cranioSlot: { active: false, dino: null },
                        })
                      }
                      className="p-0.5 rounded hover:bg-black/20 text-white/80 hover:text-white transition"
                      title="Remover bloco"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* 3. Bloco Puxar Corpo (Muda de cor conforme tem o fóssil escaneado ou não!) */}
                {workspace.corpoSlot?.active && (
                  <div
                    className={`scratch-notch text-white font-display font-extrabold text-xs px-3 py-2 rounded-lg shadow-sm border flex items-center justify-between gap-2 transition-colors ${
                      hasCorpoFossil === true
                        ? "bg-[#1E7B44] border-emerald-400"
                        : hasCorpoFossil === false
                        ? "bg-[#C0392B] border-rose-400"
                        : "bg-[#F97316] border-orange-800/35"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="bg-black/25 px-1.5 py-0.5 rounded font-mono text-[11px]">
                        {isHackerMode ? "INNER JOIN" : "🦴 CORPO"}
                      </span>
                      <span>
                        {isHackerMode
                          ? "tabela_corpos ON dino ="
                          : "Puxar Corpo da espécie:"}
                      </span>

                      {/* Caixa/Slot do Dinossauro */}
                      <DinoDropSlot
                        currentDino={workspace.corpoSlot.dino}
                        hasFossil={hasCorpoFossil}
                        isHackerMode={isHackerMode}
                        onDropDino={(code) => handleSetSlotDino("CORPO", code)}
                        onClearDino={() => handleSetSlotDino("CORPO", null)}
                        onOpenPicker={() => setActiveSlotPicker("CORPO")}
                      />

                      {/* Badge visual do estado do fóssil */}
                      {hasCorpoFossil !== null && (
                        <span
                          className={`text-[9px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1 border ${
                            hasCorpoFossil
                              ? "bg-emerald-300 text-emerald-950 border-emerald-200"
                              : "bg-rose-200 text-rose-950 border-rose-300"
                          }`}
                        >
                          {hasCorpoFossil ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                              <span>✓ Fóssil na Mochila</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3 h-3 text-rose-700" />
                              <span>🔒 Falta Escanear</span>
                            </>
                          )}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeWorkspace({
                          ...workspace,
                          corpoSlot: { active: false, dino: null },
                        })
                      }
                      className="p-0.5 rounded hover:bg-black/20 text-white/80 hover:text-white transition"
                      title="Remover bloco"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* 4. Bloco Puxar Cauda (Muda de cor conforme tem o fóssil escaneado ou não!) */}
                {workspace.caudaSlot?.active && (
                  <div
                    className={`scratch-notch text-white font-display font-extrabold text-xs px-3 py-2 rounded-lg shadow-sm border flex items-center justify-between gap-2 transition-colors ${
                      hasCaudaFossil === true
                        ? "bg-[#1E7B44] border-emerald-400"
                        : hasCaudaFossil === false
                        ? "bg-[#C0392B] border-rose-400"
                        : "bg-[#EA580C] border-orange-800/35"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="bg-black/25 px-1.5 py-0.5 rounded font-mono text-[11px]">
                        {isHackerMode ? "INNER JOIN" : "🦎 CAUDA"}
                      </span>
                      <span>
                        {isHackerMode
                          ? "tabela_caudas ON dino ="
                          : "Puxar Cauda da espécie:"}
                      </span>

                      {/* Caixa/Slot do Dinossauro */}
                      <DinoDropSlot
                        currentDino={workspace.caudaSlot.dino}
                        hasFossil={hasCaudaFossil}
                        isHackerMode={isHackerMode}
                        onDropDino={(code) => handleSetSlotDino("CAUDA", code)}
                        onClearDino={() => handleSetSlotDino("CAUDA", null)}
                        onOpenPicker={() => setActiveSlotPicker("CAUDA")}
                      />

                      {/* Badge visual do estado do fóssil */}
                      {hasCaudaFossil !== null && (
                        <span
                          className={`text-[9px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1 border ${
                            hasCaudaFossil
                              ? "bg-emerald-300 text-emerald-950 border-emerald-200"
                              : "bg-rose-200 text-rose-950 border-rose-300"
                          }`}
                        >
                          {hasCaudaFossil ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                              <span>✓ Fóssil na Mochila</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3 h-3 text-rose-700" />
                              <span>🔒 Falta Escanear</span>
                            </>
                          )}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeWorkspace({
                          ...workspace,
                          caudaSlot: { active: false, dino: null },
                        })
                      }
                      className="p-0.5 rounded hover:bg-black/20 text-white/80 hover:text-white transition"
                      title="Remover bloco"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* 5. Bloco Visualizar Dinossauro (No final da pilha) */}
                {workspace.visualizeSlot?.active && (
                  <div className="scratch-notch bg-[#4C97FF] text-white font-display font-extrabold text-xs px-3 py-2.5 rounded-lg shadow-sm border border-sky-700/40 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="bg-sky-900/35 px-1.5 py-0.5 rounded font-mono text-[11px]">
                        {isHackerMode ? "SELECT" : "👁️ VISUALIZAR"}
                      </span>
                      <span>
                        {isHackerMode
                          ? "* FROM dinossauros WHERE codigo ="
                          : "Visualizar Dinossauro da espécie:"}
                      </span>

                      {/* Caixa/Slot do Dinossauro a ser Visualizado */}
                      <DinoDropSlot
                        currentDino={workspace.visualizeSlot.dino}
                        hasFossil={null}
                        isHackerMode={isHackerMode}
                        onDropDino={(code) => handleSetSlotDino("VISUALIZE", code)}
                        onClearDino={() => handleSetSlotDino("VISUALIZE", null)}
                        onOpenPicker={() => setActiveSlotPicker("VISUALIZE")}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeWorkspace({
                          ...workspace,
                          visualizeSlot: { active: false, dino: null },
                        })
                      }
                      className="p-0.5 rounded hover:bg-black/20 text-white/80 hover:text-white transition"
                      title="Remover bloco Visualizar"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Menu Rápido se a criança clicar na caixa do dino sem arrastar */}
            {activeSlotPicker && (
              <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl border-2 border-emerald-900/20 p-4 shadow-xl max-w-sm w-full space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display font-extrabold text-sm text-slate-900">
                      Escolha o Dinossauro da Caixa:
                    </h4>
                    <button
                      type="button"
                      onClick={() => setActiveSlotPicker(null)}
                      className="text-slate-400 hover:text-slate-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {DINO_LIST.map((d) => (
                      <button
                        key={d.codigo}
                        type="button"
                        onClick={() => handleSetSlotDino(activeSlotPicker, d.codigo)}
                        className="w-full flex items-center justify-between p-2 rounded-xl border hover:bg-emerald-50 text-left transition"
                      >
                        <div className="flex items-center gap-2">
                          <DinoAvatarSvg codigo={d.codigo} size={24} />
                          <span className="font-display font-bold text-xs text-slate-800">
                            {d.nomePopular}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500 font-bold">
                          {isHackerMode ? `'${d.codigo}'` : d.nomePopular}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Barra Inferior da Bancada: CTA Despertar Dinossauro + Controles de Zoom */}
            <div className="mt-4 pt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80">
              <button
                type="button"
                onClick={onExecuteQuery}
                className="flex items-center gap-2 bg-gradient-to-r from-[#2E9E5B] to-[#1D7A43] hover:brightness-110 text-white font-display font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-chunky active:translate-y-0.5 transition min-h-[40px]"
              >
                <Play className="w-4 h-4 fill-current" />
                <span className={isHackerMode ? "font-mono" : ""}>
                  {isHackerMode ? "EXECUTAR SQL ▶" : "DESPERTAR DINOSSAURO! ▶"}
                </span>
              </button>

              {/* Botões de zoom */}
              <div className="flex items-center gap-1 bg-white/90 p-0.5 rounded-xl border border-slate-200 shadow-sm">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.1).toFixed(2))))}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
                  title="Diminuir zoom"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
                  title="Zoom padrão (100%)"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.15, Number((z + 0.1).toFixed(2))))}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
                  title="Aumentar zoom"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ABA 2: MOCHILA DE FÓSSEIS (Com Cards Quadrados) */}
      {activeTab === "backpack" && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <FossilInventory
            unlockedTags={unlockedTags}
            selectedDino={workspace.visualizeSlot?.dino ?? workspace.cranioSlot?.dino ?? null}
            onSelectFossilForJoin={(dinoCode, part) => {
              if (part === "CRANIO") handleSetSlotDino("CRANIO", dinoCode);
              if (part === "CORPO") handleSetSlotDino("CORPO", dinoCode);
              if (part === "CAUDA") handleSetSlotDino("CAUDA", dinoCode);
              soundEngine.playSnap();
            }}
            onOpenScannerModal={onOpenScannerModal ?? (() => {})}
          />
        </div>
      )}

      {/* ABA 3: TABELAS RELACIONAIS DO BANCO */}
      {activeTab === "tables" && (
        <div className="flex-1 p-3 sm:p-5 overflow-auto bg-[#F9F6EE] space-y-4">
          <div className="bg-white p-3.5 rounded-2xl border-2 border-emerald-900/10 shadow-sm">
            <h3 className="font-display font-extrabold text-sm text-emerald-950 mb-1">
              🗄️ Tabelas Relacionais: <code className="text-orange-600">cranios</code>,{" "}
              <code className="text-orange-600">corpos</code> e{" "}
              <code className="text-orange-600">caudas</code>
            </h3>
            <p className="text-xs text-slate-600 mb-2.5">
              Cada bloco que você puxa faz um <code className="font-mono font-bold">JOIN</code> com a
              tabela correspondente usando o código do dinossauro!
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-extrabold border-b border-slate-200">
                    <th className="py-1.5 px-2.5">tag_uid (PK)</th>
                    <th className="py-1.5 px-2.5">tabela_origem</th>
                    <th className="py-1.5 px-2.5">dino_codigo (FK)</th>
                    <th className="py-1.5 px-2.5">desbloqueado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                  {ALL_FOSSILS.map((f) => {
                    const isUnl = unlockedTags.includes(f.tagUid);
                    return (
                      <tr
                        key={f.tagUid}
                        className={isUnl ? "bg-emerald-50/70" : "bg-white"}
                      >
                        <td className="py-1.5 px-2.5 font-bold text-slate-800">{f.tagUid}</td>
                        <td className="py-1.5 px-2.5 text-slate-600">
                          tabela_{f.tipoParte.toLowerCase()}s
                        </td>
                        <td className="py-1.5 px-2.5 text-slate-600">{f.dinoCode}</td>
                        <td className="py-1.5 px-2.5">
                          <span
                            className={`inline-block px-1.5 py-0.2 rounded-full font-sans font-extrabold text-[9px] ${
                              isUnl
                                ? "bg-emerald-200 text-emerald-900"
                                : "bg-rose-100 text-rose-800"
                            }`}
                          >
                            {isUnl ? "TRUE" : "FALSE"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Componente de Slot/Caixa onde o Dinossauro é solto ou encaixado */
function DinoDropSlot({
  currentDino,
  hasFossil,
  isHackerMode,
  onDropDino,
  onClearDino,
  onOpenPicker,
}: {
  currentDino: DinoCode | null;
  hasFossil: boolean | null;
  isHackerMode?: boolean;
  onDropDino: (code: DinoCode) => void;
  onClearDino: () => void;
  onOpenPicker: () => void;
}) {
  const [isDragOver, setIsDragOver] = useState(false);
  const dinoObj = currentDino ? DINOS_CATALOG[currentDino] : null;

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);
        const code = e.dataTransfer.getData("application/dinosql-dino") as DinoCode;
        if (code && DINOS_CATALOG[code]) {
          onDropDino(code);
        }
      }}
      onClick={!dinoObj ? onOpenPicker : undefined}
      className={`inline-flex items-center gap-1 transition ${
        dinoObj
          ? hasFossil === true
            ? "bg-[#27AE60] text-white pl-1 pr-1.5 py-0.5 rounded-full border border-emerald-300 shadow-inner text-xs"
            : hasFossil === false
            ? "bg-[#C0392B] text-white pl-1 pr-1.5 py-0.5 rounded-full border border-rose-300 shadow-inner text-xs"
            : "bg-[#38B000] text-white pl-1 pr-1.5 py-0.5 rounded-full border border-yellow-200 shadow-inner text-xs"
          : isDragOver
          ? "bg-yellow-300 text-slate-900 border-2 border-yellow-400 scale-105 rounded-lg px-2 py-0.5 text-[11px]"
          : "cursor-pointer bg-white/20 hover:bg-white/30 border border-dashed border-white/60 text-white rounded-lg px-2 py-0.5 text-[11px]"
      }`}
      title={dinoObj ? "Dinossauro encaixado" : "Arraste o dino ou clique para escolher"}
    >
      {dinoObj ? (
        <>
          <div className="w-4 h-4 rounded-full bg-white flex items-center justify-center shrink-0 shadow-inner">
            <DinoAvatarSvg codigo={dinoObj.codigo} size={15} />
          </div>
          <span className={isHackerMode ? "font-mono" : ""}>
            {isHackerMode ? `'${dinoObj.codigo}'` : dinoObj.nomePopular}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClearDino();
            }}
            className="ml-0.5 p-0.5 rounded-full hover:bg-black/20"
            title="Remover dinossauro desta caixa"
          >
            <X className="w-3 h-3" />
          </button>
        </>
      ) : (
        <span>{isDragOver ? "Solte o Dino aqui!" : isHackerMode ? "+ '<DINO_CODE>'" : "+ Escolher Dinossauro"}</span>
      )}
    </div>
  );
}
