import { narrationClips } from './narration-clips.js';
import { defaultVoice, isVoice } from './voices.js';
const sources = new Map(narrationClips.map(clip => [clip.text, clip.id]));

// Reuse the media element first played by the child's tap for iPad playback.
// Never use browser speech synthesis or a fallback in another language.
export function createHebrewNarrator(audio, baseUrl = import.meta.env?.BASE_URL ?? '/') {
  const assetBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  let generation = 0;
  function cancel() {
    generation++;
    if (audio) { audio.pause(); audio.currentTime = 0; }
  }
  async function speak(text, voice = defaultVoice) {
    cancel();
    const request = generation;
    const source = sources.get(text);
    if (!audio || !source || !isVoice(voice)) return 'unavailable';
    audio.src = `${assetBase}audio/he/${voice === 'carmit' ? '' : `${voice}/`}${source}.m4a?v=garden-1`;
    audio.volume = 0.9;
    try {
      await audio.play();
      return generation === request ? 'spoken' : 'cancelled';
    } catch {
      return generation === request ? 'unavailable' : 'cancelled';
    }
  }
  return { speak, cancel };
}
