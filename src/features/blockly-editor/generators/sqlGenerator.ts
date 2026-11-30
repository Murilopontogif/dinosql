import {
  FossilPartType,
  ReconstructionResult,
  SqlWorkspaceState,
} from "@/types/dino.types";
import { DINOS_CATALOG, PART_LABELS } from "@/lib/dinosData";

export function generateAnsiSql(state: SqlWorkspaceState): string {
  const targetDino =
    state.visualizeSlot?.dino ??
    state.cranioSlot?.dino ??
    state.corpoSlot?.dino ??
    state.caudaSlot?.dino ??
    state.selectedDino;

  if (!targetDino) {
    return `-- Monte os blocos da Bandeira, Puxar Partes (JOIN) e Visualizar (SELECT)!\nSELECT *\nFROM inventario_sessao\nWHERE desbloqueado = TRUE\nLIMIT 15;`;
  }

  const dino = DINOS_CATALOG[targetDino];
  const joinLines: string[] = [];

  if (state.cranioSlot?.active) {
    const dinoCode = state.cranioSlot.dino ?? "<dino>";
    joinLines.push(`INNER JOIN tabela_cranios c ON c.dino_codigo = '${dinoCode}'`);
  }
  if (state.corpoSlot?.active) {
    const dinoCode = state.corpoSlot.dino ?? "<dino>";
    joinLines.push(`INNER JOIN tabela_corpos b ON b.dino_codigo = '${dinoCode}'`);
  }
  if (state.caudaSlot?.active) {
    const dinoCode = state.caudaSlot.dino ?? "<dino>";
    joinLines.push(`INNER JOIN tabela_caudas t ON t.dino_codigo = '${dinoCode}'`);
  }

  const whereClauses: string[] = [`d.codigo = '${state.visualizeSlot?.dino ?? dino.codigo}'`];

  if (state.whereUnlockedOnly) {
    if (state.cranioSlot?.active) whereClauses.push(`c.desbloqueado = TRUE`);
    if (state.corpoSlot?.active) whereClauses.push(`b.desbloqueado = TRUE`);
    if (state.caudaSlot?.active) whereClauses.push(`t.desbloqueado = TRUE`);
  }

  if (state.wherePeriodo) {
    whereClauses.push(`d.periodo ILIKE '%${state.wherePeriodo}%'`);
  }

  return [
    `-- Consulta de Reconstrução Relacional de ${dino.nomePopular}`,
    `BEGIN TRANSACTION;`,
    `SELECT`,
    `  d.nome_popular,`,
    `  d.periodo${state.cranioSlot?.active ? ",\n  c.nome_exibicao AS cranio" : ""}${
      state.corpoSlot?.active ? ",\n  b.nome_exibicao AS corpo" : ""
    }${state.caudaSlot?.active ? ",\n  t.nome_exibicao AS cauda" : ""}`,
    `FROM dinossauros d`,
    ...(joinLines.length > 0
      ? joinLines
      : [`-- Dica: Adicione blocos para puxar Crânio, Corpo e Cauda!`]),
    `WHERE ${whereClauses.join("\n  AND ")};`,
    `COMMIT;`,
  ].join("\n");
}

