// Gobble Dash — hand-in program, Node 22, standard library only.
//
// What it does: copies this repo's game/ and screenshots/ folders into
// the output directory, then writes /output/dossier.json — the summary
// the judge reads — via the vendored make.fun library, exactly as the
// kit's docs describe.
//
// To run it outside the grader, point MAKEFUN_OUTPUT_DIR at a scratch
// folder instead of /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy one folder from the repo into the output directory, creating the
// destination first. Screenshots are optional, so the caller checks that
// folder exists before asking for the copy.
function copyTree(source: string, destination: string): void {
  mkdirSync(destination, { recursive: true });
  cpSync(source, destination, { recursive: true });
}

mkdirSync(targetDir, { recursive: true });
copyTree(join(repoRoot, 'game'), join(targetDir, 'game'));
if (existsSync(join(repoRoot, 'screenshots'))) {
  copyTree(join(repoRoot, 'screenshots'), join(targetDir, 'screenshots'));
}

// The caps the scorer enforces, as the kit's reference gate lists them:
// dossier text at most 160 KiB; screenshots at most 4 files of 256 KiB
// each; game/ at most 993 files totalling 48 MiB, no path over 1000 bytes.
// The program rejects nothing on its own — it passes the same limits to
// buildDossier, so the dossier it writes is the one the gate rebuilds
// and compares byte for byte.
writeFileSync(
  join(targetDir, 'dossier.json'),
  buildDossier(targetDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
