// Ember Clash — the hand-in program for the make.fun two-player fighting game.
// Node 22, standard library only: it copies game/ and screenshots/ from beside
// this file into /output (or MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with buildDossier from the kit's vendored library, so the
// dossier the judge reads is byte for byte what the scorer rebuilds from the files.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function countFiles(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    total += entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1;
  }
  return total;
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// A hand-in with no screenshots is a broken entry: fail loudly instead of
// writing a dossier the gate would refuse.
const shotCount = readdirSync(join(out, 'screenshots')).filter((name) => !name.startsWith('.')).length;
if (shotCount < 3) throw new Error(`Ember Clash: only ${shotCount} screenshot(s) in screenshots/, need 3 or 4`);

// The scorer's own caps (from the competition's gate): only text_max_bytes shapes
// the bytes; the others refuse an entry the scorer would refuse — more than 4
// screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game
// files in all, or a path under game/ over 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const dossier = buildDossier(out, caps);
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`Ember Clash: wrote ${countFiles(join(out, 'game'))} game files, ${shotCount} screenshots, dossier ${statSync(join(out, 'dossier.json')).size} bytes to ${out}`);
