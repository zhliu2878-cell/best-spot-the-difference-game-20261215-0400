// Twin Pictures hand-in: copy game/ and screenshots/ to the output
// folder and write the dossier the judges read.
import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function clearContents(dir: string): void {
  // The output folder itself may be a mount point: empty it, never remove it.
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}
function makeReadable(dir: string): void {
  // Never chmod dir itself: the output folder is a root-owned mount
  // point in the grader, so chmod on it fails with EPERM. Only the
  // entries inside it (which this program created) get chmodded.
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      chmodSync(path, 0o755);
      makeReadable(path);
    } else chmodSync(path, 0o644);
  }
}

clearContents(outDir);
for (const part of ['game', 'screenshots']) {
  const source = join(here, part);
  if (!existsSync(source)) throw new Error('missing ' + part + '/ beside main.ts');
  cpSync(source, join(outDir, part), { recursive: true });
}
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
makeReadable(outDir);
console.log('Twin Pictures: game, screenshots and dossier.json (' + dossier.length + ' bytes) written to ' + outDir);
