// Lantern Duel: the hand-in (Node 22, standard library only). The game is
// this directory's game/ folder, plain static files a desktop browser loads
// offline, and this program hands it in: it copies game/ and screenshots/
// from beside this file to /output and writes /output/dossier.json, the
// summary the judge reads, with the vendored make.fun library.
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The grader runs this as user 65534 with the repository mounted read-only
// at /bot: every file there is mode 0444 and every directory 0555. A plain
// cpSync copies those modes onto the copies in /output, so this program
// copies file by file instead: readFileSync/writeFileSync makes fresh files
// with the caller's default modes, and mkdirSync creates writable
// directories, so nothing in /output is left read-only.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTreeFresh(srcDir: string, destDir: string): void {
  mkdirSync(destDir, { recursive: true });
  for (const entry of readdirSync(srcDir, { withFileTypes: true })) {
    const src = join(srcDir, entry.name);
    const dest = join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyTreeFresh(src, dest);
    } else if (entry.isFile()) {
      writeFileSync(dest, readFileSync(src));
    }
  }
}

mkdirSync(out, { recursive: true });
copyTreeFresh(join(here, 'game'), join(out, 'game'));
if (existsSync(join(here, 'screenshots'))) {
  copyTreeFresh(join(here, 'screenshots'), join(out, 'screenshots'));
}

const caps = {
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
