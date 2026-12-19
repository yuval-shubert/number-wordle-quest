export const voices = [
  { id: 'noa', label: 'נועה' },
  { id: 'maya', label: 'מאיה' },
  { id: 'shira', label: 'שירה' },
  { id: 'carmit', label: 'כרמית' },
];
export const defaultVoice = 'noa';
export function isVoice(id) { return voices.some(voice => voice.id === id); }
export function readVoicePreferences(storage) {
  try {
    const saved = JSON.parse(storage.getItem('letter-quest-voices-v1') || 'null');
    if (Array.isArray(saved) && saved.length === 2) return saved.map(id => isVoice(id) ? id : defaultVoice);
  } catch { /* Voice selection also works without persistent storage. */ }
  return [defaultVoice, defaultVoice];
}
