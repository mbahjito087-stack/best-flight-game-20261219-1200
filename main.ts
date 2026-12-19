// Dusk Courier: Volcano Isles — hand-in program (Node 22, stdlib only).
//
// The playable game lives in game/ beside this file: one static index.html
// with inline canvas code, no library and no network request, so a desktop
// browser can open it offline. This program's only job is packaging: copy
// game/ and screenshots/ into the output folder (/output in the grader, or
// MAKEFUN_OUTPUT_DIR when run locally) and write dossier.json there using
// the vendored make.fun helper, which summarises the entry for the judge.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally: python3 -m http.server -d game 8080  →  http://localhost:8080

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Mirror the two payload folders across, creating the destination first so a
// fresh /output works exactly like a fresh local folder.
mkdirSync(outDir, { recursive: true });
cpSync(join(rootDir, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(rootDir, 'screenshots'))) {
  cpSync(join(rootDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// The caps the scorer itself applies. text_max_bytes shapes how much source
// text the dossier carries; the rest mirror refusals the scorer would make
// anyway (at most 4 screenshots of 256 KiB, game/ file-count and size caps),
// so an entry that would be refused fails here first, where it can be read.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`dossier.json written to ${join(outDir, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier reports only the first problem it meets; expand that into a
  // readable list of everything over a cap so one local run fixes it all.
  console.error(describeRefusals(outDir, caps, err));
  process.exitCode = 1;
}

// ---- refusal reporting -----------------------------------------------------

import { lstatSync, readdirSync, readSync, openSync, closeSync } from 'node:fs';
import { INDEX_HTML_MAX_BYTES } from './vendor/makefun-game.ts';

/**
 * Turn buildDossier's first-refusal error into a full checklist: walk game/
 * counting entries and bytes, then inspect screenshots/ the same way the
 * dossier reader does (plain files, name order, PNG/JPEG magic bytes).
 */
function describeRefusals(dir: string, caps: DossierCaps, first: Error): string {
  const problems: string[] = [];
  const fmt = (n: number) => n.toLocaleString('en-US');
  const isDir = (p: string) => {
    try { return lstatSync(p).isDirectory(); } catch { return false; }
  };

  const gameDir = join(dir, 'game');
  if (!isDir(gameDir)) {
    problems.push('dossier: game/ is missing (it holds index.html and every file the game loads)');
  } else {
    let entries = 0;
    let totalBytes = 0;
    let indexBytes: number | undefined;
    const stack = [''];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      let listing;
      try {
        listing = readdirSync(rel === '' ? gameDir : join(gameDir, rel), { withFileTypes: true });
      } catch {
        problems.push(`dossier: game/${rel} cannot be read`);
        continue;
      }
      for (const e of listing) {
        const path = rel === '' ? e.name : `${rel}/${e.name}`;
        entries++;
        if (Buffer.byteLength(path) > (caps.game_path_max_bytes ?? 1000)) {
          problems.push(`dossier cap: game/${path} path is ${fmt(Buffer.byteLength(path))} bytes (max ${fmt(caps.game_path_max_bytes ?? 1000)})`);
        }
        const st = lstatSync(join(gameDir, path));
        if (st.isDirectory()) stack.push(path);
        else if (st.isFile()) {
          totalBytes += st.size;
          if (path === 'index.html') indexBytes = st.size;
        } else {
          problems.push(`dossier: game/${path} is a link or special file (plain files only)`);
        }
      }
    }
    if (entries > (caps.game_max_files ?? Infinity)) {
      problems.push(`dossier cap: game/ has ${fmt(entries)} entries (max ${fmt(caps.game_max_files!)})`);
    }
    if (totalBytes > (caps.game_max_bytes ?? Infinity)) {
      problems.push(`dossier cap: game/ files total ${fmt(totalBytes)} bytes (max ${fmt(caps.game_max_bytes!)})`);
    }
    if (indexBytes === undefined) problems.push('dossier: game/index.html is missing');
    else if (indexBytes > INDEX_HTML_MAX_BYTES) {
      problems.push(`dossier cap: game/index.html is ${fmt(indexBytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
    }
  }

  const shotsDir = join(dir, 'screenshots');
  if (!isDir(shotsDir)) {
    problems.push('dossier: screenshots/ is missing (3 or 4 PNG/JPEG renders, first by name is the cover)');
  } else {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    const maxShots = caps.screenshots?.max ?? 4;
    const maxShotBytes = caps.screenshots?.max_bytes ?? 262144;
    if (shots.length === 0) problems.push('dossier: screenshots/ holds no image');
    if (shots.length > maxShots) problems.push(`dossier cap: screenshots/ has ${shots.length} files (max ${maxShots}): ${shots.join(', ')}`);
    for (const name of shots) {
      const path = join(shotsDir, name);
      const size = lstatSync(path).size;
      if (size > maxShotBytes) problems.push(`dossier cap: screenshots/${name} is ${fmt(size)} bytes (max ${fmt(maxShotBytes)})`);
      const head = Buffer.alloc(8);
      const fd = openSync(path, 'r');
      try { readSync(fd, head, 0, 8, 0); } finally { closeSync(fd); }
      const isPng = head.equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
      const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!isPng && !isJpeg) problems.push(`dossier: screenshots/${name} is neither PNG nor JPEG`);
    }
  }

  if (problems.length === 0) return `main.ts: no dossier.json written: ${first.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${problems.length} reason${problems.length === 1 ? '' : 's'}):`,
    ...problems.map((p) => `  ${p}`),
    `(buildDossier stopped at the first it met: ${first.message})`,
  ].join('\n');
}
