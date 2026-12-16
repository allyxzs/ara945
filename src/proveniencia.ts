// ARA 945 — Proveniência de Conteúdo (simulação rotulada).
// Cadeia de custódia de brinquedo: cada elo guarda o hash SHA-256 do elo
// anterior. Alterar qualquer campo de um elo quebra a verificação nele e
// em todos os seguintes. Não é C2PA nem prova de autoria real.
import { createHash } from "node:crypto";

export const HASH_GENESIS = "0".repeat(64);
export type TipoEvento = "criacao" | "edicao" | "publicacao" | "transferencia";

export interface Evento {
  tipo: TipoEvento;
  autor: string;
  descricao: string;
  data: string; // ISO local, ex.: 2026-12-10T18:42:00
  hashConteudo?: string;
}
export interface Elo extends Required<Evento> {
  indice: number;
  hashAnterior: string;
  hash: string;
}
export interface Cadeia {
  midia: string;
  elos: Elo[];
}
export interface Verificacao {
  integra: boolean;
  totalElos: number;
  elosValidos: number;
  primeiroEloQuebrado: number | null;
  problemas: string[];
  hashFinal: string | null;
  rotulo: string;
}

export function sha256(texto: string): string {
  return createHash("sha256").update(texto, "utf-8").digest("hex");
}
export function hashDoConteudo(midia: string, descricao: string): string {
  return sha256(`${midia}|${descricao}`);
}
function canonico(midia: string, e: Omit<Elo, "hash">): string {
  return [e.indice, midia, e.tipo, e.autor, e.descricao, e.data, e.hashConteudo, e.hashAnterior].join("|");
}
function validarEvento(e: Evento): void {
  if (!["criacao", "edicao", "publicacao", "transferencia"].includes(e.tipo))
    throw new Error(`tipo de evento inválido: ${e.tipo}`);
  if (!e.autor?.trim() || !e.descricao?.trim()) throw new Error("autor e descricao são obrigatórios");
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(e.data ?? ""))
    throw new Error(`data deve ser AAAA-MM-DDTHH:MM:SS, veio: ${e.data}`);
}

export function construirCadeia(midia: string, eventos: Evento[]): Cadeia {
  if (!midia?.trim()) throw new Error("midia é obrigatória");
  if (!Array.isArray(eventos) || eventos.length === 0) throw new Error("a cadeia precisa de ao menos um evento");
  const elos: Elo[] = [];
  let anterior = HASH_GENESIS;
  eventos.forEach((ev, indice) => {
    validarEvento(ev);
    if (indice > 0 && ev.data < eventos[indice - 1].data)
      throw new Error(`evento ${indice} tem data anterior ao evento ${indice - 1}`);
    const base = {
      indice, tipo: ev.tipo, autor: ev.autor, descricao: ev.descricao, data: ev.data,
      hashConteudo: ev.hashConteudo ?? hashDoConteudo(midia, ev.descricao),
      hashAnterior: anterior,
    };
    const elo: Elo = { ...base, hash: sha256(canonico(midia, base)) };
    elos.push(elo);
    anterior = elo.hash;
  });
  return { midia, elos };
}

export function verificarCadeia(cadeia: Cadeia): Verificacao {
  const problemas: string[] = [];
  let primeiro: number | null = null;
  let validos = 0;
  if (!cadeia?.midia || !Array.isArray(cadeia.elos) || cadeia.elos.length === 0) {
    return { integra: false, totalElos: 0, elosValidos: 0, primeiroEloQuebrado: null,
      problemas: ["cadeia vazia ou sem midia"], hashFinal: null,
      rotulo: "simulação rotulada — cadeia de custódia de brinquedo, não é C2PA" };
  }
  let anterior = HASH_GENESIS;
  cadeia.elos.forEach((elo, i) => {
    const antes = problemas.length;
    if (elo.indice !== i) problemas.push(`elo ${i}: indice declarado é ${elo.indice}`);
    if (elo.hashAnterior !== anterior)
      problemas.push(`elo ${i}: hashAnterior não aponta para o elo ${i - 1} (elo removido, inserido ou reordenado?)`);
    const recalculado = sha256(canonico(cadeia.midia, elo));
    if (recalculado !== elo.hash)
      problemas.push(`elo ${i}: conteúdo alterado depois de selado (hash não confere)`);
    if (i > 0 && elo.data < cadeia.elos[i - 1].data)
      problemas.push(`elo ${i}: data anterior à do elo ${i - 1}`);
    if (problemas.length === antes && primeiro === null) validos++;
    else if (primeiro === null) primeiro = i;
    anterior = elo.hash;
  });
  return {
    integra: problemas.length === 0,
    totalElos: cadeia.elos.length,
    elosValidos: validos,
    primeiroEloQuebrado: primeiro,
    problemas,
    hashFinal: cadeia.elos[cadeia.elos.length - 1].hash,
    rotulo: "simulação rotulada — cadeia de custódia de brinquedo, não é C2PA nem prova de autoria",
  };
}

/** Devolve cópia com um campo trocado, para demonstrar a quebra. */
export function adulterar(cadeia: Cadeia, indice: number, novaDescricao: string): Cadeia {
  const copia: Cadeia = JSON.parse(JSON.stringify(cadeia));
  if (!copia.elos[indice]) throw new Error(`elo ${indice} não existe`);
  copia.elos[indice].descricao = novaDescricao;
  return copia;
}

export function resumo(cadeia: Cadeia): Record<string, unknown> {
  const v = verificarCadeia(cadeia);
  return {
    midia: cadeia.midia,
    criacao: cadeia.elos[0]?.data ?? null,
    ultimaEtapa: cadeia.elos[cadeia.elos.length - 1]?.tipo ?? null,
    autores: [...new Set(cadeia.elos.map((e) => e.autor))],
    edicoesDeclaradas: cadeia.elos.filter((e) => e.tipo === "edicao").length,
    verificacao: v,
  };
}
