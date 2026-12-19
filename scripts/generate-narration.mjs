// Optional macOS build tool; generated files ship with the app.
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, rmSync, renameSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { narrationClips } from '../src/narration-clips.js';
const output = fileURLToPath(new URL('../public/audio/he/', import.meta.url));
const temp = mkdtempSync(join(tmpdir(), 'letter-quest-audio-'));
mkdirSync(output, { recursive: true });
function run(command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8', timeout: 30000 });
  if (result.error || result.status !== 0) throw new Error(result.error?.message || result.stderr || `${command} failed`);
}
const clipIndex = process.argv.indexOf('--clip');
const clipId = clipIndex >= 0 ? process.argv[clipIndex + 1] : null;
if (clipIndex >= 0 && !narrationClips.some(clip=>clip.id===clipId)) throw new Error('Unknown audio clip ID');
try {
  for (const clip of narrationClips.filter(clip => (!clipId || clip.id === clipId) && (!process.argv.includes('--only-garden') || clip.id.includes('garden-')) && (!process.argv.includes('--only-feedback') || clip.id.startsWith('word-feedback-')) && (!process.argv.includes('--only-math') || clip.id.startsWith('math-')) && (!process.argv.includes('--only-word-guidance') || clip.id.startsWith('word-order-') || (clip.id.startsWith('word-') && clip.id.endsWith('-intro')) || clip.id === 'build-hint'))) {
    if (process.argv.includes('--missing-only') && existsSync(join(output, `${clip.id}.m4a`))) continue;
    const text = join(temp, `${clip.id}.txt`);
    const audio = join(temp, `${clip.id}.aiff`);
    writeFileSync(text, clip.speechText || clip.text);
    run('/usr/bin/say', ['-v', 'Carmit (Hebrew (Israel))', '-r', '155', '-f', text, '-o', audio]);
    const encoded = join(temp, `${clip.id}.m4a`);
    run('/usr/bin/afconvert', ['-f', 'm4af', '-d', 'aac@44100', '-c', '1', '-b', '64000', audio, encoded]);
    renameSync(encoded, join(output, `${clip.id}.m4a`));
    console.log(`Generated Hebrew audio: ${clip.id}`);
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}
