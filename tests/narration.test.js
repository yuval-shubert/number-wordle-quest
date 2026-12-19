import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHebrewNarrator } from '../src/narration.js';
import { narrationClips } from '../src/narration-clips.js';
import { voices, defaultVoice, readVoicePreferences } from '../src/voices.js';
function setup(play = () => Promise.resolve()) {
  const audio = { src: '', currentTime: 0, volume: 1, pause() {}, play };
  return { audio, narrator: createHebrewNarrator(audio) };
}
test('every prompt in every selectable voice has a bundled M4A file', () => {
  for (const voice of voices) for (const clip of narrationClips) {
    const folder = voice.id === 'carmit' ? '' : `${voice.id}/`;
    const file = readFileSync(new URL(`../public/audio/he/${folder}${clip.id}.m4a`, import.meta.url));
    assert.ok(file.length > 1000, `${voice.id}/${clip.id}`);
    assert.equal(file.toString('ascii', 4, 8), 'ftyp');
  }
});
test('all prompts use the explicitly selected voice, including the original voice', async () => {
  const { audio, narrator } = setup();
  for (const voice of voices) for (const clip of narrationClips) {
    const folder = voice.id === 'carmit' ? '' : `${voice.id}/`;
    assert.equal(await narrator.speak(clip.text, voice.id), 'spoken');
    assert.equal(audio.src, `/audio/he/${folder}${clip.id}.m4a?v=garden-1`);
  }
});
test('all voices load from the GitHub Pages repository path', async () => {
  const audio = { src: '', currentTime: 0, volume: 1, pause() {}, play: async () => {} };
  const narrator = createHebrewNarrator(audio, '/number-wordle-quest/');
  for (const voice of voices) for (const clip of narrationClips) {
    const folder = voice.id === 'carmit' ? '' : `${voice.id}/`;
    assert.equal(await narrator.speak(clip.text, voice.id), 'spoken');
    assert.equal(audio.src, `/number-wordle-quest/audio/he/${folder}${clip.id}.m4a?v=garden-1`);
  }
});
test('deployment paths work with or without a trailing slash', async () => {
  const audio = { src: '', currentTime: 0, volume: 1, pause() {}, play: async () => {} };
  const narrator = createHebrewNarrator(audio, '/number-wordle-quest');
  await narrator.speak(narrationClips[0].text);
  assert.equal(audio.src, `/number-wordle-quest/audio/he/noa/${narrationClips[0].id}.m4a?v=garden-1`);
});
test('new games default to Noa and invalid voices cannot play arbitrary paths', async () => {
  const { audio, narrator } = setup();
  await narrator.speak(narrationClips[0].text);
  assert.equal(audio.src, `/audio/he/${defaultVoice}/${narrationClips[0].id}.m4a?v=garden-1`);
  assert.equal(await narrator.speak(narrationClips[0].text, '../english'), 'unavailable');
});
test('each child retains their voice choice after a reload', () => {
  const storage = { getItem: () => JSON.stringify(['maya', 'shira']) };
  assert.deepEqual(readVoicePreferences(storage), ['maya', 'shira']);
});
test('unavailable storage and outdated voice choices recover safely', () => {
  assert.deepEqual(readVoicePreferences({ getItem() { throw new Error('Blocked'); } }), [defaultVoice, defaultVoice]);
  assert.deepEqual(readVoicePreferences({ getItem: () => 'broken json' }), [defaultVoice, defaultVoice]);
  assert.deepEqual(readVoicePreferences({ getItem: () => '["unknown","carmit"]' }), [defaultVoice, 'carmit']);
});
test('switching voices cancels a pending old voice and plays the new choice', async () => {
  const finish = [];
  const { audio, narrator } = setup(() => new Promise(resolve => finish.push(resolve)));
  const first = narrator.speak(narrationClips[0].text, 'noa');
  const second = narrator.speak(narrationClips[0].text, 'maya');
  finish[0](); finish[1]();
  assert.equal(await first, 'cancelled');
  assert.equal(await second, 'spoken');
  assert.equal(audio.src, `/audio/he/maya/${narrationClips[0].id}.m4a?v=garden-1`);
});
test('an unknown prompt cannot trigger a system voice or another language', async () => {
  const { narrator, audio } = setup();
  assert.equal(await narrator.speak('Unknown prompt'), 'unavailable');
  assert.equal(audio.src, '');
});
test('blocked playback reports unavailable rather than falling back to speech synthesis', async () => {
  const { narrator } = setup(() => Promise.reject(new Error('NotAllowedError')));
  assert.equal(await narrator.speak(narrationClips[0].text), 'unavailable');
});
test('muting cancels pending playback and resets the playhead', async () => {
  let finish;
  const { narrator, audio } = setup(() => new Promise(resolve => { finish = resolve; }));
  const pending = narrator.speak(narrationClips[0].text);
  audio.currentTime = 2;
  narrator.cancel();
  finish();
  assert.equal(await pending, 'cancelled');
  assert.equal(audio.currentTime, 0);
});
test('the curriculum and narration cover every quest and instruction', async () => {
  const { letters, words, letterIntro, letterSuccess, wordSuccess, tracingHint, buildHint, wordReady, wordBuildIntro } = await import('../src/curriculum.js');
  const texts = new Set(narrationClips.map(c => c.text));
  assert.equal(new Set(narrationClips.map(c => c.id)).size, narrationClips.length);
  assert.equal(texts.size, narrationClips.length);
  for (const letter of letters) {
    assert.ok(texts.has(letterIntro(letter)));
    assert.ok(texts.has(`${letter.name}. ${letter.word}`));
    assert.ok(texts.has(letterSuccess(letter)));
  }
  for (const word of words) {
    assert.ok(texts.has(wordBuildIntro(word)));
    assert.ok(texts.has(`זו המילה ${word.pointed}.`));
    assert.ok(texts.has(wordSuccess(word)));
  }
  for(const text of [tracingHint,buildHint,wordReady]) assert.ok(texts.has(text));
});
