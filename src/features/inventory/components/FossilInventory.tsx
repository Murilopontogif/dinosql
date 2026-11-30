"use client";

import React, { useState } from "react";
import { Lock, CheckCircle2, Smartphone, Sparkles } from "lucide-react";
import { DinoCode, FossilPartType } from "@/types/dino.types";
import {
  ALL_FOSSILS,
  DINOS_CATALOG,
  DINO_LIST,
  PART_LABELS,
} from "@/lib/dinosData";
import { DinoAvatarSvg } from "@/components/ui/DinoAvatarSvg";
import { soundEngine } from "@/lib/audio/soundEngine";

interface FossilInventoryProps {
  unlockedTags: string[];
  selectedDino: DinoCode | null;
  onSelectFossilForJoin: (dinoCode: DinoCode, part: FossilPartType) => void;
  onOpenScannerModal: () => void;
}

export function FossilInventory({
  unlockedTags,
  selectedDino,
  onSelectFossilForJoin,
  onOpenScannerModal,
}: FossilInventoryProps) {
  const [filterDino, setFilterDino] = useState<DinoCode | "ALL">("ALL");

  const effectiveFilter = filterDino === "ALL" && selectedDino ? selectedDino : filterDino;

  const filteredFossils =
    effectiveFilter === "ALL"
      ? ALL_FOSSILS
      : ALL_FOSSILS.filter((f) => f.dinoCode === effectiveFilter);

  return (
    <div className="relative bg-white rounded-3xl border-2 border-emerald-900/15 shadow-sm flex flex-col h-full overflow-hidden">
      {/* Cabeçalho da Mochila (Estilo Painel de Sprites do Scratch) */}
      <div className="px-3.5 py-2.5 bg-[#F4EFE4] border-b border-amber-900/15 flex items-center justify-between gap-2">
        <div>
          <h3 className="font-display font-extrabold text-sm text-amber-950 flex items-center gap-1.5">
            <span>🎒 Mochila de Fósseis</span>
            <span className="text-[11px] bg-amber-200 text-amber-950 px-2 py-0.5 rounded-full">
              {unlockedTags.length}/15
            </span>
          </h3>
        </div>

        {/* Filtros rápidos por Dinossauro */}
        <div className="flex items-center gap-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setFilterDino("ALL");
            }}
            className={`px-2 py-1 rounded-lg text-[10px] font-extrabold transition ${
              effectiveFilter === "ALL"
                ? "bg-[#8B5A2B] text-white"
                : "bg-white text-slate-700 hover:bg-amber-50"
            }`}
          >
            Todos
          </button>
          {DINO_LIST.map((d) => {
            const active = effectiveFilter === d.codigo;
            return (
              <button
                key={d.codigo}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setFilterDino(d.codigo);
                }}
                className={`p-1 rounded-lg border transition ${
                  active
                    ? "bg-amber-100 border-orange-500 scale-105"
                    : "bg-white/80 border-transparent hover:bg-white"
                }`}
                title={`Filtrar fósseis de ${d.nomePopular}`}
              >
                <DinoAvatarSvg codigo={d.codigo} size={20} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Grade de Slots dos Fósseis Quadrados */}
      <div className="flex-1 p-3 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 content-start bg-[#FCF9F2]">
        {filteredFossils.map((piece) => {
          const isUnlocked = unlockedTags.includes(piece.tagUid);
          const dino = DINOS_CATALOG[piece.dinoCode];
          const crop = dino.crops[piece.tipoParte];

          return (
            <button
              key={piece.tagUid}
              type="button"
              onClick={() => {
                if (isUnlocked) {
                  onSelectFossilForJoin(piece.dinoCode, piece.tipoParte);
                } else {
                  soundEngine.playGentleHint();
                  onOpenScannerModal();
                }
              }}
              className={`group relative rounded-2xl p-2 border-2 text-center flex flex-col justify-between items-center transition aspect-square ${
                isUnlocked
                  ? "bg-gradient-to-b from-amber-50 to-white border-amber-400 shadow-sm hover:-translate-y-0.5 hover:border-orange-500"
                  : "bg-slate-100/90 border-dashed border-slate-300 hover:border-amber-400"
              }`}
              title={
                isUnlocked
                  ? `${piece.nomeExibicao} desbloqueado! Clique para encaixar no estúdio`
                  : `${piece.nomeExibicao} bloqueado (${piece.tagUid}). Escaneie a tag NFC!`
              }
            >
              {/* Miniatura recortada do PNG real do fóssil */}
              <div className="relative w-full flex-1 rounded-xl overflow-hidden bg-[#EADBC4]/55 flex items-center justify-center mb-1">
                <img
                  src={dino.fossilImageUrl}
                  alt={piece.nomeExibicao}
                  style={{
                    objectPosition: crop.objectPosition,
                    transform: `scale(${crop.scale})`,
                    filter: isUnlocked
                      ? "none"
                      : "grayscale(1) contrast(0.6) brightness(0.45) blur(1px)",
                    opacity: isUnlocked ? 1 : 0.4,
                  }}
                  className="w-full h-full object-cover transition duration-300"
                />
                {!isUnlocked ? (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="bg-slate-900/70 text-white p-1 rounded-full">
                      <Lock className="w-3.5 h-3.5" />
                    </span>
                  </div>
                ) : (
                  <span className="absolute top-1 right-1 bg-emerald-500 text-white rounded-full p-0.5 shadow">
                    <CheckCircle2 className="w-3 h-3" />
                  </span>
                )}
              </div>

              <div className="w-full">
                <div className="text-[11px] font-display font-extrabold text-slate-900 leading-tight truncate w-full">
                  {PART_LABELS[piece.tipoParte].titulo}
                </div>
                <div className="text-[10px] font-bold text-amber-800 truncate w-full">
                  {dino.nomePopular}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Botão Circular Flutuante Estilo "Escolher um Sprite" do Scratch */}
      <button
        type="button"
        onClick={() => {
          soundEngine.playClick();
          onOpenScannerModal();
        }}
        className="absolute bottom-3 right-3 w-12 h-12 rounded-full bg-gradient-to-br from-orange-500 to-amber-500 hover:scale-105 text-white shadow-chunky-lg flex items-center justify-center border-2 border-white transition"
        title="Escanear Fóssil NFC ou Simular Leitura"
      >
        <Smartphone className="w-5 h-5" />
        <Sparkles className="w-3 h-3 absolute top-1.5 right-1.5 text-yellow-200" />
      </button>
    </div>
  );
}
