// PAWN SHOP v3 — hand-in program (Node 22, standard library only).
// Copies this entry's game/ and screenshots/ to MAKEFUN_OUTPUT_DIR (or /output
// in the grader) and writes dossier.json there with the vendored make.fun
// library. It never serves, never touches the network, and exits promptly.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Caps from the kit brief: at most 4 screenshots, each at most 256 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const shots = readdirSync(join(out, 'screenshots')).sort()
    .map((name) => `${name} (${statSync(join(out, 'screenshots', name)).size} bytes)`)
    .join(', ');
  console.log(`PAWN SHOP v3: wrote dossier.json (${dossier.length} bytes) to ${out}`);
  console.log(`PAWN SHOP v3: screenshots handed in: ${shots}`);
} catch (err) {
  console.error(`PAWN SHOP v3: no dossier.json written: ${(err as Error).message}`);
  process.exitCode = 1;
}
