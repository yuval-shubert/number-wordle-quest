import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gardenWords, gardenNumbers, gardenMath, gardenPreparation, gardenLetterIntro, gardenWordIntro, gardenWordSuccess, gardenNumberIntro, gardenNumberReady, gardenNumberSuccess, gardenMathIntro, gardenMathCount, gardenMathSuccess, gardenWelcome, gardenWordsComplete, gardenNumbersComplete, gardenTryAgain, gardenAnswerPrompt, creatureCount } from '../src/garden-curriculum.js';
import { letters, letterByChar, composeWordStrokes, wordFeedback, wordBuildIntro, wordOrderHint } from '../src/curriculum.js';
import { narrationClips } from '../src/narration-clips.js';
import { freshProfiles, awardLesson, clearProfileProgress, loadProfiles, progressKey } from '../src/progress.js';
import { createExerciseState, joinExercise, tapExerciseObject, answerExercise } from '../src/math-activity.js';
import { sampleStroke, advanceStroke } from '../src/tracing.js';
import { makeWordTiles, dropWordTile } from '../src/word-building.js';

test('the garden contains the six chosen words, eleven numbers and six optional exercises',()=>{
  assert.deepEqual(gardenWords.map(w=>w.text),['זחל','עלה','כנף','פרפר','נמלה','דבורה']);
  assert.deepEqual(gardenNumbers.map(n=>n.value),Array.from({length:11},(_,i)=>i));
  assert.equal(gardenMath.length,6);
  assert.equal(new Set([...gardenWords,...gardenNumbers,...gardenMath].map(l=>l.id)).size,23);
  assert.ok([...gardenWords,...gardenNumbers,...gardenMath].every(l=>l.id.startsWith('garden-')));
});
test('word preparation teaches missing letters in order, including finals, and deduplicates repeated letters',()=>{
  const butterfly=gardenWords.find(w=>w.text==='פרפר');
  assert.deepEqual(gardenPreparation(butterfly,[]).map(l=>l.id),['pe','resh']);
  const wing=gardenWords.find(w=>w.text==='כנף');
  assert.deepEqual(gardenPreparation(wing,['kaf','nun']).map(l=>l.id),['final-pe']);
  for(const word of gardenWords){
    assert.ok(gardenPreparation(word,[]).length>0);
    assert.deepEqual(gardenPreparation(word,letters.map(l=>l.id)),[]);
    assert.equal(word.sounds.length,word.text.length);
  }
});
test('garden words use the shared drag-and-drop order and whole-word tracing guides',()=>{
  for(const word of gardenWords){
    const tiles=makeWordTiles(word.text);let chosen=[];
    for(const [i,char] of [...word.text].entries()){
      const tile=tiles.find(t=>t.letter===char&&!chosen.includes(t.id));
      assert.equal(dropWordTile(word.text,chosen,tile,i+1).chosen,chosen);
      chosen=dropWordTile(word.text,chosen,tile,i).chosen;
      assert.equal(chosen.length,i+1);
    }
    const {strokes,owners,width}=composeWordStrokes(word.text);
    assert.equal(strokes.length,[...word.text].reduce((n,c)=>n+letterByChar[c].strokes.length,0));
    for(let i=1;i<word.text.length;i++)assert.ok(Math.min(...strokes.filter((_,s)=>owners[s]===i-1).flat().map(p=>p[0]))>Math.max(...strokes.filter((_,s)=>owners[s]===i).flat().map(p=>p[0])));
    for(const stroke of strokes){
      for(const [x,y]of stroke)assert.ok(x>=0&&x<width&&y>=0&&y<=340);
      const samples=sampleStroke(stroke);let progress=0;for(const point of samples)progress=advanceStroke(samples,progress,point);
      assert.equal(progress,samples.length-1);
    }
  }
});
test('silent final he replays the word rather than teaching an extra consonant',()=>{
  for(const text of ['עלה','נמלה','דבורה']){
    const word=gardenWords.find(w=>w.text===text),last=word.text.length-1;
    assert.equal(word.sounds[last].silent,true);
    const feedback=wordFeedback(word,last);
    assert.match(feedback.text,/שקטה/);
    assert.ok(feedback.parts.some(p=>p.ipa===word.ipa));
    assert.ok(!feedback.parts.some(p=>p.ipa==='h'));
    const intro=gardenLetterIntro(word,letterByChar['ה']);assert.match(intro.text,/שקטה/);
  }
  const wing=gardenWords.find(w=>w.text==='כנף'),bee=gardenWords.find(w=>w.text==='דבורה');
  assert.equal(wing.sounds[2].ipa,'f');assert.equal(bee.sounds[1].ipa,'v');
  assert.equal(bee.sounds[2].vowel,true);assert.equal(bee.sounds[2].ipa,'ˈo');
});
test('the garden switches from caterpillars to butterflies to ladybugs and counts with correct noun agreement',()=>{
  assert.ok(gardenNumbers.filter(n=>n.value>=1&&n.value<=3).every(n=>n.art==='caterpillar'));
  assert.ok(gardenNumbers.filter(n=>n.value>=4&&n.value<=6).every(n=>n.art==='butterfly'));
  assert.ok(gardenNumbers.filter(n=>n.value>=7).every(n=>n.art==='ladybug'));
  assert.equal(creatureCount('caterpillar',1),'זחל אחד');
  assert.equal(creatureCount('caterpillar',2),'שני זחלים');
  assert.equal(creatureCount('butterfly',2),'שני פרפרים');
  assert.equal(creatureCount('ladybug',7),'שבע מושיות');
});
test('every garden math exercise reuses the tested state machine and stays within five',()=>{
  for(const e of gardenMath){
    assert.ok(e.result>=0&&Math.max(e.a,e.b,e.result)<=5);
    let state=createExerciseState();
    if(e.op==='plus')state=joinExercise(e,state);
    else for(let i=0;i<e.b;i++)state=tapExerciseObject(e,state,i);
    for(let i=0;i<(e.op==='plus'?e.result:e.a);i++)if(!state.removed.includes(i))state=tapExerciseObject(e,state,i);
    assert.equal(state.phase,'answer');assert.equal(state.counted.length,e.result);
    assert.equal(answerExercise(e,state,e.result).phase,'done');
  }
  assert.ok(gardenMath.some(e=>e.result===0));
});
test('all garden narration, word hints and sound segments are registered',()=>{
  const texts=new Set(narrationClips.map(c=>c.text));
  for(const word of gardenWords){
    for(const text of [gardenWordIntro(word),gardenWordSuccess(word),wordBuildIntro(word)])assert.ok(texts.has(text),text);
    for(let i=0;i<word.text.length;i++){
      assert.ok(texts.has(wordFeedback(word,i).text));assert.ok(texts.has(wordOrderHint(word,i)));
    }
    for(const letter of gardenPreparation(word,[]))assert.ok(texts.has(gardenLetterIntro(word,letter).text));
  }
  for(const n of gardenNumbers)for(const text of [gardenNumberIntro(n),gardenNumberReady(n),gardenNumberSuccess(n)])assert.ok(texts.has(text));
  for(const e of gardenMath)for(const text of [gardenMathIntro(e),gardenMathCount(e),gardenMathSuccess(e)])assert.ok(texts.has(text));
  for(const text of [gardenWelcome,gardenWordsComplete,gardenNumbersComplete,gardenTryAgain,gardenAnswerPrompt])assert.ok(texts.has(text));
});
test('older saves preserve all existing progress and gain empty garden collections',()=>{
  const previous=[{name:'אחד',icon:'🦁',done:['alef'],words:['dag'],numbers:['number-2'],math:['plus-1-1']},{name:'שתיים',icon:'🐰',done:['bet'],words:[],numbers:[],math:[]}];
  const loaded=loadProfiles({getItem:key=>key===progressKey?JSON.stringify(previous):null});
  for(let i=0;i<2;i++){
    for(const key of ['done','words','numbers','math'])assert.deepEqual(loaded[i][key],previous[i][key]);
    for(const key of ['gardenWords','gardenNumbers','gardenMath'])assert.deepEqual(loaded[i][key],[]);
  }
});
test('garden rewards persist independently, award alphabet letters, deduplicate and clear for the selected child only',()=>{
  let profiles=freshProfiles();
  for(const index of [0,1])for(const [kind,id]of [['letter','final-pe'],['gardenWord',gardenWords[0].id],['gardenNumber',gardenNumbers[0].id],['gardenMath',gardenMath[0].id]])profiles=awardLesson(profiles,index,kind,id);
  profiles=awardLesson(profiles,0,'gardenWord',gardenWords[0].id);
  assert.equal(profiles[0].gardenWords.length,1);
  assert.equal(awardLesson(profiles,0,'gardenWord','dag'),profiles);
  const cleared=clearProfileProgress(profiles,0);
  const restored=loadProfiles({getItem:key=>key===progressKey?JSON.stringify(cleared):null});
  for(const key of ['done','words','numbers','math','gardenWords','gardenNumbers','gardenMath'])assert.deepEqual(restored[0][key],[]);
  assert.deepEqual(restored[1],profiles[1]);assert.equal(restored[0].name,profiles[0].name);
});
test('garden content and SVG illustrations exclude unwanted insect names and imagery',()=>{
  const source=readFileSync(new URL('../src/GardenArt.tsx',import.meta.url),'utf8');
  const content=JSON.stringify({gardenWords,gardenNumbers,gardenMath})+narrationClips.filter(c=>c.id.includes('garden-')).map(c=>c.text).join(' ')+source;
  assert.doesNotMatch(content,/cockroach|מקק|תיקן|ג׳וק|ג'וק/iu);
  assert.ok(!content.includes(String.fromCodePoint(0x1fab3)));
  assert.ok(source.includes("caterpillar")&&source.includes("butterfly")&&source.includes("ladybug"));
});
