import { test } from 'node:test';
import assert from 'node:assert/strict';
import { letters, words, groups, letterByChar, composeWordStrokes, missingLetters } from '../src/curriculum.js';
import { loadProfiles, freshProfiles, awardLesson, progressKey } from '../src/progress.js';
import { makeWordTiles, placeWordTile } from '../src/word-building.js';
import { sampleStroke, advanceStroke } from '../src/tracing.js';
const allLetters=letters.map(l=>l.id);
const storage=data=>({getItem:key=>data[key]??null});

test('the curriculum contains the full alphabet and all five final forms exactly once',()=>{
  assert.equal(letters.slice(0,22).map(l=>l.letter).join(''),'אבגדהוזחטיכלמנסעפצקרשת');
  assert.equal(letters.slice(22).map(l=>l.letter).join(''),'ךםןףץ');
  assert.equal(new Set(allLetters).size,27);
  assert.ok(groups.every((_,i)=>letters.some(l=>l.group===i)));
});
test('every guide can be traced in order and stays inside the writing surface',()=>{
  for(const letter of letters){
    assert.ok(letter.strokes.length>0,letter.id);
    for(const stroke of letter.strokes){
      assert.ok(stroke.length>=2,letter.id);
      for(const [x,y]of stroke)assert.ok(x>=20&&x<=330&&y>=20&&y<=315,letter.id);
      const samples=sampleStroke(stroke);let progress=0;
      for(const point of samples)progress=advanceStroke(samples,progress,point);
      assert.equal(progress,samples.length-1,letter.id);
    }
  }
});
test('word prerequisites use the actual written final form',()=>{
  const yam=words.find(w=>w.id==='yam');
  assert.deepEqual(missingLetters(yam,['yod','mem']),['final-mem']);
  assert.deepEqual(missingLetters(yam,['yod','final-mem']),[]);
  assert.ok(words.every(w=>missingLetters(w,allLetters).length===0));
});
test('word guides run right to left, including repeated letters and final forms',()=>{
  for(const word of words){
    const {strokes,owners,width}=composeWordStrokes(word.text);
    assert.equal(strokes.length,[...word.text].reduce((n,c)=>n+letterByChar[c].strokes.length,0));
    assert.equal(owners.length,strokes.length);
    for(let char=1;char<word.text.length;char++){
      const right=strokes.filter((_,i)=>owners[i]===char-1).flat().map(p=>p[0]);
      const left=strokes.filter((_,i)=>owners[i]===char).flat().map(p=>p[0]);
      assert.ok(Math.min(...right)>Math.max(...left),word.id);
    }
    for(const stroke of strokes){
      for(const [x,y]of stroke)assert.ok(x>=0&&x<=width&&y>=0&&y<=340,word.id);
      const samples=sampleStroke(stroke);let progress=0;
      for(const point of samples)progress=advanceStroke(samples,progress,point);
      assert.equal(progress,samples.length-1,word.id);
    }
  }
});
test('word tiles require the correct next letter and separate repeated copies',()=>{
  for(const {text}of words){
    const tiles=makeWordTiles(text);let chosen=[];
    for(const char of text){
      const tile=tiles.find(t=>t.letter===char&&!chosen.includes(t.id));
      chosen=placeWordTile(text,chosen,tile);
      assert.equal(placeWordTile(text,chosen,tile),chosen);
    }
    assert.equal(chosen.length,text.length,text);
  }
  const tiles=makeWordTiles('דג');const empty=[];
  assert.equal(placeWordTile('דג',empty,tiles.find(t=>t.letter==='ג')),empty);
  assert.equal(placeWordTile('דג',empty,{id:99,letter:'ד'}),empty);
});
test('existing POC stars migrate without losing either child’s progress',()=>{
  const old=[{name:'אחד',icon:'🦁',done:[0,2]},{name:'שתיים',icon:'🐰',done:[1]}];
  const migrated=loadProfiles(storage({'letter-quest-v1':JSON.stringify(old)}));
  assert.deepEqual(migrated[0].done,['alef','gimel']);
  assert.deepEqual(migrated[1].done,['bet']);
  assert.deepEqual(migrated[0].words,[]);
});
test('awards persist across reloads, remain separate per child, and never duplicate',()=>{
  let profiles=freshProfiles();
  profiles=awardLesson(profiles,0,'letter','dalet');
  profiles=awardLesson(profiles,0,'letter','gimel');
  profiles=awardLesson(profiles,0,'word','dag');
  profiles=awardLesson(profiles,0,'word','dag');
  const reloaded=loadProfiles(storage({[progressKey]:JSON.stringify(profiles)}));
  assert.deepEqual(reloaded[0].words,['dag']);
  assert.deepEqual(reloaded[1].done,[]);
  assert.deepEqual(reloaded[1].words,[]);
  assert.deepEqual(missingLetters(words.find(w=>w.id==='dag'),reloaded[0].done),[]);
});
test('damaged storage recovers, while unknown lesson IDs cannot award stars',()=>{
  assert.deepEqual(loadProfiles(storage({[progressKey]:'bad JSON'})),freshProfiles());
  const fresh=freshProfiles();assert.equal(awardLesson(fresh,0,'word','bogus'),fresh);
  const saved=JSON.stringify([{done:['alef','missing','alef'],words:['dag','bogus']},null]);
  const result=loadProfiles(storage({[progressKey]:saved}));
  assert.deepEqual(result[0].done,['alef']);
  assert.deepEqual(result[1],fresh[1]);
});
