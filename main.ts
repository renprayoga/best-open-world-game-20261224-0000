// main.ts — hands the static game in game/ plus its screenshots to /output
// and writes dossier.json with the kit's buildDossier, byte-for-byte the same
// on every run: files are copied in sorted order with fixed contents, and
// nothing time- or machine-dependent is written.
import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = new URL('.', import.meta.url).pathname;
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyTreeSorted(src: string, dst: string): void {
  mkdirSync(dst, { recursive: true });
  for (const name of readdirSync(src).sort()) {
    cpSync(join(src, name), join(dst, name), { recursive: true });
  }
}

try {
  rmSync(join(outDir, 'game'), { recursive: true, force: true });
  rmSync(join(outDir, 'screenshots'), { recursive: true, force: true });
  copyTreeSorted(join(here, 'game'), join(outDir, 'game'));
  copyTreeSorted(join(here, 'screenshots'), join(outDir, 'screenshots'));
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log('Kitewarden of the Hundred Fields: game/, screenshots/ and dossier.json written to ' + outDir);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('dossier gate failed: ' + err.message);
    process.exit(1);
  }
  throw err;
}
