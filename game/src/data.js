// PAWN SHOP v3 — data: 240 pawned-object cards, 48 customers, 24 nights,
// 36 ticket effects, vault upgrades and the rank ladder. Pure data + builders;
// the engine (engine.js) owns the rules, render.js owns the painting.

export const MATERIALS = [
  { id: 'tin',    label: 'Tin',    base: 1,  color: '#8fa3ad', dark: '#5d707a', glow: '#d7e3e8' },
  { id: 'brass',  label: 'Brass',  base: 3,  color: '#c9973f', dark: '#8a6420', glow: '#f2ddae' },
  { id: 'silver', label: 'Silver', base: 6,  color: '#b9c4cc', dark: '#7e8b94', glow: '#eef3f6' },
  { id: 'gold',   label: 'Gold',   base: 10, color: '#e3b62e', dark: '#9c7a12', glow: '#fbe9a8' },
];

export const SUITS = [
  { id: 'tools',  label: 'Tools',  color: '#1f7a6d', soft: '#cdeee6' },
  { id: 'jewels', label: 'Jewels', color: '#a8326e', soft: '#f7d7e8' },
  { id: 'music',  label: 'Music',  color: '#31559e', soft: '#d3e0f7' },
  { id: 'curios', label: 'Curios', color: '#b45a1b', soft: '#fbe3cd' },
];

// 60 pawned objects, 15 per suit. `icon` names the drawn silhouette in
// render.js — every object family gets its own shape, never a letter token.
export const OBJECTS = [
  // Tools
  ['Wrench', 'tools', 'wrench'], ['Hammer', 'tools', 'hammer'], ['Ladder', 'tools', 'ladder'],
  ['Hand Saw', 'tools', 'saw'], ['Drill', 'tools', 'drill'], ['Pliers', 'tools', 'pliers'],
  ['Spirit Level', 'tools', 'level'], ['Anvil', 'tools', 'anvil'], ['Toolbox', 'tools', 'toolbox'],
  ['Tape Measure', 'tools', 'tape'], ['Screwdriver', 'tools', 'screwdriver'], ['Chisel', 'tools', 'chisel'],
  ['Bench Vise', 'tools', 'vise'], ['Work Lamp', 'tools', 'lamp'], ['Padlock', 'tools', 'padlock'],
  // Jewels
  ['Chalice', 'jewels', 'chalice'], ['Locket', 'jewels', 'locket'], ['Crown', 'jewels', 'crown'],
  ['Ring', 'jewels', 'ring'], ['Necklace', 'jewels', 'necklace'], ['Brooch', 'jewels', 'brooch'],
  ['Tiara', 'jewels', 'tiara'], ['Earrings', 'jewels', 'earrings'], ['Bracelet', 'jewels', 'bracelet'],
  ['Pendant', 'jewels', 'pendant'], ['Coin', 'jewels', 'coin'], ['Cut Gem', 'jewels', 'gem'],
  ['Wristwatch', 'jewels', 'watch'], ['Cufflinks', 'jewels', 'cufflinks'], ['Scepter', 'jewels', 'scepter'],
  // Music
  ['Harmonica', 'music', 'harmonica'], ['Guitar', 'music', 'guitar'], ['Saxophone', 'music', 'saxophone'],
  ['Trumpet', 'music', 'trumpet'], ['Violin', 'music', 'violin'], ['Banjo', 'music', 'banjo'],
  ['Accordion', 'music', 'accordion'], ['Clarinet', 'music', 'clarinet'], ['Drum', 'music', 'drum'],
  ['Grand Piano', 'music', 'piano'], ['Flute', 'music', 'flute'], ['Cello', 'music', 'cello'],
  ['Mandolin', 'music', 'mandolin'], ['Trombone', 'music', 'trombone'], ['Record Player', 'music', 'record'],
  // Curios
  ['Camera', 'curios', 'camera'], ['Snow Globe', 'curios', 'snowglobe'], ['Helmet', 'curios', 'helmet'],
  ['Chess Set', 'curios', 'chess'], ['Telescope', 'curios', 'telescope'], ['Typewriter', 'curios', 'typewriter'],
  ['Globe', 'curios', 'globe'], ['Hourglass', 'curios', 'hourglass'], ['Compass', 'curios', 'compass'],
  ['Music Box', 'curios', 'musicbox'], ['Teapot', 'curios', 'teapot'], ['Bicycle', 'curios', 'bicycle'],
  ['Crystal Ball', 'curios', 'crystal'], ['Abacus', 'curios', 'abacus'], ['Kite', 'curios', 'kite'],
];

export const CONDITIONS = ['Mint', 'Polished', 'Scuffed', 'Dented', 'Tarnished', 'Restored'];
export const ERAS = ['1890s', '1920s', '1950s', '1970s', '1990s', 'Last Week'];

