"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DinoCode, ExpeditionSession } from "@/types/dino.types";
import { generateRoomCode } from "@/lib/utils";
import { ALL_FOSSILS, getFossilByTag } from "@/lib/dinosData";

const STORAGE_KEY = "dinosql_active_session_v1";
const CHANNEL_NAME = "dinosql_realtime_bus";

interface UseExpeditionSessionOptions {
  enableRealtimePoll?: boolean;
  onNewTagScanned?: (tagUid: string) => void;
}

export function useExpeditionSession(options: UseExpeditionSessionOptions = {}) {
  const { enableRealtimePoll = false, onNewTagScanned } = options;
  const [session, setSession] = useState<ExpeditionSession | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const channelRef = useRef<BroadcastChannel | null>(null);
  const lastSeenScanRef = useRef<number | null>(null);
  const onNewTagRef = useRef(onNewTagScanned);
  onNewTagRef.current = onNewTagScanned;

  const persistAndBroadcast = useCallback(
    (nextSession: ExpeditionSession | null, triggerScanTag?: string) => {
      setSession(nextSession);
      if (typeof window === "undefined") return;

      if (nextSession) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }

      if (channelRef.current) {
        channelRef.current.postMessage({
          type: "SESSION_UPDATED",
          session: nextSession,
          scannedTag: triggerScanTag ?? null,
        });
      }
    },
    []
  );

  // Carrega estado inicial (localStorage + sincronia com API local)
  useEffect(() => {
    let mounted = true;

    async function loadInitial() {
      setIsLoading(true);
      try {
        let local: ExpeditionSession | null = null;
        if (typeof window !== "undefined") {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
            local = JSON.parse(raw) as ExpeditionSession;
          }
        }

        const res = await fetch("/api/session", { cache: "no-store" }).catch(() => null);
        if (res && res.ok) {
          const data = await res.json();
          if (data?.session?.ativa) {
            if (mounted) {
              lastSeenScanRef.current = data.session.lastScannedAt ?? null;
              setSession(data.session);
              localStorage.setItem(STORAGE_KEY, JSON.stringify(data.session));
              setIsLoading(false);
              return;
            }
          }
        }

        if (mounted) {
          if (local && local.ativa) {
            lastSeenScanRef.current = local.lastScannedAt ?? null;
            setSession(local);
          } else {
            setSession(null);
          }
        }
      } catch {
        if (mounted) setError("Não foi possível carregar a expedição.");
      } finally {
        if (mounted) setIsLoading(false);
      }
    }

    loadInitial();

    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = ch;
      ch.onmessage = (ev) => {
        if (ev.data?.type === "SESSION_UPDATED") {
          const incoming = ev.data.session as ExpeditionSession | null;
          setSession(incoming);
          if (ev.data.scannedTag && onNewTagRef.current) {
            onNewTagRef.current(ev.data.scannedTag);
          }
        }
      };
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        if (!e.newValue) {
          setSession(null);
        } else {
          try {
            const parsed = JSON.parse(e.newValue) as ExpeditionSession;
            setSession(parsed);
          } catch {
            // Ignora JSON inválido
          }
        }
      }
    };
    window.addEventListener("storage", handleStorage);

    return () => {
      mounted = false;
      window.removeEventListener("storage", handleStorage);
      channelRef.current?.close();
    };
  }, []);

  // Sincronização contínua leve para captar leituras feitas pelo celular na rede local
  useEffect(() => {
    if (!enableRealtimePoll) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/session", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        const srv = data?.session as ExpeditionSession | null;
        if (!srv || !srv.ativa) return;

        setSession((prev) => {
          const prevCount = prev?.unlockedTags.length ?? 0;
          const nextCount = srv.unlockedTags.length;
          const scanChanged =
            srv.lastScannedAt && srv.lastScannedAt !== lastSeenScanRef.current;

          if (scanChanged) {
            lastSeenScanRef.current = srv.lastScannedAt ?? null;
            if (srv.lastScannedTag && srv.lastScannedTag !== "ALL_FOSSILS") {
              onNewTagRef.current?.(srv.lastScannedTag);
            }
          }

          const mergedAwakened =
            prev && prev.id === srv.id && srv.unlockedTags.length > 0
              ? Array.from(new Set([...prev.awakenedDinos, ...srv.awakenedDinos]))
              : srv.awakenedDinos;

          const mergedSession: ExpeditionSession = {
            ...srv,
            awakenedDinos: mergedAwakened,
          };

          if (
            !prev ||
            prev.id !== srv.id ||
            prevCount !== nextCount ||
            prev.awakenedDinos.length !== mergedAwakened.length ||
            scanChanged
          ) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedSession));
            return mergedSession;
          }
          return prev;
        });
      } catch {
        // Falha silenciosa de rede local; mantém estado local
      }
    }, 1200);

    return () => clearInterval(interval);
  }, [enableRealtimePoll]);

  const startSession = useCallback(
    async (nomePaleontologo: string, companheiroDino: DinoCode) => {
      setError(null);
      const cleanName = nomePaleontologo.trim();
      if (cleanName.length < 2) {
        setError("Digite seu nome com pelo menos 2 letrinhas!");
        return null;
      }

      let created: ExpeditionSession | null = null;
      try {
        const res = await fetch("/api/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nomePaleontologo: cleanName, companheiroDino }),
        });
        if (res.ok) {
          const data = await res.json();
          created = data.session;
        }
      } catch {
        // Fallback offline imediato
      }

      if (!created) {
        created = {
          id: crypto.randomUUID(),
          salaCodigo: generateRoomCode(),
          nomePaleontologo: cleanName,
          companheiroDino,
          iniciadaEm: new Date().toISOString(),
          ativa: true,
          unlockedTags: [],
          awakenedDinos: [],
          lastScannedTag: null,
          lastScannedAt: null,
        };
      }

      lastSeenScanRef.current = null;
      persistAndBroadcast(created);
      return created;
    },
    [persistAndBroadcast]
  );

  const resetAndExitSession = useCallback(async () => {
    try {
      await fetch("/api/session", { method: "DELETE" });
    } catch {
      // Fallback local
    }
    lastSeenScanRef.current = null;
    persistAndBroadcast(null);
  }, [persistAndBroadcast]);

  const scanFossilTag = useCallback(
    async (tagUid: string) => {
      const fossil = getFossilByTag(tagUid);
      if (!fossil) {
        return { ok: false, error: `Tag "${tagUid}" não pertence aos 15 fósseis.` };
      }

      try {
        const res = await fetch("/api/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "scan", tagUid: fossil.tagUid }),
        });
        if (res.ok) {
          const data = await res.json();
          lastSeenScanRef.current = data.session.lastScannedAt ?? Date.now();
          persistAndBroadcast(data.session, fossil.tagUid);
          return {
            ok: true,
            fossil,
            newlyUnlocked: Boolean(data.newlyUnlocked),
          };
        }
      } catch {
        // Continua para fallback local
      }

      const baseSession: ExpeditionSession = session ?? {
        id: crypto.randomUUID(),
        salaCodigo: generateRoomCode(),
        nomePaleontologo: "Explorador",
        companheiroDino: "BRON",
        iniciadaEm: new Date().toISOString(),
        ativa: true,
        unlockedTags: [],
        awakenedDinos: [],
      };

      const already = baseSession.unlockedTags.includes(fossil.tagUid);
      const next: ExpeditionSession = {
        ...baseSession,
        unlockedTags: already
          ? baseSession.unlockedTags
          : [...baseSession.unlockedTags, fossil.tagUid],
        lastScannedTag: fossil.tagUid,
        lastScannedAt: Date.now(),
      };
      lastSeenScanRef.current = next.lastScannedAt ?? null;
      persistAndBroadcast(next, fossil.tagUid);
      return { ok: true, fossil, newlyUnlocked: !already };
    },
    [persistAndBroadcast, session]
  );

  const unlockAllFossils = useCallback(async () => {
    try {
      const res = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "unlock_all" }),
      });
      if (res.ok) {
        const data = await res.json();
        lastSeenScanRef.current = data.session.lastScannedAt ?? Date.now();
        persistAndBroadcast(data.session);
        return;
      }
    } catch {
      // Fallback
    }
    if (!session) return;
    persistAndBroadcast({
      ...session,
      unlockedTags: ALL_FOSSILS.map((f) => f.tagUid),
      lastScannedAt: Date.now(),
    });
  }, [persistAndBroadcast, session]);

  const resetOnlyFossils = useCallback(async () => {
    try {
      const res = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset_fossils" }),
      });
      if (res.ok) {
        const data = await res.json();
        lastSeenScanRef.current = data.session.lastScannedAt ?? Date.now();
        persistAndBroadcast(data.session);
        return;
      }
    } catch {
      // Fallback
    }
    if (!session) return;
    persistAndBroadcast({
      ...session,
      unlockedTags: [],
      awakenedDinos: [],
      lastScannedTag: null,
      lastScannedAt: Date.now(),
    });
  }, [persistAndBroadcast, session]);

  const markDinoAwakened = useCallback(
    async (dinoCode: DinoCode) => {
      if (!session) return;
      try {
        const res = await fetch("/api/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "awaken_dino",
            dinoCode,
            awakenedDinos: session.awakenedDinos,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.session) {
            persistAndBroadcast(data.session);
            return;
          }
        }
      } catch {
        // Fallback local
      }

      if (!session.awakenedDinos.includes(dinoCode)) {
        persistAndBroadcast({
          ...session,
          awakenedDinos: [...session.awakenedDinos, dinoCode],
        });
      }
    },
    [persistAndBroadcast, session]
  );

  const unlockAllDinosForTest = useCallback(async () => {
    const allDinos: DinoCode[] = ["TRIC", "SPIN", "PTER", "MOSA", "BRON"];
    const allTags = ALL_FOSSILS.map((f) => f.tagUid);
    try {
      const res = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "unlock_all_dinos_test" }),
      });
      if (res.ok) {
        const data = await res.json();
        lastSeenScanRef.current = data.session.lastScannedAt ?? Date.now();
        persistAndBroadcast({
          ...data.session,
          unlockedTags: allTags,
          awakenedDinos: allDinos,
        });
        return;
      }
    } catch {
      // Fallback local
    }
    if (!session) return;
    persistAndBroadcast({
      ...session,
      unlockedTags: allTags,
      awakenedDinos: allDinos,
      lastScannedAt: Date.now(),
    });
  }, [persistAndBroadcast, session]);

  return {
    session,
    isLoading,
    error,
    startSession,
    resetAndExitSession,
    scanFossilTag,
    unlockAllFossils,
    unlockAllDinosForTest,
    resetOnlyFossils,
    markDinoAwakened,
  };
}
