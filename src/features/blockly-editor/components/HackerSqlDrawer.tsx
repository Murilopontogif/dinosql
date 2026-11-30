"use client";

import React, { useState } from "react";
import { Code2, Copy, Check, Play, X } from "lucide-react";
import { soundEngine } from "@/lib/audio/soundEngine";

interface HackerSqlDrawerProps {
  open: boolean;
  sqlCode: string;
  onClose: () => void;
  onExecute: () => void;
}

export function HackerSqlDrawer({
  open,
  sqlCode,
  onClose,
  onExecute,
}: HackerSqlDrawerProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleCopy = async () => {
    soundEngine.playClick();
    try {
      await navigator.clipboard.writeText(sqlCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignora em ambientes sem clipboard
    }
  };

  return (
    <div className="bg-slate-950 text-slate-100 border-b-4 border-violet-500 px-4 py-3.5 shadow-xl z-20">
      <div className="max-w-[1600px] mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div className="flex-1 w-full">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="bg-violet-500/20 text-violet-300 border border-violet-400/30 px-2.5 py-0.5 rounded-full text-xs font-extrabold flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5" />
                <span>MODO HACKER • SQL ANSI EM TEMPO REAL</span>
              </span>
              <span className="hidden sm:inline text-xs text-slate-400">
                Tradução automática dos blocos visuais para PostgreSQL (Supabase)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1 text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1.5 rounded-lg border border-slate-700 transition"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300">Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar SQL</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onExecute}
                className="flex items-center gap-1 text-xs font-extrabold bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg transition"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Rodar Query</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
                title="Fechar Modo Hacker"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <pre className="bg-slate-900/95 border border-slate-800 rounded-xl p-3 font-mono text-xs text-emerald-300 overflow-x-auto leading-relaxed">
            <code>{sqlCode}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
