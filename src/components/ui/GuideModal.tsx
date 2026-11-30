"use client";

import React from "react";
import { X, Smartphone, Blocks, Sparkles, Database } from "lucide-react";
import { soundEngine } from "@/lib/audio/soundEngine";

interface GuideModalProps {
  open: boolean;
  onClose: () => void;
}

export function GuideModal({ open, onClose }: GuideModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-[#FDF8EC] border-4 border-[#1B5E3A] rounded-3xl max-w-2xl w-full p-6 md:p-8 shadow-2xl my-auto">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <span className="inline-block bg-emerald-100 text-emerald-800 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full mb-2">
              Guia Rápido • Crianças, Pais & Banca
            </span>
            <h2 className="font-display font-extrabold text-2xl md:text-3xl text-slate-900">
              Como funciona a magia do DinoSQL?
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 transition"
            aria-label="Fechar guia"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 rounded-2xl border-2 border-amber-200 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-3">
              <Smartphone className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-base text-slate-900 mb-1">
              1. Escave & Escaneie
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Encoste o celular na peça impressa em 3D (ou use o simulador). A tag NFC envia um{" "}
              <code className="font-mono font-bold text-amber-800">UPDATE</code> em tempo real e
              destrava o fóssil na mochila!
            </p>
          </div>

          <div className="bg-white p-4 rounded-2xl border-2 border-sky-200 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center mb-3">
              <Blocks className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-base text-slate-900 mb-1">
              2. Monte os Blocos SQL
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Use o bloco azul <strong className="text-sky-700">SELECT</strong> com o ícone do
              dinossauro para buscar seus fósseis e conecte o bloco laranja{" "}
              <strong className="text-orange-600">JOIN</strong> para unir Crânio, Corpo e Cauda!
            </p>
          </div>

          <div className="bg-white p-4 rounded-2xl border-2 border-emerald-200 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-base text-slate-900 mb-1">
              3. Desperte em 3D!
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Se as 3 peças da espécie já foram escaneadas, o dinossauro ganha vida em 3D no palco,
              ruge e revela curiosidades científicas!
            </p>
          </div>
        </div>

        <div className="bg-slate-900 text-slate-100 rounded-2xl p-4 mb-6 border-2 border-violet-400/40">
          <div className="flex items-center gap-2 text-violet-300 font-bold text-xs uppercase tracking-wider mb-2">
            <Database className="w-4 h-4" />
            <span>Dica para Pais, Irmãos Mais Velhos e Avaliadores</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Dentro do laboratório, clique no botão <strong>&ldquo;Modo Hacker&rdquo;</strong> no
            topo da tela para inspecionar a consulta <strong>SQL ANSI</strong> real gerada pelos
            blocos da criança (<code className="text-emerald-300">SELECT</code>,{" "}
            <code className="text-amber-300">INNER JOIN</code> e{" "}
            <code className="text-pink-300">WHERE</code>) e ver as tabelas relacionais ao vivo!
          </p>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="bg-[#2E9E5B] hover:bg-[#24824A] text-white font-display font-extrabold px-6 py-3 rounded-2xl shadow-chunky transition min-h-[44px]"
          >
            Entendi, vamos explorar!
          </button>
        </div>
      </div>
    </div>
  );
}
