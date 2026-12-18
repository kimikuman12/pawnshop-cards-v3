// PAWN SHOP v3 — painting. Bright, dense, full-frame table: busy HUD, three
// customers, a four-card trick with owner labels, a winner banner that reads
// the same trick record as the payout, and your full hand. Every card is
// drawn fully inside the 1280x720 frame with its own object icon — no letter
// tokens, no clipped columns, no overlapping text.

import { MATERIALS, NIGHTS, OBJECTS, RANKS, SUITS, UPGRADES, materialOf, suitOf } from './data.js';

export const W = 1280;
export const H = 720;

const INK = '#21323a';
const CREAM = '#fdf6e3';
const TEAL = '#14665a';
const GOLD = '#e3b62e';
const RED = '#b23a2e';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color = INK, align = 'left', weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// Shrink-to-fit so a long card/customer name can never spill over its box.
function fitText(ctx, str, x, y, maxW, size, color = INK, align = 'center', weight = 700) {
  let s = size;
  ctx.font = `${weight} ${s}px "Segoe UI", system-ui, sans-serif`;
  while (ctx.measureText(str).width > maxW && s > 7) {
    s -= 1;
    ctx.font = `${weight} ${s}px "Segoe UI", system-ui, sans-serif`;
  }
  text(ctx, str, x, y, s, color, align, weight);
  return s;
}

function pill(ctx, x, y, w, h, fill, label, labelColor = '#fff', size = 15) {
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  fitText(ctx, label, x + w / 2, y + h / 2 + 1, w - 14, size, labelColor);
}

function backdrop(ctx) {
  ctx.fillStyle = '#f3e5c3';
  ctx.fillRect(0, 0, W, H);
  // Shelf stripes + peg dots: texture everywhere, no flat field.
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#eed9ae' : '#f7ead0';
    ctx.fillRect(0, i * 84, W, 42);
  }
  ctx.fillStyle = 'rgba(146,110,52,0.20)';
  for (let x = 24; x < W; x += 48) for (let y = 24; y < H; y += 48) {
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
  }
  // Felt table in the middle band.
  rr(ctx, 12, 142, W - 24, 326, 18);
  ctx.fillStyle = '#1d8a74';
  ctx.fill();
  ctx.strokeStyle = '#0f5a4c';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  for (let x = 40; x < W - 20; x += 56) for (let y = 166; y < 460; y += 56) {
    ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
  }
}

