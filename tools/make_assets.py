#!/usr/bin/env python3
"""Print + demo.gif do ARA 945: galeria de molduras ligadas por corrente."""
import os
from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
ELOS = [("elo 0 · criacao", "captura no porto"), ("elo 1 · edicao", "corte 4:5"),
        ("elo 2 · edicao", "cor declarada"), ("elo 3 · publicacao", "galeria ficticia")]


def fonte(caminho, tamanho):
    return ImageFont.truetype(caminho, tamanho)


def cena(w, h, quebrado=False, pulso=0):
    img = Image.new("RGB", (w, h), (23, 53, 46))
    d = ImageDraw.Draw(img)
    for x in range(0, w, 58):
        d.line([(x, 0), (x, h)], fill=(26, 58, 50), width=2)
    d.rectangle([30, 24, w - 30, 104], outline=(201, 162, 39), width=3)
    d.text((w // 2, 52), "Corrente de Custódia", font=fonte(SERIF, 36), fill=(243, 229, 195), anchor="mm")
    d.text((w // 2, 86), "ARA 945 · Proveniência de Conteúdo · simulação rotulada",
           font=fonte(SANS, 17), fill=(205, 184, 127), anchor="mm")
    largura = (w - 210) // 4
    for i, (titulo, legenda) in enumerate(ELOS):
        x = 45 + i * (largura + 40)
        y = 170
        cor_moldura = (192, 57, 43) if (quebrado and i >= 2) else (212, 175, 55)
        d.rectangle([x, y, x + largura, y + 250], fill=cor_moldura)
        d.rectangle([x + 12, y + 12, x + largura - 12, y + 150], fill=(242, 166, 90))
        d.rectangle([x + 12, y + 95, x + largura - 12, y + 150], fill=(39, 65, 86))
        d.ellipse([x + largura - 80, y + 34, x + largura - 34, y + 80], fill=(255, 243, 196))
        d.polygon([(x + 34, y + 118), (x + 84, y + 118), (x + 59, y + 92)], fill=(16, 34, 46))
        d.rectangle([x + 12, y + 162, x + largura - 12, y + 238], fill=(247, 236, 208))
        d.text((x + 20, y + 172), titulo, font=fonte(SERIF, 16), fill=(58, 47, 20))
        d.text((x + 20, y + 198), legenda, font=fonte(SANS, 14), fill=(58, 47, 20))
        d.text((x + 20, y + 218), "hash " + "82a80836 fac900b7 795c2ee0 81c5f971".split()[i] + "…",
               font=fonte(MONO, 12), fill=(107, 90, 34))
        if i < 3:
            cx, cy = x + largura + 20, y + 80 + (14 if quebrado and i == 1 else 0)
            cor_elo = (192, 57, 43) if (quebrado and i == 1) else (212, 175, 55)
            d.ellipse([cx - 26, cy - 14, cx + 26, cy + 14], outline=cor_elo, width=8 + pulso)
    veredito = "✗ CADEIA QUEBRADA no elo 2 — descrição trocada sem resselar" if quebrado \
        else "✓ CADEIA ÍNTEGRA — 4/4 elos válidos"
    d.rectangle([w // 2 - 360, h - 92, w // 2 + 360, h - 40], fill=(18, 43, 37), outline=(201, 162, 39))
    d.text((w // 2, h - 66), veredito, font=fonte(MONO, 17),
           fill=(240, 160, 140) if quebrado else (180, 230, 170), anchor="mm")
    return img


def main():
    os.makedirs(os.path.join(RAIZ, "assets"), exist_ok=True)
    cena(1200, 760).save(os.path.join(RAIZ, "assets", "print.png"))
    quadros = [cena(900, 570, quebrado=False, pulso=p) for p in (0, 1, 0)]
    quadros += [cena(900, 570, quebrado=True) for _ in range(3)]
    quadros[0].save(os.path.join(RAIZ, "assets", "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=700, loop=0)
    print("assets/print.png e assets/demo.gif gerados")


if __name__ == "__main__":
    main()
