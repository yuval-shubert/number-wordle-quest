// Centerline guides for block Hebrew. Coordinates are shared by letter and word
// lessons; a Hebrew early-years teacher should review these before wider use.
const L = (id, letter, name, ipa, word, item, strokes, group) => ({
  id, letter, name, ipa, word, item, strokes, group,
  title: `${name} כמו ${word}`,
  story: `נכיר את האות ${name}. ${word}! נעקוב אחרי השביל וניצור עוד קסם באי.`,
  color: ['#c78a58','#789d89','#9c91bc','#b29850','#689ba2','#b98696'][group],
});
export const groups = [
  { name: 'היער הקסום', icon: '🌳', description: 'החברים הראשונים שלנו', color: '#dce7cd' },
  { name: 'חוף הצדפים', icon: '🐚', description: 'מגלים אוצרות על החוף', color: '#e8dec5' },
  { name: 'גן הפרחים', icon: '🌷', description: 'אותיות קטנות, גן פורח', color: '#e6dfeb' },
  { name: 'הר הכוכבים', icon: '⛰️', description: 'מטפסים לעוד הרפתקה', color: '#e9e3c9' },
  { name: 'עמק הקשת', icon: '🌈', description: 'כל הצבעים וכל האותיות', color: '#d7e6e4' },
  { name: 'מערת הסופיות', icon: '💎', description: 'חמש צורות לסוף המילה', color: '#e9dce1' },
];
export const letters = [
  L('alef','א','אָלֶף','ʔˈalef','אַרְנָב','🐇',[[[115,80],[250,265]],[[120,116],[107,253]],[[250,82],[224,153]]],0),
  L('bet','ב','בֵּית','bˈet','בַּיִת','🏡',[[[105,87],[240,87],[240,255]],[[263,255],[96,255]]],0),
  L('gimel','ג','גִּימֶל','ɡˈimel','גֶּשֶׁר','🌉',[[[168,83],[211,83],[222,183],[257,261]],[[222,183],[120,261]]],0),
  L('dalet','ד','דָּלֶת','dˈalet','דָּג','🐟',[[[95,87],[263,87]],[[237,87],[237,258]]],0),
  L('he','ה','הֵא','hˈe','הַר','⛰️',[[[100,87],[245,87],[245,258]],[[108,154],[108,258]]],0),
  L('vav','ו','וָו','vˈav','וֶרֶד','🌹',[[[155,87],[210,87],[210,258]]],1),
  L('zayin','ז','זַיִן','zˈajin','זֶבְּרָה','🦓',[[[133,87],[234,87]],[[199,87],[184,135],[184,258]]],1),
  L('het','ח','חֵית','χˈet','חָתוּל','🐈',[[[105,258],[105,87],[245,87],[245,258]]],1),
  L('tet','ט','טֵית','tˈet','טַבַּעַת','💍',[[[104,87],[104,217],[117,245],[145,258],[217,258],[245,239],[250,115],[235,88],[210,87],[188,118]]],1),
  L('yod','י','יוֹד','jˈod','יָרֵחַ','🌙',[[[154,87],[206,87],[206,155]]],1),
  L('kaf','כ','כַּף','kˈaf','כּוֹכָב','⭐',[[[104,87],[202,87],[233,100],[249,130],[249,214],[233,245],[202,258],[104,258]]],2),
  L('lamed','ל','לָמֶד','lˈamed','לֵב','💛',[[[108,49],[108,111],[244,111],[235,171],[208,223],[159,258]]],2),
  L('mem','מ','מֵם','mˈem','מַיִם','💧',[[[102,258],[126,97],[158,126]],[[158,126],[190,87],[239,110],[249,258],[155,258]]],2),
  L('nun','נ','נוּן','nˈun','נֵר','🕯️',[[[158,87],[215,87],[232,114],[232,258],[110,258]]],2),
  L('samekh','ס','סָמֶךְ','sˈameχ','סֵפֶר','📚',[[[147,87],[217,87],[245,108],[250,211],[235,246],[208,258],[143,258],[113,237],[103,205],[103,87],[147,87]]],2),
  L('ayin','ע','עַיִן','ʔˈajin','עָנָן','☁️',[[[117,87],[143,153],[183,224]],[[244,87],[232,162],[208,215],[171,244],[108,258]]],3),
  L('pe','פ','פֵּא','pˈe','פֶּרַח','🌸',[[[107,87],[209,87],[240,108],[250,142],[250,216],[233,245],[204,258],[105,258]],[[107,87],[107,164],[159,164]]],3),
  L('tsadi','צ','צָדִי','tsˈadi','צָב','🐢',[[[109,87],[145,155],[247,258],[105,258]],[[246,87],[227,140],[184,196]]],3),
  L('qof','ק','קוּף','kˈuf','קֶשֶׁת','🌈',[[[102,87],[247,87],[240,149],[207,223],[187,245]],[[111,150],[111,301]]],3),
  L('resh','ר','רֵישׁ','ʁˈeʃ','רַכֶּבֶת','🚂',[[[102,87],[206,87],[238,101],[250,130],[250,258]]],4),
  L('shin','ש','שִׁין','ʃˈin','שֶׁמֶשׁ','☀️',[[[99,87],[115,207],[135,246],[177,258],[219,245],[241,210],[257,87]],[[179,87],[179,185],[119,217]]],4),
  L('tav','ת','תָּו','tˈav','תַּפּוּחַ','🍎',[[[101,87],[218,87],[246,104],[246,258]],[[119,87],[119,230],[108,253],[83,258]]],4),
  L('final-kaf','ך','כַּף סוֹפִית','kˈaf sofˈit','מֶלֶךְ','👑',[[[109,87],[245,87],[245,301]]],5),
  L('final-mem','ם','מֵם סוֹפִית','mˈem sofˈit','יַם','🌊',[[[107,87],[245,87],[245,258],[107,258],[107,87]]],5),
  L('final-nun','ן','נוּן סוֹפִית','nˈun sofˈit','בַּלּוֹן','🎈',[[[155,87],[211,87],[211,301]]],5),
  L('final-pe','ף','פֵּא סוֹפִית','pˈe sofˈit','קוֹף','🐒',[[[107,87],[211,87],[241,109],[250,146],[250,301]],[[107,87],[107,164],[162,164]]],5),
  L('final-tsadi','ץ','צָדִי סוֹפִית','tsˈadi sofˈit','עֵץ','🌳',[[[109,87],[147,158],[227,228],[240,258],[240,301]],[[246,87],[228,140],[182,192]]],5),
];
export const letterByChar = Object.fromEntries(letters.map(l => [l.letter,l]));
export const words = [
  { id:'dag', text:'דג', pointed:'דָּג', item:'🐟', title:'הדג מחפש חבר', story:'דג קטן מחכה בנחל. נרכיב את המילה דג, ואז נכתוב אותה יחד.' },
  { id:'yam', text:'ים', pointed:'יָם', item:'🌊', title:'מפליגים לים', story:'הגלים קוראים לנו. נרכיב ונכתוב את המילה ים.' },
  { id:'lev', text:'לב', pointed:'לֵב', item:'💛', title:'מתנה מהלב', story:'נכין מתנה לחבר. נרכיב ונכתוב את המילה לב.' },
  { id:'yad', text:'יד', pointed:'יָד', item:'👋', title:'שלום, חברים!', story:'מנופפים לחברים באי. נרכיב ונכתוב את המילה יד.' },
  { id:'bayit', text:'בית', pointed:'בַּיִת', item:'🏡', title:'בונים בית', story:'החברים צריכים בית חמים. נרכיב ונכתוב את המילה בית.' },
  { id:'shemesh', text:'שמש', pointed:'שֶׁמֶשׁ', item:'☀️', title:'בוקר של שמש', story:'האי מתעורר לבוקר חדש. נרכיב ונכתוב את המילה שמש.' },
  { id:'sefer', text:'ספר', pointed:'סֵפֶר', item:'📖', title:'ספר של הרפתקאות', story:'איזה סיפור נגלה היום? נרכיב ונכתוב את המילה ספר.' },
  { id:'perah', text:'פרח', pointed:'פֶּרַח', item:'🌸', title:'הגן פורח', story:'נוסיף צבע לגן שלנו. נרכיב ונכתוב את המילה פרח.' },
  { id:'balon', text:'בלון', pointed:'בַּלּוֹן', item:'🎈', title:'חגיגה באי', story:'מקשטים את האי לחגיגה. נרכיב ונכתוב את המילה בלון.' },
  { id:'hatul', text:'חתול', pointed:'חָתוּל', item:'🐈', title:'איפה החתול?', story:'שומעים מיאו מאחורי העץ. נרכיב ונכתוב את המילה חתול.' },
  { id:'shalom', text:'שלום', pointed:'שָׁלוֹם', item:'🕊️', title:'חברים מכל האי', story:'כל החברים נפגשים. נרכיב ונכתוב את המילה שלום.' },
  { id:'tapuah', text:'תפוח', pointed:'תַּפּוּחַ', item:'🍎', title:'פיקניק מתוק', story:'יוצאים לפיקניק עם החברים. נרכיב ונכתוב את המילה תפוח.' },
];
export function requiredLetters(word) { return [...new Set([...word.text])].map(char => letterByChar[char].id); }
export function missingLetters(word, completed) { return requiredLetters(word).filter(id => !completed.includes(id)); }
export function composeWordStrokes(text) {
  const chars = [...text];
  const width = Math.max(360, chars.length * 220 + 40);
  const strokes = [], owners = [];
  chars.forEach((char,index) => {
    const origin = 20 + (chars.length - 1 - index) * 220;
    letterByChar[char].strokes.forEach(stroke => {
      strokes.push(stroke.map(([x,y]) => [origin + (x - 70) * .95, y]));
      owners.push(index);
    });
  });
  return { strokes, owners, width };
}
export function letterIntro(letter) { return letter.story; }
export function letterSuccess(letter) { return `כל הכבוד! כתבתם את האות ${letter.name}. איזה קסם!`; }
export function wordSuccess(word) { return `כל הכבוד! כתבתם את המילה ${word.pointed}. איזה קסם!`; }
export const tracingHint = 'מתחילים בנקודה הזוהרת ועוקבים אחרי הקו';
export const buildHint = 'נגרור את האותיות למקום שלהן, לפי הסדר, מימין לשמאל.';
export const wordReady = 'הרכבתם את המילה! עכשיו נכתוב אותה, אות אחרי אות.';