export function evaluateSqlReconstruction(
  state: SqlWorkspaceState,
  unlockedTags: string[]
): ReconstructionResult {
  const generatedSql = generateAnsiSql(state);

  // 1. Bloco de Bandeira
  if (!state.hasStartHat) {
    return {
      success: false,
      dinoCode: null,
      missingParts: [],
      unscannedParts: [],
      messageTitle: "Falta a Bandeira de Início!",
      messageBody:
        "Arraste o bloco amarelo 'QUANDO CLICAR NA BANDEIRA' para o topo da sua bancada!",
      generatedSql,
    };
  }

  // 2. Verifica se colocou as 3 partes anatômicas
  const missingParts: FossilPartType[] = [];
  if (!state.cranioSlot?.active) missingParts.push("CRANIO");
  if (!state.corpoSlot?.active) missingParts.push("CORPO");
  if (!state.caudaSlot?.active) missingParts.push("CAUDA");

  if (missingParts.length > 0) {
    const missingNames = missingParts.map((p) => PART_LABELS[p].titulo).join(", ");
    return {
      success: false,
      dinoCode: null,
      missingParts,
      unscannedParts: [],
      messageTitle: "Faltam partes do dinossauro!",
      messageBody: `Você precisa colocar os blocos das partes que faltam: ${missingNames}.`,
      generatedSql,
    };
  }

  // 3. Verifica se todas as caixas de dinossauro nas partes foram preenchidas
  if (!state.cranioSlot?.dino || !state.corpoSlot?.dino || !state.caudaSlot?.dino) {
    return {
      success: false,
      dinoCode: null,
      missingParts: [],
      unscannedParts: [],
      messageTitle: "Caixas de dinossauro vazias!",
      messageBody:
        "Arraste um dinossauro para dentro da caixa de cada parte!",
      generatedSql,
    };
  }

  // 4. Verifica se o bloco Visualizar Dinossauro foi adicionado
  if (!state.visualizeSlot?.active) {
    return {
      success: false,
      dinoCode: null,
      missingParts: [],
      unscannedParts: [],
      messageTitle: "Falta o bloco 'Visualizar Dinossauro'!",
      messageBody:
        "No final dos seus comandos, adicione o bloco azul 'Visualizar Dinossauro' para projetar o resultado!",
      generatedSql,
    };
  }

  // 5. Verifica se o bloco Visualizar Dinossauro tem um dinossauro
  if (!state.visualizeSlot?.dino) {
    return {
      success: false,
      dinoCode: null,
      missingParts: [],
      unscannedParts: [],
      messageTitle: "Qual dinossauro você quer visualizar?",
      messageBody:
        "Arraste o dinossauro correto para dentro da caixa do bloco 'Visualizar Dinossauro'!",
      generatedSql,
    };
  }

  // 6. VERIFICAÇÃO: Todas as partes e o visualizar devem ser do MESMO dinossauro!
  const targetDino = state.visualizeSlot.dino;
  const cDino = state.cranioSlot.dino;
  const bDino = state.corpoSlot.dino;
  const tDino = state.caudaSlot.dino;

  if (cDino !== targetDino || bDino !== targetDino || tDino !== targetDino) {
    const nomeVisualizar = DINOS_CATALOG[targetDino].nomePopular;
    const nomeC = DINOS_CATALOG[cDino].nomePopular;
    const nomeB = DINOS_CATALOG[bDino].nomePopular;
    const nomeT = DINOS_CATALOG[tDino].nomePopular;

    return {
      success: false,
      dinoCode: targetDino,
      missingParts: [],
      unscannedParts: [],
      messageTitle: "Partes de dinossauros diferentes!",
      messageBody: `Você colocou Crânio de ${nomeC}, Corpo de ${nomeB} e Cauda de ${nomeT} para visualizar ${nomeVisualizar}. Todas as partes e a visualização devem ser da mesma espécie de dinossauro!`,
      generatedSql,
    };
  }

  const dino = DINOS_CATALOG[targetDino];

  // 7. Verifica filtro opcional de período
  if (
    state.wherePeriodo &&
    !dino.periodo.toLowerCase().includes(state.wherePeriodo.toLowerCase())
  ) {
    return {
      success: false,
      dinoCode: dino.codigo,
      missingParts: [],
      unscannedParts: [],
      messageTitle: "Filtro retornou nenhum fóssil!",
      messageBody: `O ${dino.nomePopular} viveu no período ${dino.periodo}, mas o filtro buscou '${state.wherePeriodo}'. Troque ou remova o filtro!`,
      generatedSql,
    };
  }

  // 8. Verifica se as 3 peças físicas foram escaneadas via NFC
  const unscanned = (["CRANIO", "CORPO", "CAUDA"] as FossilPartType[]).filter(
    (p) => !unlockedTags.includes(`${dino.codigo}_${p}`)
  );

  if (unscanned.length > 0) {
    const nomesNaoEscaneados = unscanned.map((p) => PART_LABELS[p].titulo).join(", ");
    return {
      success: false,
      dinoCode: dino.codigo,
      missingParts: [],
      unscannedParts: unscanned,
      messageTitle: `Fósseis do ${dino.nomePopular} ainda soterrados!`,
      messageBody: `Sua montagem está perfeita! Mas você ainda precisa escanear as peças físicas no leitor NFC: ${nomesNaoEscaneados}.`,
      generatedSql,
    };
  }

  return {
    success: true,
    dinoCode: dino.codigo,
    missingParts: [],
    unscannedParts: [],
    messageTitle: `🎉 ${dino.nomePopular} despertado com sucesso!`,
    messageBody: `Parabéns! Você combinou o Crânio, o Corpo e a Cauda do ${dino.nomePopular} e o dinossauro ganhou vida!`,
    generatedSql,
  };
}