// --- Object icons: one simple silhouette per family, drawn with shapes. ---
export function drawIcon(ctx, icon, cx, cy, s, color, dark) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s / 60, s / 60);
  ctx.fillStyle = color;
  ctx.strokeStyle = dark;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const C = (x, y, r, fill = true) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); fill ? ctx.fill() : ctx.stroke(); };
  const R = (x, y, w, h) => { ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fill(); ctx.stroke(); };
  const L = (x1, y1, x2, y2, w = 6) => { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.lineWidth = 4; };
  const P = (pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); ctx.stroke(); };
  const E = (x, y, rx, ry) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); };

  switch (icon) {
    case 'chalice': P([[-20, -26], [20, -26], [14, 2], [-14, 2]]); L(0, 2, 0, 18, 7); L(-16, 24, 16, 24, 7); C(-24, -14, 7, false); C(24, -14, 7, false); break;
    case 'harmonica': R(-28, -12, 56, 24); for (let i = -20; i <= 20; i += 8) L(i, -12, i, 12, 3); break;
    case 'guitar': P([[2, -4], [22, -26], [29, -19], [9, 3]]); E(-11, 15, 18, 16); E(-1, 1, 13, 12); ctx.fillStyle = dark; C(-5, 5, 5); L(-16, 20, 24, -22, 2); break;
    case 'saxophone': ctx.beginPath(); ctx.arc(-4, -6, 20, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke(); L(12, -22, 24, -30, 8); P([[8, 8], [28, 2], [24, 24], [4, 22]]); C(-16, 6, 4); C(-18, -8, 4); break;
    case 'wrench': L(-4, -6, 22, 24, 12); C(-14, -16, 14); ctx.fillStyle = '#ffffff'; P([[-14, -16], [-30, -30], [-4, -32]]); ctx.fillStyle = dark; C(-14, -16, 5); break;
    case 'camera': R(-28, -16, 56, 36); R(-10, -26, 20, 10); C(0, 2, 12); ctx.fillStyle = '#fff'; C(0, 2, 6); C(20, -8, 3); break;
    case 'snowglobe': C(0, -6, 24); ctx.fillStyle = '#fff'; C(-8, 2, 3); C(6, -14, 3); C(12, 4, 3); P([[-14, 10], [0, -16], [14, 10]]); ctx.fillStyle = color; R(-20, 18, 40, 10); break;
    case 'locket': ctx.beginPath(); ctx.arc(0, -18, 20, Math.PI, Math.PI * 2); ctx.stroke(); E(0, 8, 16, 20); ctx.fillStyle = '#fff'; C(0, 4, 6); break;
    case 'helmet': ctx.beginPath(); ctx.arc(0, 6, 26, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke(); R(-30, 4, 60, 8); L(0, -20, 0, 4, 6); break;
    case 'coin': C(0, 0, 25); ctx.fillStyle = 'rgba(255,255,255,0.55)'; C(0, 0, 18); ctx.fillStyle = dark; text(ctx, '$', 0, 1, 30, dark, 'center', 900); break;
    case 'ladder': L(-16, -28, -16, 28, 7); L(16, -28, 16, 28, 7); [-18, -6, 6, 18].forEach((y) => L(-16, y, 16, y, 6)); break;
    case 'chess': P([[-10, 26], [10, 26], [6, 8], [-6, 8]]); C(0, -6, 11); P([[-8, -22], [8, -22], [0, -34]]); R(-18, 26, 36, 6); break;
    case 'hammer': R(-26, -28, 34, 16); L(-2, -14, 16, 26, 9); break;
    case 'saw': P([[-28, -8], [24, -18], [28, 6], [-24, 12]]); R(18, -20, 12, 26); break;
    case 'drill': R(-26, -18, 36, 20); P([[10, -14], [30, -8], [10, -2]]); R(-18, 2, 12, 24); break;
    case 'pliers': L(-18, -26, 8, 4, 8); L(18, -26, -8, 4, 8); L(-8, 4, -18, 28, 8); L(8, 4, 18, 28, 8); C(0, 0, 5); break;
    case 'level': R(-30, -10, 60, 20); ctx.fillStyle = '#fff'; C(-16, 0, 6); C(0, 0, 6); C(16, 0, 6); break;
    case 'anvil': P([[-28, -12], [28, -12], [12, 0], [12, 12], [20, 12], [20, 24], [-20, 24], [-20, 12], [-12, 12], [-12, 0]]); break;
    case 'toolbox': R(-28, -6, 56, 30); ctx.beginPath(); ctx.arc(0, -6, 16, Math.PI, Math.PI * 2); ctx.stroke(); R(-6, 4, 12, 10); break;
    case 'tape': C(-6, 2, 20); ctx.fillStyle = '#fff'; C(-6, 2, 9); ctx.fillStyle = color; R(10, -4, 20, 10); break;
    case 'screwdriver': L(-24, 24, 6, -6, 7); R(4, -24, 16, 22); break;
    case 'chisel': P([[-6, -28], [10, -28], [4, 6], [-2, 6]]); R(-4, 6, 12, 22); break;
    case 'vise': R(-26, 10, 52, 14); R(-26, -16, 12, 26); R(8, -16, 12, 26); L(14, -4, 30, -4, 6); C(30, -4, 5); break;
    case 'lamp': P([[-18, -24], [18, -24], [26, 2], [-26, 2]]); L(0, 2, 0, 20, 6); L(-16, 26, 16, 26, 7); ctx.fillStyle = '#fff3b0'; C(0, 8, 7); break;
    case 'padlock': R(-20, -2, 40, 30); ctx.beginPath(); ctx.arc(0, -2, 15, Math.PI, Math.PI * 2); ctx.stroke(); ctx.fillStyle = dark; C(0, 12, 6); break;
    case 'crown': P([[-26, 18], [-26, -14], [-10, 2], [0, -22], [10, 2], [26, -14], [26, 18]]); R(-26, 18, 52, 8); break;
    case 'ring': C(0, 10, 18, false); P([[-10, -22], [10, -22], [0, -6]]); break;
    case 'necklace': ctx.beginPath(); ctx.arc(0, -14, 24, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); P([[-8, 14], [8, 14], [0, 30]]); break;
    case 'brooch': C(0, 0, 18); ctx.fillStyle = '#fff'; C(0, 0, 9); for (let a = 0; a < 8; a++) C(Math.cos(a * Math.PI / 4) * 24, Math.sin(a * Math.PI / 4) * 24, 4); break;
    case 'tiara': ctx.beginPath(); ctx.arc(0, 16, 26, Math.PI, Math.PI * 2); ctx.stroke(); P([[-6, -8], [6, -8], [0, -28]]); C(-18, -2, 5); C(18, -2, 5); break;
    case 'earrings': C(-14, -18, 6, false); C(14, -18, 6, false); E(-14, 8, 9, 16); E(14, 8, 9, 16); break;
    case 'bracelet': C(0, 0, 24, false); for (let a = 0; a < 10; a++) C(Math.cos(a * Math.PI / 5) * 24, Math.sin(a * Math.PI / 5) * 24, 5); break;
    case 'pendant': L(-18, -28, 0, -4, 4); L(18, -28, 0, -4, 4); P([[-12, -2], [12, -2], [0, 28]]); break;
    case 'gem': P([[-24, -10], [-8, -24], [8, -24], [24, -10], [0, 26]]); L(-24, -10, 24, -10, 3); L(-8, -24, 0, 26, 3); L(8, -24, 0, 26, 3); break;
    case 'watch': R(-9, -30, 18, 60); ctx.fillStyle = '#fff'; C(0, 0, 17); L(0, 0, 0, -10, 4); L(0, 0, 8, 4, 4); break;
    case 'cufflinks': R(-26, -12, 22, 24); R(4, -12, 22, 24); ctx.fillStyle = '#fff'; C(-15, 0, 6); C(15, 0, 6); break;
    case 'scepter': L(0, -8, 0, 30, 8); C(0, -18, 13); ctx.fillStyle = '#fff'; C(0, -18, 6); break;
    case 'trumpet': R(-28, -6, 34, 12); P([[6, -16], [30, -24], [30, 24], [6, 16]]); [-16, -4, 8].forEach((x) => { L(x, -6, x, -18, 5); C(x, -20, 5); }); break;
    case 'violin': E(-8, 12, 17, 20); E(2, -4, 12, 14); L(10, -12, 28, -30, 7); ctx.fillStyle = dark; C(-8, 10, 5); break;
    case 'banjo': C(-8, 12, 19); ctx.fillStyle = '#fff'; C(-8, 12, 13); ctx.fillStyle = color; L(4, 0, 28, -28, 8); break;
    case 'accordion': R(-28, -22, 14, 44); R(14, -22, 14, 44); for (let x = -10; x <= 10; x += 7) L(x, -20, x + 3, 20, 4); break;
    case 'clarinet': L(-20, 26, 14, -24, 10); P([[-28, 18], [-10, 30], [-16, 12]]); C(-2, 2, 4); C(6, -10, 4); break;
    case 'drum': E(0, -16, 26, 10); R(-26, -16, 52, 34); E(0, 18, 26, 10); L(-24, -30, -6, -16, 5); L(24, -30, 6, -16, 5); break;
    case 'piano': P([[-28, -18], [16, -18], [28, 2], [28, 14], [-28, 14]]); L(-20, 14, -20, 28, 6); L(20, 14, 20, 28, 6); ctx.fillStyle = '#fff'; R(-24, 4, 44, 8); break;
    case 'flute': L(-28, 16, 28, -16, 9); [-14, -4, 6, 16].forEach((t) => C(t, -t * 0.57, 3.5)); break;
    case 'cello': E(-8, 14, 18, 20); E(0, -6, 13, 15); L(8, -16, 24, -32, 7); L(-26, 28, 26, -20, 3); break;
    case 'mandolin': E(-10, 14, 16, 19); L(2, -2, 28, -28, 8); ctx.fillStyle = dark; C(-10, 12, 6); break;
    case 'trombone': L(-26, -16, 18, -16, 7); L(-26, 2, 18, 2, 7); ctx.beginPath(); ctx.arc(18, -7, 9, -Math.PI / 2, Math.PI / 2); ctx.stroke(); P([[-26, -24], [-6, -16], [-26, -6]]); break;
    case 'record': R(-28, -20, 56, 42); C(-6, 1, 16); ctx.fillStyle = '#fff'; C(-6, 1, 5); ctx.fillStyle = color; L(20, -14, 8, 6, 5); break;
    case 'telescope': L(-24, 10, 22, -22, 13); L(-6, 6, -18, 28, 6); L(-6, 6, 8, 28, 6); C(24, -24, 7); break;
    case 'typewriter': R(-28, 2, 56, 24); R(-18, -26, 36, 30); ctx.fillStyle = '#fff'; [-16, -6, 4, 14].forEach((x) => C(x, 12, 3.5)); break;
    case 'globe': C(0, -6, 23); ctx.beginPath(); ctx.ellipse(0, -6, 10, 23, 0, 0, Math.PI * 2); ctx.stroke(); L(-23, -6, 23, -6, 3); L(0, 17, 0, 24, 6); L(-16, 28, 16, 28, 7); break;
    case 'hourglass': L(-18, -28, 18, -28, 7); L(-18, 28, 18, 28, 7); P([[-14, -24], [14, -24], [0, 0]]); P([[-14, 24], [14, 24], [0, 0]]); break;
    case 'compass': C(0, 0, 25); P([[0, -18], [6, 6], [0, 0], [-6, 6]]); ctx.fillStyle = RED; P([[0, -18], [6, 6], [-6, 6]]); break;
    case 'musicbox': R(-26, -4, 52, 28); P([[-26, -4], [26, -4], [16, -22], [-16, -22]]); C(0, 10, 7); ctx.fillStyle = '#fff'; text(ctx, '♪', 0, 11, 16, '#fff', 'center', 900); break;
    case 'teapot': E(0, 6, 24, 18); P([[-22, 0], [-34, -12], [-16, -8]]); ctx.beginPath(); ctx.arc(24, 2, 11, -Math.PI / 2, Math.PI / 2); ctx.stroke(); C(0, -16, 6); break;
    case 'bicycle': C(-18, 16, 13, false); C(20, 16, 13, false); L(-18, 16, -2, -8, 5); L(-2, -8, 20, 16, 5); L(-2, -8, 14, -10, 5); L(14, -10, 20, 16, 5); L(-10, -14, 2, -14, 5); break;
    case 'crystal': C(0, -8, 22); ctx.fillStyle = 'rgba(255,255,255,0.65)'; C(-7, -15, 7); ctx.fillStyle = color; P([[-18, 26], [18, 26], [10, 12], [-10, 12]]); break;
    case 'abacus': R(-26, -24, 52, 48); [-12, 0, 12].forEach((y) => { L(-26, y, 26, y, 3); [-16, -4, 10].forEach((x) => C(x + y / 2, y, 5)); }); break;
    case 'kite': P([[0, -28], [22, -2], [0, 26], [-22, -2]]); L(0, -28, 0, 26, 3); L(-22, -2, 22, -2, 3); break;
    default: C(0, 0, 20); break;
  }
  ctx.restore();
}

// One pawned-object card, fully inside its box: value + suit on top, drawn
// icon in the middle, name / condition / ticket timer / effect below.
export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const suit = suitOf(card);
  const mat = materialOf(card);
  ctx.save();
  if (opts.shadow !== false) {
    rr(ctx, x + 3, y + 5, w, h, 12);
    ctx.fillStyle = 'rgba(40,30,10,0.28)';
    ctx.fill();
  }
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = opts.winner ? '#fff3c4' : suit.soft;
  ctx.fill();
  if (!opts.winner) { ctx.globalAlpha = 0.55; ctx.fillStyle = CREAM; ctx.fill(); ctx.globalAlpha = 1; }
  ctx.lineWidth = opts.winner ? 6 : 3;
  ctx.strokeStyle = opts.winner ? GOLD : suit.color;
  ctx.stroke();
  // Suit band across the top.
  ctx.save();
  rr(ctx, x, y, w, 34, 12);
  ctx.clip();
  ctx.fillStyle = suit.color;
  ctx.fillRect(x, y, w, 34);
  ctx.restore();
  text(ctx, String(card.value), x + 16, y + 18, 24, '#fff', 'center', 900);
  fitText(ctx, suit.label.toUpperCase(), x + w / 2 + 8, y + 18, w - 52, 14, '#fff');
  text(ctx, mat.label[0], x + w - 15, y + 18, 15, mat.glow, 'center', 900);
  // Icon medallion.
  const icy = y + 34 + (h - 34) * 0.34;
  ctx.beginPath();
  ctx.arc(x + w / 2, icy, Math.min(w, h) * 0.30, 0, Math.PI * 2);
  ctx.fillStyle = suit.soft;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = mat.color;
  ctx.stroke();
  drawIcon(ctx, card.icon, x + w / 2, icy, Math.min(w, h) * 0.52, mat.color, mat.dark);
  // Name, condition/era, ticket timer, effect — stacked, never overlapping.
  fitText(ctx, card.name, x + w / 2, y + h - 58, w - 12, 16, INK);
  fitText(ctx, `${card.condition} · ${card.era}`, x + w / 2, y + h - 40, w - 12, 12, '#6b5a3e', 'center', 600);
  const urgent = card.ticketLeft <= 1;
  pill(ctx, x + 7, y + h - 30, 58, 22, urgent ? RED : TEAL, `TICKET ${card.ticketLeft}`, '#fff', 11);
  fitText(ctx, card.effect.label, x + w - 7, y + h - 19, w - 76, 11, suit.color, 'right', 700);
  if (opts.winner) pill(ctx, x + 7, y + 40, 80, 24, GOLD, 'LOWEST ★', '#5c4300', 13);
  if (opts.key) pill(ctx, x + w - 30, y + 40, 22, 22, INK, String(opts.key), '#fff', 13);
  ctx.restore();
}

