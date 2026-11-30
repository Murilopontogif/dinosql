import { DinoCode, DinoSpecies, FossilPartType, FossilPiece } from "@/types/dino.types";

export const DINOS_CATALOG: Record<DinoCode, DinoSpecies> = {
  TRIC: {
    id: "d1000000-0000-4000-8000-000000000001",
    codigo: "TRIC",
    nomePopular: "Triceratops",
    apelidoCarinhoso: "Saura (Três Chifres)",
    nomeCientifico: "Triceratops horridus",
    dieta: "Herbívoro",
    habitat: "Planícies Verdes do Vale",
    periodo: "Cretáceo Superior (68 mi anos)",
    tamanho: "9 metros de comprimento",
    peso: "Até 10 toneladas",
    curiosidade:
      "Seu enorme escudo ósseo no pescoço e seus 3 chifres serviam tanto para proteger a família contra predadores quanto para reconhecer amigos de longe!",
    corTema: "#EA580C",
    corClara: "#FFEDD5",
    corEscura: "#9A3412",
    fossilImageUrl: "/assets/images/fosseis/triceratops.png",
    crops: {
      CRANIO: {
        objectPosition: "22% 30%",
        scale: 2.1,
        clipPath: "polygon(0% 0%, 44% 0%, 40% 100%, 0% 100%)",
      },
      CORPO: {
        objectPosition: "52% 58%",
        scale: 2.0,
        clipPath: "polygon(44% 0%, 74% 0%, 70% 100%, 40% 100%)",
      },
      CAUDA: {
        objectPosition: "84% 62%",
        scale: 2.2,
        clipPath: "polygon(74% 0%, 100% 0%, 100% 100%, 70% 100%)",
      },
    },
  },
  SPIN: {
    id: "d1000000-0000-4000-8000-000000000002",
    codigo: "SPIN",
    nomePopular: "Spinossauro",
    apelidoCarinhoso: "Spino (Rei dos Rios)",
    nomeCientifico: "Spinosaurus aegyptiacus",
    dieta: "Piscívoro",
    habitat: "Rios e Lagos Pré-Históricos",
    periodo: "Cretáceo (99 mi anos)",
    tamanho: "15 metros de comprimento",
    peso: "Até 8 toneladas",
    curiosidade:
      "Tinha uma vela gigante nas costas do tamanho de um carro e nadava como um crocodilo gigante usando a cauda em formato de remo para pescar!",
    corTema: "#10B981",
    corClara: "#D1FAE5",
    corEscura: "#065F46",
    fossilImageUrl: "/assets/images/fosseis/spinossauro.png",
    crops: {
      CRANIO: {
        objectPosition: "26% 24%",
        scale: 2.15,
        clipPath: "polygon(0% 0%, 44% 0%, 38% 100%, 0% 100%)",
      },
      CORPO: {
        objectPosition: "54% 52%",
        scale: 2.0,
        clipPath: "polygon(44% 0%, 75% 0%, 68% 100%, 38% 100%)",
      },
      CAUDA: {
        objectPosition: "84% 64%",
        scale: 2.2,
        clipPath: "polygon(75% 0%, 100% 0%, 100% 100%, 68% 100%)",
      },
    },
  },
  PTER: {
    id: "d1000000-0000-4000-8000-000000000003",
    codigo: "PTER",
    nomePopular: "Pterodátilo",
    apelidoCarinhoso: "Petrie (Viajante das Nuvens)",
    nomeCientifico: "Pterodactylus antiquus",
    dieta: "Carnívoro",
    habitat: "Penhascos e Céus do Vale",
    periodo: "Jurássico Superior (150 mi anos)",
    tamanho: "Até 2,5m de envergadura",
    peso: "Leve como uma ave grande",
    curiosidade:
      "Seus ossos eram ocos e cheios de ar como canudos super-resistentes! Suas asas eram formadas por uma membrana esticada até um quarto dedo gigante.",
    corTema: "#D97706",
    corClara: "#FEF3C7",
    corEscura: "#92400E",
    fossilImageUrl: "/assets/images/fosseis/pterodactilo.png",
    crops: {
      CRANIO: {
        objectPosition: "58% 18%",
        scale: 2.15,
        clipPath: "polygon(0% 0%, 100% 0%, 100% 38%, 0% 38%)",
      },
      CORPO: {
        objectPosition: "50% 52%",
        scale: 1.9,
        clipPath: "polygon(0% 38%, 100% 38%, 100% 72%, 0% 72%)",
      },
      CAUDA: {
        objectPosition: "52% 84%",
        scale: 2.15,
        clipPath: "polygon(0% 72%, 100% 72%, 100% 100%, 0% 100%)",
      },
    },
  },
  MOSA: {
    id: "d1000000-0000-4000-8000-000000000004",
    codigo: "MOSA",
    nomePopular: "Mosassauro",
    apelidoCarinhoso: "Mosa (Guardião do Oceano)",
    nomeCientifico: "Mosasaurus hoffmannii",
    dieta: "Carnívoro",
    habitat: "Mares Quentes e Profundos",
    periodo: "Cretáceo Superior (70 mi anos)",
    tamanho: "Até 17 metros de comprimento",
    peso: "Até 14 toneladas",
    curiosidade:
      "Apesar de viver no fundo do mar, o Mosassauro respirava ar pelos pulmões e subia à superfície dando saltos espetaculares como as baleias!",
    corTema: "#0284C7",
    corClara: "#E0F2FE",
    corEscura: "#075985",
    fossilImageUrl: "/assets/images/fosseis/mosassauro.png",
    crops: {
      CRANIO: {
        objectPosition: "24% 22%",
        scale: 2.2,
        clipPath: "polygon(0% 0%, 42% 0%, 36% 100%, 0% 100%)",
      },
      CORPO: {
        objectPosition: "50% 48%",
        scale: 2.0,
        clipPath: "polygon(42% 0%, 72% 0%, 66% 100%, 36% 100%)",
      },
      CAUDA: {
        objectPosition: "78% 72%",
        scale: 2.2,
        clipPath: "polygon(72% 0%, 100% 0%, 100% 100%, 66% 100%)",
      },
    },
  },
  BRON: {
    id: "d1000000-0000-4000-8000-000000000005",
    codigo: "BRON",
    nomePopular: "Brontossauro",
    apelidoCarinhoso: "Littlefoot (Pescoçudo Gentil)",
    nomeCientifico: "Brontosaurus excelsus",
    dieta: "Herbívoro",
    habitat: "Florestas de Árvores Estrela",
    periodo: "Jurássico Superior (154 mi anos)",
    tamanho: "22 metros de comprimento",
    peso: "Até 17 toneladas",
    curiosidade:
      "Seu nome significa 'Lagarto Trovão'! Com seu pescoço comprido, ele alcançava as folhas mais doces no topo das árvores sem precisar dar um passo.",
    corTema: "#65A30D",
    corClara: "#ECFCCB",
    corEscura: "#3F6212",
    fossilImageUrl: "/assets/images/fosseis/brontossauro.png",
    crops: {
      CRANIO: {
        objectPosition: "24% 18%",
        scale: 2.2,
        clipPath: "polygon(0% 0%, 55% 0%, 42% 38%, 0% 38%)",
      },
      CORPO: {
        objectPosition: "48% 54%",
        scale: 2.0,
        clipPath: "polygon(0% 38%, 100% 38%, 100% 72%, 0% 72%)",
      },
      CAUDA: {
        objectPosition: "68% 78%",
        scale: 2.15,
        clipPath: "polygon(0% 72%, 100% 72%, 100% 100%, 0% 100%)",
      },
    },
  },
};