// Sounds follow this particular word, not the isolated letter's name. Initial
// syllables include their vowel; ו is explicitly a vowel in the longer words.
export const wordSounds = {
  dag: [{ display:'דָּ', ipa:'dˈa' },{ display:'גְּ', ipa:'ɡ' }],
  yam: [{ display:'יָ', ipa:'jˈa' },{ display:'ם', ipa:'m' }],
  lev: [{ display:'לֵ', ipa:'lˈe' },{ display:'ב רָפָה', speech:'וְ', ipa:'v' }],
  yad: [{ display:'יָ', ipa:'jˈa' },{ display:'ד', ipa:'d' }],
  bayit: [{ display:'בַּ', ipa:'bˈa' },{ display:'יִ', ipa:'jˈi' },{ display:'ת', ipa:'t' }],
  shemesh: [{ display:'שֶׁ', ipa:'ʃˈe' },{ display:'מֶ', ipa:'mˈe' },{ display:'שׁ', ipa:'ʃ' }],
  sefer: [{ display:'סֵ', ipa:'sˈe' },{ display:'פֶ רָפָה', speech:'פֶ', ipa:'fˈe' },{ display:'ר', ipa:'ʁ' }],
  perah: [{ display:'פֶּ', ipa:'pˈe' },{ display:'רַ', ipa:'ʁˈa' },{ display:'ח', ipa:'χ' }],
  balon: [{ display:'בַּ', ipa:'bˈa' },{ display:'ל', ipa:'l' },{ display:'אוֹ', ipa:'ˈo', vowel:true },{ display:'ן', ipa:'n' }],
  hatul: [{ display:'חָ', ipa:'χˈa' },{ display:'ת', ipa:'t' },{ display:'אוּ', ipa:'ˈu', vowel:true },{ display:'ל', ipa:'l' }],
  shalom: [{ display:'שָׁ', ipa:'ʃˈa' },{ display:'ל', ipa:'l' },{ display:'אוֹ', ipa:'ˈo', vowel:true },{ display:'ם', ipa:'m' }],
  tapuah: [{ display:'תַּ', ipa:'tˈa' },{ display:'פּ', ipa:'p' },{ display:'אוּ', ipa:'ˈu', vowel:true },{ display:'אַח', ipa:'ʔˈaχ' }],
};
export function wordFeedback(word,index) {
  const sound=(word.sounds||wordSounds[word.id])?.[index];
  if(!sound) throw new Error(`Missing word sound: ${word.id}/${index}`);
  const last=index===[...word.text].length-1;
  if(sound.silent){
    const prefix=`כל הכבוד! בסוף המילה ${word.pointed} האות הֵא שקטה. נקשיב למילה השלמה: `;
    const suffix=last?'. הרכבתם את המילה! עכשיו נכתוב אותה יחד.':'.';
    return {id:`word-feedback-${word.id}-${index}`,text:prefix+word.pointed+suffix,parts:[{text:prefix},{ipa:word.ipa},{text:suffix}]};
  }
  const prefix=sound.vowel
    ?`יפה מאוד! באמצע המילה ${word.pointed}, האות וָו נותנת לנו את התנועה `
    :index===0?`כל הכבוד! המילה ${word.pointed} מתחילה בצליל `
    :last?`נכון מאוד! בסוף המילה ${word.pointed} שומעים את הצליל `
    :`יפה מאוד! באמצע המילה ${word.pointed} שומעים את הצליל `;
  const suffix=last?'. הרכבתם את המילה! עכשיו נכתוב אותה יחד.':'.';
  return { id:`word-feedback-${word.id}-${index}`, text:prefix+sound.display+suffix,
    speechText:prefix+(sound.speech||sound.display)+suffix, parts:[{text:prefix},{ipa:sound.ipa},{text:suffix}] };
}

export function wordBuildIntro(word) {
  const first=letterByChar[[...word.text][0]];
  return `${word.story} נגרור את האותיות למקום שלהן. מתחילים במשבצת הראשונה מימין, באות ${first.name}.`;
}
export function wordOrderHint(word,index) {
  const letter=letterByChar[[...word.text][index]];
  if(!letter) return buildHint;
  return index===0?`קודם נבחר את האות הראשונה. המילה ${word.pointed} מתחילה באות ${letter.name}. נגרור את ${letter.name} למשבצת הראשונה מימין.`
    :index===[...word.text].length-1?`נשארה האות האחרונה במילה ${word.pointed}. זו האות ${letter.name}. נגרור אותה למשבצת הזוהרת.`
    :`נבחר את האות הבאה במילה ${word.pointed}. עכשיו תור האות ${letter.name}. נגרור אותה למשבצת הזוהרת.`;
}

export const wordLockedHint = 'כדי לפתוח את הרפתקת המילה הזאת, נכיר קודם את האותיות שלה. בואו נבחר אות ונתאמן יחד.';