function header(ctx, game) {
  ctx.fillStyle = TEAL;
  ctx.fillRect(0, 0, W, 60);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 60, W, 5);
  text(ctx, 'PAWN SHOP', 22, 31, 34, '#fff', 'left', 900);
  pill(ctx, 252, 16, 52, 30, GOLD, 'v3', '#5c4300', 18);
  text(ctx, 'lowest wins', 318, 32, 17, '#cdeee6', 'left', 600);
  const pills = [
    [`NIGHT ${game.night.n}/24`, '#0f5a4c'],
    [`CASH $${game.cash}`, '#2e7d32'],
    [`DEBT $${game.debt}`, game.debt > 80 ? RED : '#8a6420'],
    [`POT $${game.pot || game.night.ante * 4}`, '#a8326e'],
    [`TRICK ${Math.min(game.trick + 1, 8)}/8`, '#31559e'],
    [`TARGET $${game.night.target}`, '#5d4037'],
  ];
  let x = W - 16;
  for (let i = pills.length - 1; i >= 0; i--) {
    const w = 112;
    x -= w + 8;
    pill(ctx, x, 14, w, 34, pills[i][1], pills[i][0], '#fff', 15);
  }
}

function customerPanels(ctx, game) {
  const panels = [
    ...game.rivals.map((r) => ({
      title: r.name, sub: `${r.trait} · temper ${r.temper}`, cash: r.cash, cards: r.hand.length, color: '#31559e',
    })),
    { title: 'YOU — the pawnbroker', sub: `${game.rank.title} · shields ${game.shields}`, cash: game.cash, cards: game.hand.length, color: TEAL },
  ];
  const w = 304, gap = 12, x0 = 16, y = 74, h = 60;
  panels.forEach((p, i) => {
    const x = x0 + i * (w + gap);
    rr(ctx, x, y, w, h, 12);
    ctx.fillStyle = '#fffaf0';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = p.color;
    ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 30, y + 30, 20, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
    drawIcon(ctx, ['coin', 'locket', 'camera', 'chalice'][i], x + 30, y + 30, 30, '#fff', p.color);
    fitText(ctx, p.title, x + 58, y + 20, w - 150, 17, INK, 'left');
    fitText(ctx, p.sub, x + 58, y + 42, w - 150, 13, '#6b5a3e', 'left', 600);
    pill(ctx, x + w - 86, y + 8, 78, 24, '#2e7d32', `$${p.cash}`, '#fff', 14);
    pill(ctx, x + w - 86, y + 36, 78, 20, '#ece0c4', `${p.cards} cards`, INK, 12);
  });
}

