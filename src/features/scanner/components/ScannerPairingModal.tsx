"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  X,
  QrCode,
  Copy,
  Check,
  ExternalLink,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  Smartphone,
} from "lucide-react";
import { DINO_LIST, PART_LABELS, getDinoFossils } from "@/lib/dinosData";
import { DinoAvatarSvg } from "@/components/ui/DinoAvatarSvg";
import { soundEngine } from "@/lib/audio/soundEngine";

interface ScannerPairingModalProps {
  open: boolean;
  salaCodigo: string;
  unlockedTags: string[];
  onClose: () => void;
  onSimulateScan: (tagUid: string) => Promise<void>;
  onUnlockAll: () => Promise<void>;
  onResetFossils: () => Promise<void>;
}

export function ScannerPairingModal({
  open,
  salaCodigo,
  unlockedTags,
  onClose,
  onSimulateScan,
  onUnlockAll,
  onResetFossils,
}: ScannerPairingModalProps) {
  const [scannerUrl, setScannerUrl] = useState("/scanner");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const url = `${window.location.origin}/scanner?sala=${salaCodigo}`;
      setScannerUrl(url);

      QRCode.toDataURL(url, {
        width: 240,
        margin: 1,
        color: {
          dark: "#14472C",
          light: "#FFFFFF",
        },
      })
        .then((dataUri) => setQrDataUrl(dataUri))
        .catch(() => {});
    }
  }, [salaCodigo]);

  if (!open) return null;

  const handleCopyCode = async () => {
    soundEngine.playClick();
    try {
      await navigator.clipboard.writeText(salaCodigo);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {}
  };

  const handleCopyLink = async () => {
    soundEngine.playClick();
    try {
      await navigator.clipboard.writeText(scannerUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {}
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-[#FDF8EC] border-4 border-[#1B5E3A] rounded-3xl max-w-2xl w-full p-5 sm:p-7 shadow-2xl my-auto space-y-5 animate-in fade-in zoom-in-95">
        {/* Topo do Modal */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-400 border-2 border-amber-600 flex items-center justify-center text-amber-950 shadow-sm">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                Pareamento Sem Fio
              </span>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900">
                Conectar Celular ao Laboratório
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 transition"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Bloco Principal: QR Code + Código da Sala */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          {/* Card do QR Code */}
          <div className="bg-white rounded-2xl p-4 border-2 border-emerald-900/15 flex flex-col items-center text-center space-y-2.5 shadow-sm">
            <div className="w-48 h-48 bg-emerald-50 rounded-xl border border-emerald-900/10 flex items-center justify-center p-2 overflow-hidden shadow-inner">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`QR Code Sala ${salaCodigo}`}
                  className="w-full h-full object-contain rounded-lg"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-slate-400 text-xs">
                  <QrCode className="w-8 h-8 animate-pulse text-emerald-700" />
                  <span>Gerando QR Code...</span>
                </div>
              )}
            </div>

            <div className="space-y-0.5">
              <div className="font-display font-extrabold text-xs text-slate-900">
                1. Aponte a Câmera do Celular
              </div>
              <p className="text-[11px] text-slate-600 leading-tight">
                Escaneie o QR Code para abrir a tela de leitura NFC diretamente nesta sala.
              </p>
            </div>
          </div>

          {/* Card do Código da Sala */}
          <div className="bg-white rounded-2xl p-5 border-2 border-emerald-900/15 flex flex-col justify-between space-y-4 shadow-sm h-full">
            <div className="space-y-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700">
                2. Ou digite o Código da Sala:
              </span>
              <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-3 flex items-center justify-between gap-2 shadow-inner">
                <span className="font-mono font-black text-2xl text-amber-950 tracking-wider">
                  {salaCodigo}
                </span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="flex items-center gap-1 bg-amber-400 hover:bg-amber-300 text-amber-950 text-xs font-bold px-3 py-1.5 rounded-xl transition"
                  title="Copiar código"
                >
                  {copiedCode ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Entre na aba do celular (<strong>/scanner</strong>) e digite este código para sincronizar os fósseis escaneados com o telão!
              </p>
            </div>

            {/* Links e Atalhos */}
            <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-stretch gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="flex-1 flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold py-2 px-3 rounded-xl transition"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Link Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar Link</span>
                  </>
                )}
              </button>

              <Link
                href={`/scanner?sala=${salaCodigo}`}
                target="_blank"
                onClick={() => soundEngine.playClick()}
                className="flex-1 flex items-center justify-center gap-1.5 bg-[#1B5E3A] hover:bg-[#14472C] text-white text-xs font-bold py-2 px-3 rounded-xl shadow-sm transition"
              >
                <span>Abrir no Navegador</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Rodapé do Modal */}
        <div className="flex items-center justify-end pt-1">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="bg-[#1B5E3A] hover:bg-[#14472C] text-white font-display font-extrabold text-sm px-6 py-2.5 rounded-2xl shadow-chunky transition min-h-[44px]"
          >
            Pronto, voltar ao laboratório!
          </button>
        </div>
      </div>
    </div>
  );
}
