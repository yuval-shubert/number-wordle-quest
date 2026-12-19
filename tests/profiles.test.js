import test from 'node:test';
import assert from 'node:assert/strict';
import {createProfile, freshProfiles, loadProfiles, awardLesson, clearProfileProgress, profileIcons, progressKey} from '../src/progress.js';
import {readVoicePreferences,defaultVoice} from '../src/voices.js';
const storage=data=>({getItem:key=>data[key]??null});

test('create a named profile with a chosen icon and separate empty progress',()=>{
  const first=createProfile('  יובל  ','🦋'),second=createProfile('נועה','🐛');
  assert.equal(first.name,'יובל');
  assert.equal(first.icon,'🦋');
  for(const key of ['done','words','numbers','math','gardenWords','gardenNumbers','gardenMath']){
    assert.deepEqual(first[key],[]);
    assert.notEqual(first[key],second[key]);
  }
  assert.ok(profileIcons.every(item=>createProfile('שם',item.icon)));
});
test('empty or oversized names and unsupported icons cannot create profiles',()=>{
  for(const name of ['', '   ',null,undefined,'א'.repeat(25)])assert.equal(createProfile(name,'🦋'),null);
  assert.equal(createProfile('שם','bogus'),null);
  assert.ok(createProfile('א'.repeat(24),'🦋'));
});
test('additional profiles survive reload without changing the two existing explorers',()=>{
  const original=awardLesson(freshProfiles(),0,'letter','alef');
  const profiles=[...original,createProfile('נועה','🐛'),createProfile('יובל','🐞')];
  let updated=awardLesson(profiles,2,'word','dag');
  updated=awardLesson(updated,3,'number','number-3');
  const reloaded=loadProfiles(storage({[progressKey]:JSON.stringify(updated)}));
  assert.equal(reloaded.length,4);
  assert.deepEqual(reloaded.slice(0,2),original);
  assert.deepEqual(reloaded[2].words,['dag']);
  assert.deepEqual(reloaded[2].numbers,[]);
  assert.deepEqual(reloaded[3].numbers,['number-3']);
  const cleared=clearProfileProgress(reloaded,2);
  assert.deepEqual(cleared[2].words,[]);
  assert.equal(cleared[2].name,'נועה');
  assert.equal(cleared[2].icon,'🐛');
  assert.equal(cleared[3],reloaded[3]);
});
test('voice choices retain their index and new profiles receive the default voice',()=>{
  const saved=storage({'letter-quest-voices-v1':JSON.stringify(['maya','shira'])});
  assert.deepEqual(readVoicePreferences(saved,4),['maya','shira',defaultVoice,defaultVoice]);
  const changed=storage({'letter-quest-voices-v1':JSON.stringify(['maya','shira','carmit','noa'])});
  assert.deepEqual(readVoicePreferences(changed,4),['maya','shira','carmit','noa']);
  assert.deepEqual(readVoicePreferences({getItem(){throw Error('blocked');}},3),Array(3).fill(defaultVoice));
});
test('malformed extra profiles recover without losing healthy profiles',()=>{
  const profiles=[...freshProfiles(),null,{name:'נעם',icon:'🦋',done:['alef','bogus']}];
  const loaded=loadProfiles(storage({[progressKey]:JSON.stringify(profiles)}));
  assert.equal(loaded.length,4);
  assert.equal(loaded[2].name,'חבר חדש');
  assert.equal(loaded[2].icon,'🦋');
  assert.deepEqual(loaded[3].done,['alef']);
  assert.deepEqual(loadProfiles(storage({[progressKey]:'[]'})),freshProfiles());
});
