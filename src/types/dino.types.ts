export type DinoCode = "TRIC" | "SPIN" | "PTER" | "MOSA" | "BRON";

export type FossilPartType = "CRANIO" | "CORPO" | "CAUDA";

export interface CropRegion {
  objectPosition: string;
  scale: number;
  clipPath: string;
}

export interface DinoSpecies {
  id: string;
  codigo: DinoCode;
  nomePopular: string;
  apelidoCarinhoso: string;
  nomeCientifico: string;
  dieta: "Herbívoro" | "Carnívoro" | "Piscívoro";
  habitat: string;
  periodo: string;
  tamanho: string;
  peso: string;
  curiosidade: string;
  corTema: string;
  corClara: string;
  corEscura: string;
  fossilImageUrl: string;
  crops: Record<FossilPartType, CropRegion>;
}

export interface FossilPiece {
  id: string;
  dinoCode: DinoCode;
  tagUid: string;
  tipoParte: FossilPartType;
  nomeExibicao: string;
  subtituloOsso: string;
  iconeParte: string;
}

export interface SqlPartSlot {
  active: boolean;
  dino: DinoCode | null;
}

export interface SqlWorkspaceState {
  hasStartHat: boolean;
  cranioSlot: SqlPartSlot;
  corpoSlot: SqlPartSlot;
  caudaSlot: SqlPartSlot;
  visualizeSlot: SqlPartSlot;
  whereUnlockedOnly: boolean;
  wherePeriodo: string | null;

  // Retrocompatibilidade opcional
  selectedDino?: DinoCode | null;
  joinedParts?: {
    CRANIO: boolean;
    CORPO: boolean;
    CAUDA: boolean;
  };
}

export interface ExpeditionSession {
  id: string;
  salaCodigo: string;
  nomePaleontologo: string;
  companheiroDino: DinoCode;
  iniciadaEm: string;
  ativa: boolean;
  unlockedTags: string[];
  awakenedDinos: DinoCode[];
  lastScannedTag?: string | null;
  lastScannedAt?: number | null;
}

export interface ReconstructionResult {
  success: boolean;
  dinoCode: DinoCode | null;
  missingParts: FossilPartType[];
  unscannedParts: FossilPartType[];
  messageTitle: string;
  messageBody: string;
  generatedSql: string;
}
