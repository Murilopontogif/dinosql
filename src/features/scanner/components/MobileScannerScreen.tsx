"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Radio,
  CheckCircle2,
  Sparkles,
  RotateCcw,
  Volume2,
  VolumeX,
  Smartphone,
  AlertTriangle,
  X,
  KeyRound,
} from "lucide-react";
import {
  DINOS_CATALOG,
  DINO_LIST,
  PART_LABELS,
  getDinoFossils,
  getFossilByTag,
} from "@/lib/dinosData";
import { FossilPiece } from "@/types/dino.types";
import { DinoAvatarSvg } from "@/components/ui/DinoAvatarSvg";
import { useExpeditionSession } from "@/features/session/hooks/useExpeditionSession";
import {
  SpinosaurusDiscoveryOverlay,
  isSpinosaurusAnimatedTag,
} from "@/features/inventory/components/SpinosaurusDiscoveryOverlay";
import { soundEngine } from "@/lib/audio/soundEngine";

// Tipagem enxuta da Web NFC API (Chrome Android)
interface NDEFReadingEvent extends Event {
  serialNumber?: string;
  message: {
    records: Array<{
      recordType: string;
      data?: DataView;
    }>;
  };
}

interface NDEFReaderInstance {
  scan: () => Promise<void>;
  onreading: ((event: NDEFReadingEvent) => void) | null;
  onreadingerror: (() => void) | null;
}

