#!/usr/bin/env python3
"""Build the Website Builder by Karabo site into dist/.

Usage: python3 tools/build.py [brand-key]
The brand key comes from brand.json ("current" is used when none is given).
Renaming the business later is one command: change "current" and rebuild.
"""
import datetime, json, os, re, shutil, sys, pathlib, hashlib
from PIL import Image, ImageDraw, ImageFont
import qrcode

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, DIST = ROOT / "src", ROOT / "dist"
cfg = json.loads((ROOT / "brand.json").read_text())
key = sys.argv[1] if len(sys.argv) > 1 else cfg["current"]
brand = cfg["brands"][key]
# LITE=1: fonts from Google Fonts and live sample previews instead of screenshots (fewer files to upload)
LITE = os.environ.get("LITE") == "1"

PAPER, INK, GREEN, GOLD, CLAY = (245, 240, 230), (29, 26, 22), (31, 93, 76), (227, 163, 58), (196, 87, 47)
SERIF = str(SRC / "fonts" / "fraunces.woff2")
SANS = str(SRC / "fonts" / "instrument-sans.woff2")


def font(path, size, weight=None):
    f = ImageFont.truetype(path, size)
    if weight:
        try:
            f.set_variation_by_axes([weight] + [a["default"] for a in f.get_variation_axes()[1:]])
        except Exception:
            pass
    return f


def icon(size, maskable=False):
    """Green rounded square with the brand letter, slightly tilted like the site's logo."""
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0) if not maskable else GREEN + (255,))
    pad = 0 if maskable else int(size * 0.06)
    tile = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(tile)
    if not maskable:
        d.rounded_rectangle([pad, pad, size - pad, size - pad], radius=int(size * 0.22), fill=GREEN)
    f = font(SERIF, int(size * (0.5 if maskable else 0.62)), 600)
    letter = brand["mark"]
    bb = d.textbbox((0, 0), letter, font=f)
    w, h = bb[2] - bb[0], bb[3] - bb[1]
    d.text(((size - w) / 2 - bb[0], (size - h) / 2 - bb[1] - size * 0.02), letter, font=f, fill=PAPER)
    # small gold dot, like a full stop
    r = size * 0.05
    cx, cy = size * (0.66 if maskable else 0.72), size * (0.64 if maskable else 0.68)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=GOLD)
    tile = tile.rotate(4, resample=Image.BICUBIC) if not maskable else tile
    im.alpha_composite(tile)
    return im


def og_image(path):
    W, H = 1200, 630
    im = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(im)
    d.rectangle([0, H - 18, W, H], fill=GREEN)
    ic = icon(120)
    im.paste(ic, (80, 70), ic)
    d.text((220, 98), brand["name"], font=font(SERIF, 46, 600), fill=INK)
    big = font(SERIF, 84, 500)
    d.text((80, 230), "A website your customers", font=big, fill=INK)
    d.text((80, 330), "trust, from R2,000.", font=big, fill=INK)
    d.line([(84, 438), (720, 432)], fill=GOLD, width=8)
    d.text((80, 470), "Free preview first. Pay half to start.", font=font(SANS, 40), fill=(79, 72, 63))
    d.text((80, 530), "WhatsApp " + cfg["whatsapp_local"], font=font(SANS, 40, 600), fill=GREEN)
    im.save(path, optimize=True)


def favicon_svg():
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">'
            '<stop offset="0" stop-color="#0b6b4f"/><stop offset="1" stop-color="#10b981"/></linearGradient></defs>'
            '<rect x="2" y="2" width="60" height="60" rx="18" fill="url(#g)"/>'
            f'<text x="32" y="44" font-family="Arial,Helvetica,sans-serif" font-size="34" font-weight="800" fill="#fff" text-anchor="middle">{brand["mark"]}</text></svg>')


def portrait_html():
    for name in ("karabo.webp", "karabo.jpg", "karabo.png"):
        if (SRC / "img" / name).exists():
            return f'<img src="/img/{name}" width="720" height="900" alt="Karabo Selby Motsheudi" loading="lazy">'
    return '<span class="initials" aria-hidden="true">KM</span>'


# The site's own font (Plus Jakarta Sans, from Google Fonts); the sample client site keeps its own fonts
FONT_HEAD = ('<link rel="preconnect" href="https://fonts.googleapis.com">\n'
             '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
             '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400..800&display=swap">')
OLD_FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">\n'
             '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
             '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400..700&family=Instrument+Sans:wght@400..600&family=Caveat:wght@600&display=swap">')


