import re, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont
R = '/home/ubuntu/repos/swarm-cornell/'
F = '/home/ubuntu/design/fonts/'
reg = lambda s: ImageFont.truetype(F + 'f2.ttf', s)
ita = lambda s: ImageFont.truetype(F + 'f1.ttf', s)
bold = lambda s: ImageFont.truetype(F + 'f3.ttf', s)
PAPER, INK, MUTED, RED = (243, 239, 231), (43, 42, 39), (119, 114, 106), (179, 27, 27)
LINES = {
  'beebe-lake': 'Where Fall Creek stops to rest.',
  'fall-creek': 'Ithaca is gorges.',
  'johnson-museum': 'I. M. Pei, 1973.',
  'milstein-hall': 'OMA, 2011. The floating box.',
  'willard-straight': 'The student union, since 1925.',
  'mcgraw-tower': '161 steps to the chimes.',
  'arts-quad': 'Ezra and Andrew, still facing each other.',
  'sage-chapel': 'Sunday mornings since 1875.',
  'statler-hotel': 'The hotel school runs the hotel.',
  'barton-hall': 'The Dead played here. May 8, 1977.',
  'schoellkopf': 'Home of the Big Red, since 1915.',
  'dairy-bar': 'The ice cream is made on campus.',
}
plots = re.findall(r"slug: '([a-z-]+)',\s*name: '([^']+)'", open(R + 'landmarks/plots.js').read())

def model(path, box):
    im = Image.open(path).convert('RGB')
    bg = im.getpixel((2, 2))
    m = ImageChops.difference(im, Image.new('RGB', im.size, bg)).convert('L').point(lambda v: 255 if v > 6 else 0)
    im = im.crop(m.getbbox())
    s = min(box[0] / im.width, box[1] / im.height)
    return im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)

def spaced(d, xy, text, font, fill, track, anchor_right=False):
    w = sum(d.textlength(c, font=font) + track for c in text) - track
    x, y = xy
    if anchor_right: x -= w
    for c in text:
        d.text((x, y), c, font=font, fill=fill); x += d.textlength(c, font=font) + track

def poster(i, slug, name, src, out, paper=PAPER, tag='CORNELL, IN MINIATURE'):
    W, H, M = 1080, 1350, 72
    P = Image.new('RGB', (W, H), paper); d = ImageDraw.Draw(P)
    credit = re.search(r"credit: '([^']+)'", open(R + f'landmarks/{slug}.js').read()).group(1)
    spaced(d, (M, M), tag, reg(19), INK, 3.2)
    spaced(d, (W - M, M), f'NO. {i:02d} / 12', reg(19), INK, 3.2, anchor_right=True)
    d.line((M, M + 40, W - M, M + 40), fill=INK, width=2)
    im = model(src, (W - 2 * M - 40, 760))
    top = 150 + (790 - im.height) // 2
    # match render bg to poster paper
    P.paste(im, ((W - im.width) // 2, top))
    y = 980
    d.rectangle((M, y, M + 46, y + 8), fill=RED)
    size = 78
    while d.textlength(name, font=reg(size)) > W - 2 * M: size -= 2
    d.text((M, y + 30), name, font=reg(size), fill=INK)
    d.text((M, y + 50 + size), LINES[slug], font=ita(34), fill=MUTED)
    d.line((M, H - M - 40, W - M, H - M - 40), fill=INK, width=1)
    spaced(d, (M, H - M - 22), credit.upper() + ' OF 12, IN PARALLEL', reg(16), MUTED, 2.6)
    spaced(d, (W - M, H - M - 22), 'ITHACA, NY', reg(16), MUTED, 2.6, anchor_right=True)
    P.save(out)
    return P

if __name__ == '__main__':
    src_dir, out_dir = sys.argv[1], sys.argv[2]
    paper = tuple(map(int, sys.argv[3].split(','))) if len(sys.argv) > 3 else PAPER
    ps = [poster(i + 1, s, n, f'{src_dir}/{s}.png', f'{out_dir}/{i+1:02d}-{s}.png', paper, *(sys.argv[4:5])) for i, (s, n) in enumerate(plots)]
    # 4x3 contact sheet
    tw, th, g = 540, 675, 24
    S = Image.new('RGB', (4 * tw + 5 * g, 3 * th + 4 * g), (225, 220, 210))
    for k, p in enumerate(ps):
        S.paste(p.resize((tw, th), Image.LANCZOS), (g + (k % 4) * (tw + g), g + (k // 4) * (th + g)))
    S.save(f'{out_dir}/00-series.png')
