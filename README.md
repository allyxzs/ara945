# ARA 945 — Proveniência de Conteúdo

![demo](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="logo ARA 945">

**De onde veio esta mídia, quem mexeu nela — e alguém mexeu sem declarar?**

Uma corrente de custódia de brinquedo, **local e privada**: cada etapa da vida de uma mídia fictícia (criação, edições, publicação) vira um elo selado com o hash SHA-256 do elo anterior. Trocar uma palavra num elo antigo quebra a verificação exatamente ali. Simulação rotulada — não é C2PA, não prova autoria e não diz se a cena fotografada era real.

![print da galeria](assets/print.png)

## O que faz

- **Cadeia de custódia encadeada**: elo = tipo, autor, descrição, data, hash do conteúdo e hash do elo anterior, tudo selado com SHA-256 (biblioteca padrão do Node).
- **Verificação com diagnóstico**: cadeia íntegra ou quebrada, primeiro elo quebrado e o motivo (conteúdo alterado, elo removido/reordenado, data fora de ordem).
- **Demonstração de adulteração**: a demo e a página web trocam a descrição do elo 2 sem resselar — e a corrente acusa.
- **Interface-objeto**: parede de galeria verde-petróleo com molduras douradas ligadas por uma corrente de elos; o elo adulterado entorta e fica vermelho.
- **Gráfico determinístico** da integridade elo a elo (original × cópia adulterada), gerado pelo próprio código.

![grafico](assets/grafico.svg)

## Demo (saída real, determinística e offline)

```console
$ ./bin/ara945 demo
ARA 945 — Proveniência de Conteúdo
SIMULAÇÃO ROTULADA — mídia, autores e datas fictícios; hashes reais (SHA-256), custódia de brinquedo

Mídia fictícia: por-do-sol-no-porto.jpg
  elo 0 [criacao] 2026-12-10T18:42:00 Marina (camera ficticia) — captura original no porto
         hash 82a80836285be07a… ← anterior 0000000000000000…
  elo 1 [edicao] 2026-12-10T19:05:00 Marina — corte 4:5 e endireitamento do horizonte
         hash fac900b76291a911… ← anterior 82a80836285be07a…
  elo 2 [edicao] 2026-12-11T09:12:00 Editor ficticio Luz & Cor — ajuste de cor declarado
         hash 795c2ee059d99f7c… ← anterior fac900b76291a911…
  elo 3 [publicacao] 2026-12-11T10:00:00 Galeria ficticia — publicacao com legenda e credito
         hash 81c5f971b24315ad… ← anterior 795c2ee059d99f7c…

Verificação da cadeia original: ÍNTEGRA (4/4 elos válidos)
Cópia adulterada (elo 2: descrição trocada sem resselar a cadeia):
  QUEBRADA — primeiro elo quebrado: 2
  - elo 2: conteúdo alterado depois de selado (hash não confere)
```

## Como rodar

Requer Node 22+ (type stripping nativo). Zero dependências, sem build.

```console
./bin/ara945 demo                          # cadeia fictícia + adulteração
./bin/ara945 verificar exemplo/cadeia.json # verifica uma cadeia sua
./bin/ara945 grafico assets/grafico.svg    # regenera o gráfico (byte a byte)
./bin/ara945 serve                         # galeria em http://127.0.0.1:9450
make check                                 # testes + gráfico + demo + exemplo
```

Formato do JSON: `{"midia": "...", "elos": [...]}` já selado, ou `{"midia": "...", "eventos": [{"tipo": "criacao|edicao|publicacao|transferencia", "autor": "...", "descricao": "...", "data": "AAAA-MM-DDTHH:MM:SS"}]}` para construir e selar. Veja `exemplo/cadeia.json`.

## API local (só 127.0.0.1:9450)

| Rota | O que devolve |
|---|---|
| `GET /api/health` | `{"ok":true,"agente":"ara945","porta":9450}` |
| `GET /api/demo` | cadeia da demo, resumo e verificação da cópia adulterada |
| `POST /api/verificar` | corpo com `elos` (verifica) ou `eventos` (sela e verifica) |

## Testes

```console
node --test tests/*.test.ts   # 11 testes: núcleo, adulteração, remoção de elo,
                              # validações, exemplo, determinismo e servidor
```

## Privacidade e limites honestos

- Roda só na sua máquina (`127.0.0.1`), sem rede externa, sem CDN, sem telemetria.
- **Simulação rotulada**: mídia, autores e datas da demo são fictícios; os hashes são SHA-256 reais.
- Hash encadeado mostra que algo mudou **depois** do selo. Não prova quem é o autor, não substitui C2PA/Content Credentials e não atesta que o conteúdo original era verdadeiro.

## Licença

MIT — Copyright (c) 2026 allyxzs. Veja [LICENSE](LICENSE).
