"""Build the Sewasew display font from the logo's letter construction.

Monoline strokes, wide proportions, rounded-square curves; S, E, W and A are
measured from the logo (stemless E with a short middle bar and the longest
bar at the foot, open A whose right leg turns into the bar, split W).
Lowercase maps to the capitals, as in the logo.

Usage (writes Sewasew-Regular.woff2 and Sewasew-Medium.woff2):
    pip install shapely fonttools brotli
    python3 scripts/build-font.py public/fonts
Add --ttf to also write .ttf files, e.g. for design tools.
"""
import math, sys
from shapely.geometry import LineString, Polygon, Point, box, MultiPolygon
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString

CAP = 700


def fillet(points, radii, closed=False, seg=18):
    """Polyline through points, each corner rounded by radii[i] (0 = sharp)."""
    n = len(points)
    out = []
    rng = range(n) if closed else range(n)
    for i in rng:
        p = points[i]
        r = radii[i] if radii else 0
        if (not closed and (i == 0 or i == n - 1)) or r <= 0:
            out.append(p)
            continue
        a, c = points[i - 1], points[(i + 1) % n]
        u1 = (a[0] - p[0], a[1] - p[1]); l1 = math.hypot(*u1); u1 = (u1[0] / l1, u1[1] / l1)
        u2 = (c[0] - p[0], c[1] - p[1]); l2 = math.hypot(*u2); u2 = (u2[0] / l2, u2[1] / l2)
        cosang = max(-1, min(1, u1[0] * u2[0] + u1[1] * u2[1]))
        ang = math.acos(cosang)
        if ang < 1e-3 or abs(ang - math.pi) < 1e-3:
            out.append(p); continue
        t = r / math.tan(ang / 2)
        t = min(t, l1 * 0.5 if closed or i > 0 else l1, l2 * 0.5 if closed or i < n - 1 else l2)
        r_eff = t * math.tan(ang / 2)
        s = (p[0] + u1[0] * t, p[1] + u1[1] * t)
        e = (p[0] + u2[0] * t, p[1] + u2[1] * t)
        bis = (u1[0] + u2[0], u1[1] + u2[1]); bl = math.hypot(*bis); bis = (bis[0] / bl, bis[1] / bl)
        dc = r_eff / math.sin(ang / 2)
        cx, cy = p[0] + bis[0] * dc, p[1] + bis[1] * dc
        a0 = math.atan2(s[1] - cy, s[0] - cx); a1 = math.atan2(e[1] - cy, e[0] - cx)
        da = a1 - a0
        while da > math.pi: da -= 2 * math.pi
        while da < -math.pi: da += 2 * math.pi
        for k in range(seg + 1):
            aa = a0 + da * k / seg
            out.append((cx + r_eff * math.cos(aa), cy + r_eff * math.sin(aa)))
    if closed:
        out.append(out[0])
    return out


class G:
    """One glyph: strokes in centreline coordinates."""
    def __init__(self, w):
        self.w = w  # stroke width
        self.h = w / 2
        self.T = CAP - self.h
        self.B = self.h
        self.M = CAP / 2
        self.parts = []

    def line(self, pts, radii=None, closed=False, band=False):
        """band=True: a stroke that runs to the cap line or baseline ends flat there."""
        pts = [tuple(map(float, p)) for p in pts]
        if band:
            # push open ends that sit on T or B out past the band, to be clipped flat
            pts = list(pts)
            for idx, nb in ((0, 1), (-1, -2)):
                p, q = pts[idx], pts[nb]
                if abs(p[1] - self.T) < 1 or abs(p[1] - self.B) < 1:
                    dx, dy = p[0] - q[0], p[1] - q[1]; L = math.hypot(dx, dy)
                    ext = 140
                    pts[idx] = (p[0] + dx / L * ext, p[1] + dy / L * ext)
        path = fillet(pts, radii, closed) if (radii or closed) else pts
        geom = LineString(path).buffer(self.h, cap_style="flat" if band else "square", join_style="round", quad_segs=16)
        if band:
            geom = geom.intersection(box(-2000, 0, 4000, CAP))
        self.parts.append(geom)
        return self

    def dot(self, x, y, s=None):
        s = s or self.w * 1.12
        self.parts.append(box(x - s / 2, y - s / 2, x + s / 2, y + s / 2))
        return self

    def shape(self):
        g = unary_union(self.parts)
        r = 13
        g = g.buffer(-r, join_style="round", quad_segs=8).buffer(r, join_style="round", quad_segs=8)
        return g.simplify(0.6)