export function handRects(game) {
  const n = game.hand.length;
  const w = n > 8 ? 128 : 140;
  const gap = 12;
  const total = n * w + (n - 1) * gap;
  const x0 = (W - total) / 2;
  return game.hand.map((_, i) => ({ x: x0 + i * (w + gap), y: 502, w, h: 196 }));
}

function drawTable(ctx, game) {
  backdrop(ctx);
  header(ctx, game);
  customerPanels(ctx, game);

  const trick = game.lastTrick;
  fitText(ctx, trick
    ? `TRICK ${trick.trick} — LOWEST CARD TAKES THE $${trick.pot} POT`
    : `TRICK 1 — PLAY A CARD: LOWEST VALUE TAKES THE POT`,
  W / 2, 158, 760, 21, '#ffffff');

  // Side panels: shop log (left) and the rule + ticket legend (right).
  const side = (x, title, lines) => {
    rr(ctx, x, 176, 248, 232, 14);
    ctx.fillStyle = 'rgba(253,246,227,0.96)';
    ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#0f5a4c'; ctx.stroke();
    fitText(ctx, title, x + 124, 196, 228, 16, TEAL);
    lines.slice(0, 7).forEach((line, i) => {
      fitText(ctx, line, x + 14, 224 + i * 26, 222, 13, INK, 'left', 600);
    });
  };
  side(20, 'SHOP LEDGER', game.log.slice(0, 7));
  side(W - 268, 'THE INVERTING RULE', [
    'Lowest card wins the trick',
    'and takes the whole pot.',
    'Hand cards age each trick;',
    'ticket 0 = debt + hauled away.',
    `Ante $${game.night.ante} · shields ${game.shields}`,
    game.peeked.length ? `Peeked: ${game.peeked.join(', ')}` : 'Win with a ticket effect',
    game.doubleNext > 1 ? `Next pot x${game.doubleNext}!` : 'to trigger its bonus.',
  ]);

  // The four trick cards, fully in frame, owner label under each one.
  const plays = trick ? trick.plays : [
    { owner: 'You', card: game.hand[0], you: true },
    ...game.rivals.map((r) => ({ owner: r.name, card: r.hand[0], rival: r })),
  ];
  const cw = 150, ch = 196, gap = 26;
  const total = 4 * cw + 3 * gap;
  const x0 = (W - total) / 2;
  plays.forEach((p, i) => {
    const x = x0 + i * (cw + gap);
    const isWinner = trick && trick.winner === p;
    drawCard(ctx, p.card, x, 184, cw, ch, { winner: isWinner });
    pill(ctx, x + 5, 388, cw - 10, 28, isWinner ? GOLD : '#0f5a4c',
      isWinner ? `${p.owner} ★` : p.owner, isWinner ? '#5c4300' : '#fff', 15);
  });

  // Winner banner — names the owner of the lowest card, from the same record.
  rr(ctx, 16, 426, W - 32, 40, 12);
  ctx.fillStyle = GOLD;
  ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#9c7a12'; ctx.stroke();
  const banner = trick
    ? `★ LOWEST WINS: ${trick.winner.owner} takes the $${trick.pot} pot with the ${trick.winner.card.name} (${trick.winner.card.value}) ★`
    : '★ LOWEST CARD WINS EVERY TRICK — the shop buys cheap ★';
  fitText(ctx, banner, W / 2, 447, W - 80, 22, '#4a3600');

  fitText(ctx, 'YOUR HAND — click a card or press 1–8 · tickets age every trick · V vault · N nights',
    W / 2, 486, 900, 17, INK);
  const rects = handRects(game);
  game.hand.forEach((card, i) => drawCard(ctx, card, rects[i].x, rects[i].y, rects[i].w, rects[i].h, { key: i + 1 }));
}

