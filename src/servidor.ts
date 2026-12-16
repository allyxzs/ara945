import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { construirCadeia, verificarCadeia, type Cadeia } from "./proveniencia.ts";
import { resultadoDemo } from "./demo.ts";
import { PAGINA_HTML } from "./pagina.ts";

export const PORTA_PADRAO = 9450;
function json(res: ServerResponse, status: number, valor: unknown): void {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(valor));
}
async function lerCorpo(req: IncomingMessage): Promise<string> {
  const partes: Buffer[] = []; let total = 0;
  for await (const parte of req) {
    total += (parte as Buffer).length;
    if (total > 256 * 1024) throw new Error("corpo grande demais (máx. 256 KB)");
    partes.push(parte as Buffer);
  }
  return Buffer.concat(partes).toString("utf-8");
}
export function criarServidor(): Server {
  return createServer(async (req, res) => {
    const rota = (req.url ?? "/").split("?")[0];
    try {
      if (rota === "/" && req.method === "GET") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
        res.end(PAGINA_HTML);
      } else if (rota === "/api/health" && req.method === "GET") {
        json(res, 200, { ok: true, agente: "ara945", nome: "Proveniência de Conteúdo", porta: PORTA_PADRAO });
      } else if (rota === "/api/demo" && req.method === "GET") {
        json(res, 200, resultadoDemo());
      } else if (rota === "/api/verificar" && req.method === "POST") {
        const corpo = JSON.parse(await lerCorpo(req));
        const cadeia: Cadeia = Array.isArray(corpo.elos)
          ? corpo
          : construirCadeia(corpo.midia, corpo.eventos);
        json(res, 200, verificarCadeia(cadeia));
      } else if (["/", "/api/health", "/api/demo", "/api/verificar"].includes(rota)) {
        json(res, 405, { erro: "método não permitido" });
      } else json(res, 404, { erro: "rota desconhecida" });
    } catch (e) {
      json(res, 400, { erro: e instanceof Error ? e.message : String(e) });
    }
  });
}
export function servir(porta: number = PORTA_PADRAO): Server {
  const s = criarServidor();
  s.listen(porta, "127.0.0.1", () =>
    console.log(`ARA 945 — galeria da corrente em http://127.0.0.1:${porta} (só nesta máquina)`));
  return s;
}
