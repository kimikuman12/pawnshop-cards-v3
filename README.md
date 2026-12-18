# PAWN SHOP v3 — Lowest Card Wins the Pot: 240 Pawned-Object Cards, 48 Customers, 24 Nights, 36 Ticket Effects
[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/kimikuman12/pawnshop-cards-v3/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/kimikuman12/pawnshop-cards-v3/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Every card is a pawned object with a ticket — a Gold Chalice, a Tin Harmonica, a Brass
Telescope. The shop buys cheap, so the inverting rule is: **the lowest card wins every
trick** and takes the whole pot. Cards still in your hand age each trick, and when a
ticket runs out unredeemed it expires into debt. Survive 24 shop nights against 48
customers, spend winnings on vault upgrades, climb from Counter Clerk to Pawn Royalty,
and buy the building — or let debt over $120 close the shop.

v3 iterates the same system with a staging fix: every card sits fully inside the frame
with no clipped edges or overlapping text, each object is drawn as its own icon
(chalice, harmonica, guitar, saxophone, wrench, camera, snow globe, locket, helmet,
coin, ladder, chess set, …) instead of a letter token, and the winner banner always
names the owner of the lowest card in the trick.

- 240 distinct pawned-object cards (60 objects × tin/brass/silver/gold), four suits
  (Tools, Jewels, Music, Curios), each with condition, era and one of 36 ticket effects
  (cash, debt relief, peeks, swaps, expiry shields, double pots).
- 48 named customers with playing traits (Hoarder, Dumper, Gambler, Appraiser, …).
- 24 named shop nights with rising cash targets and sharper rivals, 6 vault upgrades,
  a rank ladder, and win/loss screens.

## Play

Serve `game/` with any static file server and open `index.html` in a desktop browser
(fully offline, no network requests):

    python3 -m http.server --directory game 8080
    # then open http://localhost:8080

Click a card (or press 1–8) to play it into the trick; lowest value takes the pot.
`V` views the vault, `SPACE` advances screens and opens the next night.

## Hand in

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

copies `game/` and `screenshots/` to the output directory and writes `dossier.json`
there with the vendored make.fun library.

## License

MIT — see `LICENSE`.
