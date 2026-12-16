import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor } from "../src/servidor.ts";
import { cadeiaDemo } from "../src/demo.ts";

let servidor: Server; let base = "";
before(async () => {
  servidor = criarServidor();
  await new Promise<void>((r) => servidor.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${(servidor.address() as { port: number }).port}`;
});
after(() => servidor.close());

test("health responde ok, agente e porta 9450", async () => {
  const r = await (await fetch(`${base}/api/health`)).json();
  assert.deepEqual({ ok: r.ok, agente: r.agente, porta: r.porta }, { ok: true, agente: "ara945", porta: 9450 });
});
test("demo traz cadeia íntegra e cópia adulterada quebrada no elo 2", async () => {
  const r = await (await fetch(`${base}/api/demo`)).json();
  assert.equal(r.resumo.verificacao.integra, true);
  assert.equal(r.copiaAdulterada.verificacao.primeiroEloQuebrado, 2);
});
test("POST /api/verificar aceita cadeia e eventos", async () => {
  const post = (corpo: unknown) => fetch(`${base}/api/verificar`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo),
  }).then((r) => r.json());
  assert.equal((await post(cadeiaDemo())).integra, true);
  const viaEventos = await post({ midia: "a.jpg", eventos: [
    { tipo: "criacao", autor: "x", descricao: "foto", data: "2026-01-01T10:00:00" },
  ]});
  assert.equal(viaEventos.integra, true);
  const quebrada = cadeiaDemo(); quebrada.elos[1].descricao = "mudou";
  assert.equal((await post(quebrada)).primeiroEloQuebrado, 1);
});
test("página é a galeria da corrente e rota desconhecida dá 404", async () => {
  const html = await (await fetch(`${base}/`)).text();
  assert.match(html, /Corrente de Custódia/);
  assert.match(html, /SIMULAÇÃO ROTULADA/);
  assert.equal((await fetch(`${base}/nada`)).status, 404);
});