def glyphs(w):
    """Return {name: (geometry)} for stroke width w."""
    D = {}
    rr = 112  # corner radius (centreline), from the logo's S

    def new():
        return G(w)

    g = new(); T, B, M = g.T, g.B, g.M
    # --- Capitals -----------------------------------------------------------
    D["A"] = new().line([(0, B), (302, T), (560, 150), (150, 150)], [0, 22, 10, 0], band=True)
    D["B"] = new().line([(0, B), (0, T), (450, T), (450, M), (0, M)], [0, 0, rr, rr, 0]).line([(0, M), (500, M), (500, B), (0, B)], [0, rr, rr, 0])
    D["C"] = new().line([(540, T), (0, T), (0, B), (540, B)], [0, rr, rr, 0])
    D["D"] = new().line([(0, B), (0, T), (520, T), (520, B), (0, B)], [0, 0, rr + 30, rr + 30, 0])
    D["E"] = new().line([(0, T), (412, T)]).line([(0, M), (237, M)]).line([(0, B), (566, B)])
    D["F"] = new().line([(0, B), (0, T), (440, T)]).line([(0, M), (330, M)])
    D["G"] = new().line([(560, T), (0, T), (0, B), (560, B), (560, M), (300, M)], [0, rr, rr, rr, 0, 0])
    D["H"] = new().line([(0, B), (0, T)]).line([(520, B), (520, T)]).line([(0, M), (520, M)])
    D["I"] = new().line([(0, B), (0, T)])
    D["J"] = new().line([(440, T), (440, B), (0, B), (0, 200)], [0, rr, rr, 0])
    D["K"] = new().line([(0, B), (0, T)]).line([(500, T), (40, M), (500, B)], [0, 0, 0], band=True)
    D["L"] = new().line([(0, T), (0, B), (450, B)])
    D["M"] = new().line([(0, B), (0, T), (330, 250), (660, T), (660, B)], [0, 0, 0, 0, 0])
    D["N"] = new().line([(0, B), (0, T), (520, B), (520, T)])
    D["O"] = new().line([(0, T), (600, T), (600, B), (0, B)], [rr + 20] * 4, closed=True)
    D["P"] = new().line([(0, B), (0, T), (500, T), (500, M - 10), (0, M - 10)], [0, 0, rr, rr, 0])
    D["Q"] = new().line([(0, T), (600, T), (600, B), (0, B)], [rr + 20] * 4, closed=True).line([(400, 170), (640, -70)])
    D["R"] = new().line([(0, B), (0, T), (500, T), (500, M - 10), (0, M - 10)], [0, 0, rr, rr, 0]).line([(240, M - 10), (520, B)], band=True)
    D["S"] = new().line([(689, T), (0, T), (0, M), (639, M), (639, B), (0, B)], [0, rr, rr + 8, rr + 8, rr, 0])
    D["T"] = new().line([(0, T), (580, T)]).line([(290, T), (290, B)])
    D["U"] = new().line([(0, T), (0, B), (560, B), (560, T)], [0, rr, rr, 0])
    D["V"] = new().line([(0, T), (300, B), (600, T)], [0, 14, 0], band=True)
    D["W"] = new().line([(0, T), (298, B)], band=True).line([(382, 301), (487, 539), (781, B), (1099, T)], [0, 22, 18, 0], band=True)
    D["X"] = new().line([(0, T), (560, B)], band=True).line([(0, B), (560, T)], band=True)
    D["Y"] = new().line([(0, T), (290, M), (580, T)], [0, 0, 0], band=True).line([(290, M), (290, B)])
    D["Z"] = new().line([(0, T), (540, T), (0, B), (540, B)])
    # --- Figures ------------------------------------------------------------
    D["zero"] = new().line([(0, T), (480, T), (480, B), (0, B)], [rr + 10] * 4, closed=True)
    D["one"] = new().line([(0, T - 130), (190, T), (190, B)], [0, 0, 0])
    D["two"] = new().line([(0, T), (470, T), (470, M), (0, M), (0, B), (470, B)], [0, rr, rr, rr, 0, 0])
    D["three"] = new().line([(0, T), (470, T), (470, B), (0, B)], [0, rr, rr, 0]).line([(140, M), (470, M)])
    D["four"] = new().line([(390, B), (390, T), (0, 210), (500, 210)], [0, 0, 0, 0])
    D["five"] = new().line([(470, T), (0, T), (0, M + 10), (480, M + 10), (480, B), (0, B)], [0, 0, 0, rr, rr, 0])
    D["six"] = new().line([(470, T), (0, T), (0, B), (480, B), (480, M + 10), (0, M + 10)], [0, rr, rr, rr, rr, 0])
    D["seven"] = new().line([(0, T), (470, T), (130, B)], [0, 0, 0], band=True)
    D["eight"] = new().line([(30, T), (450, T), (450, M + 10), (30, M + 10)], [100] * 4, closed=True).line([(0, M + 10), (480, M + 10), (480, B), (0, B)], [rr] * 4, closed=True)
    D["nine"] = new().line([(10, B), (480, B), (480, T), (0, T), (0, M - 10), (480, M - 10)], [0, rr, rr, rr, rr, 0])
    # --- Punctuation --------------------------------------------------------
    d = w * 1.12
    D["period"] = new().dot(d / 2, d / 2)
    D["comma"] = new().dot(d / 2 + 10, d / 2).line([(d - 4, d * 0.5), (d * 0.2, -150)])
    D["colon"] = new().dot(d / 2, d / 2).dot(d / 2, 430)
    D["semicolon"] = new().dot(d / 2 + 10, d / 2).line([(d - 4, d * 0.5), (d * 0.2, -150)]).dot(d / 2 + 10, 430)
    D["exclam"] = new().line([(0, T), (0, 250)]).dot(0, d / 2)
    D["question"] = new().line([(0, T), (420, T), (420, 400), (190, 400), (190, 250)], [0, rr, rr - 30, 0, 0]).dot(190, d / 2)
    D["quotesingle"] = new().line([(0, T), (0, T - 190)])
    D["quotedbl"] = new().line([(0, T), (0, T - 190)]).line([(150, T), (150, T - 190)])
    D["hyphen"] = new().line([(0, M), (250, M)])
    D["endash"] = new().line([(0, M), (500, M)])
    D["emdash"] = new().line([(0, M), (880, M)])
    D["slash"] = new().line([(0, B - 70), (330, T + 50)])
    D["backslash"] = new().line([(0, T + 50), (330, B - 70)])
    D["parenleft"] = new().line([(190, T + 60), (0, T + 60), (0, B - 90), (190, B - 90)], [0, 185, 185, 0])
    D["parenright"] = new().line([(0, T + 60), (190, T + 60), (190, B - 90), (0, B - 90)], [0, 185, 185, 0])
    D["bracketleft"] = new().line([(150, T + 60), (0, T + 60), (0, B - 90), (150, B - 90)])
    D["bracketright"] = new().line([(0, T + 60), (150, T + 60), (150, B - 90), (0, B - 90)])
    D["plus"] = new().line([(0, M), (420, M)]).line([(210, M - 210), (210, M + 210)])
    D["equal"] = new().line([(0, M + 95), (420, M + 95)]).line([(0, M - 95), (420, M - 95)])
    D["multiply"] = new().line([(0, M + 170), (340, M - 170)]).line([(0, M - 170), (340, M + 170)])
    D["asterisk"] = new().line([(170, T), (170, T - 300)]).line([(40, T - 75), (300, T - 225)]).line([(40, T - 225), (300, T - 75)])
    D["periodcentered"] = new().dot(d / 2, M)
    D["bullet"] = new().dot(70, M, 140)
    D["ellipsis"] = new().dot(d / 2, d / 2).dot(d / 2 + 230, d / 2).dot(d / 2 + 460, d / 2)
    D["numbersign"] = new().line([(90, B), (210, T)]).line([(310, B), (430, T)]).line([(0, 235), (520, 235)]).line([(0, 465), (520, 465)])
    D["dollar"] = new().line([(500, T), (0, T), (0, M), (480, M), (480, B), (-20, B)], [0, 95, 100, 100, 95, 0]).line([(245, T + 110), (245, B - 110)])
    D["percent"] = new().line([(0, T), (200, T), (200, T - 230), (0, T - 230)], [60] * 4, closed=True).line([(420, B + 230), (620, B + 230), (620, B), (420, B)], [60] * 4, closed=True).line([(40, B), (580, T)])
    D["Euro"] = new().line([(560, T), (110, T), (110, B), (560, B)], [0, rr, rr, 0]).line([(0, M + 80), (380, M + 80)]).line([(0, M - 80), (380, M - 80)])
    D["sterling"] = new().line([(480, T), (130, T), (130, B)], [0, rr, 0]).line([(0, M), (330, M)]).line([(0, B), (500, B)])
    D["degree"] = new().line([(0, T), (220, T), (220, T - 220), (0, T - 220)], [60] * 4, closed=True)
    D["underscore"] = new().line([(0, -130), (520, -130)])
    D["less"] = new().line([(380, M + 200), (0, M), (380, M - 200)])
    D["greater"] = new().line([(0, M + 200), (380, M), (0, M - 200)])
    D["bar"] = new().line([(0, T + 100), (0, B - 160)])
    D["ampersand"] = new().line([(640, B), (90, 420), (90, T), (400, T), (400, 430), (0, 230), (0, B), (430, B), (600, 230)], [0, 60, 90, 90, 60, 60, 100, 80, 0])
    D["at"] = new().line([(560, 150), (560, T), (0, T), (0, B), (620, B)], [0, rr, rr, rr, 0]).line([(400, 220), (180, 220), (180, 480), (400, 480), (400, 220)], [50, 50, 50, 50, 0])
    return D


