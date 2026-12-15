#!/usr/bin/env python3
# Generates the Burger Tycoon app icon: SVG source of truth plus all PNG sizes.
# Pure standard library. If cairosvg is installed it is used, otherwise a built-in rasterizer runs.
import math, os, struct, zlib, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
PUB = os.path.join(ROOT, 'public')
os.makedirs(os.path.join(PUB, 'icons'), exist_ok=True)

BG = ('#ffa24d', '#e06f08')
BUN_T = ('#ffd24d', '#e8a21a')
BUN_B = ('#f0b92a', '#d9921a')
GREEN = '#5fb85a'
SHAPES = [
    ('ellipse', 256, 404, 158, 16, '#b85a06'),
    ('ellipse', 256, 228, 152, 104, BUN_T),
    ('rrect', 108, 330, 296, 64, 32, BUN_B),
    ('rrect', 100, 284, 312, 56, 28, ('#5a331b', '#3b2312')),
    ('poly', [(96, 262), (416, 262), (416, 292), (372, 292), (356, 326), (340, 292), (170, 292), (154, 320), (138, 292), (96, 292)], ('#ffe27a', '#ffc83d')),
    ('rrect', 108, 242, 296, 34, 17, ('#f0503f', '#e5392b')),
    ('rrect', 98, 214, 316, 34, 17, GREEN),
] + [('ellipse', x, 222, 20, 20, GREEN) for x in range(118, 400, 34)] + [
    ('ellipse', 196, 166, 12, 6, '#fff3e2'), ('ellipse', 256, 146, 12, 6, '#fff3e2'), ('ellipse', 316, 166, 12, 6, '#fff3e2'),
    ('ellipse', 226, 198, 12, 6, '#fff3e2'), ('ellipse', 290, 196, 12, 6, '#fff3e2'),
    ('ellipse', 404, 112, 48, 48, ('#ffd966', '#e0a80f')),
    ('ellipse', 404, 112, 36, 36, ('#e0a80f', '#ffc83d')),
    ('poly', [(404, 90), (428, 118), (412, 118), (412, 136), (396, 136), (396, 118), (380, 118)], '#3b2312'),
]

def rgb(h):
    h = h.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))

def fill_of(f):
    if isinstance(f, tuple):
        return (rgb(f[0]), rgb(f[1]))
    c = rgb(f)
    return (c, c)

def bbox(s):
    k = s[0]
    if k == 'ellipse':
        return (s[1] - s[3], s[2] - s[4], s[1] + s[3], s[2] + s[4])
    if k == 'rrect':
        return (s[1], s[2], s[1] + s[3], s[2] + s[4])
    xs = [p[0] for p in s[1]]; ys = [p[1] for p in s[1]]
    return (min(xs), min(ys), max(xs), max(ys))

def prep(shapes):
    out = []
    for s in shapes:
        f = s[-1]
        bb = bbox(s)
        out.append((s, bb, fill_of(f)))
    return out

