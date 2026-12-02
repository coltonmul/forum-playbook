#!/usr/bin/env python3
"""build-eudaimonia.py: builds forumplaybook.com/facilitate/eudaimonia/ (the Eudaimonia Reflection). VERSION 1.1.0 (2026-12-02)

  python3 tools/build-eudaimonia.py

Reads facilitate/eudaimonia/_src/index.html, draws the icons with icon.py (Phosphor, thin), writes the research bars
(BARS below, from the Wave 3 flagship paper as charted in Baylor ISR's companion guide), the footer page list
(SITE_PAGES in build-catalyst.py, the one canonical list) and the stamp, renders og.png from og.html with headless
Chrome, prints the contrast table for the page's color pairs, and guards against em dashes, leftover tokens, promise
words (NO PROMISES IN PUBLIC COPY), off-site links without a new tab, and any PDF link (the worksheet and the
facilitator's guide stay private, in Projects/ForumPlaybook.com/flourishing-reflection/).

The on-screen reflection is facilitate/eudaimonia/reflection.js: sixteen questions in Colton's own words (not the
Global Flourishing Study survey, whose Harvard items are licensed CC BY-NC 4.0), worked out in the browser, nothing
stored or sent.

Changelog (the full history stays here and in CHANGELOG.md, never on the page)
  1.1.0  Colton's edits of Wed 2026-12-02: the title flips to "The Goals of a Good Life" over "The Eudaimonia
         Reflection"; the six-sided emblem and the radar in the reading are gone (he: radar charts give no actionable
         insight), replaced by two interactive emblems (the arch, or six sliders; hero.js) over a photo from his own
         library shown three ways (fade, parallax, double exposure), switchable on the dev lane or with
         ?hero=arch|sliders&photo=1|2|3; the reading is a ranked list, strongest to weakest; the signed first-person
         "About this exercise" callout is gone; the page closes with a Disclaimer, then Sources, the organizations
         first, and every mention of the study in the body is an anchor link down to its source. Photos in img/,
         graded (contrast 1.08, saturation 1.15) and stripped of all metadata, GPS included.
  1.0.0  First version (Colton, 2026-12-02): Stoic framing (eudaimonia, six Greek parts, glossary), the reading,
         the two lenses (Stoicism and the GFS Wave 3 findings), meeting or retreat, and the disclaimer.
"""
import html, importlib.util, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location("bc", os.path.join(ROOT, "tools", "build-catalyst.py"))
bc = importlib.util.module_from_spec(spec); spec.loader.exec_module(bc)

VERSION = "1.1.0"
D = os.path.join(ROOT, "facilitate", "eudaimonia")
ICON_PY = os.path.expanduser("~/Sites/brand-assets/icons/icon.py")
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
STAMP = subprocess.check_output(["date", "+Updated %a / %Y-%m-%d / %-I:%M %p CT"], text=True).strip()
FAC_VERSION = re.search(r'^VERSION = "([^"]+)"', open(os.path.join(ROOT, "tools", "build-facilitate.py")).read(), re.M).group(1)
NS_VERSION = re.search(r'^VERSION = "([^"]+)"', open(os.path.join(ROOT, "tools", "build-north-star.py")).read(), re.M).group(1)

# Wave 3 effect sizes (SD units), VanderWeele, Johnson et al. 2026, as charted in "Small Numbers, Big Questions".
# t = a circumstance people tend to track.
BARS = [("Freedom to pursue what matters", 0.16, 0), ("Hope", 0.16, 0), ("Gratitude", 0.14, 0), ("Optimism", 0.13, 0),
        ("Loneliness (less is better)", -0.12, 0), ("Showing love and care", 0.11, 0), ("Social support", 0.11, 0),
        ("Belonging in your country", 0.10, 0), ("Feeling financially comfortable", 0.09, 0), ("Life balance", 0.08, 0),
        ("Inner peace", 0.07, 0), ("Having a close friend", 0.05, 0), ("Days of exercise", 0.04, 1),
        ("Owning a home", 0.03, 1), ("Top-fifth income", 0.02, 1), ("Currently employed", 0.02, 1),
        ("16 or more years of education", 0.01, 1), ("Ever married", 0.01, 1), ("Number of children", 0.00, 1)]


def esc(s): return html.escape(str(s or ""), quote=True)


def icon(name, size=52):
    svg = subprocess.check_output(["python3", ICON_PY, "svg", name, "--weight", "thin", "--size", str(size)],
                                  cwd=os.path.dirname(ICON_PY)).decode().strip()
    return svg.replace("<svg ", '<svg aria-hidden="true" focusable="false" ', 1)


def bar(label, v, t):
    w = round(abs(v) / 0.20 * 100)
    val = ("&minus;" if v < 0 else "") + f"{abs(v):.2f}"
    return (f'      <div class="eu-row{" t" if t else ""}"><span class="l">{esc(label)}</span>'
            f'<span class="b"><i style="width:{w}%"></i></span><span class="v">{val}</span></div>')