function drawVault(ctx, game) {
  backdrop(ctx);
  header(ctx, game);
  fitText(ctx, 'THE VAULT — 240 pawned objects: 60 objects × tin / brass / silver / gold', W / 2, 92, 1100, 24, INK);
  // Mini collection grid: one tile per object, material dots beneath.
  const cols = 12, tw = 96, th = 82, gap = 8;
  const x0 = (W - (cols * tw + (cols - 1) * gap)) / 2;
  OBJECTS.forEach(([object, suit, icon], i) => {
    const x = x0 + (i % cols) * (tw + gap);
    const y = 118 + Math.floor(i / cols) * (th + gap);
    const s = SUITS.find((v) => v.id === suit);
    rr(ctx, x, y, tw, th, 10);
    ctx.fillStyle = '#fffaf0'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = s.color; ctx.stroke();
    drawIcon(ctx, icon, x + tw / 2, y + 30, 44, s.color, INK);
    fitText(ctx, object, x + tw / 2, y + 58, tw - 8, 12, INK);
    MATERIALS.forEach((m, mi) => {
      ctx.beginPath(); ctx.arc(x + tw / 2 - 27 + mi * 18, y + 72, 6, 0, Math.PI * 2);
      ctx.fillStyle = m.color; ctx.fill(); ctx.strokeStyle = m.dark; ctx.lineWidth = 1.5; ctx.stroke();
    });
  });
  const y = 118 + 5 * (th + gap) + 6;
  UPGRADES.forEach((up, i) => {
    const x = 16 + i * 210;
    const owned = game.upgrades.has(up.id);
    rr(ctx, x, y, 198, 74, 12);
    ctx.fillStyle = owned ? '#cdeee6' : '#fffaf0'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = owned ? TEAL : '#b49b5e'; ctx.stroke();
    fitText(ctx, up.label, x + 99, y + 20, 186, 16, INK);
    fitText(ctx, up.blurb, x + 99, y + 42, 186, 12, '#6b5a3e', 'center', 600);
    pill(ctx, x + 54, y + 52, 90, 18, owned ? TEAL : GOLD, owned ? 'OWNED' : `$${up.cost}`, owned ? '#fff' : '#5c4300', 12);
  });
  fitText(ctx, 'SPACE / click — back to the table', W / 2, y + 96, 600, 16, INK);
}