def inside(s, x, y):
    k = s[0]
    if k == 'ellipse':
        dx = (x - s[1]) / s[3]; dy = (y - s[2]) / s[4]
        return dx * dx + dy * dy <= 1.0
    if k == 'rrect':
        qx = abs(x - (s[1] + s[3] / 2.0)) - (s[3] / 2.0 - s[5])
        qy = abs(y - (s[2] + s[4] / 2.0)) - (s[4] / 2.0 - s[5])
        return math.hypot(max(qx, 0.0), max(qy, 0.0)) + min(max(qx, qy), 0.0) - s[5] <= 0
    pts = s[1]; n = len(pts); c = False; j = n - 1
    for i in range(n):
        xi, yi = pts[i]; xj, yj = pts[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            c = not c
        j = i
    return c

def color(fl, bb, y):
    a, b = fl
    if a == b:
        return a
    t = (y - bb[1]) / max(1e-9, (bb[3] - bb[1]))
    t = 0.0 if t < 0 else 1.0 if t > 1 else t
    return (int(a[0] + (b[0] - a[0]) * t), int(a[1] + (b[1] - a[1]) * t), int(a[2] + (b[2] - a[2]) * t))

def svg_text(scale, rounded):
    defs = []; body = []
    def paint(f, idx):
        if isinstance(f, tuple):
            gid = 'g%d' % idx
            defs.append('<linearGradient id="%s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (gid, f[0], f[1]))
            return 'url(#%s)' % gid
        return f
    defs.append('<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % BG)
    for i, s in enumerate(SHAPES):
        p = paint(s[-1], i)
        if s[0] == 'ellipse':
            body.append('<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="%s"/>' % (s[1], s[2], s[3], s[4], p))
        elif s[0] == 'rrect':
            body.append('<rect x="%s" y="%s" width="%s" height="%s" rx="%s" fill="%s"/>' % (s[1], s[2], s[3], s[4], s[5], p))
        else:
            body.append('<polygon points="%s" fill="%s"/>' % (' '.join('%s,%s' % q for q in s[1]), p))
    rx = 112 if rounded else 0
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">'
            '<defs>%s</defs><rect width="512" height="512" rx="%d" fill="url(#bg)"/>'
            '<g transform="translate(256 256) scale(%s) translate(-256 -256)">%s</g></svg>') % (''.join(defs), rx, scale, ''.join(body))

PREP = list(reversed(prep(SHAPES)))
BGF = fill_of(BG)
BGBB = (0, 0, 512, 512)
BGSHAPE = ('rrect', 0, 0, 512, 512, 112)

def sample(x, y, scale, rounded):
    ix = (x - 256.0) / scale + 256.0
    iy = (y - 256.0) / scale + 256.0
    for s, bb, fl in PREP:
        if ix < bb[0] or ix > bb[2] or iy < bb[1] or iy > bb[3]:
            continue
        if inside(s, ix, iy):
            return color(fl, bb, iy)
    if rounded and not inside(BGSHAPE, x, y):
        return None
    return color(BGF, BGBB, y)

def render(size, scale, rounded, ss):
    k = 512.0 / size
    raw = bytearray()
    total = ss * ss
    for py in range(size):
        raw.append(0)
        for px in range(size):
            r = g = b = n = 0
            for sy in range(ss):
                for sx in range(ss):
                    c = sample((px + (sx + 0.5) / ss) * k, (py + (sy + 0.5) / ss) * k, scale, rounded)
                    if c:
                        r += c[0]; g += c[1]; b += c[2]; n += 1
            if n == 0:
                raw += b'\x00\x00\x00\x00'
            else:
                raw += bytes((r // n, g // n, b // n, (255 * n) // total))
        if py % 64 == 0:
            sys.stdout.write('.'); sys.stdout.flush()
    return raw

def write_png(path, size, raw):
    def chunk(t, d):
        c = struct.pack('>I', len(d)) + t + d
        return c + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    ihdr = struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0)
    with open(path, 'wb') as fh:
        fh.write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', ihdr) + chunk(b'IDAT', zlib.compress(bytes(raw), 9)) + chunk(b'IEND', b''))

def write(path, text):
    with open(path, 'w') as fh:
        fh.write(text)

TARGETS = [
    ('icons/icon-512.png', 512, 1.0, True, 2),
    ('icons/icon-192.png', 192, 1.0, True, 3),
    ('icons/maskable-512.png', 512, 0.7, False, 2),
    ('apple-touch-icon.png', 180, 0.92, False, 3),
    ('favicon-32.png', 32, 1.0, True, 4),
    ('favicon-16.png', 16, 1.0, True, 4),
]

def main():
    any_svg = svg_text(1.0, True)
    mask_svg = svg_text(0.7, False)
    apple_svg = svg_text(0.92, False)
    write(os.path.join(PUB, 'favicon.svg'), any_svg)
    write(os.path.join(PUB, 'icons', 'icon.svg'), any_svg)
    write(os.path.join(PUB, 'icons', 'maskable.svg'), mask_svg)
    svgs = {'icons/icon-512.png': any_svg, 'icons/icon-192.png': any_svg, 'icons/maskable-512.png': mask_svg,
            'apple-touch-icon.png': apple_svg, 'favicon-32.png': any_svg, 'favicon-16.png': any_svg}
    cairo = None
    try:
        import cairosvg
        cairo = cairosvg
        print('using cairosvg')
    except Exception:
        print('cairosvg not found, using the built-in rasterizer (about a minute)')
    for rel, size, scale, rounded, ss in TARGETS:
        path = os.path.join(PUB, rel)
        sys.stdout.write(rel + ' ')
        if cairo:
            try:
                cairo.svg2png(bytestring=svgs[rel].encode('utf-8'), write_to=path, output_width=size, output_height=size)
                print('ok')
                continue
            except Exception:
                pass
        write_png(path, size, render(size, scale, rounded, ss))
        print(' ok')
    print('--- verification ---')
    bad = 0
    for rel in ['favicon.svg', 'icons/icon.svg', 'icons/maskable.svg'] + [t[0] for t in TARGETS]:
        p = os.path.join(PUB, rel)
        if os.path.isfile(p) and os.path.getsize(p) > 0:
            print('OK      %-28s %7d bytes' % (rel, os.path.getsize(p)))
        else:
            print('MISSING %s' % rel); bad += 1
    print('all icon files present' if bad == 0 else '%d file(s) missing' % bad)

main()