SPACE = 270
SB = 55
NAMES = {
    "space": 0x20, "exclam": 0x21, "quotedbl": 0x22, "numbersign": 0x23, "dollar": 0x24, "percent": 0x25, "ampersand": 0x26,
    "quotesingle": 0x27, "parenleft": 0x28, "parenright": 0x29, "asterisk": 0x2A, "plus": 0x2B, "comma": 0x2C, "hyphen": 0x2D,
    "period": 0x2E, "slash": 0x2F, "colon": 0x3A, "semicolon": 0x3B, "less": 0x3C, "equal": 0x3D, "greater": 0x3E, "question": 0x3F,
    "at": 0x40, "bracketleft": 0x5B, "backslash": 0x5C, "bracketright": 0x5D, "underscore": 0x5F, "bar": 0x7C,
    "periodcentered": 0xB7, "multiply": 0xD7, "degree": 0xB0, "sterling": 0xA3, "endash": 0x2013, "emdash": 0x2014,
    "bullet": 0x2022, "ellipsis": 0x2026, "Euro": 0x20AC,
}
DIGITS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"]
for i, n in enumerate(DIGITS):
    NAMES[n] = 0x30 + i
# Curly quotes and the non-breaking space share glyphs.
ALIASES = {0x2018: "quotesingle", 0x2019: "quotesingle", 0x201C: "quotedbl", 0x201D: "quotedbl", 0xA0: "space", 0x2212: "hyphen", 0x2010: "hyphen"}