def main():
    if DIST.exists():
        shutil.rmtree(DIST)
    shutil.copytree(SRC, DIST)
    today = datetime.date.today()
    ver = hashlib.sha1(b"".join((SRC / f).read_bytes() for f in ("styles.css", "app.js", "index.html"))).hexdigest()[:8]
    if LITE:
        sample_font = OLD_FONTS
        hero = '<iframe src="/sample/" title="A sample restaurant website built by Karabo, shown on a phone" loading="lazy"></iframe>'
        sample_img, og_file = "null", "icons/icon-512.png"
        og_meta = f'<meta property="og:image" content="{cfg["site_url"]}/icons/icon-512.png">'
        font_priv = "<li>The fonts are loaded from Google Fonts, so Google receives your device's IP address when a page opens.</li>"
        core = ["/", "/offline.html", "/styles.css?v={{VER}}", "/app.js?v={{VER}}", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/favicon.svg", "/qr-small.png", "/sample/", "/privacy/"]
    else:
        sample_font = ('<link rel="preload" href="/fonts/fraunces.woff2" as="font" type="font/woff2" crossorigin>\n'
                       '<link rel="preload" href="/fonts/instrument-sans.woff2" as="font" type="font/woff2" crossorigin>')
        hero = '<img src="/img/sample-phone.webp" width="360" height="680" alt="A sample restaurant website built by Karabo, shown on a phone" fetchpriority="high">'
        sample_img, og_file = '"/img/sample-desktop.webp"', "og.png"
        og_meta = (f'<meta property="og:image" content="{cfg["site_url"]}/og.png">\n<meta property="og:image:width" content="1200">\n'
                   '<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">')
        font_priv = "<li>The fonts are loaded from Google Fonts, so Google receives your device's IP address when a page opens.</li>"
        core = ["/", "/offline.html", "/styles.css?v={{VER}}", "/app.js?v={{VER}}", "/manifest.webmanifest",
                "/icons/icon-192.png", "/icons/favicon.svg", "/img/sample-phone.webp", "/img/sample-desktop.webp", "/qr-small.png", "/sample/", "/privacy/"]
    subs = {
        "{{FONT_HEAD}}": FONT_HEAD, "{{SAMPLE_FONT_HEAD}}": sample_font, "{{HERO_MEDIA}}": hero, "{{SAMPLE_IMG}}": sample_img, "{{OG_META}}": og_meta,
        "{{OG_FILE}}": og_file, "{{FONT_PRIVACY}}": font_priv, "{{SW_CORE}}": json.dumps(core),
        "{{NAME}}": brand["name"], "{{SHORT}}": brand["short"], "{{MARK}}": brand["mark"],
        "{{SITE}}": cfg["site_url"].rstrip("/"), "{{WA}}": cfg["whatsapp_intl"], "{{WA_LOCAL}}": cfg["whatsapp_local"],
        "{{LINKEDIN}}": cfg["linkedin"], "{{GITHUB}}": cfg["github"], "{{GSV}}": cfg["google_site_verification"],
        "{{PKG}}": cfg["android_package"], "{{SHA}}": cfg["android_sha256"],
        "{{YEAR}}": str(today.year), "{{DATE}}": today.isoformat(), "{{DATE_LONG}}": today.strftime("%-d %B %Y"),
        "{{VER}}": ver, "{{PORTRAIT}}": portrait_html(),
    }
    if LITE:
        for f in (DIST / "styles.css", DIST / "sample" / "index.html"):
            f.write_text(re.sub(r"/\*FONTS\*/.*?/\*ENDFONTS\*/\n", "", f.read_text(), flags=re.S))
        for d in ("fonts", "img"):
            shutil.rmtree(DIST / d, ignore_errors=True)
        m = json.loads((DIST / "manifest.webmanifest").read_text())
        m.pop("screenshots", None)
        (DIST / "manifest.webmanifest").write_text(json.dumps(m, indent=2, ensure_ascii=False))
    for p in DIST.rglob("*"):
        if p.suffix in {".html", ".js", ".css", ".webmanifest", ".json", ".txt", ".xml"}:
            s = p.read_text()
            for _ in range(2):
                for k, v in subs.items():
                    s = s.replace(k, v)
            left = [t for t in ("{{",) if t in s and p.suffix != ".js"]
            if left:
                raise SystemExit(f"Unfilled placeholder in {p}")
            p.write_text(s)
    shutil.copy(ROOT / "_headers", DIST / "_headers")
    icons = DIST / "icons"
    icons.mkdir(exist_ok=True)
    small = lambda im: im.quantize(colors=24, method=Image.Quantize.FASTOCTREE)
    small(icon(192)).save(icons / "icon-192.png", optimize=True)
    if LITE:
        # one square full-bleed 512 icon serves as normal, maskable and Apple icon (fewer uploads)
        small(icon(512, maskable=True)).save(icons / "icon-512.png", optimize=True)
        m = json.loads((DIST / "manifest.webmanifest").read_text())
        m["icons"] = [i for i in m["icons"] if "maskable-512" not in i["src"]]
        for i in m["icons"]:
            if i["src"].endswith("icon-512.png"):
                i["purpose"] = "any maskable"
        (DIST / "manifest.webmanifest").write_text(json.dumps(m, indent=2, ensure_ascii=False))
        for f in DIST.rglob("*.html"):
            f.write_text(f.read_text().replace("/icons/apple-touch-icon.png", "/icons/icon-192.png"))
    else:
        small(icon(512)).save(icons / "icon-512.png", optimize=True)
        small(icon(512, maskable=True)).save(icons / "maskable-512.png", optimize=True)
        a = icon(180, maskable=True).convert("RGB")
        a.save(icons / "apple-touch-icon.png", optimize=True)
    (icons / "favicon.svg").write_text(favicon_svg())
    if not LITE:
        og_image(DIST / "og.png")
    qr = qrcode.QRCode(border=2, box_size=6, error_correction=qrcode.constants.ERROR_CORRECT_M)
    qr.add_data(f"https://wa.me/{cfg['whatsapp_intl']}")
    qr.make(fit=True)
    qr.make_image(fill_color=INK, back_color="white").save(DIST / "qr-small.png")
    print(f"Built {brand['name']} into {DIST} (version {ver}{', lite' if LITE else ''})")


if __name__ == "__main__":
    main()
