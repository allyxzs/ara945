import { adulterar, construirCadeia, resumo, verificarCadeia, type Cadeia, type Evento } from "./proveniencia.ts";

export const MIDIA_DEMO = "por-do-sol-no-porto.jpg";
export const EVENTOS_DEMO: Evento[] = [
  { tipo: "criacao", autor: "Marina (camera ficticia)", descricao: "captura original no porto", data: "2026-12-10T18:42:00" },
  { tipo: "edicao", autor: "Marina", descricao: "corte 4:5 e endireitamento do horizonte", data: "2026-12-10T19:05:00" },
  { tipo: "edicao", autor: "Editor ficticio Luz & Cor", descricao: "ajuste de cor declarado", data: "2026-12-11T09:12:00" },
  { tipo: "publicacao", autor: "Galeria ficticia", descricao: "publicacao com legenda e credito", data: "2026-12-11T10:00:00" },
];

export function cadeiaDemo(): Cadeia {
  return construirCadeia(MIDIA_DEMO, EVENTOS_DEMO);
}
export function resultadoDemo(): Record<string, unknown> {
  const cadeia = cadeiaDemo();
  const copiaAdulterada = adulterar(cadeia, 2, "troca do ceu por outro (nao declarado)");
  return {
    agente: "ara945",
    rotulo: "SIMULAÇÃO ROTULADA — mídia, autores e datas fictícios; hashes reais (SHA-256), custódia de brinquedo",
    dataReferencia: "2026-12-16",
    cadeia,
    resumo: resumo(cadeia),
    copiaAdulterada: {
      alteracao: "elo 2: descrição trocada sem resselar a cadeia",
      verificacao: verificarCadeia(copiaAdulterada),
    },
  };
}
export function imprimirDemo(): void {
  const r = resultadoDemo() as any;
  console.log("ARA 945 — Proveniência de Conteúdo");
  console.log(r.rotulo);
  console.log(`\nMídia fictícia: ${r.cadeia.midia}`);
  for (const e of r.cadeia.elos)
    console.log(`  elo ${e.indice} [${e.tipo}] ${e.data} ${e.autor} — ${e.descricao}\n         hash ${e.hash.slice(0, 16)}… ← anterior ${e.hashAnterior.slice(0, 16)}…`);
  const v = r.resumo.verificacao;
  console.log(`\nVerificação da cadeia original: ${v.integra ? "ÍNTEGRA" : "QUEBRADA"} (${v.elosValidos}/${v.totalElos} elos válidos)`);
  const a = r.copiaAdulterada.verificacao;
  console.log(`Cópia adulterada (${r.copiaAdulterada.alteracao}):`);
  console.log(`  ${a.integra ? "ÍNTEGRA" : "QUEBRADA"} — primeiro elo quebrado: ${a.primeiroEloQuebrado}`);
  for (const p of a.problemas) console.log(`  - ${p}`);
  console.log("\nLimite honesto: hash encadeado mostra que algo mudou depois do selo;");
  console.log("não prova quem é o autor nem que a cena fotografada era real.");
}
