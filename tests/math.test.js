import { test } from 'node:test';
import assert from 'node:assert/strict';
import { numbers, mathExercises, mathChoices, numberIntro, numberReady, numberSuccess, mathIntro, mathCountPrompt, mathSuccess, mathTryAgain, mathAnswerPrompt } from '../src/math-curriculum.js';
import { createExerciseState, joinExercise, tapExerciseObject, answerExercise } from '../src/math-activity.js';
import { freshProfiles, awardLesson, loadProfiles, progressKey } from '../src/progress.js';
import { sampleStroke, advanceStroke } from '../src/tracing.js';
import { narrationClips } from '../src/narration-clips.js';

test('numbers zero through ten have complete, traceable digit guides',()=>{
  assert.deepEqual(numbers.map(n=>n.value),Array.from({length:11},(_,i)=>i));
  for(const n of numbers)for(const stroke of n.strokes){
    for(const [x,y]of stroke)assert.ok(x>=0&&x<n.width&&y>=0&&y<340,n.id);
    const samples=sampleStroke(stroke);let progress=0;
    for(const point of samples)progress=advanceStroke(samples,progress,point);
    assert.equal(progress,samples.length-1,n.id);
  }
  const ten=numbers[10];
  assert.ok(Math.max(...ten.strokes.slice(0,2).flat().map(p=>p[0]))<Math.min(...ten.strokes.slice(2).flat().map(p=>p[0])),'10 is written left to right');
});
test('math stays within ten and covers adding zero and taking everything away',()=>{
  assert.equal(new Set(mathExercises.map(e=>e.id)).size,mathExercises.length);
  for(const e of mathExercises){
    assert.equal(e.result,e.op==='plus'?e.a+e.b:e.a-e.b);
    assert.ok(e.a>=0&&e.b>=0&&e.result>=0&&Math.max(e.a,e.b,e.result)<=10);
    const choices=mathChoices(e.result);
    assert.ok(choices.includes(e.result));assert.equal(new Set(choices).size,4);
    assert.ok(choices.every(n=>n>=0&&n<=10));
  }
  assert.ok(mathExercises.some(e=>e.op==='plus'&&e.b===0));
  assert.ok(mathExercises.some(e=>e.op==='minus'&&e.result===0));
});
test('every exercise joins or removes objects, counts exactly the remainder, then accepts its answer',()=>{
  for(const e of mathExercises){
    let state=createExerciseState();
    assert.equal(answerExercise(e,state,e.result),state,'cannot answer before manipulating objects');
    if(e.op==='plus')state=joinExercise(e,state);
    else for(let i=0;i<e.b;i++)state=tapExerciseObject(e,state,i);
    assert.equal(state.removed.length,e.op==='minus'?e.b:0,e.id);
    const total=e.op==='plus'?e.result:e.a;
    for(let i=0;i<total;i++)if(!state.removed.includes(i))state=tapExerciseObject(e,state,i);
    assert.equal(state.counted.length,e.result,e.id);
    assert.equal(state.phase,'answer',e.id);
    const wrong=mathChoices(e.result).find(n=>n!==e.result);
    const retry=answerExercise(e,state,wrong);
    assert.equal(retry.phase,'answer');assert.equal(retry.hint,true);
    const done=answerExercise(e,retry,e.result);
    assert.equal(done.phase,'done');assert.equal(done.hint,false);
    assert.equal(answerExercise(e,done,e.result),done,'cannot complete twice');
  }
});
test('the same apple cannot be removed or counted twice; removed apples cannot be counted',()=>{
  const e=mathExercises.find(e=>e.op==='minus'&&e.a===4&&e.b===2);
  let state=tapExerciseObject(e,createExerciseState(),0);
  assert.equal(tapExerciseObject(e,state,0),state);
  state=tapExerciseObject(e,state,1);
  assert.equal(state.phase,'count');
  assert.equal(tapExerciseObject(e,state,0),state);
  state=tapExerciseObject(e,state,2);
  assert.equal(tapExerciseObject(e,state,2),state);
  assert.equal(tapExerciseObject(e,state,99),state);
});
test('zero-result subtraction goes straight to choosing zero without waiting for nonexistent apples',()=>{
  const e=mathExercises.find(e=>e.op==='minus'&&e.result===0);
  let state=createExerciseState();for(let i=0;i<e.a;i++)state=tapExerciseObject(e,state,i);
  assert.equal(state.phase,'answer');assert.equal(state.counted.length,0);
  assert.equal(answerExercise(e,state,0).phase,'done');
});
test('math progress survives reload, preserves alphabet progress and is separate per explorer',()=>{
  let profiles=freshProfiles();
  profiles=awardLesson(profiles,0,'letter','alef');
  profiles=awardLesson(profiles,0,'number','number-0');
  profiles=awardLesson(profiles,0,'math','plus-1-1');
  profiles=awardLesson(profiles,0,'math','plus-1-1');
  const restored=loadProfiles({getItem:key=>key===progressKey?JSON.stringify(profiles):null});
  assert.deepEqual(restored[0].done,['alef']);
  assert.deepEqual(restored[0].numbers,['number-0']);assert.deepEqual(restored[0].math,['plus-1-1']);
  assert.deepEqual(restored[1].numbers,[]);assert.deepEqual(restored[1].math,[]);
  const older=loadProfiles({getItem:key=>key===progressKey?JSON.stringify([{done:['alef'],words:['dag']},{done:[],words:[]}]):null});
  assert.deepEqual(older[0].numbers,[]);assert.deepEqual(older[0].words,['dag']);
});
test('counting, explanation and encouragement audio is bundled for every math activity',()=>{
  const texts=new Set(narrationClips.map(c=>c.text));
  for(const number of numbers)for(const text of [numberIntro(number),numberReady(number),numberSuccess(number),number.name])assert.ok(texts.has(text),text);
  for(const e of mathExercises)for(const text of [mathIntro(e),mathCountPrompt(e),mathSuccess(e)])assert.ok(texts.has(text),text);
  for(const text of [mathTryAgain,mathAnswerPrompt])assert.ok(texts.has(text));
});

test('separate addition groups share a counter and either group can be counted first',()=>{
  const e=mathExercises.find(e=>e.op==='plus'&&e.a===2&&e.b===1);
  let state=joinExercise(e,createExerciseState());
  state=tapExerciseObject(e,state,2); // The second group's first apple has ID a.
  assert.equal(state.counted.length,1);
  assert.equal(tapExerciseObject(e,state,2),state);
  state=tapExerciseObject(e,state,0);
  assert.equal(state.phase,'count');
  state=tapExerciseObject(e,state,1);
  assert.deepEqual(state.counted,[2,0,1]);
  assert.equal(state.phase,'answer');
  assert.equal(answerExercise(e,state,3).phase,'done');
});