export function MobileScannerScreen() {
  const searchParams = useSearchParams();
  const {
    session,
    scanFossilTag,
    unlockAllFossils,
    resetOnlyFossils,
  } = useExpeditionSession({ enableRealtimePoll: true });

  const [nfcSupported, setNfcSupported] = useState(false);
  const [nfcListening, setNfcListening] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>(
    "Pronto para escanear! Aproxime a traseira do celular da etiqueta NFC do fóssil 3D ou digite o código."
  );
  const [lastUnlockedPiece, setLastUnlockedPiece] = useState<FossilPiece | null>(null);
  const [manualCode, setManualCode] = useState("");
  const [muted, setMuted] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [discoveryQueue, setDiscoveryQueue] = useState<string[]>([]);
  const [mobilePulse, setMobilePulse] = useState(false);

  const urlSala = searchParams.get("sala") || "";
  const [currentRoomCode, setCurrentRoomCode] = useState<string>(urlSala || session?.salaCodigo || "VALE-557");
  const [roomInput, setRoomInput] = useState<string>(urlSala || "");

  useEffect(() => {
    if (urlSala) {
      setCurrentRoomCode(urlSala.toUpperCase());
      setRoomInput(urlSala.toUpperCase());
    } else if (session?.salaCodigo && !urlSala) {
      setCurrentRoomCode(session.salaCodigo);
    }
  }, [urlSala, session?.salaCodigo]);

  const handleConnectRoom = (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setCurrentRoomCode(clean);
    soundEngine.playSnap();
    setStatusMessage(`✅ Conectado à sala ${clean}! Fósseis escaneados irão para esta bancada.`);
  };

  const autoProcessedTagRef = useRef<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && "NDEFReader" in window) {
      setNfcSupported(true);
    }
  }, []);

  const triggerScanFlow = useCallback(
    async (rawCode: string) => {
      // Extrai código mesmo que a tag contenha uma URL completa como https://.../scanner?tag=SPIN_CRANIO
      let candidate = rawCode.trim();
      try {
        if (candidate.startsWith("http://") || candidate.startsWith("https://")) {
          const url = new URL(candidate);
          const tagParam = url.searchParams.get("tag") || url.searchParams.get("id");
          if (tagParam) candidate = tagParam;
        }
      } catch {
        // Mantém string bruta
      }

      const cleanTag = candidate.toUpperCase();
      const matched = getFossilByTag(cleanTag);

      if (!matched) {
        soundEngine.playGentleHint();
        setStatusMessage(`⚠️ Código "${rawCode}" não corresponde a nenhum dos 15 fósseis.`);
        return;
      }

      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate([70, 40, 110]);
      }
      soundEngine.playScanLaser();

      const result = await scanFossilTag(matched.tagUid);
      if (result.ok && result.fossil) {
        setLastUnlockedPiece(result.fossil);
        if (result.newlyUnlocked && isSpinosaurusAnimatedTag(result.fossil.tagUid)) {
          setDiscoveryQueue((prev) => [...prev, result.fossil!.tagUid]);
        }
        setStatusMessage(
          result.newlyUnlocked
            ? `🎉 Sucesso! ${result.fossil.nomeExibicao} enviado à Mochila no Telão!`
            : `✅ ${result.fossil.nomeExibicao} já estava na mochila (sincronizado)!`
        );
      }
    },
    [scanFossilTag]
  );

  // Caso o iPhone/Android abra automaticamente via URL gravada na etiqueta NFC (?tag=TRIC_CRANIO)
  useEffect(() => {
    const urlTag = searchParams.get("tag") || searchParams.get("id");
    if (urlTag && autoProcessedTagRef.current !== urlTag) {
      autoProcessedTagRef.current = urlTag;
      triggerScanFlow(urlTag);
    }
  }, [searchParams, triggerScanFlow]);

  const startWebNfcReader = async () => {
    soundEngine.playClick();
    if (typeof window === "undefined" || !("NDEFReader" in window)) {
      setStatusMessage(
        "ℹ️ Seu navegador não expõe Web NFC direto (use Chrome no Android ou grave URLs nas tags para iOS/Android, ou toque nos fósseis abaixo!)."
      );
      return;
    }

    try {
      const NDEFReaderCtor = (
        window as unknown as { NDEFReader: new () => NDEFReaderInstance }
      ).NDEFReader;
      const ndef = new NDEFReaderCtor();
      await ndef.scan();
      setNfcListening(true);
      setStatusMessage("📡 Radar NFC Ativo! Encoste a traseira do celular no fóssil 3D...");

      ndef.onreading = (event: NDEFReadingEvent) => {
        const decoder = new TextDecoder();
        for (const record of event.message.records) {
          if (record.data) {
            const text = decoder.decode(record.data);
            if (text) {
              triggerScanFlow(text);
              return;
            }
          }
        }
      };

      ndef.onreadingerror = () => {
        setStatusMessage("⚠️ Não foi possível ler a etiqueta NFC. Tente encostar novamente!");
      };
    } catch {
      setNfcListening(false);
      setStatusMessage(
        "⚠️ Permissão de NFC negada ou NFC desligado nas configurações do celular."
      );
    }
  };

  const unlockedTags = session?.unlockedTags ?? [];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#134229] via-[#1B5E3A] to-[#0F2F1E] text-white flex flex-col">
      {/* Barra de Topo Mobile-First (Sem botões de laboratório ou casa) */}
      <header className="px-4 py-3 bg-black/25 border-b border-white/15 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-2xl shadow-inner">
            🦖
          </div>
          <div>
            <div className="font-display font-black text-base text-white leading-none">
              Dino<span className="text-amber-400">SQL</span>
            </div>
            <div className="text-[10px] text-emerald-300 font-extrabold uppercase tracking-wide leading-none mt-1">
              Scanner NFC de Campo
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="text-right leading-tight hidden xs:block">
            <div className="text-[9px] uppercase tracking-wider text-emerald-300 font-extrabold">
              Sala: {currentRoomCode}
            </div>
            <div className="font-display font-bold text-xs truncate max-w-[130px] text-emerald-100">
              {session?.nomePaleontologo ?? "Explorador"}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMuted(soundEngine.toggleMute())}
            className="p-2.5 rounded-xl bg-white/15 hover:bg-white/25 transition min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Alternar som"
          >
            {muted ? (
              <VolumeX className="w-5 h-5 text-rose-300" />
            ) : (
              <Volume2 className="w-5 h-5 text-amber-300" />
            )}
          </button>
        </div>
      </header>

      {/* Conteúdo Principal do Celular */}
      <main className="max-w-xl w-full mx-auto px-4 py-4 space-y-4 flex-1">
        {/* Barra de Pareamento da Sala (Para conferir ou alterar o código da sala) */}
        <section className="bg-black/35 border border-emerald-400/30 rounded-2xl p-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 shadow-md">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <div className="text-xs">
              <span className="text-emerald-200/80 mr-1.5">Sala:</span>
              <span className="font-mono font-black bg-emerald-950 px-2 py-0.5 rounded-lg border border-emerald-400/40 text-amber-300 text-xs tracking-wider">
                {currentRoomCode}
              </span>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleConnectRoom(roomInput);
            }}
            className="flex items-center gap-1.5"
          >
            <input
              type="text"
              value={roomInput}
              onChange={(e) => setRoomInput(e.target.value.toUpperCase())}
              placeholder="Ex: VALE-557"
              className="flex-1 sm:w-32 px-2.5 py-1.5 rounded-xl bg-white/10 border border-white/20 text-xs font-mono uppercase text-white placeholder:text-white/40 outline-none focus:border-amber-300 min-h-[38px]"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-display font-extrabold text-xs shrink-0 transition min-h-[38px]"
            >
              Conectar
            </button>
          </form>
        </section>
        <section className="bg-black/30 border-2 border-emerald-400/35 rounded-3xl p-5 text-center space-y-4 shadow-xl">
          <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
            <div
              className={`absolute inset-0 rounded-full border-4 ${
                nfcListening
                  ? "border-amber-400 animate-ping opacity-55"
                  : "border-emerald-400/30"
              }`}
            />
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-amber-950 flex items-center justify-center shadow-lg">
              {nfcListening ? (
                <Radio className="w-10 h-10 animate-pulse" />
              ) : (
                <Smartphone className="w-10 h-10" />
              )}
            </div>
          </div>

          <div className="space-y-1">
            <h1 className="font-display font-extrabold text-2xl">
              Rastreador NFC de Fósseis
            </h1>
            <p className="text-xs text-emerald-100/90 leading-relaxed max-w-md mx-auto">
              {statusMessage}
            </p>
          </div>

          <button
            type="button"
            onClick={startWebNfcReader}
            className={`w-full flex items-center justify-center gap-2 font-display font-extrabold text-base py-3.5 px-5 rounded-2xl shadow-chunky-lg transition min-h-[52px] ${
              nfcListening
                ? "bg-emerald-500 text-emerald-950"
                : "bg-amber-400 hover:bg-amber-300 text-amber-950"
            }`}
          >
            <Radio className="w-5 h-5" />
            <span>
              {nfcListening
                ? "Radar NFC Escutando Peças 3D..."
                : nfcSupported
                ? "Ativar Leitura NFC no Celular"
                : "Testar Sensor Web NFC"}
            </span>
          </button>

          {/* Card de Destaque da Última Peça Escaneada */}
          {lastUnlockedPiece && (
            <div className="bg-[#FDF8EC] text-slate-900 rounded-2xl p-3.5 border-2 border-amber-400 flex items-center gap-3 text-left animate-pulse-glow">
              <img
                src={DINOS_CATALOG[lastUnlockedPiece.dinoCode].fossilImageUrl}
                alt={lastUnlockedPiece.nomeExibicao}
                className="w-14 h-14 object-contain bg-amber-100 rounded-xl p-1 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="text-[10px] font-extrabold uppercase text-emerald-700">
                  Último Fóssil Descoberto
                </div>
                <div className="font-display font-extrabold text-sm truncate">
                  {lastUnlockedPiece.nomeExibicao}
                </div>
                <div className="text-xs text-emerald-800 font-bold">
                  ✓ Fóssil Adicionado à Mochila!
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Entrada Manual por Código de Tag */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!manualCode.trim()) return;
            triggerScanFlow(manualCode);
            setManualCode("");
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="Digitar código da tag NFC..."
            className="flex-1 px-4 py-3 rounded-2xl bg-white/10 border border-white/25 text-white placeholder:text-white/50 font-mono text-xs uppercase outline-none focus:border-amber-300 min-h-[46px]"
          />
          <button
            type="submit"
            className="px-4 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-display font-extrabold text-xs shadow-chunky min-h-[46px]"
          >
            Enviar Tag
          </button>
        </form>

        {/* Animação 3D das peças do Espinossauro indo para a Mochila */}
        <SpinosaurusDiscoveryOverlay
          tagUid={discoveryQueue.length > 0 ? discoveryQueue[0] : null}
          onArriveAtBackpack={() => {
            setMobilePulse(true);
            setTimeout(() => setMobilePulse(false), 850);
          }}
          onComplete={() => {
            setDiscoveryQueue((prev) => prev.slice(1));
          }}
        />

        {/* Grade Informativa Completa das 15 Peças */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2
              id="dinosql-mobile-backpack-target"
              className={`font-display font-extrabold text-base px-2.5 py-1 -ml-2.5 rounded-xl transition-all duration-300 ${
                mobilePulse
                  ? "bg-amber-400 text-amber-950 scale-110 ring-4 ring-amber-300/80 shadow-lg"
                  : "text-amber-300"
              }`}
            >
              🎒 Mochila ({unlockedTags.length}/15 Fósseis)
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShowResetConfirm(true);
                }}
                className="flex items-center gap-1 bg-rose-500/25 hover:bg-rose-500/35 border border-rose-400/40 text-rose-200 text-[11px] font-extrabold px-3 py-1.5 rounded-xl min-h-[38px] transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Zerar</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {DINO_LIST.map((dino) => {
              const pieces = getDinoFossils(dino.codigo);
              return (
                <div
                  key={dino.codigo}
                  className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-3.5"
                >
                  <div className="flex items-center gap-2.5 mb-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#FDF8EC] flex items-center justify-center">
                      <DinoAvatarSvg codigo={dino.codigo} size={30} />
                    </div>
                    <div>
                      <div className="font-display font-extrabold text-sm">
                        {dino.nomePopular}
                      </div>
                      <div className="text-[11px] text-emerald-200">{dino.habitat}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {pieces.map((p) => {
                      const isUnl = unlockedTags.includes(p.tagUid);
                      return (
                        <div
                          key={p.tagUid}
                          className={`flex flex-col items-center justify-center p-2.5 rounded-xl border-2 text-center select-none transition min-h-[64px] ${
                            isUnl
                              ? "bg-emerald-500/30 border-emerald-300 text-white shadow-sm"
                              : "bg-black/25 border-white/10 text-emerald-100/60"
                          }`}
                        >
                          <div className="text-base leading-none mb-1">
                            {isUnl ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-300 inline" />
                            ) : (
                              p.iconeParte
                            )}
                          </div>
                          <span className="font-display font-bold text-xs leading-tight">
                            {PART_LABELS[p.tipoParte].titulo}
                          </span>
                          {isUnl && (
                            <span className="text-[9px] font-mono font-bold text-emerald-300 mt-0.5">
                              ✓ Escaneado
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Modal de Confirmação para Zerar Fósseis */}
        {showResetConfirm && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-[#1B432E] border-2 border-emerald-400/40 rounded-3xl p-5 max-w-sm w-full space-y-4 shadow-2xl text-center text-white animate-in fade-in zoom-in-95">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-400/40 text-rose-400 mx-auto flex items-center justify-center">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-display font-extrabold text-lg text-white">
                  Tem certeza que deseja zerar?
                </h3>
                <p className="text-xs text-emerald-100/80 leading-relaxed">
                  Todos os fósseis escaneados serão removidos e voltarão para o estado inicial bloqueado.
                </p>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setShowResetConfirm(false);
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-display font-bold text-xs transition"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    soundEngine.playClick();
                    await resetOnlyFossils();
                    setLastUnlockedPiece(null);
                    setShowResetConfirm(false);
                    setStatusMessage("🔄 Todos os fósseis foram zerados com sucesso!");
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-display font-bold text-xs transition shadow-chunky"
                >
                  Sim, Zerar
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
