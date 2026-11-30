"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Compass,
  Play,
  HelpCircle,
  Volume2,
  VolumeX,
  ArrowRight,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import { DinoCode } from "@/types/dino.types";
import { DINO_LIST } from "@/lib/dinosData";
import { DinoAvatarSvg } from "@/components/ui/DinoAvatarSvg";
import { GuideModal } from "@/components/ui/GuideModal";
import { useExpeditionSession } from "@/features/session/hooks/useExpeditionSession";
import { soundEngine } from "@/lib/audio/soundEngine";

export function WelcomeScreen() {
  const router = useRouter();
  const { session, isLoading, startSession, resetAndExitSession } = useExpeditionSession();

  const [nome, setNome] = useState("");
  const [selectedDino, setSelectedDino] = useState<DinoCode>("BRON");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [muted, setMuted] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  const handleSelectCompanion = (code: DinoCode) => {
    setSelectedDino(code);
    soundEngine.playSnap();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nome.trim();
    if (trimmed.length < 2) {
      setFormError("Por favor, digite seu nome com pelo menos 2 letrinhas!");
      soundEngine.playGentleHint();
      return;
    }

    setSubmitting(true);
    setFormError(null);
    soundEngine.playVictoryFanfare();

    const created = await startSession(trimmed, selectedDino);
    setSubmitting(false);
    if (created) {
      router.push("/studio");
    }
  };

  const handleContinueExisting = () => {
    soundEngine.playClick();
    router.push("/studio");
  };

  const handleResetExisting = async () => {
    soundEngine.playClick();
    await resetAndExitSession();
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-[#93DBFF] via-[#DDF6D2] to-[#7CC46E] flex flex-col justify-between">
      {/* Ilustração Cenográfica de Fundo estilo "Em Busca do Vale Encantado" */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
        {/* Sol dourado acolhedor */}
        <div className="absolute -top-16 right-12 w-72 h-72 rounded-full bg-gradient-to-br from-amber-200 via-yellow-300/70 to-transparent blur-2xl opacity-90" />

        {/* Nuvens suaves */}
        <div className="absolute top-12 left-[8%] w-44 h-14 bg-white/75 rounded-full blur-[1px]" />
        <div className="absolute top-24 left-[55%] w-56 h-16 bg-white/65 rounded-full blur-[1px]" />

        {/* Montanhas e Vulcão distante do Grande Vale */}
        <svg
          className="absolute bottom-0 left-0 w-full h-[46vh] min-h-[260px]"
          viewBox="0 0 1440 420"
          preserveAspectRatio="none"
        >
          {/* Cordilheira ao fundo */}
          <path
            d="M0 290 L180 140 L340 250 L540 95 L720 245 L940 120 L1140 235 L1310 130 L1440 220 L1440 420 L0 420 Z"
            fill="#8AB88A"
            opacity="0.55"
          />
          {/* Colinas esmeraldas intermediárias */}
          <path
            d="M0 320 Q260 200 540 290 T1080 275 T1440 300 L1440 420 L0 420 Z"
            fill="#52A765"
          />
          {/* Vale verdejante em primeiro plano */}
          <path
            d="M0 355 Q360 285 740 350 T1440 330 L1440 420 L0 420 Z"
            fill="#2E7D47"
          />
        </svg>
      </div>

      {/* Barra de Topo: Ações Rápidas (Som, Guia e Scanner Mobile) */}
      <header className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-8 pt-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 bg-white/85 backdrop-blur-md px-4 py-2 rounded-2xl border-2 border-emerald-800/20 shadow-sm">
          <span className="text-2xl">🦖</span>
          <span className="font-display font-extrabold text-xl text-emerald-950">
            Dino<span className="text-orange-600">SQL</span>
          </span>
          <span className="hidden sm:inline-block text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
            Vale Encantado dos Dados
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setGuideOpen(true);
            }}
            className="flex items-center gap-1.5 bg-white/90 hover:bg-white text-emerald-950 font-bold text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border-2 border-emerald-900/15 shadow-sm transition min-h-[44px]"
          >
            <HelpCircle className="w-4 h-4 text-emerald-700" />
            <span>Como Funciona</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const m = soundEngine.toggleMute();
              setMuted(m);
            }}
            className="p-2.5 rounded-xl bg-white/90 hover:bg-white text-emerald-950 border-2 border-emerald-900/15 shadow-sm transition min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label={muted ? "Ativar som" : "Silenciar som"}
          >
            {muted ? <VolumeX className="w-5 h-5 text-rose-600" /> : <Volume2 className="w-5 h-5 text-emerald-700" />}
          </button>
        </div>
      </header>

      {/* Conteúdo Principal em 2 Colunas Alinhadas (Método PARC) */}
      <main className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Coluna Esquerda: Narrativa Acolhedora + Vitrine dos 5 Amigos Dinossauros */}
        <div className="lg:col-span-6 text-left space-y-5">
          <div className="inline-flex items-center gap-2 bg-amber-100/95 border-2 border-amber-400 text-amber-950 px-3.5 py-1.5 rounded-full text-xs font-extrabold shadow-sm">
            <Compass className="w-4 h-4 text-orange-600" />
            <span>EXPEDIÇÃO PALEONTOLÓGICA INTERATIVA</span>
          </div>

          <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-emerald-950 leading-[1.1] drop-shadow-sm">
            Escave fósseis reais e desperte os{" "}
            <span className="text-orange-600 underline decoration-amber-400 decoration-4 underline-offset-4">
              Gigantes do Vale!
            </span>
          </h1>

          <p className="text-base sm:text-lg text-emerald-950/85 font-semibold leading-relaxed max-w-xl">
            Pegue as peças impressas em 3D, escaneie com o celular e use os{" "}
            <strong className="text-emerald-900">blocos mágicos de SQL</strong> para unir{" "}
            <strong>Crânio</strong>, <strong>Corpo</strong> e <strong>Cauda</strong>!
          </p>

          {/* Cards de Prévia das 5 Espécies do Projeto */}
          <div className="bg-white/80 backdrop-blur-md border-2 border-emerald-900/15 rounded-3xl p-4 shadow-lg">
            <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-900 mb-3 flex items-center justify-between">
              <span>5 Dinossauros • 15 Fósseis Escondidos</span>
              <span className="text-orange-700">Toque para ouvir! 🔊</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {DINO_LIST.map((dino) => (
                <button
                  key={dino.codigo}
                  type="button"
                  onClick={() => {
                    setSelectedDino(dino.codigo);
                    soundEngine.playDinoRoar(dino.codigo);
                  }}
                  className={`group flex flex-col items-center p-2 rounded-2xl border-2 transition ${
                    selectedDino === dino.codigo
                      ? "bg-amber-50 border-orange-500 shadow-sm -translate-y-1"
                      : "bg-white/70 hover:bg-white border-transparent"
                  }`}
                >
                  <DinoAvatarSvg
                    codigo={dino.codigo}
                    size={42}
                    className="group-hover:scale-110 transition-transform"
                  />
                  <span className="text-[11px] font-extrabold text-slate-800 mt-1 truncate w-full text-center">
                    {dino.nomePopular}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Coluna Direita: Cartão de Entrada da Criança */}
        <div className="lg:col-span-6">
          <div className="bg-[#FDF8EC] border-4 border-[#8B5A2B] rounded-[2rem] p-6 sm:p-8 shadow-2xl relative">
            {/* Plaquinha de madeira/pedra */}
            <div className="mb-6">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800 block mb-1">
                Registro de Explorador
              </span>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
                Olá, pequeno(a) paleontólogo(a)!
              </h2>
            </div>

            {/* Caso já exista uma sessão aberta, oferece retomar ou iniciar outra */}
            {!isLoading && session && session.ativa && (
              <div className="mb-6 bg-emerald-50 border-2 border-emerald-400 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <DinoAvatarSvg codigo={session.companheiroDino} size={38} />
                  <div>
                    <div className="text-xs font-extrabold text-emerald-800 uppercase">
                      Expedição em andamento
                    </div>
                    <div className="font-display font-bold text-slate-900">
                      {session.nomePaleontologo} ({session.unlockedTags.length}/15 fósseis)
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handleContinueExisting}
                    className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-3.5 py-2.5 rounded-xl shadow-chunky transition min-h-[40px]"
                  >
                    <span>Continuar</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleResetExisting}
                    className="p-2.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-700 transition min-h-[40px]"
                    title="Resetar sessão atual"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Grupo Proximidade: Label colado ao Input */}
              <div>
                <label
                  htmlFor="paleontologo-nome"
                  className="block font-display font-bold text-base text-slate-800 mb-1.5"
                >
                  Qual é o seu nome?
                </label>
                <input
                  id="paleontologo-nome"
                  type="text"
                  maxLength={40}
                  value={nome}
                  onChange={(e) => {
                    setNome(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="Ex.: Sofia, Lucas, Pedro..."
                  className="w-full px-4 py-3.5 rounded-2xl bg-white border-3 border-2 border-amber-700/35 focus:border-orange-500 focus:ring-4 focus:ring-orange-200 outline-none font-display font-bold text-lg text-slate-900 placeholder:text-slate-400 transition"
                />
                {formError && (
                  <p className="mt-1.5 text-xs font-extrabold text-rose-600">{formError}</p>
                )}
              </div>

              {/* Seleção de Mascote Companheiro */}
              <div>
                <span className="block font-display font-bold text-sm text-slate-800 mb-2">
                  Escolha seu parceiro de escavação:
                </span>
                <div className="grid grid-cols-5 gap-2">
                  {DINO_LIST.map((dino) => {
                    const active = selectedDino === dino.codigo;
                    return (
                      <button
                        key={dino.codigo}
                        type="button"
                        onClick={() => handleSelectCompanion(dino.codigo)}
                        className={`flex flex-col items-center p-2 rounded-2xl border-2 transition min-h-[72px] justify-center ${
                          active
                            ? "bg-orange-100 border-orange-600 ring-2 ring-orange-300 scale-105"
                            : "bg-white hover:bg-amber-50/70 border-slate-200"
                        }`}
                      >
                        <DinoAvatarSvg codigo={dino.codigo} size={34} />
                        <span className="text-[10px] font-extrabold text-slate-800 mt-1 truncate max-w-full">
                          {dino.nomePopular}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* CTA Principal Quente de Alto Contraste */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-display font-extrabold text-xl py-4 px-6 rounded-2xl shadow-chunky-lg active:translate-y-0.5 transition min-h-[56px]"
              >
                <Play className="w-6 h-6 fill-current" />
                <span>{submitting ? "Preparando Escavação..." : "Iniciar Expedição!"}</span>
                <Sparkles className="w-5 h-5" />
              </button>
            </form>
          </div>
        </div>
      </main>

      {/* Rodapé Leve */}
      <footer className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-8 pb-4 pt-2 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-white/95 drop-shadow">
        <span>DinoSQL • Projeto de Conclusão de Curso (Phygital + Pensamento Computacional)</span>
        <span>5 Dinossauros • 15 Fósseis NFC • SQL Interativo</span>
      </footer>

      <GuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
}