def contours(geom):
    polys = [geom] if isinstance(geom, Polygon) else list(getattr(geom, "geoms", []))
    out = []
    for p in polys:
        if p.is_empty or p.area < 1:
            continue
        p = orient(p, sign=-1.0)  # TrueType: outer contours clockwise
        out.append([tuple(map(round, c)) for c in list(p.exterior.coords)[:-1]])
        for ring in p.interiors:
            out.append([tuple(map(round, c)) for c in list(ring.coords)[:-1]])
    return out


def build(weight_name, weight, stroke, out_base):
    D = glyphs(stroke)
    order = [".notdef", "space"] + [chr(c) for c in range(ord("A"), ord("Z") + 1)] + DIGITS + [n for n in NAMES if n not in DIGITS and n != "space"]
    glyf, metrics, shapes = {}, {}, {}
    for name in order:
        pen = TTGlyphPen(None)
        if name == ".notdef":
            for c in [[(60, 0), (60, 700), (460, 700), (460, 0)], [(120, 60), (400, 60), (400, 640), (120, 640)]]:
                pen.moveTo(c[0]); [pen.lineTo(pt) for pt in c[1:]]; pen.closePath()
            glyf[name] = pen.glyph(); metrics[name] = (520, 60); continue
        if name == "space":
            glyf[name] = pen.glyph(); metrics[name] = (SPACE, 0); continue
        geom = D[name].shape()
        minx, miny, maxx, maxy = geom.bounds
        sb = SB if name not in ("period", "comma", "colon", "semicolon", "exclam", "quotesingle", "quotedbl") else 70
        dx = sb - minx
        from shapely import affinity
        geom = affinity.translate(geom, dx, 0)
        shapes[name] = geom
        for c in contours(geom):
            pen.moveTo(c[0])
            for pt in c[1:]:
                pen.lineTo(pt)
            pen.closePath()
        glyf[name] = pen.glyph()
        adv = round(maxx - minx + 2 * sb)
        metrics[name] = (adv, sb)
    cmap = {}
    for c in range(26):
        cmap[ord("A") + c] = chr(ord("A") + c)
        cmap[ord("a") + c] = chr(ord("A") + c)  # unicase, like the logo
    for n, u in NAMES.items():
        cmap[u] = n
    for u, n in ALIASES.items():
        cmap[u] = n

    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap(cmap)
    fb.setupGlyf(glyf)
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=900, descent=-200, lineGap=0)
    fam = "Sewasew"
    fb.setupNameTable({
        "familyName": fam, "styleName": weight_name,
        "uniqueFontIdentifier": f"Sewasew-{weight_name}", "fullName": f"Sewasew {weight_name}",
        "psName": f"Sewasew-{weight_name}", "version": "Version 1.000",
        "copyright": "Sewasew Design. Letterforms drawn from the Sewasew logo.",
    })
    fb.setupOS2(sTypoAscender=900, sTypoDescender=-200, sTypoLineGap=0, usWinAscent=950, usWinDescent=250,
                sxHeight=700, sCapHeight=700, usWeightClass=weight, fsSelection=0x40 | 0x80,
                achVendID="SWSW", version=4)
    fb.setupPost()
    fb.setupHead(unitsPerEm=1000, created=3_973_000_000, modified=3_973_000_000)  # Dec 2025, Mac epoch
    fb.font["head"].macStyle = 0

    # Kerning: even out the optical gaps that diagonals and open shapes leave.
    pairs = autokern(shapes, metrics)
    if pairs:
        fea = "languagesystem DFLT dflt;\nlanguagesystem latn dflt;\nfeature kern {\n" + "".join(f"  pos {a} {b} {v};\n" for (a, b), v in pairs.items()) + "} kern;\n"
        addOpenTypeFeaturesFromString(fb.font, fea)
    if TTF:
        fb.save(out_base + ".ttf")
    fb.font.flavor = "woff2"
    fb.save(out_base + ".woff2")
    return shapes, metrics, pairs