// 36 ticket effects. `kind` is what the engine applies when the card wins a
// trick (or, for shields, when a ticket would expire); `n` is the magnitude.
export const EFFECTS = [
  ['Quick Sale', 'cash', 4], ['Estate Lot', 'cash', 7], ['Collector Bid', 'cash', 10],
  ['Tip Jar', 'cash', 3], ['Window Display', 'cash', 6], ['Auction Fever', 'cash', 12],
  ['Debt Forgiven', 'debt', 5], ['Rent Covered', 'debt', 8], ['Ledger Wiped', 'debt', 12],
  ['Friendly Banker', 'debt', 6], ['Tax Refund', 'debt', 9], ['Old Favour', 'debt', 4],
  ['Expiry Shield', 'shield', 1], ['Grace Period', 'shield', 1], ['Ticket Renewed', 'shield', 2],
  ['Storage Waiver', 'shield', 1], ['Paperwork Lost', 'shield', 2], ['Clerk Mercy', 'shield', 1],
  ['Peek the Shelf', 'peek', 1], ['Appraiser Eye', 'peek', 2], ['Insider Tip', 'peek', 1],
  ['Back Room Look', 'peek', 2], ['Price Guide', 'peek', 1], ['X-Ray Case', 'peek', 3],
  ['Swap Meet', 'swap', 1], ['Trade-In', 'swap', 1], ['Counter Swap', 'swap', 2],
  ['Fresh Stock', 'swap', 1], ['Dealer Trade', 'swap', 2], ['Shelf Shuffle', 'swap', 1],
  ['Double Pot', 'double', 2], ['Side Bet', 'double', 2], ['Crowd Gathers', 'double', 2],
  ['Jackpot Ticket', 'double', 3], ['High Roller', 'double', 2], ['Neon Sign', 'double', 2],
].map(([label, kind, n], i) => ({ id: i, label, kind, n }));

export const TRAITS = [
  'Hoarder', 'Dumper', 'Gambler', 'Appraiser', 'Sentimental', 'Shark',
  'Collector', 'Desperate', 'Show-off', 'Patience', 'Bluffer', 'Regular',
];

const FIRST = ['Marta', 'Otto', 'Priya', 'Silas', 'June', 'Amos', 'Rosa', 'Felix',
  'Ingrid', 'Hugo', 'Nadia', 'Cecil', 'Pearl', 'Ruben', 'Tessa', 'Alonzo',
  'Mabel', 'Dmitri', 'Clara', 'Emmett', 'Sofia', 'Walter', 'Ines', 'Barney'];
const LAST = ['Vane', 'Kowalski', 'Marsh', 'Okafor', 'Lindqvist', 'Reyes',
  'Thatcher', 'Novak', 'Ibarra', 'Frost', 'Delacroix', 'Moss'];

// 48 named customers: 24 first names x 2 surname strides, each with a trait,
// a starting purse and a haggling temper the engine uses when they pick cards.
export const CUSTOMERS = Array.from({ length: 48 }, (_, i) => ({
  id: i,
  name: `${FIRST[i % 24]} ${LAST[(i * 5 + Math.floor(i / 24) * 7) % 12]}`,
  trait: TRAITS[i % TRAITS.length],
  purse: 40 + ((i * 37) % 90),
  temper: (i * 13) % 5,
}));

export const NIGHTS = [
  'First Bell', 'Rainy Tuesday', 'Payday Rush', 'Estate Clearance', 'Broken Neon',
  'The Quiet Hour', 'Collector Visit', 'Rent Due', 'Fog Over Market St', 'Auction Eve',
  'Pawnbroker Convention', 'The Long Queue', 'Blackout Night', 'Heirloom Day',
  'Rival Shop Opens', 'Tax Man Cometh', 'Festival Crowd', 'The Appraiser',
  'Midnight Inventory', 'Storm Damage Sale', 'Celebrity Pawn', 'The Vault Audit',
  'Last Loan Standing', 'Buy the Building',
].map((label, i) => ({
  n: i + 1,
  label,
  target: 60 + i * 22,
  ante: 2 + Math.floor(i / 3),
  sharpness: Math.min(0.9, 0.25 + i * 0.03),
}));

export const UPGRADES = [
  { id: 'case',    label: 'Glass Case',    cost: 30, blurb: '+$2 every pot you win' },
  { id: 'ledger',  label: 'Second Ledger', cost: 40, blurb: 'Expired tickets cost $2 less debt' },
  { id: 'neon',    label: 'Neon Sign',     cost: 50, blurb: 'Customers ante +$1 each trick' },
  { id: 'vault',   label: 'Bigger Vault',  cost: 60, blurb: 'Hand holds 9 cards' },
  { id: 'safe',    label: 'Iron Safe',     cost: 70, blurb: 'Start each night with 1 shield' },
  { id: 'deed',    label: 'Shop Deed',     cost: 90, blurb: '+$25 at each night end' },
];

export const RANKS = [
  'Counter Clerk', 'Ticket Writer', 'Shelf Keeper', 'Appraiser', 'Vault Warden',
  'Shop Owner', 'Pawn Baron', 'Pawn Royalty',
];

export function rankFor(cash) {
  const i = Math.min(RANKS.length - 1, Math.max(0, Math.floor(cash / 160)));
  return { title: RANKS[i], index: i };
}

// The full 240-card deck: 60 objects x 4 materials. Value is the shelf price
// the shop paid — cheap wins, so tin usually beats gold. Each card carries a
// ticket timer (tricks until expiry), condition, era and one ticket effect.
export function buildDeck() {
  const deck = [];
  OBJECTS.forEach(([object, suit, icon], oi) => {
    MATERIALS.forEach((mat, mi) => {
      const id = oi * 4 + mi;
      deck.push({
        id,
        name: `${mat.label} ${object}`,
        object,
        suit,
        icon,
        material: mat.id,
        value: mat.base + (oi % 5),
        ticket: 4 + ((oi + mi * 2) % 6),
        condition: CONDITIONS[(oi + mi) % CONDITIONS.length],
        era: ERAS[(oi * 2 + mi) % ERAS.length],
        effect: EFFECTS[(oi * 3 + mi * 7) % EFFECTS.length],
      });
    });
  });
  return deck; // exactly 240
}

export const suitOf = (card) => SUITS.find((s) => s.id === card.suit);
export const materialOf = (card) => MATERIALS.find((m) => m.id === card.material);
