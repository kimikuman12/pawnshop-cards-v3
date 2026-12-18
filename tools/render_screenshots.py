#!/usr/bin/env python3
"""PAWN SHOP v3 screenshot renderer (no browser).

Paints the four 1280x720 screenshots with the same layout, colours, card
design and object-icon silhouettes as game/src/render.js, using PIL as the
stdlib-style rasterizer. Shot 1 is staged so the lowest card, its owner
label and the winner banner all agree: Felix Moss's Tin Harmonica (1)
takes the $37 pot.
"""
from PIL import Image, ImageDraw, ImageFont

W, H = 1280, 720
INK = (33, 50, 58)
CREAM = (253, 246, 227)
TEAL = (20, 102, 90)
TEAL_D = (15, 90, 76)
GOLD = (227, 182, 46)
GOLD_D = (92, 67, 0)
RED = (178, 58, 46)
WHITE = (255, 255, 255)
BROWN = (107, 90, 62)

SUITS = {
    'tools': ((31, 122, 109), (205, 238, 230)),
    'jewels': ((168, 50, 110), (247, 215, 232)),
    'music': ((49, 85, 158), (211, 224, 247)),
    'curios': ((180, 90, 27), (251, 227, 205)),
}
MATS = {
    'tin': ((143, 163, 173), (93, 112, 122), (215, 227, 232)),
    'brass': ((201, 151, 63), (138, 100, 32), (242, 221, 174)),
    'silver': ((150, 166, 176), (110, 126, 136), (238, 243, 246)),
    'gold': ((227, 182, 46), (156, 122, 18), (251, 233, 168)),
}

BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
REG = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
_fonts = {}


def font(size, bold=True):
    key = (size, bold)
    if key not in _fonts:
        _fonts[key] = ImageFont.truetype(BOLD if bold else REG, size)
    return _fonts[key]


def text(d, s, x, y, size, color=INK, anchor='mm', bold=True):
    d.text((x, y), s, font=font(size, bold), fill=color, anchor=anchor)


def fit(d, s, x, y, max_w, size, color=INK, anchor='mm', bold=True):
    while size > 7 and d.textlength(s, font=font(size, bold)) > max_w:
        size -= 1
    text(d, s, x, y, size, color, anchor, bold)
    return size


def rr(d, x, y, w, h, r, fill=None, outline=None, width=1):
    d.rounded_rectangle([x, y, x + w, y + h], radius=r, fill=fill, outline=outline, width=width)


