// PAWN SHOP v3 — input + boot. Click a hand card (or press 1-8) to play it
// into the trick; lowest value takes the pot. V = vault, N = nights,
// SPACE advances title / shop / end screens. Fully offline, no network.

import { PawnShop } from './engine.js';
import { drawGame, handRects, upgradeRects, W, H } from './render.js';
import { UPGRADES } from './data.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const game = new PawnShop(20261218);

function paint() {
  drawGame(ctx, game);
}

function advance() {
  if (game.screen === 'title') game.screen = 'table';
  else if (game.screen === 'shop') game.nextNight();
  else if (game.screen === 'end') game.restart();
  else if (game.screen === 'vault' || game.screen === 'nights') game.screen = 'table';
  paint();
}

canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * W;
  const y = ((event.clientY - rect.top) / rect.height) * H;
  if (game.screen === 'table') {
    const i = handRects(game).findIndex((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    if (i >= 0) { game.playCard(i); paint(); }
    return;
  }
  if (game.screen === 'shop') {
    const i = upgradeRects().findIndex((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
    if (i >= 0 && game.buyUpgrade(UPGRADES[i].id)) { paint(); return; }
  }
  advance();
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === ' ' || key === 'enter') { event.preventDefault(); advance(); return; }
  if (key === 'v' && (game.screen === 'table' || game.screen === 'vault')) {
    game.screen = game.screen === 'vault' ? 'table' : 'vault'; paint(); return;
  }
  if (key === 'n' && (game.screen === 'table' || game.screen === 'nights')) {
    game.screen = game.screen === 'nights' ? 'table' : 'nights'; paint(); return;
  }
  const n = Number.parseInt(key, 10);
  if (Number.isInteger(n) && n >= 1 && n <= 9) {
    if (game.screen === 'table' && n <= game.hand.length) { game.playCard(n - 1); paint(); }
    else if (game.screen === 'shop' && n <= UPGRADES.length) { game.buyUpgrade(UPGRADES[n - 1].id); paint(); }
  }
});

paint();