def profile(geom, side, ys):
    """For each y, the extreme x on the given side (None where empty)."""
    out = []
    for y in ys:
        line = LineString([(-3000, y), (5000, y)]).intersection(geom)
        if line.is_empty:
            out.append(None); continue
        parts = list(line.geoms) if hasattr(line, "geoms") else [line]
        xs = [c[0] for g in parts for c in g.coords]
        out.append(max(xs) if side == "right" else min(xs))
    return out


def autokern(shapes, metrics):
    letters = [chr(c) for c in range(ord("A"), ord("Z") + 1)] + DIGITS
    ys = list(range(30, 690, 30))
    R, Lp = {}, {}
    for n in letters:
        g = shapes[n]
        adv, _ = metrics[n]
        R[n] = [None if x is None else adv - x for x in profile(g, "right", ys)]  # gap to the advance edge
        Lp[n] = profile(g, "left", ys)  # gap from origin
    # Reference: two straight stems.
    ref = 2 * SB + 26  # rounding eats a little of each edge
    cap = 260  # gaps bigger than this count as this much
    pairs = {}
    for a in letters:
        for b in letters:
            gaps = []
            for i in range(len(ys)):
                ra, lb = R[a][i], Lp[b][i]
                if ra is None or lb is None:
                    continue
                gaps.append(min(ra + lb, cap))
            if not gaps:
                continue
            gmin = min(gaps)
            gavg = sum(gaps) / len(gaps)
            eff = 0.55 * gmin + 0.45 * gavg
            # what is left of the reference stem-to-stem distance
            k = round((ref - eff) * 0.7)
            k = max(-150, min(30, k))
            # never let shapes come closer than half the reference
            k = max(k, round(ref * 0.45 - gmin))
            if abs(k) >= 18:
                pairs[(a, b)] = int(round(k / 5) * 5)
    return pairs


TTF = "--ttf" in sys.argv

if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--ttf"]
    if not args:
        sys.exit("usage: python3 scripts/build-font.py OUTPUT_DIR [--ttf]")
    out = args[0]
    for wn, wv, st in (("Regular", 400, 86), ("Medium", 500, 106)):
        shapes, metrics, pairs = build(wn, wv, st, f"{out}/Sewasew-{wn}")
        print(wn, "glyphs", len(shapes), "kern pairs", len(pairs))
