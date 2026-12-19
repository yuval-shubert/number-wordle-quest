import { gardenWords, gardenNumbers, gardenMath } from './garden-curriculum.js';
import { numbers, mathExercises } from './math-curriculum.js';
import { letters, words } from './curriculum.js';
export const progressKey = 'letter-quest-v2';
const knownLetters = new Set(letters.map(l => l.id));
const knownWords = new Set(words.map(w => w.id));
const knownNumbers = new Set(numbers.map(n => n.id));
const knownMath = new Set(mathExercises.map(e => e.id));
const knownGardenWords = new Set(gardenWords.map(w=>w.id));
const knownGardenNumbers = new Set(gardenNumbers.map(n=>n.id));
const knownGardenMath = new Set(gardenMath.map(e=>e.id));
export const profileIcons = [
  {icon:'🦋',label:'פרפר'}, {icon:'🐛',label:'זחל'}, {icon:'🐞',label:'חיפושית'},
  {icon:'🦁',label:'אריה'}, {icon:'🐰',label:'ארנב'}, {icon:'🐱',label:'חתול'},
  {icon:'🐶',label:'כלב'}, {icon:'🦊',label:'שועל'}, {icon:'🐼',label:'פנדה'},
  {icon:'🦄',label:'חד קרן'}, {icon:'🌻',label:'חמנייה'}, {icon:'⭐',label:'כוכב'},
];
function emptyProfile(name,icon) {
  return {name,icon,done:[],words:[],numbers:[],math:[],gardenWords:[],gardenNumbers:[],gardenMath:[]};
}
export function createProfile(name,icon) {
  if(typeof name!=='string'||!name.trim()||name.trim().length>24||!profileIcons.some(item=>item.icon===icon))return null;
  return emptyProfile(name.trim(),icon);
}
export function freshProfiles() {
  return [emptyProfile('חוקר השמש','🦁'),emptyProfile('חוקרת הכוכבים','🐰')];
}
export function loadProfiles(storage) {
  const fresh = freshProfiles();
  try {
    const saved = JSON.parse(storage.getItem(progressKey) || storage.getItem('letter-quest-v1') || 'null');
    if (!Array.isArray(saved) || saved.length === 0) return fresh;
    return saved.map((profile,i) => ({
      name:typeof profile?.name === 'string' && profile.name.trim() ? profile.name : (fresh[i]?.name??'חבר חדש'),
      icon:typeof profile?.icon === 'string' && profile.icon ? profile.icon : (fresh[i]?.icon??'🦋'),
      done:[...new Set((Array.isArray(profile?.done) ? profile.done : [])
        .map(id => Number.isInteger(id) && id >= 0 && id < 3 ? letters[id].id : id)
        .filter(id => knownLetters.has(id)))],
      words:[...new Set((Array.isArray(profile?.words) ? profile.words : []).filter(id => knownWords.has(id)))],
      numbers:[...new Set((Array.isArray(profile?.numbers) ? profile.numbers : []).filter(id => knownNumbers.has(id)))],
      math:[...new Set((Array.isArray(profile?.math) ? profile.math : []).filter(id => knownMath.has(id)))],
      gardenWords:[...new Set((Array.isArray(profile?.gardenWords)?profile.gardenWords:[]).filter(id=>knownGardenWords.has(id)))],
      gardenNumbers:[...new Set((Array.isArray(profile?.gardenNumbers)?profile.gardenNumbers:[]).filter(id=>knownGardenNumbers.has(id)))],
      gardenMath:[...new Set((Array.isArray(profile?.gardenMath)?profile.gardenMath:[]).filter(id=>knownGardenMath.has(id)))],
    }));
  } catch { return fresh; }
}
export function awardLesson(profiles, profileIndex, kind, id) {
  const category={letter:{key:'done',known:knownLetters},word:{key:'words',known:knownWords},number:{key:'numbers',known:knownNumbers},math:{key:'math',known:knownMath},gardenWord:{key:'gardenWords',known:knownGardenWords},gardenNumber:{key:'gardenNumbers',known:knownGardenNumbers},gardenMath:{key:'gardenMath',known:knownGardenMath}}[kind];
  if (!category || !category.known.has(id)) return profiles;
  return profiles.map((profile,i) => i === profileIndex ? {
    ...profile, [category.key]: [...new Set([...profile[category.key],id])],
  } : profile);
}
export function clearProfileProgress(profiles,profileIndex) {
  if(!Number.isInteger(profileIndex)||profileIndex<0||profileIndex>=profiles.length)return profiles;
  return profiles.map((profile,i)=>i===profileIndex?{...profile,done:[],words:[],numbers:[],math:[],gardenWords:[],gardenNumbers:[],gardenMath:[]}:profile);
}
