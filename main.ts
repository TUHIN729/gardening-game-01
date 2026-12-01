// Skyroot Garden — make.fun best-gardening-game-20261201-2200 entry program.
// Node 22, standard library only. Copies game/ and screenshots/ from beside this
// file to /output (MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with the vendored make.fun library. It never deletes the
// output directory itself, only its contents, since the grader mounts it root-owned.
// Before writing the dossier it pre-flights the two things the gate checks first:
// game/index.html exists and screenshots/ holds 3 or 4 images under the size cap.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Clear only the contents of the output directory, never the directory itself.
mkdirSync(out, { recursive: true });
for (const name of readdirSync(out)) rmSync(join(out, name), { recursive: true, force: true });

// Pre-flight: the entry is not worth handing in without a playable page and
// its screenshots, so fail loudly here instead of letting buildDossier guess.
const indexPath = join(here, 'game', 'index.html');
if (!existsSync(indexPath)) {
  console.error('main.ts: game/index.html is missing — nothing to hand in.');
  process.exitCode = 1;
} else if (statSync(indexPath).size > INDEX_HTML_MAX_BYTES) {
  console.error(`main.ts: game/index.html is over ${INDEX_HTML_MAX_BYTES} bytes.`);
  process.exitCode = 1;
}
const shotNames = existsSync(join(here, 'screenshots'))
  ? readdirSync(join(here, 'screenshots')).filter((n) => !n.startsWith('.')).sort()
  : [];
if (shotNames.length < 3 || shotNames.length > DOSSIER_MAX_IMAGES) {
  console.error(`main.ts: screenshots/ holds ${shotNames.length} images (need 3 or 4).`);
  process.exitCode = 1;
}
for (const name of shotNames) {
  if (statSync(join(here, 'screenshots', name)).size > DOSSIER_MAX_BYTES) {
    console.error(`main.ts: screenshots/${name} is over ${DOSSIER_MAX_BYTES} bytes.`);
    process.exitCode = 1;
  }
}
if (process.exitCode) process.exit(process.exitCode);

cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps: only text_max_bytes shapes the bytes; the others refuse an
// entry the scorer would refuse (more than 4 screenshots or one over 256 KiB; more
// than 993 files in game/ or 48 MiB of game files, in all, or a path under game/
// over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
if (!process.exitCode) {
  const dossierBytes = statSync(join(out, 'dossier.json')).size;
  console.log(`main.ts: wrote ${out}/dossier.json (${dossierBytes} bytes), game/ + ${shotNames.length} screenshots.`);
}
