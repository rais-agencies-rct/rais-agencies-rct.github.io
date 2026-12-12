import os
import shutil
import qrcode
import qrcode.image.svg
from PIL import Image, ImageDraw, ImageFont

CONNECT_URL = "https://rais-agencies-rct.github.io/connect.html"

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC_IMG_DIR = os.path.join(BASE_DIR, "public", "images")
DIST_IMG_DIR = os.path.join(BASE_DIR, "dist", "images")


def _load_font(bold: bool, size: int):
    candidates = (
        ["arialbd.ttf", "segoeuib.ttf", "DejaVuSans-Bold.ttf"]
        if bold
        else ["arial.ttf", "segoeui.ttf", "DejaVuSans.ttf"]
    )
    for name in candidates:
        try:
            return ImageFont.truetype(name, size)
        except Exception:
            continue
    return ImageFont.load_default()


def build_styled_connect_qr(size_px: int = 2400) -> Image.Image:
    """Renders the branded RAIS ALL-IN-1 Connect QR image cleanly at high DPI."""
    border_cells = 2
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=10,
        border=border_cells,
    )
    qr.add_data(CONNECT_URL)
    qr.make(fit=True)
    matrix = qr.get_matrix()
    n = len(matrix)

    canvas = Image.new("RGB", (size_px, size_px), "#ffffff")
    draw = ImageDraw.Draw(canvas)

    margin = int(size_px * 0.04)
    cell = (size_px - 2 * margin) / n
    dark = "#0a1120"
    cyan = "#0891b2"
    b = border_cells

    def in_finder(r: int, c: int) -> bool:
        return (
            (b <= r < b + 7 and b <= c < b + 7)
            or (b <= r < b + 7 and n - b - 7 <= c < n - b)
            or (n - b - 7 <= r < n - b and b <= c < b + 7)
        )

    # Clear center cutout area for RAIS ALL-IN-1 badge (~7% area, safe inside 30% ECC-H)
    c_half = int(size_px * 0.068)
    cx = cy = size_px // 2

    for r in range(n):
        for c in range(n):
            if not matrix[r][c] or in_finder(r, c):
                continue
            x0 = margin + c * cell
            y0 = margin + r * cell
            x1 = x0 + cell * 0.90
            y1 = y0 + cell * 0.90
            mx, my = (x0 + x1) / 2, (y0 + y1) / 2
            if abs(mx - cx) < c_half * 0.95 and abs(my - cy) < c_half * 0.95:
                continue
            draw.rounded_rectangle([x0, y0, x1, y1], radius=max(2, cell * 0.25), fill=dark)

    # Draw crisp rounded finder eyes matching RAIS standee/sticker theme
    for fr, fc in ((b, b), (b, n - b - 7), (n - b - 7, b)):
        fx = margin + fc * cell
        fy = margin + fr * cell
        fw = 7 * cell
        draw.rounded_rectangle([fx, fy, fx + fw, fy + fw], radius=cell * 1.1, fill=dark)
        draw.rounded_rectangle([fx + cell, fy + cell, fx + 6 * cell, fy + 6 * cell], radius=cell * 0.65, fill="#ffffff")
        draw.rounded_rectangle([fx + 2 * cell, fy + 2 * cell, fx + 5 * cell, fy + 5 * cell], radius=cell * 0.45, fill=cyan)

    # Center RAIS ALL-IN-1 emblem
    pad_box = [cx - c_half, cy - c_half, cx + c_half, cy + c_half]
    draw.rounded_rectangle([pad_box[0] - 10, pad_box[1] - 10, pad_box[2] + 10, pad_box[3] + 10], radius=int(c_half * 0.35), fill="#ffffff")
    draw.rounded_rectangle(pad_box, radius=int(c_half * 0.28), fill=dark, outline="#f5c842", width=max(4, size_px // 260))

    f_rais = _load_font(True, int(size_px * 0.036))
    f_sub = _load_font(True, int(size_px * 0.017))
    draw.text((cx, cy - int(size_px * 0.014)), "RAIS", fill="#f5c842", font=f_rais, anchor="mm")
    draw.text((cx, cy + int(size_px * 0.020)), "ALL-IN-1", fill="#38bdf8", font=f_sub, anchor="mm")

    return canvas


def main():
    os.makedirs(PUBLIC_IMG_DIR, exist_ok=True)
    os.makedirs(DIST_IMG_DIR, exist_ok=True)

    # 1. Master QR PNG (2400x2400)
    qr_png = build_styled_connect_qr(2400)
    qr_png_path = os.path.join(PUBLIC_IMG_DIR, "rais_master_connect_qr.png")
    qr_png.save(qr_png_path, "PNG", dpi=(300, 300))
    print(f"Generated Master Connect QR PNG: {qr_png_path} ({qr_png.size}) -> {CONNECT_URL}")

    # 2. Master QR SVG
    svg_factory = qrcode.image.svg.SvgPathImage
    qr_svg = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=10,
        border=2,
        image_factory=svg_factory,
    )
    qr_svg.add_data(CONNECT_URL)
    qr_svg.make(fit=True)
    svg_img = qr_svg.make_image()
    qr_svg_path = os.path.join(PUBLIC_IMG_DIR, "rais_master_connect_qr.svg")
    svg_img.save(qr_svg_path)
    print(f"Generated Master Connect QR SVG: {qr_svg_path}")

    # 3. Patch Standee (2400x3000): white card is x=484..1916, y=755..2187 (1432x1432)
    standee_path = os.path.join(PUBLIC_IMG_DIR, "rais_master_connect_standee_300dpi.png")
    if os.path.exists(standee_path):
        st = Image.open(standee_path).convert("RGB")
        inner = 1320
        resized = qr_png.resize((inner, inner), Image.Resampling.LANCZOS)
        st.paste(resized, (1200 - inner // 2, 1471 - inner // 2))
        sdraw = ImageDraw.Draw(st)
        # Update subtitle under "1 QR FOR EVERYTHING" to reflect main priorities + 100+ SKUs
        sdraw.rectangle([300, 652, 2100, 718], fill=(10, 17, 32))
        f_sub_hdr = _load_font(True, 34)
        sdraw.text(
            (1200, 684),
            "WhatsApp Order · Google Review · Instagram · 100+ SKUs · Maps · YouTube · Facebook",
            fill="#f5c842",
            font=f_sub_hdr,
            anchor="mm",
        )

        # Redraw 6 pill badges below "SCAN ONCE TO ORDER, REVIEW OR FOLLOW" (Row 1 = main priorities)
        sdraw.rectangle([280, 2325, 2120, 2575], fill=(10, 17, 32))
        f_pill = _load_font(True, 32)
        pills_row1 = [
            ("WhatsApp Order", "#22c55e"),
            ("Google 5-Star Review", "#f5c842"),
            ("Instagram", "#ec4899"),
        ]
        pills_row2 = [
            ("Website & 100+ SKUs", "#22d3ee"),
            ("YouTube Shorts", "#ef4444"),
            ("Facebook Page", "#3b82f6"),
        ]
        for row_idx, row_items in enumerate((pills_row1, pills_row2)):
            cy_pill = 2385 if row_idx == 0 else 2495
            widths = []
            for label, _ in row_items:
                bbox = sdraw.textbbox((0, 0), label, font=f_pill)
                widths.append((bbox[2] - bbox[0]) + 110)
            gap = 34
            total_w = sum(widths) + gap * (len(widths) - 1)
            x_cur = 1200 - total_w // 2
            for (label, color), pw in zip(row_items, widths):
                ph = 74
                sdraw.rounded_rectangle(
                    [x_cur, cy_pill - ph // 2, x_cur + pw, cy_pill + ph // 2],
                    radius=ph // 2,
                    fill=(15, 27, 56),
                    outline=color,
                    width=3,
                )
                sdraw.ellipse(
                    [x_cur + 24, cy_pill - 10, x_cur + 44, cy_pill + 10],
                    fill=color,
                )
                sdraw.text((x_cur + 58, cy_pill), label, fill="#f8fafc", font=f_pill, anchor="lm")
                x_cur += pw + gap

        sdraw.rectangle([240, 2866, 2160, 2945], fill=(10, 17, 32))
        f_foot = _load_font(True, 34)
        sdraw.text(
            (1200, 2902),
            "WhatsApp & Trade Orders: +91 93474 53135   |   rais-agencies-rct.github.io",
            fill="#f5c842",
            font=f_foot,
            anchor="mm",
        )
        st.save(standee_path, "PNG", dpi=(300, 300))
        print(f"Updated Master Standee: {standee_path}")

    # 4. Patch Sticker (1800x1800): white card is x=316..1484, y=250..1418 (1168x1168)
    sticker_path = os.path.join(PUBLIC_IMG_DIR, "rais_master_connect_sticker_300dpi.png")
    if os.path.exists(sticker_path):
        sk = Image.open(sticker_path).convert("RGB")
        inner = 1076
        resized = qr_png.resize((inner, inner), Image.Resampling.LANCZOS)
        sk.paste(resized, (900 - inner // 2, 834 - inner // 2))
        sk.save(sticker_path, "PNG", dpi=(300, 300))
        print(f"Updated Master Sticker: {sticker_path}")

    # Mirror into dist/images if dist exists
    for fn in [
        "rais_master_connect_qr.png",
        "rais_master_connect_qr.svg",
        "rais_master_connect_standee_300dpi.png",
        "rais_master_connect_sticker_300dpi.png",
    ]:
        src = os.path.join(PUBLIC_IMG_DIR, fn)
        if os.path.exists(src):
            shutil.copy2(src, os.path.join(DIST_IMG_DIR, fn))


if __name__ == "__main__":
    main()
