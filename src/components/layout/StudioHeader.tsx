"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Code2,
  LogOut,
  QrCode,
  Volume2,
  VolumeX,
  Sparkles,
  HelpCircle,
  RotateCcw,
  Trophy,
} from "lucide-react";
import { ExpeditionSession } from "@/types/dino.types";
import { DinoAvatarSvg } from "@/components/ui/DinoAvatarSvg";
import { DINOS_CATALOG } from "@/lib/dinosData";
import { soundEngine } from "@/lib/audio/soundEngine";

interface StudioHeaderProps {
  session: ExpeditionSession;
  hackerModeOpen: boolean;
  onToggleHackerMode: () => void;
  onOpenScannerModal: () => void;
  onOpenGuideModal: () => void;
  onOpenFinaleModal?: () => void;
  onUnlockAllDinosTest?: () => Promise<void>;
  onConfirmExitAndReset: () => Promise<void>;
}

export function StudioHeader({
  session,
  hackerModeOpen,
  onToggleHackerMode,
  onOpenScannerModal,
  onOpenGuideModal,
  onOpenFinaleModal,
  onUnlockAllDinosTest,
  onConfirmExitAndReset,
}: StudioHeaderProps) {
  const [muted, setMuted] = useState(false);
  const [exitModalOpen, setExitModalOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const companion = DINOS_CATALOG[session.companheiroDino] ?? DINOS_CATALOG.BRON;

  const handleMuteToggle = () => {
    const nextMuted = soundEngine.toggleMute();
    setMuted(nextMuted);
    if (!nextMuted) {
      soundEngine.playClick();
    }
  };

  const handleConfirmExit = async () => {
    setIsResetting(true);
    soundEngine.playClick();
    await onConfirmExitAndReset();
    setIsResetting(false);
    setExitModalOpen(false);
  };

  return (
    <>
      <header className="h-16 bg-gradient-to-r from-[#1B5E3A] via-[#237046] to-[#1B5E3A] text-white border-b-4 border-[#134229] px-4 flex items-center justify-between gap-3 select-none shadow-md z-30">
        {/* Esquerda: Marca DinoSQL + Ajuda */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            onClick={() => soundEngine.playClick()}
            className="flex items-center gap-2.5 bg-white/15 hover:bg-white/25 transition px-3 py-1.5 rounded-2xl border border-white/25"
          >
            <span className="text-2xl leading-none">🦖</span>
            <div className="leading-tight">
              <span className="font-display font-extrabold text-xl tracking-wide text-amber-300 drop-shadow-sm">
                Dino
              </span>
              <span className="font-display font-extrabold text-xl tracking-wide text-white">
                SQL
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenGuideModal();
            }}
            className="hidden xl:flex items-center gap-1.5 text-xs font-bold bg-white/10 hover:bg-white/20 px-3 py-2 rounded-xl border border-white/15 transition"
            title="Como brincar e explicação pedagógica"
          >
            <HelpCircle className="w-4 h-4 text-amber-300" />
            <span>Tutorial</span>
          </button>
        </div>

        {/* Centro: Crachá do Pequeno Paleontólogo + Progresso */}
        <div className="flex items-center gap-3 bg-[#134229]/80 px-3.5 py-1.5 rounded-2xl border border-emerald-400/30 shadow-inner">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center border-2 border-amber-300 shadow-sm shrink-0"
            style={{ backgroundColor: companion.corClara }}
          >
            <DinoAvatarSvg codigo={session.companheiroDino} size={30} />
          </div>
          <div className="leading-tight">
            <div className="text-[11px] uppercase tracking-wider text-emerald-200 font-bold">
              Paleontólogo(a) em Missão
            </div>
            <div className="font-display font-extrabold text-base text-white truncate max-w-[180px] sm:max-w-[240px]">
              {session.nomePaleontologo}
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 pl-3 ml-1 border-l border-white/15 text-xs font-extrabold">
            <span
              className="bg-amber-400/20 text-amber-200 px-2.5 py-1 rounded-lg border border-amber-300/30"
              title="Fósseis escaneados com NFC"
            >
              🦴 {session.unlockedTags.length}/15 Fósseis
            </span>
            <span
              className={`px-2.5 py-1 rounded-lg border transition ${
                session.awakenedDinos.length >= 5
                  ? "bg-amber-400 text-amber-950 border-amber-200 shadow-sm"
                  : "bg-emerald-400/20 text-emerald-200 border-emerald-300/30"
              }`}
              title="Desperte os 5 dinossauros (COUNT = 5) para liberar o Vale Encantado!"
            >
              <Sparkles className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />
              {session.awakenedDinos.length}/5 Dinos
            </span>
          </div>
        </div>

        {/* Direita: Botões de Ação (Teste, Vale Encantado, QR Code, Modo, Som, Sair) */}
        <div className="flex items-center gap-2">
          {session.awakenedDinos.length < 5 && onUnlockAllDinosTest && (
            <button
              type="button"
              onClick={async () => {
                soundEngine.playVictoryFanfare();
                await onUnlockAllDinosTest();
              }}
              className="flex items-center gap-1.5 bg-sky-400 hover:bg-sky-300 text-sky-950 font-display font-extrabold text-xs px-3 py-2 rounded-xl border-2 border-dashed border-sky-900/40 shadow-chunky active:translate-y-0.5 transition min-h-[40px]"
              title="Botão Temporário de Teste: Libera todos os 15 fósseis e os 5 dinossauros"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Liberar Dinos (Teste)</span>
            </button>
          )}

          {session.awakenedDinos.length >= 5 && onOpenFinaleModal && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenFinaleModal();
              }}
              className="flex items-center gap-1.5 bg-gradient-to-r from-amber-300 via-yellow-400 to-orange-400 hover:brightness-105 text-amber-950 font-display font-black text-xs sm:text-sm px-3.5 py-2 rounded-xl border-2 border-white/70 shadow-chunky animate-bounce transition min-h-[40px]"
              title="COUNT(*) = 5! Clique para visitar os 5 dinossauros vivos no Vale Encantado e ver seu Certificado!"
            >
              <Trophy className="w-4 h-4 shrink-0 text-amber-900" />
              <span>Visitar o Vale Encantado</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenScannerModal();
            }}
            className="flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-amber-950 font-extrabold text-xs sm:text-sm px-3.5 py-2 rounded-xl shadow-chunky active:translate-y-0.5 transition min-h-[40px]"
            title="Conectar celular por QR Code ou Código"
          >
            <QrCode className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">QR Code</span>
            <span className="bg-amber-950/15 text-[11px] px-1.5 py-0.5 rounded-md font-mono hidden lg:inline">
              {session.salaCodigo}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onToggleHackerMode();
            }}
            className={`flex items-center gap-1.5 font-extrabold text-xs sm:text-sm px-3.5 py-2 rounded-xl border-2 transition min-h-[40px] ${
              hackerModeOpen
                ? "bg-violet-600 hover:bg-violet-500 border-violet-300 text-white shadow-chunky"
                : "bg-emerald-950/80 hover:bg-emerald-900 border-emerald-400/40 text-emerald-200"
            }`}
            title={
              hackerModeOpen
                ? "Monster Mode ATIVO (Comandos SQL reais). Clique para voltar ao Egg Mode."
                : "Egg Mode ATIVO (Comandos lúdicos). Clique para alternar para Monster Mode."
            }
          >
            {hackerModeOpen ? (
              <>
                <span className="text-base leading-none">🦖</span>
                <span className="font-display">Monster Mode (SQL)</span>
              </>
            ) : (
              <>
                <span className="text-base leading-none">🥚</span>
                <span className="font-display">Baby Mode</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleMuteToggle}
            className="p-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 transition min-h-[40px] min-w-[40px] flex items-center justify-center"
            aria-label={muted ? "Ativar som" : "Silenciar som"}
            title={muted ? "Ativar efeitos sonoros" : "Silenciar efeitos sonoros"}
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-rose-300" />
            ) : (
              <Volume2 className="w-4 h-4 text-emerald-200" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setExitModalOpen(true);
            }}
            className="flex items-center gap-1.5 bg-rose-500 hover:bg-rose-600 text-white font-extrabold text-xs sm:text-sm px-3.5 py-2 rounded-xl shadow-chunky active:translate-y-0.5 transition min-h-[40px]"
            title="Sair e resetar todos os fósseis para false para a próxima criança"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Sair</span>
          </button>
        </div>
      </header>

      {/* Modal de Confirmação do Botão Sair / Resetar Dinossauros para FALSE */}
      {exitModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FDF8EC] border-4 border-[#8B5A2B] rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 border-2 border-rose-300 flex items-center justify-center text-2xl">
                🦕
              </div>
              <div>
                <h2 className="font-display font-extrabold text-xl text-slate-900">
                  Próximo Paleontólogo?
                </h2>
                <p className="text-xs font-bold text-amber-800">
                  Encerrar expedição de {session.nomePaleontologo}
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed mb-5">
              Ao sair, todos os <strong>15 fósseis</strong> voltarão a ficar{" "}
              <code className="bg-rose-100 text-rose-800 px-1.5 py-0.5 rounded font-mono text-xs font-bold">
                desbloqueado = FALSE
              </code>{" "}
              no banco para que a próxima criança comece sua própria aventura do zero!
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={isResetting}
                onClick={() => setExitModalOpen(false)}
                className="px-4 py-2.5 rounded-xl font-bold text-slate-700 bg-slate-200 hover:bg-slate-300 transition min-h-[44px]"
              >
                Continuar Brincando
              </button>
              <button
                type="button"
                disabled={isResetting}
                onClick={handleConfirmExit}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-extrabold text-white bg-rose-600 hover:bg-rose-700 shadow-chunky transition min-h-[44px]"
              >
                <RotateCcw className={`w-4 h-4 ${isResetting ? "animate-spin" : ""}`} />
                <span>{isResetting ? "Resetando..." : "Sair e Resetar Tudo"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
