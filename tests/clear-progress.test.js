import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshProfiles, awardLesson, clearProfileProgress, loadProfiles, progressKey } from '../src/progress.js';

test('clearing one explorer resets every adventure without changing the other explorer or mutating existing progress',()=>{
  let profiles=freshProfiles();
  for(const index of [0,1])for(const [kind,id]of [['letter','alef'],['word','dag'],['number','number-3'],['math','plus-1-1']])profiles=awardLesson(profiles,index,kind,id);
  const original=structuredClone(profiles);
  const cleared=clearProfileProgress(profiles,0);
  for(const key of ['done','words','numbers','math'])assert.deepEqual(cleared[0][key],[]);
  assert.equal(cleared[0].name,profiles[0].name);assert.equal(cleared[0].icon,profiles[0].icon);
  assert.equal(cleared[1],profiles[1]);assert.deepEqual(profiles,original);
  assert.equal(clearProfileProgress(profiles,-1),profiles);
  assert.equal(clearProfileProgress(profiles,2),profiles);
});

test('persisting an empty collection prevents legacy progress returning and preserves voice preferences',()=>{
  const data=new Map([
    ['letter-quest-v1',JSON.stringify([{name:'אחד',icon:'🦁',done:[0,1,2]},{name:'שתיים',icon:'🐰',done:[1]}])],
    ['letter-quest-voices-v1',JSON.stringify(['maya','shira'])],
  ]);
  const storage={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};
  const profiles=loadProfiles(storage);
  const cleared=clearProfileProgress(profiles,0);
  storage.setItem(progressKey,JSON.stringify(cleared));
  const reloaded=loadProfiles(storage);
  assert.deepEqual(reloaded[0].done,[]);assert.deepEqual(reloaded[0].words,[]);
  assert.deepEqual(reloaded[0].numbers,[]);assert.deepEqual(reloaded[0].math,[]);
  assert.deepEqual(reloaded[1].done,['bet']);
  assert.equal(data.get('letter-quest-voices-v1'),'["maya","shira"]');
});
