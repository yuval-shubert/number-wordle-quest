// Check the actual production output as a GitHub Pages project site would serve it.
// Run after `npm run build:pages`; no browser or local speech model is needed.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { readFileSync, statSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { narrationClips } from '../src/narration-clips.js';
import { voices } from '../src/voices.js';
import { createHebrewNarrator } from '../src/narration.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = resolve(root, 'dist');
const base = '/number-wordle-quest/';
const html = readFileSync(resolve(dist, 'index.html'), 'utf8');
assert.ok(!html.includes('%BASE_URL%'), 'Unresolved HTML base URL');
const assetUrls = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
  .map(match => match[1]).filter(url => !/^https?:\/\//.test(url));
assert.ok(assetUrls.length >= 4, 'Expected the game bundle, manifest, and icons');
assert.ok(assetUrls.every(url => url.startsWith(base)), 'Build with npm run build:pages first: assets must use the repository path');

const manifest = JSON.parse(readFileSync(resolve(dist, 'manifest.webmanifest'), 'utf8'));
const manifestUrl = new URL(`${base}manifest.webmanifest`, 'https://example.github.io');
assert.equal(new URL(manifest.start_url, manifestUrl).pathname, base, 'Home Screen app must open the game');
assert.equal(new URL(manifest.scope, manifestUrl).pathname, base, 'App scope must stay inside its repository');
assert.equal(manifest.id, undefined, 'App identity should inherit the repository-scoped start URL');
const iconUrls = manifest.icons.map(icon => new URL(icon.src, manifestUrl).pathname);
assert.ok(iconUrls.every(url => url.startsWith(base)), 'Manifest icons must remain inside the repository');

let recordings = 0;
for (const voice of voices) for (const clip of narrationClips) {
  const folder = voice.id === 'carmit' ? '' : `${voice.id}/`;
  const path = `audio/he/${folder}${clip.id}.m4a`;
  const source = readFileSync(resolve(root, 'public', path));
  const published = readFileSync(resolve(dist, path));
  assert.ok(published.equals(source), `Recording changed or is missing: ${path}`);
  recordings++;
}

const mime = path => path.endsWith('.js') ? 'text/javascript'
  : path.endsWith('.css') ? 'text/css'
  : path.endsWith('.webmanifest') ? 'application/manifest+json'
  : path.endsWith('.m4a') ? 'audio/mp4'
  : path.endsWith('.png') ? 'image/png'
  : path.endsWith('.svg') ? 'image/svg+xml' : 'text/html';
const server = createServer((request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  if (!pathname.startsWith(base)) { response.writeHead(404).end(); return; }
  const file = resolve(dist, decodeURIComponent(pathname.slice(base.length)) || 'index.html');
  if (!file.startsWith(`${dist}${sep}`)) { response.writeHead(404).end(); return; }
  try {
    if (!statSync(file).isFile()) throw new Error('Not a file');
    response.writeHead(200, { 'Content-Type': mime(file) });
    response.end(readFileSync(file));
  } catch { response.writeHead(404).end(); }
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const origin = `http://127.0.0.1:${server.address().port}`;
try {
  for (const path of [base, ...assetUrls, ...iconUrls]) {
    const response = await fetch(`${origin}${path}`);
    assert.equal(response.status, 200, path);
    assert.ok((await response.arrayBuffer()).byteLength > 0, path);
  }
  const sampleClips = [narrationClips[0], narrationClips.find(clip => clip.id.includes('garden-'))];
  for (const voice of voices) for (const clip of sampleClips) {
    const audio = { src: '', currentTime: 0, pause() {}, play: async () => {} };
    const narrator = createHebrewNarrator(audio, base);
    assert.equal(await narrator.speak(clip.text, voice.id), 'spoken');
    const response = await fetch(`${origin}${audio.src}`);
    assert.equal(response.status, 200, audio.src);
    assert.equal(response.headers.get('content-type'), 'audio/mp4');
    assert.equal(Buffer.from(await response.arrayBuffer()).toString('ascii', 4, 8), 'ftyp');
  }
  assert.equal((await fetch(`${origin}/audio/he/noa/${sampleClips[0].id}.m4a`)).status, 404);
  console.log(`Pages checks passed: repository URLs, Home Screen manifest, icons, and ${recordings} unchanged recordings across all ${voices.length} voices.`);
} finally {
  await new Promise(resolve => { server.close(resolve); server.closeAllConnections(); });
}