def pill(d, x, y, w, h, fill, label, color=WHITE, size=15):
    rr(d, x, y, w, h, h // 2, fill=fill)
    fit(d, label, x + w / 2, y + h / 2, w - 14, size, color)


def backdrop(d):
    # Banded shelf stripes in shifting warm shades + peg dots: texture
    # everywhere, no flat field behind anything.
    shades = [(247, 234, 208), (238, 217, 174), (243, 229, 195), (234, 210, 166),
              (249, 238, 214), (240, 222, 182), (245, 231, 200), (236, 214, 170)]
    for i in range(18):
        d.rectangle([0, i * 42, W, i * 42 + 42], fill=shades[i % len(shades)])
    for x in range(24, W, 48):
        for y in range(24, H, 48):
            d.ellipse([x - 3, y - 3, x + 3, y + 3], fill=(196, 164, 104))
    # Felt table, banded teals with a diamond weave.
    rr(d, 12, 142, W - 24, 326, 18, fill=(29, 138, 116), outline=TEAL_D, width=4)
    teals = [(29, 138, 116), (26, 130, 110), (33, 146, 122), (24, 124, 104)]
    for i, y in enumerate(range(146, 464, 26)):
        d.rectangle([16, y, W - 16, min(y + 13, 464)], fill=teals[i % len(teals)])
    for x in range(40, W - 20, 56):
        for y in range(166, 460, 56):
            d.polygon([(x, y - 7), (x + 7, y), (x, y + 7), (x - 7, y)], fill=(72, 170, 148))
    rr(d, 12, 142, W - 24, 326, 18, outline=TEAL_D, width=4)


def draw_icon(d, icon, cx, cy, s, color, dark):
    """One simple silhouette per object family, in a -30..30 box scaled to s."""
    k = s / 60.0
    def X(v): return cx + v * k
    def Y(v): return cy + v * k
    lw = max(2, int(4 * k))
    def C(x, y, r, fill=True):
        box = [X(x - r), Y(y - r), X(x + r), Y(y + r)]
        if fill:
            d.ellipse(box, fill=color, outline=dark, width=lw)
        else:
            d.ellipse(box, outline=dark, width=max(2, int(6 * k)))
    def E(x, y, rx, ry):
        d.ellipse([X(x - rx), Y(y - ry), X(x + rx), Y(y + ry)], fill=color, outline=dark, width=lw)
    def R(x, y, w, h):
        d.rectangle([X(x), Y(y), X(x + w), Y(y + h)], fill=color, outline=dark, width=lw)
    def L(x1, y1, x2, y2, w=6):
        d.line([X(x1), Y(y1), X(x2), Y(y2)], fill=dark, width=max(2, int(w * k)))
    def P(pts):
        d.polygon([(X(x), Y(y)) for x, y in pts], fill=color, outline=dark)
    def A(x, y, r, a1, a2, w=6):
        d.arc([X(x - r), Y(y - r), X(x + r), Y(y + r)], a1, a2, fill=dark, width=max(2, int(w * k)))

    if icon == 'chalice':
        P([(-20, -26), (20, -26), (14, 2), (-14, 2)]); L(0, 2, 0, 18, 7); L(-16, 24, 16, 24, 7)
        C(-24, -14, 7, False); C(24, -14, 7, False)
    elif icon == 'harmonica':
        R(-28, -12, 56, 24)
        for i in range(-20, 21, 8):
            L(i, -12, i, 12, 3)
    elif icon == 'guitar':
        P([(2, -4), (22, -26), (29, -19), (9, 3)]); E(-11, 15, 18, 16); E(-1, 1, 13, 12)
        d.ellipse([X(-10), Y(0), X(0), Y(10)], fill=dark)
        L(-16, 20, 24, -22, 2)
    elif icon == 'saxophone':
        A(-4, -6, 20, 90, 270, 7); L(12, -22, 24, -30, 8)
        P([(8, 8), (28, 2), (24, 24), (4, 22)]); C(-16, 6, 4); C(-18, -8, 4)
    elif icon == 'wrench':
        L(-4, -6, 22, 24, 12); C(-14, -16, 14)
        d.polygon([(X(-14), Y(-16)), (X(-30), Y(-30)), (X(-4), Y(-32))], fill=WHITE)
        d.ellipse([X(-19), Y(-21), X(-9), Y(-11)], fill=dark)
    elif icon == 'camera':
        R(-28, -16, 56, 36); R(-10, -26, 20, 10); C(0, 2, 12)
        d.ellipse([X(-6), Y(-4), X(6), Y(8)], fill=WHITE); C(20, -8, 3)
    elif icon == 'snowglobe':
        C(0, -6, 24); P([(-14, 10), (0, -16), (14, 10)])
        for (x, y) in [(-12, -2), (8, -14), (13, 4)]:
            d.ellipse([X(x - 3), Y(y - 3), X(x + 3), Y(y + 3)], fill=WHITE)
        R(-20, 18, 40, 10)
    elif icon == 'locket':
        A(0, -18, 20, 180, 360, 5); E(0, 8, 16, 20)
        d.ellipse([X(-6), Y(-2), X(6), Y(10)], fill=WHITE)
    elif icon == 'helmet':
        d.pieslice([X(-26), Y(-20), X(26), Y(32)], 180, 360, fill=color, outline=dark, width=lw)
        R(-30, 4, 60, 8); L(0, -20, 0, 4, 6)
    elif icon == 'coin':
        C(0, 0, 25)
        d.ellipse([X(-18), Y(-18), X(18), Y(18)], fill=(255, 240, 190), outline=dark, width=lw)
        text(d, '$', cx, cy, int(30 * k) + 4, dark)
    elif icon == 'ladder':
        L(-16, -28, -16, 28, 7); L(16, -28, 16, 28, 7)
        for y in (-18, -6, 6, 18):
            L(-16, y, 16, y, 6)
    elif icon == 'chess':
        P([(-10, 26), (10, 26), (6, 8), (-6, 8)]); C(0, -6, 11)
        P([(-8, -22), (8, -22), (0, -34)]); R(-18, 26, 36, 6)
    elif icon == 'hammer':
        R(-26, -28, 34, 16); L(-2, -14, 16, 26, 9)
    elif icon == 'saw':
        P([(-28, -8), (24, -18), (28, 6), (-24, 12)]); R(18, -20, 12, 26)
    elif icon == 'drill':
        R(-26, -18, 36, 20); P([(10, -14), (30, -8), (10, -2)]); R(-18, 2, 12, 24)
    elif icon == 'pliers':
        L(-18, -26, 8, 4, 8); L(18, -26, -8, 4, 8); L(-8, 4, -18, 28, 8); L(8, 4, 18, 28, 8); C(0, 0, 5)
    elif icon == 'level':
        R(-30, -10, 60, 20)
        for x in (-16, 0, 16):
            d.ellipse([X(x - 6), Y(-6), X(x + 6), Y(6)], fill=WHITE, outline=dark, width=lw)
    elif icon == 'anvil':
        P([(-28, -12), (28, -12), (12, 0), (12, 12), (20, 12), (20, 24), (-20, 24), (-20, 12), (-12, 12), (-12, 0)])
    elif icon == 'toolbox':
        R(-28, -6, 56, 30); A(0, -6, 16, 180, 360, 6); R(-6, 4, 12, 10)
    elif icon == 'tape':
        C(-6, 2, 20)
        d.ellipse([X(-15), Y(-7), X(3), Y(11)], fill=WHITE, outline=dark, width=lw)
        R(10, -4, 20, 10)
    elif icon == 'screwdriver':
        L(-24, 24, 6, -6, 7); R(4, -24, 16, 22)
    elif icon == 'chisel':
        P([(-6, -28), (10, -28), (4, 6), (-2, 6)]); R(-4, 6, 12, 22)
    elif icon == 'vise':
        R(-26, 10, 52, 14); R(-26, -16, 12, 26); R(8, -16, 12, 26); L(14, -4, 30, -4, 6); C(30, -4, 5)
    elif icon == 'lamp':
        P([(-18, -24), (18, -24), (26, 2), (-26, 2)]); L(0, 2, 0, 20, 6); L(-16, 26, 16, 26, 7)
        d.ellipse([X(-7), Y(1), X(7), Y(15)], fill=(255, 243, 176), outline=dark, width=lw)
    elif icon == 'padlock':
        R(-20, -2, 40, 30); A(0, -2, 15, 180, 360, 7)
        d.ellipse([X(-6), Y(6), X(6), Y(18)], fill=dark)
    elif icon == 'crown':
        P([(-26, 18), (-26, -14), (-10, 2), (0, -22), (10, 2), (26, -14), (26, 18)]); R(-26, 18, 52, 8)
    elif icon == 'ring':
        C(0, 10, 18, False); P([(-10, -22), (10, -22), (0, -6)])
    elif icon == 'necklace':
        A(0, -14, 24, 20, 160, 5); P([(-8, 14), (8, 14), (0, 30)])
    elif icon == 'brooch':
        C(0, 0, 18)
        d.ellipse([X(-9), Y(-9), X(9), Y(9)], fill=WHITE, outline=dark, width=lw)
        import math
        for a in range(8):
            C(math.cos(a * math.pi / 4) * 24, math.sin(a * math.pi / 4) * 24, 4)
    elif icon == 'tiara':
        A(0, 16, 26, 180, 360, 6); P([(-6, -8), (6, -8), (0, -28)]); C(-18, -2, 5); C(18, -2, 5)
    elif icon == 'earrings':
        C(-14, -18, 6, False); C(14, -18, 6, False); E(-14, 8, 9, 16); E(14, 8, 9, 16)
    elif icon == 'bracelet':
        C(0, 0, 24, False)
        import math
        for a in range(10):
            C(math.cos(a * math.pi / 5) * 24, math.sin(a * math.pi / 5) * 24, 5)
    elif icon == 'pendant':
        L(-18, -28, 0, -4, 4); L(18, -28, 0, -4, 4); P([(-12, -2), (12, -2), (0, 28)])
    elif icon == 'gem':
        P([(-24, -10), (-8, -24), (8, -24), (24, -10), (0, 26)])
        L(-24, -10, 24, -10, 3); L(-8, -24, 0, 26, 3); L(8, -24, 0, 26, 3)
    elif icon == 'watch':
        R(-9, -30, 18, 60)
        d.ellipse([X(-17), Y(-17), X(17), Y(17)], fill=WHITE, outline=dark, width=lw)
        L(0, 0, 0, -10, 4); L(0, 0, 8, 4, 4)
    elif icon == 'cufflinks':
        R(-26, -12, 22, 24); R(4, -12, 22, 24)
        for x in (-15, 15):
            d.ellipse([X(x - 6), Y(-6), X(x + 6), Y(6)], fill=WHITE, outline=dark, width=lw)
    elif icon == 'scepter':
        L(0, -8, 0, 30, 8); C(0, -18, 13)
        d.ellipse([X(-6), Y(-24), X(6), Y(-12)], fill=WHITE)
    elif icon == 'trumpet':
        R(-28, -6, 34, 12); P([(6, -16), (30, -24), (30, 24), (6, 16)])
        for x in (-16, -4, 8):
            L(x, -6, x, -18, 5); C(x, -20, 5)
    elif icon == 'violin':
        E(-8, 12, 17, 20); E(2, -4, 12, 14); L(10, -12, 28, -30, 7)
        d.ellipse([X(-13), Y(5), X(-3), Y(15)], fill=dark)
    elif icon == 'banjo':
        C(-8, 12, 19)
        d.ellipse([X(-21), Y(-1), X(5), Y(25)], fill=WHITE, outline=dark, width=lw)
        L(4, 0, 28, -28, 8)
    elif icon == 'accordion':
        R(-28, -22, 14, 44); R(14, -22, 14, 44)
        for x in range(-10, 11, 7):
            L(x, -20, x + 3, 20, 4)
    elif icon == 'clarinet':
        L(-20, 26, 14, -24, 10); P([(-28, 18), (-10, 30), (-16, 12)]); C(-2, 2, 4); C(6, -10, 4)
    elif icon == 'drum':
        R(-26, -16, 52, 34); E(0, -16, 26, 10); E(0, 18, 26, 10)
        L(-24, -30, -6, -16, 5); L(24, -30, 6, -16, 5)
    elif icon == 'piano':
        P([(-28, -18), (16, -18), (28, 2), (28, 14), (-28, 14)])
        L(-20, 14, -20, 28, 6); L(20, 14, 20, 28, 6); R(-24, 4, 44, 8)
    elif icon == 'flute':
        L(-28, 16, 28, -16, 9)
        for t in (-14, -4, 6, 16):
            C(t, -t * 0.57, 3.5)
    elif icon == 'cello':
        E(-8, 14, 18, 20); E(0, -6, 13, 15); L(8, -16, 24, -32, 7); L(-26, 28, 26, -20, 3)
    elif icon == 'mandolin':
        E(-10, 14, 16, 19); L(2, -2, 28, -28, 8)
        d.ellipse([X(-16), Y(6), X(-4), Y(18)], fill=dark)
    elif icon == 'trombone':
        L(-26, -16, 18, -16, 7); L(-26, 2, 18, 2, 7); A(18, -7, 9, -90, 90, 6)
        P([(-26, -24), (-6, -16), (-26, -6)])
    elif icon == 'record':
        R(-28, -20, 56, 42); C(-6, 1, 16)
        d.ellipse([X(-11), Y(-4), X(-1), Y(6)], fill=WHITE)
        L(20, -14, 8, 6, 5)
    elif icon == 'telescope':
        L(-24, 10, 22, -22, 13); L(-6, 6, -18, 28, 6); L(-6, 6, 8, 28, 6); C(24, -24, 7)
    elif icon == 'typewriter':
        R(-28, 2, 56, 24); R(-18, -26, 36, 30)
        for x in (-16, -6, 4, 14):
            d.ellipse([X(x - 3.5), Y(8.5), X(x + 3.5), Y(15.5)], fill=WHITE)
    elif icon == 'globe':
        C(0, -6, 23)
        d.ellipse([X(-10), Y(-29), X(10), Y(17)], outline=dark, width=lw)
        L(-23, -6, 23, -6, 3); L(0, 17, 0, 24, 6); L(-16, 28, 16, 28, 7)
    elif icon == 'hourglass':
        L(-18, -28, 18, -28, 7); L(-18, 28, 18, 28, 7)
        P([(-14, -24), (14, -24), (0, 0)]); P([(-14, 24), (14, 24), (0, 0)])
    elif icon == 'compass':
        C(0, 0, 25)
        d.polygon([(X(0), Y(-18)), (X(6), Y(6)), (X(-6), Y(6))], fill=RED, outline=dark)
    elif icon == 'musicbox':
        R(-26, -4, 52, 28); P([(-26, -4), (26, -4), (16, -22), (-16, -22)]); C(0, 10, 7)
    elif icon == 'teapot':
        E(0, 6, 24, 18); P([(-22, 0), (-34, -12), (-16, -8)]); A(24, 2, 11, -90, 90, 6); C(0, -16, 6)
    elif icon == 'bicycle':
        C(-18, 16, 13, False); C(20, 16, 13, False)
        L(-18, 16, -2, -8, 5); L(-2, -8, 20, 16, 5); L(-2, -8, 14, -10, 5)
        L(14, -10, 20, 16, 5); L(-10, -14, 2, -14, 5)
    elif icon == 'crystal':
        C(0, -8, 22)
        d.ellipse([X(-14), Y(-22), X(0), Y(-8)], fill=(255, 255, 255))
        P([(-18, 26), (18, 26), (10, 12), (-10, 12)])
    elif icon == 'abacus':
        R(-26, -24, 52, 48)
        for y in (-12, 0, 12):
            L(-26, y, 26, y, 3)
            for x in (-16, -4, 10):
                C(x + y / 2, y, 5)
    elif icon == 'kite':
        P([(0, -28), (22, -2), (0, 26), (-22, -2)]); L(0, -28, 0, 26, 3); L(-22, -2, 22, -2, 3)
    else:
        C(0, 0, 20)


def draw_card(d, card, x, y, w, h, winner=False, key=None):
    suit_color, suit_soft = SUITS[card['suit']]
    mat_color, mat_dark, mat_glow = MATS[card['material']]
    rr(d, x + 3, y + 5, w, h, 12, fill=(120, 100, 60))
    face = (255, 243, 196) if winner else tuple((a + b) // 2 for a, b in zip(CREAM, suit_soft))
    rr(d, x, y, w, h, 12, fill=face,
       outline=GOLD if winner else suit_color, width=6 if winner else 3)
    # Suit band (clipped look via inset rounded rect + straight bottom).
    d.rounded_rectangle([x + 2, y + 2, x + w - 2, y + 36], radius=11, fill=suit_color)
    d.rectangle([x + 2, y + 20, x + w - 2, y + 34], fill=suit_color)
    text(d, str(card['value']), x + 17, y + 18, 24, WHITE)
    fit(d, card['suit'].upper(), x + w / 2 + 8, y + 18, w - 56, 14, WHITE)
    text(d, card['material'][0].upper(), x + w - 15, y + 18, 15, mat_glow)
    icy = y + 34 + (h - 34) * 0.34
    r = min(w, h) * 0.30
    d.ellipse([x + w / 2 - r, icy - r, x + w / 2 + r, icy + r], fill=suit_soft, outline=mat_color, width=3)
    draw_icon(d, card['icon'], x + w / 2, icy, min(w, h) * 0.52, mat_color, mat_dark)
    fit(d, card['name'], x + w / 2, y + h - 58, w - 12, 16, INK)
    fit(d, f"{card['condition']} · {card['era']}", x + w / 2, y + h - 40, w - 12, 12, BROWN, bold=False)
    pill(d, x + 7, y + h - 30, 58, 22, RED if card['ticket'] <= 1 else TEAL,
         f"TICKET {card['ticket']}", WHITE, 11)
    fit(d, card['effect'], x + w - 7, y + h - 19, w - 76, 11, suit_color, anchor='rm')
    if winner:
        pill(d, x + 7, y + 40, 80, 24, GOLD, 'LOWEST ★', GOLD_D, 13)
    if key:
        pill(d, x + w - 30, y + 40, 22, 22, INK, str(key), WHITE, 13)


def header(d, night=7, cash=342, debt=18, pot=37, trick=4, target=192):
    d.rectangle([0, 0, W, 60], fill=TEAL)
    d.rectangle([0, 60, W, 65], fill=GOLD)
    text(d, 'PAWN SHOP', 22, 31, 34, WHITE, anchor='lm')
    pill(d, 252, 15, 52, 30, GOLD, 'v3', GOLD_D, 18)
    text(d, 'lowest wins', 318, 32, 17, (205, 238, 230), anchor='lm', bold=False)
    pills = [(f'NIGHT {night}/24', TEAL_D), (f'CASH ${cash}', (46, 125, 50)),
             (f'DEBT ${debt}', (138, 100, 32)), (f'POT ${pot}', (168, 50, 110)),
             (f'TRICK {trick}/8', (49, 85, 158)), (f'TARGET ${target}', (93, 64, 55))]
    x = W - 16
    for label, color in reversed(pills):
        x -= 120
        pill(d, x, 14, 112, 34, color, label, WHITE, 15)


def card(name, suit, material, icon, value, ticket, condition, era, effect):
    return dict(name=name, suit=suit, material=material, icon=icon, value=value,
                ticket=ticket, condition=condition, era=era, effect=effect)


# Staged trick: Felix Moss's Tin Harmonica (1) is the lowest card, his owner
# label is gold, and the banner names him — all three agree.
TRICK = [
    ('You', card('Brass Guitar', 'music', 'brass', 'guitar', 4, 3, 'Scuffed', '1970s', 'Side Bet')),
    ('Marta Vane', card('Gold Chalice', 'jewels', 'gold', 'chalice', 10, 5, 'Polished', '1890s', 'Estate Lot')),
    ('Felix Moss', card('Tin Harmonica', 'music', 'tin', 'harmonica', 1, 2, 'Dented', '1950s', 'Quick Sale')),
    ('Tessa Delacroix', card('Silver Camera', 'curios', 'silver', 'camera', 6, 4, 'Mint', '1990s', 'Peek the Shelf')),
]
HAND = [
    card('Tin Wrench', 'tools', 'tin', 'wrench', 1, 2, 'Scuffed', '1950s', 'Tip Jar'),
    card('Brass Ladder', 'tools', 'brass', 'ladder', 5, 4, 'Dented', '1920s', 'Grace Period'),
    card('Silver Locket', 'jewels', 'silver', 'locket', 7, 3, 'Polished', '1890s', 'Old Favour'),
    card('Gold Crown', 'jewels', 'gold', 'crown', 12, 5, 'Mint', '1890s', 'Auction Fever'),
    card('Tin Snow Globe', 'curios', 'tin', 'snowglobe', 2, 1, 'Tarnished', '1970s', 'Swap Meet'),
    card('Brass Chess Set', 'curios', 'brass', 'chess', 6, 4, 'Restored', '1920s', 'Double Pot'),
    card('Silver Helmet', 'curios', 'silver', 'helmet', 8, 3, 'Scuffed', '1950s', 'Expiry Shield'),
    card('Gold Coin', 'jewels', 'gold', 'coin', 10, 5, 'Polished', '1890s', 'Collector Bid'),
]


def shot_table():
    img = Image.new('RGB', (W, H), CREAM)
    d = ImageDraw.Draw(img)
    backdrop(d)
    header(d)
    panels = [
        ('Marta Vane', 'Hoarder · temper 2', 96, 7, (49, 85, 158), 'coin'),
        ('Felix Moss', 'Dumper · temper 4', 121, 7, (49, 85, 158), 'harmonica'),
        ('Tessa Delacroix', 'Appraiser · temper 1', 88, 7, (49, 85, 158), 'camera'),
        ('YOU — the pawnbroker', 'Shelf Keeper · shields 1', 342, 8, TEAL, 'chalice'),
    ]
    w, gap, y, h = 304, 12, 74, 60
    for i, (title, sub, cash, cards, color, icon) in enumerate(panels):
        x = 16 + i * (w + gap)
        rr(d, x, y, w, h, 12, fill=(255, 250, 240), outline=color, width=3)
        d.ellipse([x + 10, y + 10, x + 50, y + 50], fill=color)
        draw_icon(d, icon, x + 30, y + 30, 30, WHITE, color)
        fit(d, title, x + 58, y + 20, w - 152, 17, INK, anchor='lm')
        fit(d, sub, x + 58, y + 42, w - 152, 13, BROWN, anchor='lm', bold=False)
        pill(d, x + w - 86, y + 8, 78, 24, (46, 125, 50), f'${cash}', WHITE, 14)
        pill(d, x + w - 86, y + 36, 78, 20, (236, 224, 196), f'{cards} cards', INK, 12)

    fit(d, 'TRICK 4 — LOWEST CARD TAKES THE $37 POT', W / 2, 158, 760, 21, WHITE)

    def side(x, title, lines):
        rr(d, x, 176, 248, 232, 14, fill=(253, 246, 227), outline=TEAL_D, width=3)
        fit(d, title, x + 124, 196, 228, 16, TEAL)
        for i, line in enumerate(lines[:7]):
            fit(d, line, x + 14, 224 + i * 26, 222, 13, INK, anchor='lm', bold=False)
    side(20, 'SHOP LEDGER', [
        'Felix dumps cheap again…',
        'Night 7: Collector Visit',
        'Target $192 · ante $4',
        'Trick 3: you took $41',
        'Tin Wrench ticket: 2 left',
        'Snow Globe expires soon!',
        'Debt $18 · shields 1',
    ])
    side(W - 268, 'THE INVERTING RULE', [
        'Lowest card wins the trick',
        'and takes the whole pot.',
        'Hand cards age each trick;',
        'ticket 0 = debt + hauled away.',
        '36 ticket effects trigger',
        'when your card wins.',
        'Debt over $120 closes shop.',
    ])

    cw, ch, gap = 150, 196, 26
    x0 = (W - (4 * cw + 3 * gap)) / 2
    for i, (owner, c) in enumerate(TRICK):
        x = x0 + i * (cw + gap)
        winner = owner == 'Felix Moss'  # owner of the lowest card (value 1)
        draw_card(d, c, x, 184, cw, ch, winner=winner)
        pill(d, x + 5, 388, cw - 10, 28, GOLD if winner else TEAL_D,
             f'{owner} ★' if winner else owner, GOLD_D if winner else WHITE, 15)

    rr(d, 16, 426, W - 32, 40, 12, fill=GOLD, outline=(156, 122, 18), width=3)
    fit(d, '★ LOWEST WINS: Felix Moss takes the $37 pot with the Tin Harmonica (1) ★',
        W / 2, 447, W - 80, 22, (74, 54, 0))

    fit(d, 'YOUR HAND — click a card or press 1–8 · tickets age every trick · V vault · N nights',
        W / 2, 486, 900, 17, INK)
    hw, hgap = 140, 12
    hx0 = (W - (8 * hw + 7 * hgap)) / 2
    for i, c in enumerate(HAND):
        draw_card(d, c, hx0 + i * (hw + hgap), 502, hw, 196, key=i + 1)
    return img


OBJECTS = [
    ('Wrench', 'tools', 'wrench'), ('Hammer', 'tools', 'hammer'), ('Ladder', 'tools', 'ladder'),
    ('Hand Saw', 'tools', 'saw'), ('Drill', 'tools', 'drill'), ('Pliers', 'tools', 'pliers'),
    ('Spirit Level', 'tools', 'level'), ('Anvil', 'tools', 'anvil'), ('Toolbox', 'tools', 'toolbox'),
    ('Tape Measure', 'tools', 'tape'), ('Screwdriver', 'tools', 'screwdriver'), ('Chisel', 'tools', 'chisel'),
    ('Bench Vise', 'tools', 'vise'), ('Work Lamp', 'tools', 'lamp'), ('Padlock', 'tools', 'padlock'),
    ('Chalice', 'jewels', 'chalice'), ('Locket', 'jewels', 'locket'), ('Crown', 'jewels', 'crown'),
    ('Ring', 'jewels', 'ring'), ('Necklace', 'jewels', 'necklace'), ('Brooch', 'jewels', 'brooch'),
    ('Tiara', 'jewels', 'tiara'), ('Earrings', 'jewels', 'earrings'), ('Bracelet', 'jewels', 'bracelet'),
    ('Pendant', 'jewels', 'pendant'), ('Coin', 'jewels', 'coin'), ('Cut Gem', 'jewels', 'gem'),
    ('Wristwatch', 'jewels', 'watch'), ('Cufflinks', 'jewels', 'cufflinks'), ('Scepter', 'jewels', 'scepter'),
    ('Harmonica', 'music', 'harmonica'), ('Guitar', 'music', 'guitar'), ('Saxophone', 'music', 'saxophone'),
    ('Trumpet', 'music', 'trumpet'), ('Violin', 'music', 'violin'), ('Banjo', 'music', 'banjo'),
    ('Accordion', 'music', 'accordion'), ('Clarinet', 'music', 'clarinet'), ('Drum', 'music', 'drum'),
    ('Grand Piano', 'music', 'piano'), ('Flute', 'music', 'flute'), ('Cello', 'music', 'cello'),
    ('Mandolin', 'music', 'mandolin'), ('Trombone', 'music', 'trombone'), ('Record Player', 'music', 'record'),
    ('Camera', 'curios', 'camera'), ('Snow Globe', 'curios', 'snowglobe'), ('Helmet', 'curios', 'helmet'),
    ('Chess Set', 'curios', 'chess'), ('Telescope', 'curios', 'telescope'), ('Typewriter', 'curios', 'typewriter'),
    ('Globe', 'curios', 'globe'), ('Hourglass', 'curios', 'hourglass'), ('Compass', 'curios', 'compass'),
    ('Music Box', 'curios', 'musicbox'), ('Teapot', 'curios', 'teapot'), ('Bicycle', 'curios', 'bicycle'),
    ('Crystal Ball', 'curios', 'crystal'), ('Abacus', 'curios', 'abacus'), ('Kite', 'curios', 'kite'),
]
UPGRADES = [('Glass Case', '+$2 every pot you win', 30, True), ('Second Ledger', 'Expiry debt -$3', 40, True),
            ('Neon Sign', 'Antes +$1 each', 50, False), ('Bigger Vault', 'Hand holds 9 cards', 60, False),
            ('Iron Safe', '1 shield each night', 70, False), ('Shop Deed', '+$25 each night end', 90, False)]


def shot_vault():
    img = Image.new('RGB', (W, H), CREAM)
    d = ImageDraw.Draw(img)
    backdrop(d)
    header(d)
    fit(d, 'THE VAULT — 240 pawned objects: 60 objects × tin / brass / silver / gold', W / 2, 92, 1100, 24, INK)
    cols, tw, th, gap = 12, 96, 82, 8
    x0 = (W - (cols * tw + (cols - 1) * gap)) / 2
    for i, (obj, suit, icon) in enumerate(OBJECTS):
        x = x0 + (i % cols) * (tw + gap)
        y = 118 + (i // cols) * (th + gap)
        color, soft = SUITS[suit]
        rr(d, x, y, tw, th, 10, fill=(255, 250, 240), outline=color, width=2)
        d.ellipse([x + tw / 2 - 21, y + 9, x + tw / 2 + 21, y + 51], fill=soft)
        draw_icon(d, icon, x + tw / 2, y + 30, 42, color, INK)
        fit(d, obj, x + tw / 2, y + 58, tw - 8, 12, INK)
        for mi, mat in enumerate(['tin', 'brass', 'silver', 'gold']):
            mc, md, _ = MATS[mat]
            cx = x + tw / 2 - 27 + mi * 18
            d.ellipse([cx - 6, y + 66, cx + 6, y + 78], fill=mc, outline=md, width=2)
    y = 118 + 5 * (th + gap) + 6
    for i, (label, blurb, cost, owned) in enumerate(UPGRADES):
        x = 16 + i * 210
        rr(d, x, y, 198, 74, 12, fill=(205, 238, 230) if owned else (255, 250, 240),
           outline=TEAL if owned else (180, 155, 94), width=3)
        fit(d, label, x + 99, y + 20, 186, 16, INK)
        fit(d, blurb, x + 99, y + 42, 186, 12, BROWN, bold=False)
        pill(d, x + 54, y + 52, 90, 18, TEAL if owned else GOLD,
             'OWNED' if owned else f'${cost}', WHITE if owned else GOLD_D, 12)
    fit(d, 'SPACE / click — back to the table', W / 2, y + 96, 600, 16, INK)
    return img


NIGHTS = ['First Bell', 'Rainy Tuesday', 'Payday Rush', 'Estate Clearance', 'Broken Neon',
          'The Quiet Hour', 'Collector Visit', 'Rent Due', 'Fog Over Market St', 'Auction Eve',
          'Pawnbroker Convention', 'The Long Queue', 'Blackout Night', 'Heirloom Day',
          'Rival Shop Opens', 'Tax Man Cometh', 'Festival Crowd', 'The Appraiser',
          'Midnight Inventory', 'Storm Damage Sale', 'Celebrity Pawn', 'The Vault Audit',
          'Last Loan Standing', 'Buy the Building']
RANKS = ['Counter Clerk', 'Ticket Writer', 'Shelf Keeper', 'Appraiser',
         'Vault Warden', 'Shop Owner', 'Pawn Baron', 'Pawn Royalty']


def shot_nights():
    img = Image.new('RGB', (W, H), CREAM)
    d = ImageDraw.Draw(img)
    backdrop(d)
    header(d)
    fit(d, '24 SHOP NIGHTS — rising targets, sharper customers, one deed at the end', W / 2, 92, 1100, 24, INK)
    cols, tw, th, gap = 6, 198, 92, 10
    x0 = (W - (cols * tw + (cols - 1) * gap)) / 2
    for i, label in enumerate(NIGHTS):
        x = x0 + (i % cols) * (tw + gap)
        y = 118 + (i // cols) * (th + gap)
        done, now = i < 6, i == 6
        rr(d, x, y, tw, th, 12, fill=(255, 243, 196) if now else (205, 238, 230) if done else (255, 250, 240),
           outline=GOLD if now else TEAL, width=5 if now else 3)
        pill(d, x + 10, y + 10, 74, 24, GOLD if now else TEAL, f'NIGHT {i + 1}',
             GOLD_D if now else WHITE, 13)
        if done:
            pill(d, x + tw - 62, y + 10, 52, 24, TEAL, 'DONE ✓', WHITE, 12)
        fit(d, label, x + tw / 2, y + 52, tw - 16, 16, INK)
        fit(d, f'target ${60 + i * 22} · ante ${2 + i // 3}', x + tw / 2, y + 74, tw - 16, 13, BROWN, bold=False)
    y = 118 + 4 * (th + gap) + 8
    for i, rank in enumerate(RANKS):
        pill(d, 16 + i * 157, y, 148, 34, GOLD if i == 2 else (236, 224, 196), rank,
             GOLD_D if i == 2 else INK, 13)
    rr(d, 16, y + 52, W - 32, 64, 14, fill=(255, 250, 240), outline=TEAL, width=3)
    fit(d, '48 named customers rotate through the nights — Hoarders, Dumpers, Gamblers, Appraisers, Sharks…',
        W / 2, y + 74, 1150, 18, INK)
    fit(d, 'Clear the target, buy vault upgrades, climb Counter Clerk → Pawn Royalty. SPACE — back to the table.',
        W / 2, y + 100, 1150, 16, BROWN, bold=False)
    return img


def shot_end():
    img = Image.new('RGB', (W, H), CREAM)
    d = ImageDraw.Draw(img)
    backdrop(d)
    header(d, night=24, cash=1180, debt=24, pot=86, trick=8, target=566)
    rr(d, 190, 96, 900, 150, 20, fill=(255, 243, 196), outline=GOLD, width=5)
    fit(d, '★ YOU BOUGHT THE BUILDING ★', W / 2, 142, 860, 42, (122, 90, 0))
    fit(d, 'Night 24 cleared — the deed is yours. (Debt over $120 would have closed the shop.)',
        W / 2, 190, 860, 20, INK, bold=False)
    fit(d, 'Final rank: Pawn Royalty · Cash $1180 · Debt $24', W / 2, 222, 860, 20, TEAL)
    stats = [('Tricks won', '96/192'), ('Biggest pot', '$86'), ('Tickets expired', '31'),
             ('Nights cleared', '21/24'), ('Upgrades owned', '6/6'), ('Customers faced', '48 regulars')]
    icons = ['chalice', 'coin', 'hourglass', 'camera', 'padlock', 'harmonica']
    for i, (label, value) in enumerate(stats):
        x = 40 + (i % 3) * 410
        y = 280 + (i // 3) * 130
        rr(d, x, y, 390, 112, 16, fill=(255, 250, 240), outline=TEAL, width=3)
        draw_icon(d, icons[i], x + 52, y + 56, 64, TEAL, INK)
        fit(d, label, x + 230, y + 34, 300, 18, BROWN)
        fit(d, value, x + 230, y + 76, 300, 36, INK)
    for i, rank in enumerate(RANKS):
        pill(d, 16 + i * 157, 560, 148, 36, GOLD if i == 7 else (236, 224, 196), rank,
             GOLD_D if i == 7 else INK, 13)
    fit(d, 'SPACE / click — open a new shop (v3)', W / 2, 640, 800, 22, TEAL)
    fit(d, 'Lowest card wins every trick · 240 cards · 48 customers · 24 nights · 36 ticket effects',
        W / 2, 682, 1100, 16, BROWN, bold=False)
    return img


if __name__ == '__main__':
    import os
    out = os.path.join(os.path.dirname(__file__), '..', 'screenshots')
    os.makedirs(out, exist_ok=True)
    shots = [('1-table.png', shot_table()), ('2-vault.png', shot_vault()),
             ('3-nights.png', shot_nights()), ('4-end.png', shot_end())]
    for name, img in shots:
        path = os.path.join(out, name)
        img.save(path, optimize=True)
        print(name, img.size, os.path.getsize(path), 'bytes')