# ---------- contrast: computed, never eyeballed (LEGIBILITY LAW) ----------
def lum(hexc):
    hexc = hexc.lstrip("#")
    rgb = [int(hexc[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    rgb = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]


def ratio(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True)
    return (la + 0.05) / (lb + 0.05)


PAIRS = [("#0E0E0C", t) for t in ("#FFFFFF", "#E8E2D6", "#F6E9C9", "#F0EBE0")] + \
        [("#4A4038", t) for t in ("#FFFFFF", "#E8E2D6", "#F6E9C9", "#F0EBE0")] + \
        [("#B83A14", "#FFFFFF", 4.5), ("#B83A14", "#E8E2D6", 3.0), ("#B83A14", "#F0EBE0", 4.5),
         ("#F0EBE0", "#0E0E0C"), ("#C9C2B6", "#0E0E0C"), ("#E8521A", "#0E0E0C", 4.5), ("#FFFFFF", "#B83A14", 4.5),
         ("#4A4038", "#FFFFFF", 3.0),
         ("#0E0E0C", "#E8521A", 4.5), ("#0E0E0C", "#DCEBEA", 4.5), ("#0E0E0C", "#F8DFD3", 4.5), ("#4A4038", "#E8E2D6", 4.5),
         ("#C9C2B6", "#3F3F3D", 4.5), ("#F0EBE0", "#262624"), ("#0E0E0C", "#DFDBD0"),
         ("#F0EBE0", "#3E3E3C"), ("#F0EBE0", "#353533")]
# hero: the keystone label (pitch on burn), the result tags, the photo caption chip and the slider panel at their worst
# (the chip and the panel are translucent pitch: measured over pure white, the brightest a photo can be), and a stone at
# .93 opacity over pure black. Text over the photo: the hero text sits on the scrim, at least .80 pitch on a phone and
# .84 on a desktop; over pure white (the worst a photo can be) that is #3E3E3C and #353533, both above 7:1 for linen.  # brick on #E8E2D6 is the display heading word only (3:1); the last: the number targets edge
fails = []
for fg, bg, *n in PAIRS:
    r = ratio(fg, bg)
    need = n[0] if n else 7.0
    print(f"  contrast {fg} on {bg}: {r:.1f}:1 (needs {need}:1)")
    if r < need: fails.append(f"{fg} on {bg} {r:.1f}")
if fails: sys.exit("guard failed: contrast " + ", ".join(fails))

# ---------- build ----------
s = open(os.path.join(D, "_src", "index.html")).read()
s = re.sub(r"\{\{IC:([a-z0-9-]+)\}\}", lambda m: icon(m.group(1)), s)
s = s.replace("{{BARS}}", "\n".join(bar(*b) for b in BARS))
s = s.replace("{{STAMP}}", STAMP).replace("{{STAMPDATE}}", STAMP.replace("Updated ", ""))
s = s.replace("{{VERSION}}", VERSION).replace("{{FACILITATE_VERSION}}", FAC_VERSION).replace("{{NS_VERSION}}", NS_VERSION)
s = re.sub(r'<nav class="cfoot-nav".*?</nav>', bc.footer_nav("/facilitate/eudaimonia/"), s, count=1, flags=re.S)
s = s.replace("</body>", bc.COUNTER + "\n</body>", 1)

# guards
js = open(os.path.join(D, "reflection.js")).read()
for name, body in (("page", s), ("reflection.js", js), ("hero.js", open(os.path.join(D, "hero.js")).read()), ("eudaimonia.css", open(os.path.join(D, "eudaimonia.css")).read())):
    if "\u2014" in body: sys.exit(f"guard failed: em dash in {name}")
left = re.findall(r"\{\{[^}]*\}\}", s)
if left: sys.exit("guard failed: leftover tokens " + ", ".join(left[:5]))
PROMISES = ["guarantee", "guaranteed", "never ", "always ", "forever", "100%", "any time you want", "no questions asked", "we will", "you will get"]
text = re.sub(r"<[^>]+>", " ", re.sub(r"<(script|style)\b.*?</\1>", " ", s, flags=re.S))
jstext = " ".join(re.findall(r"'([^']{12,})'", js))
hits = [w for w in PROMISES if w in text.lower() or w in jstext.lower()]
if hits: sys.exit("guard failed: promise words " + ", ".join(hits))
for m in re.finditer(r'<a [^>]*href="(https?://[^"]+)"[^>]*>', s):
    if 'target="_blank"' not in m.group(0) or 'rel="noopener"' not in m.group(0):
        sys.exit("guard failed: off-site link without target=_blank rel=noopener: " + m.group(1))
if ".pdf" in s.lower(): sys.exit("guard failed: the page links a PDF; the worksheet stays private")
if "__euReading" in js: sys.exit("guard failed: the test hook is still in reflection.js")

open(os.path.join(D, "index.html"), "w").write(s)

og_html = os.path.join(D, "og.html")
subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--window-size=1200,630",
                "--virtual-time-budget=6000", f"--screenshot={os.path.join(D, 'og.png')}", f"file://{og_html}"],
               stderr=subprocess.DEVNULL, check=True)
print("built facilitate/eudaimonia/index.html", STAMP, "| v" + VERSION)
