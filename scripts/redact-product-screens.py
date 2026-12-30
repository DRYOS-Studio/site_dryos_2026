#!/usr/bin/env python3
"""Gera WebP publicáveis a partir de capturas brutas, com tarjas nos dados sensíveis."""
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "images" / "projetos" / "screens"
OUT.mkdir(parents=True, exist_ok=True)

OFF_WHITE = (250, 250, 248)


def solid_bar(draw: ImageDraw.ImageDraw, box: tuple[int, int, int, int], color=OFF_WHITE) -> None:
    draw.rectangle(box, fill=color)


def export_webp(img: Image.Image, name: str, quality: int = 82) -> Path:
    path = OUT / f"{name}.webp"
    img.save(path, "WEBP", quality=quality, method=6)
    return path


def eventmetrics_login() -> None:
    src = OUT / "eventmetrics-login-raw.png"
    if not src.exists():
        return
    img = Image.open(src).convert("RGB")
    w, h = img.size
    # Tarja campo de e-mail e remove botão de suporte (canto) se houver texto sensível
    solid_bar(ImageDraw.Draw(img), (int(w * 0.32), int(h * 0.36), int(w * 0.68), int(h * 0.395)))
    solid_bar(ImageDraw.Draw(img), (int(w * 0.32), int(h * 0.46), int(w * 0.68), int(h * 0.495)))
    # Cookie banner: tarja área inferior central
    solid_bar(ImageDraw.Draw(img), (int(w * 0.22), int(h * 0.72), int(w * 0.78), int(h * 0.92)))
    export_webp(img, "eventmetrics-acesso")


def eventmetrics_dashboard_crop() -> None:
    src = OUT / "em-scroll-0-raw.png"
    fallback = OUT / "em-scroll-0.png"
    path = src if src.exists() else fallback
    if not path.exists():
        return
    img = Image.open(path).convert("RGB")
    w, h = img.size
    # Recorte do preview de gráfico no topo da landing
    crop = img.crop((int(w * 0.08), int(h * 0.07), int(w * 0.58), int(h * 0.34)))
    draw = ImageDraw.Draw(crop)
    cw, ch = crop.size
    # Tarjas genéricas em eixos/valores se legíveis
    solid_bar(draw, (int(cw * 0.62), int(ch * 0.12), cw - 4, ch - 8))
    export_webp(crop, "eventmetrics-painel")


def delivery_os_screen(raw_name: str, out_name: str, bars: list[tuple[float, float, float, float]]) -> None:
    src = OUT / raw_name
    if not src.exists():
        return
    img = Image.open(src).convert("RGB")
    w, h = img.size
    draw = ImageDraw.Draw(img)
    for x1, y1, x2, y2 in bars:
        solid_bar(draw, (int(w * x1), int(h * y1), int(w * x2), int(h * y2)))
    export_webp(img, out_name)


def main() -> None:
    eventmetrics_login()
    # renomear scroll se necessário
    scroll = OUT / "em-scroll-0.png"
    if scroll.exists():
        scroll_link = OUT / "em-scroll-0-raw.png"
        if not scroll_link.exists():
            scroll.rename(scroll_link)
    eventmetrics_dashboard_crop()
    delivery_os_screen(
        "dryos-os-local-raw.png",
        "dryos-os-inbox",
        [(0.18, 0.08, 0.95, 0.16), (0.22, 0.22, 0.88, 0.92)],
    )
    print("exported to", OUT)


if __name__ == "__main__":
    main()