function drawNights(ctx, game) {
  backdrop(ctx);
  header(ctx, game);
  fitText(ctx, '24 SHOP NIGHTS — rising targets, sharper customers, one deed at the end', W / 2, 92, 1100, 24, INK);
  const cols = 6, tw = 198, th = 92, gap = 10;
  const x0 = (W - (cols * tw + (cols - 1) * gap)) / 2;
  NIGHTS.forEach((night, i) => {
    const x = x0 + (i % cols) * (tw + gap);
    const y = 118 + Math.floor(i / cols) * (th + gap);
    const done = i < game.nightIndex;
    const now = i === game.nightIndex;
    rr(ctx, x, y, tw, th, 12);
    ctx.fillStyle = now ? '#fff3c4' : done ? '#cdeee6' : '#fffaf0'; ctx.fill();
    ctx.lineWidth = now ? 5 : 2.5; ctx.strokeStyle = now ? GOLD : TEAL; ctx.stroke();
    pill(ctx, x + 10, y + 10, 74, 24, now ? GOLD : TEAL, `NIGHT ${night.n}`, now ? '#5c4300' : '#fff', 13);
    fitText(ctx, night.label, x + tw / 2, y + 52, tw - 16, 16, INK);
    fitText(ctx, `target $${night.target} · ante $${night.ante}`, x + tw / 2, y + 74, tw - 16, 13, '#6b5a3e', 'center', 600);
  });
  const y = 118 + 4 * (th + gap) + 8;
  RANKS.forEach((rank, i) => {
    const x = 16 + i * 157;
    pill(ctx, x, y, 148, 34, i === game.rank.index ? GOLD : '#ece0c4', rank, i === game.rank.index ? '#5c4300' : INK, 13);
  });
  fitText(ctx, 'SPACE / click — back to the table', W / 2, y + 62, 600, 16, INK);
}

