import { letterByChar } from './curriculum.js';
import { numbers } from './math-curriculum.js';

export const gardenWords = [
  {id:'garden-zahal',text:'זחל',pointed:'זָחָל',ipa:'zaχˈal',art:'caterpillar',item:'🐛',title:'חבר קטן על העלה',story:'הזחל הקטן רוצה להכיר את השם שלו. נגלה יחד את המילה זָחָל.',sounds:[{display:'זָ',ipa:'zˈa'},{display:'חָ',ipa:'χˈa'},{display:'ל',ipa:'l'}]},
  {id:'garden-aleh',text:'עלה',pointed:'עָלֶה',ipa:'ʔalˈe',art:'leaf',item:'🌿',title:'ארוחה קטנה לזחל',story:'הזחל מצא עלה ירוק. נעזור לו לגלות את המילה עָלֶה.',sounds:[{display:'עָ',ipa:'ʔˈa'},{display:'לֶ',ipa:'lˈe'},{display:'הֵא שקטה',silent:true}]},
  {id:'garden-kanaf',text:'כנף',pointed:'כָּנָף',ipa:'kanˈaf',art:'wing',item:'🦋',title:'צבעים על הכנף',story:'על כנף הפרפר יש צבעים יפים. נגלה יחד את המילה כָּנָף.',sounds:[{display:'כָּ',ipa:'kˈa'},{display:'נָ',ipa:'nˈa'},{display:'ף רָפָה',speech:'פְ',ipa:'f'}]},
  {id:'garden-parpar',text:'פרפר',pointed:'פַּרְפַּר',ipa:'paʁpˈaʁ',art:'butterfly',item:'🦋',title:'הפרפר פורש כנפיים',story:'פרפר צבעוני הגיע לגינה. נגלה יחד את המילה פַּרְפַּר.',sounds:[{display:'פַּ',ipa:'pˈa'},{display:'ר',ipa:'ʁ'},{display:'פַּ',ipa:'pˈa'},{display:'ר',ipa:'ʁ'}]},
  {id:'garden-nemala',text:'נמלה',pointed:'נְמָלָה',ipa:'nemalˈa',art:'ant',item:'🐜',title:'נמלה בדרך הביתה',story:'נמלה קטנה נושאת גרגר אל הבית שלה. נגלה יחד את המילה נְמָלָה.',sounds:[{display:'נְ',ipa:'nˈe'},{display:'מ',ipa:'m'},{display:'לָ',ipa:'lˈa'},{display:'הֵא שקטה',silent:true}]},
  {id:'garden-dvora',text:'דבורה',pointed:'דְּבוֹרָה',ipa:'dvoʁˈa',art:'bee',item:'🐝',title:'דבורה מבקרת בפרחים',story:'דבורה קטנה מבקרת מפרח לפרח. נגלה יחד את המילה דְּבוֹרָה.',sounds:[{display:'דְּ',ipa:'d'},{display:'ב רָפָה',speech:'וְ',ipa:'v'},{display:'אוֹ',ipa:'ˈo',vowel:true},{display:'רָ',ipa:'ʁˈa'},{display:'הֵא שקטה',silent:true}]},
];
export function gardenPreparation(word,completedLetters) {
  return [...new Set([...word.text])].map(char=>letterByChar[char]).filter(letter=>!completedLetters.includes(letter.id));
}
export const gardenWelcome='ברוכים הבאים לגינת הפרפרים! כאן נגלה מילים, נספור חברים ונעזור לגינה לפרוח.';
export const gardenWordsComplete='כל הכבוד! גיליתם את כל המילים. שישה פרחים חדשים פורחים בגינת הפרפרים!';
export const gardenNumbersComplete='כל הכבוד! הכרתם את כל המספרים מאפס עד עשר. הזחל שלנו הפך לפרפר צבעוני!';
export const gardenWordIntro=word=>`${word.story} נכיר את האותיות, נגרור אותן למקום שלהן, ואז נכתוב את המילה יחד.`;
export const gardenWordSuccess=word=>`כל הכבוד! כתבתם את המילה ${word.pointed}. פרח חדש מצטרף לגינה שלכם!`;
export function gardenLetterIntro(word,letter) {
  const index=[...word.text].indexOf(letter.letter),sound=word.sounds[index];
  const prefix=`זו האות ${letter.name}. היא מופיעה במילה ${word.pointed}. `;
  if(sound.silent)return {id:`garden-letter-${word.id}-${letter.id}`,text:`${prefix}בסוף המילה הזאת האות הֵא שקטה. נכתוב אותה יחד.`,parts:[{text:prefix+'בסוף המילה הזאת האות הֵא שקטה. נקשיב למילה: '},{ipa:word.ipa},{text:'. נכתוב אותה יחד.'}]};
  const cue=sound.vowel?'כאן היא נותנת לנו את התנועה ':'נקשיב לצליל שלה במילה: ';
  return {id:`garden-letter-${word.id}-${letter.id}`,text:prefix+cue+sound.display+'. נכתוב אותה יחד.',speechText:prefix+cue+(sound.speech||sound.display)+'. נכתוב אותה יחד.',parts:[{text:prefix+cue},{ipa:sound.ipa},{text:'. נכתוב אותה יחד.'}]};
}
export const gardenNumbers=numbers.map(number=>({...number,id:`garden-number-${number.value}`,art:number.value<=3?'caterpillar':number.value<=6?'butterfly':'ladybug'}));
const masculine=['אפס','אחד','שני','שלושה','ארבעה','חמישה','שישה','שבעה','שמונה','תשעה','עשרה'];
const feminine=['אפס','אחת','שתי','שלוש','ארבע','חמש','שש','שבע','שמונה','תשע','עשר'];
export function creatureLabel(kind) {return kind==='caterpillar'?{single:'זחל',plural:'זחלים'}:kind==='ladybug'?{single:'מושית',plural:'מושיות'}:{single:'פרפר',plural:'פרפרים'};}
export function creatureCount(kind,value) {
  const label=creatureLabel(kind),counts=kind==='ladybug'?feminine:masculine;
  if(value===1)return `${label.single} ${counts[1]}`;
  return `${counts[value]} ${label.plural}`;
}
export const gardenNumberIntro=n=>n.value===0?'בגינה הזאת אין עדיין חברים. כשאין בכלל, אומרים אפס! בואו נכתוב אפס.':`נכיר את המספר ${n.name}. ניגע בכל אחד מהחברים ונספור יחד.`;
export const gardenNumberReady=n=>`ספרתם ${creatureCount(n.art,n.value)}! עכשיו נכתוב את המספר ${n.name}.`;
export const gardenNumberSuccess=n=>`כל הכבוד! ספרתם וכתבתם ${n.name}. עוד עלה קסום הצטרף לגינת הפרפרים!`;
const exercise=(op,a,b)=>({id:`garden-${op}-${a}-${b}`,op,a,b,result:op==='plus'?a+b:a-b});
export const gardenMath=[exercise('plus',1,1),exercise('plus',2,1),exercise('plus',3,2),exercise('minus',3,1),exercise('minus',5,2),exercise('minus',2,2)];
export const gardenMathIntro=e=>e.op==='plus'?`על הפרחים ${e.a===1?'נח':'נחים'} ${creatureCount('butterfly',e.a)}. עוד ${creatureCount('butterfly',e.b)} ${e.b===1?'מגיע':'מגיעים'} לביקור. כמה פרפרים יהיו ביחד?`:`על הפרחים ${e.a===1?'נח':'נחים'} ${creatureCount('butterfly',e.a)}. ${creatureCount('butterfly',e.b)} ${e.b===1?'יעוף':'יעופו'} לפרח אחר. כמה יישארו כאן?`;
export const gardenMathCount=e=>e.op==='plus'?'הפרפרים הגיעו! נספור את שתי הקבוצות יחד. נוגעים בכל פרפר פעם אחת.':e.result===0?'כל הפרפרים עפו לפרח אחר. כאן לא נשאר אף פרפר. איזה מספר מתאים?':'הפרפרים שסימנו עפו לפרח אחר. נספור כמה נשארו כאן.';
export const gardenMathSuccess=e=>e.op==='plus'?`כל הכבוד! ${e.a===1?'היה':'היו'} ${creatureCount('butterfly',e.a)}, ${e.b===1?'הגיע':'הגיעו'} עוד ${creatureCount('butterfly',e.b)}, ועכשיו יש ${creatureCount('butterfly',e.result)}. ${numbers[e.a].name} ועוד ${numbers[e.b].name} שווה ${numbers[e.result].name}!`:`כל הכבוד! היו ${creatureCount('butterfly',e.a)}, ${creatureCount('butterfly',e.b)} ${e.b===1?'עף':'עפו'} לפרח אחר, ${e.result===0?'וכאן לא נשאר אף פרפר':`וכאן ${e.result===1?'נשאר':'נשארו'} ${creatureCount('butterfly',e.result)}`}. ${numbers[e.a].name} פחות ${numbers[e.b].name} שווה ${numbers[e.result].name}!`;
export const gardenTryAgain='כמעט! זה בסדר לנסות שוב. נסתכל על החברים שסימנו ונבחר את המספר שמתאים.';
export const gardenAnswerPrompt='יופי של ספירה! עכשיו נבחר את המספר שמתאים לכמות החברים בגינה.';
