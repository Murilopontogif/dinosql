"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles, Compass, Trophy, X } from "lucide-react";
import {
  DinoCode,
  FossilPartType,
  ReconstructionResult,
  SqlWorkspaceState,
} from "@/types/dino.types";
import { getFossilByTag, DINOS_CATALOG } from "@/lib/dinosData";
import { useExpeditionSession } from "@/features/session/hooks/useExpeditionSession";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { GuideModal } from "@/components/ui/GuideModal";
import { ScratchSqlStudio } from "@/features/blockly-editor/components/ScratchSqlStudio";
import {
  evaluateSqlReconstruction,
  generateAnsiSql,
} from "@/features/blockly-editor/generators/sqlGenerator";
import { DinoStage3D } from "@/features/dino-stage/components/DinoStage3D";
import { ValeEncantadoFinaleModal } from "@/features/dino-stage/components/ValeEncantadoFinaleModal";
import { ScannerPairingModal } from "@/features/scanner/components/ScannerPairingModal";
import {
  SpinosaurusDiscoveryOverlay,
  isSpinosaurusAnimatedTag,
} from "@/features/inventory/components/SpinosaurusDiscoveryOverlay";
import { soundEngine } from "@/lib/audio/soundEngine";

export default function StudioPage() {
  const router = useRouter();
  const [scanToast, setScanToast] = useState<string | null>(null);
  const [discoveryQueue, setDiscoveryQueue] = useState<string[]>([]);
  const [isPageVisible, setIsPageVisible] = useState<boolean>(true);
  const [backpackPulse, setBackpackPulse] = useState<boolean>(false);

  const seenTagsRef = useRef<Set<string>>(new Set());
  const initializedSeenRef = useRef<boolean>(false);

  const handleIncomingScanNotification = useCallback((tagUid: string) => {
    const piece = getFossilByTag(tagUid);
    if (piece && !isSpinosaurusAnimatedTag(piece.tagUid)) {
      soundEngine.playScanLaser();
      setScanToast(`📡 Novo Fóssil Desbloqueado: ${piece.nomeExibicao}!`);
      setTimeout(() => setScanToast(null), 3800);
    }
  }, []);

  const {
    session,
    isLoading,
    resetAndExitSession,
    scanFossilTag,
    unlockAllFossils,
    unlockAllDinosForTest,
    resetOnlyFossils,
    markDinoAwakened,
  } = useExpeditionSession({
    enableRealtimePoll: true,
    onNewTagScanned: handleIncomingScanNotification,
  });

  // Garante que se a tag for lida enquanto esta aba estiver em segundo plano, a animação espera a aba ficar visível
  useEffect(() => {
    if (typeof document === "undefined") return;
    const updateVisibility = () => {
      setIsPageVisible(document.visibilityState === "visible");
    };
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  // Detecta novas peças do Espinossauro descobertas e coloca na fila de animação 3D -> Mochila
  useEffect(() => {
    if (isLoading || !session) return;

    if (!initializedSeenRef.current) {
      seenTagsRef.current = new Set(session.unlockedTags);
      initializedSeenRef.current = true;
      return;
    }

    if (session.unlockedTags.length === 0) {
      seenTagsRef.current.clear();
      setDiscoveryQueue([]);
      return;
    }

    const newlyAdded = session.unlockedTags.filter(
      (tag) => !seenTagsRef.current.has(tag)
    );
    if (newlyAdded.length === 0) return;

    newlyAdded.forEach((tag) => seenTagsRef.current.add(tag));

    // Ignora desbloqueio em massa de todas as 15 peças de uma só vez
    if (newlyAdded.length > 3) return;

    const spinoParts = newlyAdded.filter((tag) => isSpinosaurusAnimatedTag(tag));
    if (spinoParts.length > 0) {
      setDiscoveryQueue((prev) => [...prev, ...spinoParts]);
    }
  }, [isLoading, session]);

  const [workspace, setWorkspace] = useState<SqlWorkspaceState>({
    hasStartHat: false,
    cranioSlot: { active: false, dino: null },
    corpoSlot: { active: false, dino: null },
    caudaSlot: { active: false, dino: null },
    visualizeSlot: { active: false, dino: null },
    whereUnlockedOnly: false,
    wherePeriodo: null,
  });

  const [hackerModeOpen, setHackerModeOpen] = useState(false);
  const [scannerModalOpen, setScannerModalOpen] = useState(false);
  const [guideModalOpen, setGuideModalOpen] = useState(false);
  const [finaleModalOpen, setFinaleModalOpen] = useState(false);
  const [showFinaleUnlockBanner, setShowFinaleUnlockBanner] = useState(false);
  const celebratedFiveRef = useRef(false);
  const initializedFiveRef = useRef(false);

  const [activeAwakenedDino, setActiveAwakenedDino] = useState<DinoCode | null>(null);
  const [lastResult, setLastResult] = useState<ReconstructionResult | null>(null);
  const [isAssembling, setIsAssembling] = useState(false);

  // Detecta quando o jogador atinge COUNT(*) = 5 dinossauros despertados!
  useEffect(() => {
    if (isLoading || !session) return;
    const count = session.awakenedDinos.length;

    if (!initializedFiveRef.current) {
      initializedFiveRef.current = true;
      celebratedFiveRef.current = count >= 5;
      return;
    }

    if (count === 0) {
      celebratedFiveRef.current = false;
      setShowFinaleUnlockBanner(false);
      return;
    }

    if (count >= 5 && !celebratedFiveRef.current) {
      celebratedFiveRef.current = true;
      setShowFinaleUnlockBanner(true);
    }
  }, [isLoading, session]);

  const isDinoFullyCombined = Boolean(
    workspace.cranioSlot?.active &&
      workspace.corpoSlot?.active &&
      workspace.caudaSlot?.active &&
      workspace.cranioSlot?.dino &&
      workspace.corpoSlot?.dino === workspace.cranioSlot.dino &&
      workspace.caudaSlot?.dino === workspace.cranioSlot.dino
  );

  const previewDino =
    workspace.visualizeSlot?.dino ??
    workspace.cranioSlot?.dino ??
    workspace.corpoSlot?.dino ??
    workspace.caudaSlot?.dino ??
    session?.companheiroDino ??
    "TRIC";

  const liveSqlCode = useMemo(() => generateAnsiSql(workspace), [workspace]);

  const handleExecuteQuery = useCallback(async () => {
    if (!session) return;
    const evaluation = evaluateSqlReconstruction(workspace, session.unlockedTags);

    if (!evaluation.success || !evaluation.dinoCode) {
      soundEngine.playGentleHint();
      setActiveAwakenedDino(null);
      setLastResult(evaluation);
      return;
    }

    // Animação dramática de junção dos 3 fósseis antes de despertar em 3D!
    setIsAssembling(true);
    setLastResult(null);
    soundEngine.playScanLaser();

    setTimeout(async () => {
      setIsAssembling(false);
      setActiveAwakenedDino(evaluation.dinoCode);
      setLastResult(evaluation);
      soundEngine.playVictoryFanfare();
      setTimeout(() => {
        if (evaluation.dinoCode) {
          soundEngine.playDinoRoar(evaluation.dinoCode);
        }
      }, 480);
      if (evaluation.dinoCode) {
        await markDinoAwakened(evaluation.dinoCode);
      }
    }, 950);
  }, [markDinoAwakened, session, workspace]);

  const handleChangeWorkspace = useCallback(
    (next: SqlWorkspaceState) => {
      setWorkspace(next);
      setLastResult(null);
      if (activeAwakenedDino) {
        setActiveAwakenedDino(null);
      }
    },
    [activeAwakenedDino]
  );

  const handleSelectFossilFromBackpack = (
    dinoCode: DinoCode,
    part: FossilPartType
  ) => {
    soundEngine.playSnap();
    setWorkspace((prev) => {
      if (part === "CRANIO") {
        return { ...prev, cranioSlot: { active: true, dino: dinoCode } };
      } else if (part === "CORPO") {
        return { ...prev, corpoSlot: { active: true, dino: dinoCode } };
      } else {
        return { ...prev, caudaSlot: { active: true, dino: dinoCode } };
      }
    });
  };

  const handleExitAndReset = async () => {
    await resetAndExitSession();
    router.push("/");
  };

  // Estado 1: Loading State elegante (Manual de Engenharia Nuvetec)
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FDF8EC] flex flex-col items-center justify-center p-6 gap-4">
        <div className="w-16 h-16 rounded-3xl bg-emerald-100 border-2 border-emerald-400 flex items-center justify-center text-3xl animate-bounce">
          🦕
        </div>
        <p className="font-display font-extrabold text-xl text-emerald-950">
          Abrindo o Laboratório do Vale Encantado...
        </p>
      </div>
    );
  }

  // Estado 2: Empty Session State (Caso acesse /studio direto sem informar o nome)
  if (!session || !session.ativa) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#93DBFF] to-[#7CC46E] flex items-center justify-center p-4">
        <div className="bg-[#FDF8EC] border-4 border-[#8B5A2B] rounded-3xl max-w-md w-full p-8 text-center shadow-2xl space-y-4">
          <div className="text-5xl">🦖</div>
          <h1 className="font-display font-extrabold text-2xl text-slate-900">
            Quem vai explorar hoje?
          </h1>
          <p className="text-sm text-slate-700">
            Antes de entrar na bancada de blocos SQL, registre seu nome na entrada do Vale!
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 w-full bg-orange-500 hover:bg-orange-600 text-white font-display font-extrabold text-lg py-3.5 px-6 rounded-2xl shadow-chunky transition"
          >
            <Compass className="w-5 h-5" />
            <span>Ir para a Tela de Início</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#EDE8DA] overflow-x-hidden lg:overflow-hidden">
      {/* Barra Superior Global Estilo Scratch + Vale Encantado */}
      <StudioHeader
        session={session}
        hackerModeOpen={hackerModeOpen}
        onToggleHackerMode={() => setHackerModeOpen((o) => !o)}
        onOpenScannerModal={() => setScannerModalOpen(true)}
        onOpenGuideModal={() => setGuideModalOpen(true)}
        onOpenFinaleModal={() => setFinaleModalOpen(true)}
        onUnlockAllDinosTest={unlockAllDinosForTest}
        onConfirmExitAndReset={handleExitAndReset}
      />

      {/* Banner Épico quando o 5º Dinossauro é despertado (COUNT = 5) */}
      {showFinaleUnlockBanner && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-[#134229] via-[#1B5E3A] to-[#134229] text-white border-4 border-amber-400 px-5 py-3.5 rounded-3xl shadow-2xl flex flex-wrap items-center gap-3 max-w-xl w-[92vw] sm:w-auto justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-amber-950 flex items-center justify-center shrink-0 shadow-sm">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-mono font-extrabold text-amber-300 uppercase">
                COUNT(*) = 5 CONCLUÍDO!
              </div>
              <div className="font-display font-extrabold text-xs sm:text-sm">
                Os 5 Gigantes despertaram! O Parque e seu Certificado estão liberados!
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 ml-auto">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowFinaleUnlockBanner(false);
                setFinaleModalOpen(true);
              }}
              className="bg-amber-400 hover:bg-amber-300 text-amber-950 font-display font-black text-xs px-4 py-2 rounded-xl shadow-chunky transition"
            >
              Visitar o Vale Encantado →
            </button>
            <button
              type="button"
              onClick={() => setShowFinaleUnlockBanner(false)}
              className="p-1.5 rounded-lg hover:bg-white/15 text-white/70 hover:text-white"
              title="Fechar aviso"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Toast flutuante quando chega leitura de tag NFC do celular */}
      {scanToast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-emerald-900 text-white border-2 border-amber-300 px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 animate-bounce">
          <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
          <span className="font-display font-extrabold text-sm">{scanToast}</span>
        </div>
      )}

      {/* Animação 3D das 3 peças STL do Espinossauro surgindo na tela e voando para a Mochila */}
      <SpinosaurusDiscoveryOverlay
        tagUid={isPageVisible && discoveryQueue.length > 0 ? discoveryQueue[0] : null}
        onArriveAtBackpack={() => {
          setBackpackPulse(true);
          setTimeout(() => setBackpackPulse(false), 850);
        }}
        onComplete={() => {
          setDiscoveryQueue((prev) => prev.slice(1));
        }}
      />

      {/* Corpo Principal com Área do Dino em Quadrado e Abas de Blocos/Mochila */}
      <main className="flex-1 min-h-0 p-2 sm:p-3 grid grid-cols-1 lg:grid-cols-12 gap-3 max-w-[1920px] w-full mx-auto">
        {/* Esquerda (7/12): Editor de Blocos, Mochila e Tabelas */}
        <section className="lg:col-span-7 xl:col-span-7 min-h-[500px] lg:min-h-0 flex flex-col">
          <ScratchSqlStudio
            workspace={workspace}
            unlockedTags={session.unlockedTags}
            onChangeWorkspace={handleChangeWorkspace}
            onExecuteQuery={handleExecuteQuery}
            isHackerMode={hackerModeOpen}
            onOpenScannerModal={() => setScannerModalOpen(true)}
            backpackPulse={backpackPulse}
          />
        </section>

        {/* Direita (5/12): Palco 3D do Dinossauro em um Quadrado Perfeito */}
        <section className="lg:col-span-5 xl:col-span-5 min-h-0 flex items-center justify-center p-1 sm:p-2">
          <DinoStage3D
            activeAwakenedDino={activeAwakenedDino}
            previewDino={previewDino}
            unlockedTags={session.unlockedTags}
            lastResult={lastResult}
            isAssembling={isAssembling}
            isDinoFullyCombined={isDinoFullyCombined}
            onRunQuery={handleExecuteQuery}
            onStopStage={() => {
              soundEngine.playClick();
              setActiveAwakenedDino(null);
              setLastResult(null);
            }}
          />
        </section>
      </main>

      {/* Modal de Pareamento do Celular e Simulação das 15 Tags NFC */}
      <ScannerPairingModal
        open={scannerModalOpen}
        salaCodigo={session.salaCodigo}
        unlockedTags={session.unlockedTags}
        onClose={() => setScannerModalOpen(false)}
        onSimulateScan={async (tagUid) => {
          const res = await scanFossilTag(tagUid);
          if (res.ok && res.fossil && !isSpinosaurusAnimatedTag(res.fossil.tagUid)) {
            const dinoName = DINOS_CATALOG[res.fossil.dinoCode].nomePopular;
            setScanToast(`✨ ${res.fossil.nomeExibicao} (${dinoName}) desbloqueado!`);
            setTimeout(() => setScanToast(null), 3200);
          }
        }}
        onUnlockAll={unlockAllFossils}
        onResetFossils={async () => {
          await resetOnlyFossils();
          setActiveAwakenedDino(null);
          setLastResult(null);
        }}
      />

      <ValeEncantadoFinaleModal
        open={finaleModalOpen}
        session={session}
        onClose={() => setFinaleModalOpen(false)}
      />

      <GuideModal open={guideModalOpen} onClose={() => setGuideModalOpen(false)} />
    </div>
  );
}
