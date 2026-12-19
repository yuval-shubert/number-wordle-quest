import { test } from 'node:test';
import assert from 'node:assert/strict';
import { words, wordSounds, wordFeedback, wordBuildIntro, wordOrderHint } from '../src/curriculum.js';
import { narrationClips } from '../src/narration-clips.js';
import { dropWordTile, findDropSlot, makeWordTiles } from '../src/word-building.js';

test('every letter has a context sound and beginning/middle/end feedback in its word',()=>{
  const texts=new Set(narrationClips.map(c=>c.text));
  for(const word of words){
    assert.equal(wordSounds[word.id].length,word.text.length);
    assert.ok(texts.has(wordBuildIntro(word)));
    for(let i=0;i<word.text.length;i++){
      const feedback=wordFeedback(word,i);
      assert.ok(texts.has(feedback.text));
      assert.ok(feedback.parts.some(part=>part.ipa===wordSounds[word.id][i].ipa));
      assert.ok(texts.has(wordOrderHint(word,i)));
      if(i===0)assert.match(feedback.text,/מתחילה/);
      else if(i===word.text.length-1)assert.match(feedback.text,/בסוף/);
      else assert.match(feedback.text,/באמצע/);
    }
  }
});
test('contextual sounds distinguish soft bet and pe and consonants from vowel vav',()=>{
  assert.equal(wordSounds.lev[1].ipa,'v');
  assert.equal(wordSounds.sefer[1].ipa,'fˈe');
  assert.equal(wordSounds.perah[0].ipa,'pˈe');
  assert.equal(wordSounds.balon[2].ipa,'ˈo');
  assert.equal(wordSounds.hatul[2].ipa,'ˈu');
  assert.ok(wordSounds.hatul[2].vowel);
});
test('dragging requires the next correct letter in the next correct slot',()=>{
  const tiles=makeWordTiles('ים'), yod=tiles.find(t=>t.letter==='י'),mem=tiles.find(t=>t.letter==='ם');
  let chosen=[];
  assert.equal(dropWordTile('ים',chosen,mem,1).chosen,chosen,'cannot place the last letter first');
  assert.equal(dropWordTile('ים',chosen,yod,1).chosen,chosen,'correct letter in the wrong slot stays in the bank');
  const first=dropWordTile('ים',chosen,yod,0);assert.equal(first.reason,'placed');chosen=first.chosen;
  assert.equal(dropWordTile('ים',chosen,yod,0).chosen,chosen,'cannot reuse an already placed tile');
  assert.equal(dropWordTile('ים',chosen,mem,1).chosen.length,2);
  const word=words.find(w=>w.id==='yam');
  assert.match(wordOrderHint(word,0),/הראשונה/);assert.match(wordOrderHint(word,0),/יוֹד/);
  assert.match(wordOrderHint(word,1),/האחרונה/);assert.match(wordOrderHint(word,1),/מֵם סוֹפִית/);
});
test('drop hit testing handles right-to-left slots and drops outside the board',()=>{
  const rects=[{left:200,right:260,top:50,bottom:130},{left:120,right:180,top:50,bottom:130}];
  assert.equal(findDropSlot(rects,230,80),0);
  assert.equal(findDropSlot(rects,150,80),1);
  assert.equal(findDropSlot(rects,190,80),-1);
  assert.equal(findDropSlot(rects,230,140),-1);
});
