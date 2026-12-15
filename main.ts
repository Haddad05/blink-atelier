// Blink Atelier — hand-in program (Node 22+, standard library only).
//
// The game is the static site in game/ beside this file: index.html plus ES
// modules, no build step, no library, no network request, so a desktop
// browser can play it offline straight from disk or any static host. This
// program copies game/ and screenshots/ into the output directory (the
// grader's /output, or MAKEFUN_OUTPUT_DIR when running locally) and writes
// dossier.json there with the vendored make.fun library — the summary the
// judge reads, screenshots first, cover first.
//
//   node serve.ts                                  play it locally
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   build the dossier

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The same ceilings the scorer enforces: at most 4 screenshots of 256 KiB,
// a game tree that stays small enough to outline, and a dossier text budget.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`dossier.json written to ${join(out, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at the first refusal; walk the output ourselves and
  // name every problem at once, so one local run fixes the whole list.
  console.error(`main.ts: no dossier.json written — ${err.message}`);
  for (const problem of explainRefusals(out, caps)) console.error(`  ${problem}`);
  process.exitCode = 1;
}

function explainRefusals(dir: string, caps: DossierCaps): string[] {
  const problems: string[] = [];
  const gameDir = join(dir, 'game');
  if (!existsSync(join(gameDir, 'index.html'))) problems.push('game/index.html is missing');
  let entries = 0;
  let bytes = 0;
  const walk = (rel: string) => {
    for (const e of readdirSync(join(gameDir, rel), { withFileTypes: true })) {
      const path = rel === '' ? e.name : `${rel}/${e.name}`;
      entries += 1;
      if (Buffer.byteLength(path) > (caps.game_path_max_bytes ?? 1000)) {
        problems.push(`game/${path} has an over-long path`);
      }
      if (e.isDirectory()) walk(path);
      else if (e.isFile()) bytes += lstatSync(join(gameDir, path)).size;
      else problems.push(`game/${path} is not a plain file`);
    }
  };
  if (existsSync(gameDir)) walk('');
  if (entries > (caps.game_max_files ?? 993)) problems.push(`game/ holds ${entries} entries (cap ${caps.game_max_files})`);
  if (bytes > (caps.game_max_bytes ?? 50331648)) problems.push(`game/ weighs ${bytes} bytes (cap ${caps.game_max_bytes})`);

  const shotsDir = join(dir, 'screenshots');
  const shots = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter(n => !n.startsWith('.')).sort()
    : [];
  if (shots.length === 0) problems.push('screenshots/ holds no image — the first by name is the cover');
  if (shots.length > (caps.screenshots?.max ?? 4)) problems.push(`screenshots/ holds ${shots.length} files (cap ${caps.screenshots?.max})`);
  for (const name of shots) {
    const size = lstatSync(join(shotsDir, name)).size;
    if (size > (caps.screenshots?.max_bytes ?? 262144)) {
      problems.push(`screenshots/${name} is ${size} bytes (cap ${caps.screenshots?.max_bytes})`);
    }
    if (!/\.(jpe?g|png)$/i.test(name)) problems.push(`screenshots/${name} is not a PNG or JPEG`);
  }
  return problems;
}