export function upgradeRects() {
  return UPGRADES.map((_, i) => ({ x: 16 + (i % 3) * 420, y: 210 + Math.floor(i / 3) * 150, w: 400, h: 132 }));
}

function drawShop(ctx, game) {
  backdrop(ctx);
  header(ctx, game);
  fitText(ctx, `NIGHT ${game.night.n} DONE — spend winnings on the vault, then open night ${game.night.n + 1}`, W / 2, 104, 1150, 26, INK);
  fitText(ctx, `Cash $${game.cash} · Debt $${game.debt} · ${game.rank.title} · click an upgrade (1–6), SPACE for the next night`, W / 2, 140, 1100, 18, '#6b5a3e');
  upgradeRects().forEach((r, i) => {
    const up = UPGRADES[i];
    const owned = game.upgrades.has(up.id);
    rr(ctx, r.x, r.y, r.w, r.h, 16);
    ctx.fillStyle = owned ? '#cdeee6' : '#fffaf0'; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = owned ? TEAL : GOLD; ctx.stroke();
    drawIcon(ctx, ['camera', 'abacus', 'lamp', 'padlock', 'helmet', 'coin'][i], r.x + 58, r.y + 62, 76, TEAL, INK);
    fitText(ctx, `${i + 1}. ${up.label}`, r.x + 230, r.y + 38, 320, 24, INK);
    fitText(ctx, up.blurb, r.x + 230, r.y + 72, 320, 16, '#6b5a3e', 'center', 600);
    pill(ctx, r.x + 170, r.y + 92, 120, 30, owned ? TEAL : GOLD, owned ? 'OWNED' : `BUY $${up.cost}`, owned ? '#fff' : '#5c4300', 16);
  });
  fitText(ctx, 'SPACE — open the next night', W / 2, 560, 700, 22, TEAL);
  fitText(ctx, game.log[0] || '', W / 2, 606, 1100, 16, INK, 'center', 600);
}