export const DINO_LIST: DinoSpecies[] = [
  DINOS_CATALOG.TRIC,
  DINOS_CATALOG.SPIN,
  DINOS_CATALOG.PTER,
  DINOS_CATALOG.MOSA,
  DINOS_CATALOG.BRON,
];

export const PART_LABELS: Record<
  FossilPartType,
  { titulo: string; descricao: string; ordem: number }
> = {
  CRANIO: {
    titulo: "Crânio",
    descricao: "Cabeça, mandíbula e sensores",
    ordem: 1,
  },
  CORPO: {
    titulo: "Corpo & Patas",
    descricao: "Costelas, coluna e membros",
    ordem: 2,
  },
  CAUDA: {
    titulo: "Cauda",
    descricao: "Equilíbrio e propulsão",
    ordem: 3,
  },
};

const SUBTITULOS_POR_DINO: Record<DinoCode, Record<FossilPartType, string>> = {
  TRIC: {
    CRANIO: "Chifres e Escudo Ósseo",
    CORPO: "Torso e Patas Robustas",
    CAUDA: "Cauda de Equilíbrio",
  },
  SPIN: {
    CRANIO: "Focinho de Pescador",
    CORPO: "Vela Dorsal Gigante",
    CAUDA: "Cauda em Remo",
  },
  PTER: {
    CRANIO: "Bico Longo e Crista",
    CORPO: "Ossos Leves e Asas",
    CAUDA: "Garras e Leme Caudal",
  },
  MOSA: {
    CRANIO: "Mandíbula Marinha",
    CORPO: "Costelas e Nadadeiras",
    CAUDA: "Cauda Hidrodinâmica",
  },
  BRON: {
    CRANIO: "Cabeça e Pescoço Longo",
    CORPO: "Tronco Gigante e Patas",
    CAUDA: "Cauda Chicote",
  },
};

export const ALL_FOSSILS: FossilPiece[] = DINO_LIST.flatMap((dino) =>
  (["CRANIO", "CORPO", "CAUDA"] as FossilPartType[]).map((parte) => ({
    id: `${dino.codigo}_${parte}`,
    dinoCode: dino.codigo,
    tagUid: `${dino.codigo}_${parte}`,
    tipoParte: parte,
    nomeExibicao: `${PART_LABELS[parte].titulo} de ${dino.nomePopular}`,
    subtituloOsso: SUBTITULOS_POR_DINO[dino.codigo][parte],
    iconeParte: parte === "CRANIO" ? "💀" : parte === "CORPO" ? "🦴" : "🦎",
  }))
);

export function getFossilByTag(tagUid: string): FossilPiece | undefined {
  const clean = tagUid.trim().toUpperCase();
  return ALL_FOSSILS.find((f) => f.tagUid === clean);
}

export function getDinoFossils(dinoCode: DinoCode): FossilPiece[] {
  return ALL_FOSSILS.filter((f) => f.dinoCode === dinoCode);
}
