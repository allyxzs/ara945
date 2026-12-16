import { readFileSync, writeFileSync } from "node:fs";
import { construirCadeia, verificarCadeia, type Cadeia } from "./proveniencia.ts";
import { imprimirDemo } from "./demo.ts";
import { graficoSvg } from "./grafico.ts";
import { servir, PORTA_PADRAO } from "./servidor.ts";

const VERSAO = "1.0.0";
const AJUDA = `ARA 945 — Proveniência de Conteúdo (corrente de custódia)
Origem e edição de mídia rastreáveis numa simulação rotulada:
cadeia de elos selados com SHA-256 encadeado. Local e privado,
sem rede. Não é C2PA nem prova de autoria.

Uso:
  ./bin/ara945 demo                     cadeia fictícia + cópia adulterada
  ./bin/ara945 verificar exemplo/cadeia.json
                                        verifica uma cadeia (JSON com "elos",
                                        ou "eventos" para construir e selar)
  ./bin/ara945 grafico [arquivo]        SVG da integridade elo a elo
  ./bin/ara945 serve [--porta N]        galeria web em 127.0.0.1:9450
  ./bin/ara945 --version                versão
  ./bin/ara945 --help                   esta ajuda
`;
function main(args: string[]): number {
  const [comando, ...resto] = args;
  try {
    switch (comando) {
      case undefined: case "--help": case "-h": case "help": case "ajuda":
        console.log(AJUDA); return 0;
      case "--version": case "version":
        console.log(`ara945 ${VERSAO}`); return 0;
      case "demo": imprimirDemo(); return 0;
      case "verificar": {
        if (!resto[0]) throw new Error("uso: verificar arquivo.json");
        const dados = JSON.parse(readFileSync(resto[0], "utf-8"));
        const cadeia: Cadeia = Array.isArray(dados.elos) ? dados : construirCadeia(dados.midia, dados.eventos);
        const v = verificarCadeia(cadeia);
        console.log(`Mídia: ${cadeia.midia}`);
        console.log(v.integra
          ? `CADEIA ÍNTEGRA — ${v.elosValidos}/${v.totalElos} elos válidos, hash final ${v.hashFinal?.slice(0, 16)}…`
          : `CADEIA QUEBRADA — primeiro elo quebrado: ${v.primeiroEloQuebrado}`);
        for (const p of v.problemas) console.log(`- ${p}`);
        console.log(v.rotulo);
        return v.integra ? 0 : 2;
      }
      case "grafico": {
        const svg = graficoSvg();
        if (resto[0]) writeFileSync(resto[0], svg); else process.stdout.write(svg);
        return 0;
      }
      case "serve": {
        let porta = PORTA_PADRAO;
        for (let i = 0; i < resto.length; i++) {
          if (resto[i] === "--porta" && resto[i + 1]) {
            porta = Number(resto[i + 1]);
            if (!Number.isInteger(porta) || porta <= 0) throw new Error(`porta inválida: ${resto[i + 1]}`);
            i++;
          } else throw new Error(`argumento desconhecido: ${resto[i]}`);
        }
        servir(porta); return 0;
      }
      default: throw new Error(`comando desconhecido: ${comando} (tente --help)`);
    }
  } catch (e) {
    console.error(`erro: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
}
process.exitCode = main(process.argv.slice(2));
