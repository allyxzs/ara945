import { cadeiaDemo } from "./demo.ts";
import { adulterar, verificarCadeia } from "./proveniencia.ts";

// SVG determinístico: integridade elo a elo, original × cópia adulterada.
export function graficoSvg(): string {
  const cadeia = cadeiaDemo();
  const original = verificarCadeia(cadeia);
  const adulterada = verificarCadeia(adulterar(cadeia, 2, "troca do ceu (nao declarado)"));
  const W = 880, H = 420, base = 340, topo = 80;
  const partes: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`,
    `<rect width="${W}" height="${H}" fill="#17352e"/>`,
    `<text x="40" y="44" font-family="Georgia,serif" font-size="24" fill="#f3e5c3">ARA 945 — integridade da corrente, elo a elo</text>`,
    `<text x="40" y="68" font-family="monospace" font-size="13" fill="#cdb87f">simulação rotulada · mídia fictícia · 100 = elo confere, 0 = elo quebrado</text>`,
    `<line x1="60" y1="${base}" x2="840" y2="${base}" stroke="#c9a227" stroke-width="2"/>`,
  ];
  cadeia.elos.forEach((elo, i) => {
    const x = 110 + i * 185;
    const okOriginal = i < original.elosValidos ? 100 : 0;
    const okAdulterada = adulterada.primeiroEloQuebrado === null || i < adulterada.primeiroEloQuebrado ? 100 : 0;
    const h1 = (okOriginal / 100) * (base - topo);
    const h2 = (okAdulterada / 100) * (base - topo);
    partes.push(
      `<rect x="${x}" y="${base - h1}" width="52" height="${Math.max(h1, 3)}" fill="#d4af37"/>`,
      `<rect x="${x + 60}" y="${base - h2}" width="52" height="${Math.max(h2, 3)}" fill="${okAdulterada ? "#7fb069" : "#c0392b"}"/>`,
      `<text x="${x + 26}" y="${base - h1 - 8}" text-anchor="middle" font-family="monospace" font-size="14" fill="#f3e5c3">${okOriginal}</text>`,
      `<text x="${x + 86}" y="${base - Math.max(h2, 3) - 8}" text-anchor="middle" font-family="monospace" font-size="14" fill="#f3e5c3">${okAdulterada}</text>`,
      `<text x="${x + 56}" y="${base + 24}" text-anchor="middle" font-family="Georgia,serif" font-size="15" fill="#f3e5c3">elo ${i} · ${elo.tipo}</text>`,
    );
  });
  partes.push(
    `<rect x="110" y="382" width="18" height="12" fill="#d4af37"/><text x="136" y="393" font-family="monospace" font-size="13" fill="#f3e5c3">cadeia original</text>`,
    `<rect x="330" y="382" width="18" height="12" fill="#c0392b"/><text x="356" y="393" font-family="monospace" font-size="13" fill="#f3e5c3">cópia com elo 2 adulterado</text>`,
    `</svg>`, ``,
  );
  return partes.join("\n");
}
