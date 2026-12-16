import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { adulterar, construirCadeia, verificarCadeia, HASH_GENESIS } from "../src/proveniencia.ts";
import { cadeiaDemo, resultadoDemo } from "../src/demo.ts";
import { graficoSvg } from "../src/grafico.ts";

test("cadeia da demo nasce íntegra e encadeada", () => {
  const c = cadeiaDemo();
  assert.equal(c.elos[0].hashAnterior, HASH_GENESIS);
  for (let i = 1; i < c.elos.length; i++) assert.equal(c.elos[i].hashAnterior, c.elos[i - 1].hash);
  const v = verificarCadeia(c);
  assert.equal(v.integra, true);
  assert.equal(v.elosValidos, 4);
  assert.equal(v.primeiroEloQuebrado, null);
});
test("adulterar a descrição quebra exatamente naquele elo", () => {
  const v = verificarCadeia(adulterar(cadeiaDemo(), 2, "ceu trocado"));
  assert.equal(v.integra, false);
  assert.equal(v.primeiroEloQuebrado, 2);
  assert.equal(v.elosValidos, 2);
  assert.match(v.problemas[0], /elo 2/);
});
test("remover um elo quebra o apontamento do seguinte", () => {
  const c = cadeiaDemo();
  c.elos.splice(1, 1);
  const v = verificarCadeia(c);
  assert.equal(v.integra, false);
  assert.ok(v.problemas.some((p) => p.includes("hashAnterior")));
});
test("trocar o autor do primeiro elo também é detectado", () => {
  const c = cadeiaDemo();
  c.elos[0].autor = "Outra pessoa";
  assert.equal(verificarCadeia(c).primeiroEloQuebrado, 0);
});
test("validações: vazio, tipo inválido e data fora de ordem", () => {
  assert.throws(() => construirCadeia("x.jpg", []), /ao menos um evento/);
  assert.throws(() => construirCadeia("x.jpg", [
    { tipo: "magia" as never, autor: "a", descricao: "d", data: "2026-01-01T00:00:00" },
  ]), /tipo de evento inválido/);
  assert.throws(() => construirCadeia("x.jpg", [
    { tipo: "criacao", autor: "a", descricao: "d", data: "2026-01-02T00:00:00" },
    { tipo: "edicao", autor: "a", descricao: "e", data: "2026-01-01T00:00:00" },
  ]), /data anterior/);
});
test("exemplo/cadeia.json confere com a demo e está íntegro", () => {
  const dados = JSON.parse(readFileSync(new URL("../exemplo/cadeia.json", import.meta.url), "utf-8"));
  assert.deepEqual(dados, JSON.parse(JSON.stringify(cadeiaDemo())));
  assert.equal(verificarCadeia(dados).integra, true);
});
test("demo e gráfico são determinísticos", () => {
  assert.deepEqual(resultadoDemo(), resultadoDemo());
  assert.equal(graficoSvg(), graficoSvg());
  assert.match(graficoSvg(), /elo 2 · edicao/);
});