function drawEnd(ctx, game) {
  backdrop(ctx);
  header(ctx, game);
  const win = game.won;
  rr(ctx, 190, 96, 900, 150, 20);
  ctx.fillStyle = win ? '#fff3c4' : '#f7d7d0'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = win ? GOLD : RED; ctx.stroke();
  fitText(ctx, win ? '★ YOU BOUGHT THE BUILDING ★' : 'THE SHOP CLOSES', W / 2, 142, 860, 42, win ? '#7a5a00' : RED);
  fitText(ctx, game.endReason || '', W / 2, 190, 860, 20, INK, 'center', 600);
  fitText(ctx, `Final rank: ${game.rank.title} · Cash $${game.cash} · Debt $${game.debt}`, W / 2, 222, 860, 20, TEAL);
  const stats = [
    ['Tricks won', `${game.stats.tricksWon}/${game.stats.tricksPlayed}`],
    ['Biggest pot', `$${game.stats.biggestPot}`],
    ['Tickets expired', String(game.stats.expired)],
    ['Nights cleared', `${game.stats.nightsCleared}/24`],
    ['Upgrades owned', `${game.upgrades.size}/6`],
    ['Customers faced', '48 regulars'],
  ];
  stats.forEach(([label, value], i) => {
    const x = 40 + (i % 3) * 410;
    const y = 280 + Math.floor(i / 3) * 130;
    rr(ctx, x, y, 390, 112, 16);
    ctx.fillStyle = '#fffaf0'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = TEAL; ctx.stroke();
    fitText(ctx, label, x + 195, y + 34, 360, 18, '#6b5a3e');
    fitText(ctx, value, x + 195, y + 76, 360, 36, INK);
  });
  RANKS.forEach((rank, i) => {
    pill(ctx, 16 + i * 157, 560, 148, 36, i === game.rank.index ? GOLD : '#ece0c4', rank, i === game.rank.index ? '#5c4300' : INK, 13);
  });
  fitText(ctx, 'SPACE / click — open a new shop (v3)', W / 2, 640, 800, 22, TEAL);
}

function drawTitle(ctx, game) {
  backdrop(ctx);
  header(ctx, game);
  fitText(ctx, 'PAWN SHOP v3', W / 2, 128, 900, 64, TEAL);
  fitText(ctx, 'Lowest card wins the pot — the shop buys cheap.', W / 2, 178, 1000, 26, INK);
  fitText(ctx, '240 pawned-object cards · 48 customers · 24 nights · 36 ticket effects', W / 2, 216, 1100, 20, '#6b5a3e');
  const sample = game.hand.slice(0, 6);
  const cw = 150, gap = 18, total = sample.length * cw + (sample.length - 1) * gap;
  sample.forEach((card, i) => drawCard(ctx, card, (W - total) / 2 + i * (cw + gap), 252, cw, 210));
  fitText(ctx, 'Cards in hand age each trick — expired tickets become debt. Debt over $120 closes the shop.', W / 2, 510, 1150, 19, RED);
  pill(ctx, W / 2 - 190, 548, 380, 56, TEAL, 'CLICK OR SPACE — OPEN THE SHOP', '#fff', 20);
  fitText(ctx, 'Click a card or press 1–8 · V vault · N nights', W / 2, 648, 800, 17, INK, 'center', 600);
}

export function drawGame(ctx, game) {
  ctx.clearRect(0, 0, W, H);
  switch (game.screen) {
    case 'vault': drawVault(ctx, game); break;
    case 'nights': drawNights(ctx, game); break;
    case 'shop': drawShop(ctx, game); break;
    case 'end': drawEnd(ctx, game); break;
    case 'title': drawTitle(ctx, game); break;
    default: drawTable(ctx, game);
  }
}
