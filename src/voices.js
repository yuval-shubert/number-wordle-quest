export const voices = [
  { id: 'noa', label: 'נועה' },
  { id: 'maya', label: 'מאיה' },
  { id: 'shira', label: 'שירה' },
  { id: 'carmit', label: 'כרמית' },
];
export const defaultVoice = 'noa';
export function isVoice(id) { return voices.some(voice => voice.id === id); }
export function readVoicePreferences(storage, count=2) {
  try {
    const saved = JSON.parse(storage.getItem('letter-quest-voices-v1') || 'null');
    if (Array.isArray(saved)) return Array.from({length:count},(_,i)=>isVoice(saved[i])?saved[i]:defaultVoice);
  } catch { /* Voice selection also works without persistent storage. */ }
  return Array(count).fill(defaultVoice);
}
