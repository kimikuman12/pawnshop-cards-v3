// PAWN SHOP v3 — engine. The inverting rule: the LOWEST card wins every trick
// and takes the pot, because the shop buys cheap. Cards left in hand age one
// ticket-step per trick; an expired ticket becomes debt. Pure state + rules,
// no painting (render.js) and no input (main.js).

import { buildDeck, CUSTOMERS, NIGHTS, UPGRADES, rankFor } from './data.js';

export function makeRng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export class PawnShop {
  constructor(seed = 20261218) {
    this.rng = makeRng(seed);
    this.screen = 'title'; // title | table | vault | nights | shop | end
    this.cash = 50;
    this.debt = 0;
    this.nightIndex = 0;
    this.upgrades = new Set();
    this.shields = 0;
    this.doubleNext = 1;
    this.peeked = [];
    this.log = ['The bell over the door rings. Lowest card takes the pot.'];
    this.won = null;
    this.stats = { tricksWon: 0, tricksPlayed: 0, expired: 0, biggestPot: 0, nightsCleared: 0 };
    this.startNight(0);
  }

  get night() { return NIGHTS[this.nightIndex]; }
  get rank() { return rankFor(this.cash); }
  get handSize() { return this.upgrades.has('vault') ? 9 : 8; }

  shuffle(cards) {
    const a = [...cards];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  startNight(index) {
    this.nightIndex = index;
    this.deck = this.shuffle(buildDeck());
    this.trick = 0;
    this.tricksPerNight = 8;
    this.pot = 0;
    this.lastTrick = null;
    this.shields = this.upgrades.has('safe') ? 1 : 0;
    this.doubleNext = 1;
    // Three customers rotate in each night from the 48 regulars.
    this.rivals = [0, 1, 2].map((k) => {
      const c = CUSTOMERS[(index * 3 + k * 7) % CUSTOMERS.length];
      return { ...c, cash: c.purse + index * 4, hand: this.draw(8) };
    });
    this.hand = this.draw(this.handSize);
    this.log.unshift(`Night ${this.night.n}: ${this.night.label}. Target $${this.night.target}.`);
  }

  draw(n) {
    const out = [];
    while (out.length < n && this.deck.length) {
      const card = { ...this.deck.pop() };
      card.ticketLeft = card.ticket;
      out.push(card);
    }
    return out;
  }

  // Rival card choice by trait — the personality is the difficulty dial.
  rivalPick(rival) {
    const sorted = [...rival.hand].sort((a, b) => a.value - b.value);
    const sharp = this.rng() < this.night.sharpness;
    switch (rival.trait) {
      case 'Hoarder': return sorted[sorted.length - 1];            // keeps cheap cards
      case 'Dumper': return sorted[0];                             // dumps the cheapest
      case 'Gambler': return rival.hand[Math.floor(this.rng() * rival.hand.length)];
      case 'Appraiser': return sharp ? sorted[0] : sorted[Math.min(1, sorted.length - 1)];
      case 'Desperate': return sorted[0];
      case 'Show-off': return sorted[sorted.length - 1];           // flashes gold
      case 'Sentimental': return sorted[Math.floor(sorted.length / 2)];
      case 'Shark': return sharp ? sorted[0] : sorted[Math.min(2, sorted.length - 1)];
      case 'Collector': return [...rival.hand].sort((a, b) => b.ticketLeft - a.ticketLeft)[0];
      case 'Patience': return sorted[Math.min(2, sorted.length - 1)];
      case 'Bluffer': return this.rng() < 0.5 ? sorted[0] : sorted[sorted.length - 1];
      default: return sharp ? sorted[0] : sorted[Math.floor(this.rng() * sorted.length)];
    }
  }

  // Play hand[index] into the trick. Returns the resolved trick record; the
  // winner is always the owner of the lowest-value card (ties: earliest seat,
  // you sit first). The banner, labels and payout all read this one record.
  playCard(index) {
    if (this.screen !== 'table' || index < 0 || index >= this.hand.length) return null;
    const mine = this.hand.splice(index, 1)[0];
    const plays = [{ owner: 'You', card: mine, you: true }];
    for (const rival of this.rivals) {
      const card = this.rivalPick(rival);
      rival.hand.splice(rival.hand.indexOf(card), 1);
      plays.push({ owner: rival.name, card, rival });
    }
    const ante = this.night.ante + (this.upgrades.has('neon') ? 1 : 0);
    this.cash = Math.max(0, this.cash - ante);
    for (const rival of this.rivals) rival.cash = Math.max(0, rival.cash - ante);
    this.pot = plays.reduce((sum, p) => sum + ante + p.card.value, 0) * this.doubleNext;
    this.doubleNext = 1;

    let winner = plays[0];
    for (const p of plays) if (p.card.value < winner.card.value) winner = p;

    this.stats.tricksPlayed++;
    if (winner.you) {
      let gain = this.pot + (this.upgrades.has('case') ? 2 : 0);
      this.cash += gain;
      this.stats.tricksWon++;
      this.stats.biggestPot = Math.max(this.stats.biggestPot, this.pot);
      this.applyEffect(winner.card.effect);
      this.log.unshift(`Your ${winner.card.name} (${winner.card.value}) is lowest — you take $${this.pot}.`);
    } else {
      winner.rival.cash += this.pot;
      this.log.unshift(`${winner.owner}'s ${winner.card.name} (${winner.card.value}) is lowest — ${winner.owner} takes $${this.pot}.`);
    }

    this.lastTrick = { plays, winner, pot: this.pot, trick: this.trick + 1 };
    this.ageHand();
    this.trick++;
    // Refill hands so the table stays full for the next trick.
    this.hand.push(...this.draw(this.handSize - this.hand.length));
    for (const rival of this.rivals) rival.hand.push(...this.draw(8 - rival.hand.length));

    if (this.debt > 120) return this.finish(false, 'Debt over $120 — the bank takes the keys.');
    if (this.trick >= this.tricksPerNight) this.endNight();
    return this.lastTrick;
  }

  // Every card still in your hand ages; a ticket hitting zero expires into
  // debt (unless a shield absorbs it) and the object is hauled away.
  ageHand() {
    const kept = [];
    for (const card of this.hand) {
      card.ticketLeft--;
      if (card.ticketLeft > 0) { kept.push(card); continue; }
      if (this.shields > 0) {
        this.shields--;
        card.ticketLeft = 2;
        kept.push(card);
        this.log.unshift(`Shield saved the ${card.name} from expiry.`);
        continue;
      }
      const cost = Math.max(1, Math.ceil(card.value / 3) - (this.upgrades.has('ledger') ? 2 : 0));
      this.debt += cost;
      this.stats.expired++;
      this.log.unshift(`Ticket expired: ${card.name} hauled away, +$${cost} debt.`);
    }
    this.hand = kept;
  }

  applyEffect(effect) {
    if (!effect) return;
    switch (effect.kind) {
      case 'cash': this.cash += effect.n; break;
      case 'debt': this.debt = Math.max(0, this.debt - effect.n); break;
      case 'shield': this.shields += effect.n; break;
      case 'peek': this.peeked = this.deck.slice(-effect.n).map((c) => c.name); break;
      case 'swap': {
        // Trade your most expensive hand card for fresh stock.
        if (this.hand.length) {
          const worst = [...this.hand].sort((a, b) => b.value - a.value)[0];
          this.hand.splice(this.hand.indexOf(worst), 1);
          this.hand.push(...this.draw(1));
        }
        break;
      }
      case 'double': this.doubleNext = effect.n; break;
    }
    this.log.unshift(`Ticket effect: ${effect.label}.`);
  }

  endNight() {
    if (this.upgrades.has('deed')) this.cash += 25;
    const cleared = this.cash >= this.night.target;
    if (cleared) this.stats.nightsCleared++;
    this.log.unshift(cleared
      ? `Night ${this.night.n} cleared: $${this.cash} against a $${this.night.target} target.`
      : `Night ${this.night.n} short: $${this.cash} against a $${this.night.target} target.`);
    if (this.nightIndex >= NIGHTS.length - 1) {
      const win = this.cash >= this.night.target && this.debt <= 120;
      return this.finish(win, win ? 'You bought the building. Pawn Royalty.' : 'The last night ends short of the deed.');
    }
    this.screen = 'shop';
  }

  buyUpgrade(id) {
    const up = UPGRADES.find((u) => u.id === id);
    if (!up || this.upgrades.has(id) || this.cash < up.cost) return false;
    this.cash -= up.cost;
    this.upgrades.add(id);
    this.log.unshift(`Vault upgrade bought: ${up.label}.`);
    return true;
  }

  nextNight() {
    this.startNight(this.nightIndex + 1);
    this.screen = 'table';
  }

  finish(won, reason) {
    this.won = won;
    this.endReason = reason;
    this.screen = 'end';
    return this.lastTrick;
  }

  restart(seed = 20261218) {
    Object.assign(this, new PawnShop(seed));
    this.screen = 'table';
  }
}
