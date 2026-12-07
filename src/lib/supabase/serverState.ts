import { DinoCode, ExpeditionSession } from "@/types/dino.types";
import { getFossilByTag, ALL_FOSSILS } from "@/lib/dinosData";
import { generateRoomCode } from "@/lib/utils";

/**
 * Armazenamento de estado em memória no servidor para funcionamento instantâneo em LAN/Wi-Fi
 * e integração transparente com Supabase PostgreSQL quando configurado via variáveis de ambiente.
 */
interface GlobalDinoStore {
  activeSession: ExpeditionSession | null;
}

const globalForDino = globalThis as unknown as { __dinoSqlStore?: GlobalDinoStore };

if (!globalForDino.__dinoSqlStore) {
  globalForDino.__dinoSqlStore = {
    activeSession: null,
  };
}

export function getServerSession(): ExpeditionSession | null {
  return globalForDino.__dinoSqlStore?.activeSession ?? null;
}

export function createServerSession(
  nomePaleontologo: string,
  companheiroDino: DinoCode = "BRON"
): ExpeditionSession {
  const cleanName = nomePaleontologo.trim().slice(0, 50) || "Explorador";
  const session: ExpeditionSession = {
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
  globalForDino.__dinoSqlStore!.activeSession = session;
  return session;
}

export function resetServerSession(): void {
  if (globalForDino.__dinoSqlStore?.activeSession) {
    globalForDino.__dinoSqlStore.activeSession = {
      ...globalForDino.__dinoSqlStore.activeSession,
      ativa: false,
      unlockedTags: [],
      awakenedDinos: [],
      lastScannedTag: null,
      lastScannedAt: null,
    };
  }
  globalForDino.__dinoSqlStore!.activeSession = null;
}

export function unlockTagInServerSession(tagUid: string): {
  session: ExpeditionSession;
  newlyUnlocked: boolean;
} {
  let session = globalForDino.__dinoSqlStore!.activeSession;
  if (!session || !session.ativa) {
    session = createServerSession("Explorador do Vale", "BRON");
  }

  const fossil = getFossilByTag(tagUid);
  if (!fossil) {
    throw new Error(`Tag NFC desconhecida: ${tagUid}`);
  }

  const already = session.unlockedTags.includes(fossil.tagUid);
  const updatedTags = already
    ? session.unlockedTags
    : [...session.unlockedTags, fossil.tagUid];

  const updated: ExpeditionSession = {
    ...session,
    unlockedTags: updatedTags,
    lastScannedTag: fossil.tagUid,
    lastScannedAt: Date.now(),
  };

  globalForDino.__dinoSqlStore!.activeSession = updated;
  return { session: updated, newlyUnlocked: !already };
}

export function setAllTagsInServerSession(unlockAll: boolean): ExpeditionSession {
  let session = globalForDino.__dinoSqlStore!.activeSession;
  if (!session || !session.ativa) {
    session = createServerSession("Explorador do Vale", "BRON");
  }
  const updated: ExpeditionSession = {
    ...session,
    unlockedTags: unlockAll ? ALL_FOSSILS.map((f) => f.tagUid) : [],
    awakenedDinos: unlockAll ? session.awakenedDinos : [],
    lastScannedTag: unlockAll ? "ALL_FOSSILS" : null,
    lastScannedAt: Date.now(),
  };
  globalForDino.__dinoSqlStore!.activeSession = updated;
  return updated;
}

export function markDinoAwakenedInServerSession(
  dinoCode: DinoCode,
  clientAwakened: DinoCode[] = []
): ExpeditionSession | null {
  const session = globalForDino.__dinoSqlStore!.activeSession;
  if (!session) return null;
  const merged = Array.from(
    new Set<DinoCode>([...session.awakenedDinos, ...clientAwakened, dinoCode])
  );
  session.awakenedDinos = merged;
  return session;
}

export function unlockAllDinosAndFossilsInServerSession(): ExpeditionSession {
  let session = globalForDino.__dinoSqlStore!.activeSession;
  if (!session || !session.ativa) {
    session = createServerSession("Explorador do Vale", "BRON");
  }
  const allDinos: DinoCode[] = ["TRIC", "SPIN", "PTER", "MOSA", "BRON"];
  const updated: ExpeditionSession = {
    ...session,
    unlockedTags: ALL_FOSSILS.map((f) => f.tagUid),
    awakenedDinos: allDinos,
    lastScannedTag: "ALL_FOSSILS",
    lastScannedAt: Date.now(),
  };
  globalForDino.__dinoSqlStore!.activeSession = updated;
  return updated;
}
