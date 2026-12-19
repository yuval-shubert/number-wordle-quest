import test from 'node:test';
import assert from 'node:assert/strict';
import { createBonusGame, jumpBonus, tapBonusTarget, stepBonus, createBonusRotation, runnerLayout, bonusClips } from '../src/bonus-game.js';

test('each insect scores once even when taps repeat before rendering',()=>{
  const start=createBonusGame('insects');
  const caught=tapBonusTarget(start,0);
  assert.equal(caught.score,1);
  assert.equal(tapBonusTarget(caught,0),caught);
  assert.equal(start.targets.length,3);
  const next=stepBonus(caught,.02);
  assert.equal(next.targets.length,3);
  assert.equal(next.nextId,4);
  assert.equal(tapBonusTarget(next,0),next);
});
test('touching a visible leaf collects it immediately and only once',()=>{
  const start={...createBonusGame('runner'),jump:.6,leaf:220,obstacle:900};
  const collected=stepBonus(start,.02);
  assert.equal(collected.score,1);
  assert.equal(collected.leafCollected,true);
  assert.ok(collected.collectedFor>0);
  assert.equal(stepBonus(collected,.02).score,1);
  assert.equal(jumpBonus(start),start);
});
test('crossing a leaf horizontally is insufficient when it is above or below the caterpillar',()=>{
  for(const jump of [0,1.14]){
    const next=stepBonus({...createBonusGame('runner'),jump,leaf:220,obstacle:900},.001);
    assert.equal(next.score,0);
    assert.equal(next.leafCollected,false);
  }
});
test('a log collision ends the round and freezes score, movement, time, and input',()=>{
  const bumped=stepBonus({...createBonusGame('runner'),score:4,obstacle:280},.02);
  assert.equal(bumped.score,4);
  assert.equal(bumped.failed,true);
  assert.ok(bumped.time<25);
  assert.equal(stepBonus(bumped,.05),bumped);
  assert.equal(jumpBonus(bumped),bumped);
  assert.equal(tapBonusTarget(bumped,0),bumped);
  const retry=createBonusGame('runner');
  assert.equal(retry.failed,false);
  assert.equal(retry.score,0);
  assert.equal(retry.time,0);
});
test('a properly timed jump clears a log and collects its leaf at common frame rates',()=>{
  for(const dt of [1/60,1/30,1/20]){
    let game=createBonusGame('runner'),jumped=false;
    while(game.time<5&&!game.failed){
      if(game.obstacle<=350&&!jumped){game=jumpBonus(game);jumped=true;}
      game=stepBonus(game,dt);
    }
    assert.equal(game.failed,false,`safe jump at ${dt}s`);
    assert.equal(game.score,1);
  }
});
test('walking into a log and landing on it both fail',()=>{
  for(const jumpAt of [0,450]){
    let game=createBonusGame('runner'),jumped=false;
    while(game.time<5&&!game.failed){
      if(jumpAt&&game.obstacle<=jumpAt&&!jumped){game=jumpBonus(game);jumped=true;}
      game=stepBonus(game,1/60);
    }
    assert.equal(game.failed,true);
  }
});
test('a collected leaf reappears on the next pass and can be collected again',()=>{
  const next=stepBonus({...createBonusGame('runner'),leaf:-79,obstacle:900,leafCollected:true,score:1},.02);
  assert.equal(next.leafCollected,false);
  assert.equal(next.leaf,1030);
  const collected=stepBonus({...next,leaf:220,jump:.6},.02);
  assert.equal(collected.score,2);
});
test('drawing and collision geometry share a single scene with a grounded caterpillar',()=>{
  const state={...createBonusGame('runner'),leaf:220};
  const ground=runnerLayout(state),air=runnerLayout({...state,jump:.575});
  assert.equal(ground.player.y-air.player.y,130);
  assert.equal(ground.body.y-air.body.y,130);
  assert.ok(ground.body.y>ground.leaf.y+ground.leaf.height);
  assert.ok(air.body.y<air.leaf.y+air.leaf.height);
  assert.ok(air.body.y+air.body.height>=air.leaf.y);
});
test('round ends after 25 active seconds and ignores later actions',()=>{
  let game=createBonusGame('insects');
  for(let i=0;i<510;i++)game=stepBonus(game,.05);
  assert.equal(game.time,25);
  assert.equal(tapBonusTarget(game,0),game);
  assert.equal(jumpBonus(game),game);
  assert.equal(stepBonus(game,.05),game);
});
test('large frame gaps are capped so returning to a tab cannot consume the round',()=>{
  assert.equal(stepBonus(createBonusGame('runner'),100).time,.05);
  assert.equal(stepBonus(createBonusGame('runner'),-1).time,0);
});
test('reduced motion keeps targets stationary and runner scenery still',()=>{
  for(const kind of ['runner','insects']){
    const game=createBonusGame(kind),next=stepBonus(game,.05,true);
    assert.equal(next.obstacle,game.obstacle);
    assert.equal(next.leaf,game.leaf);
    assert.deepEqual(next.targets,game.targets);
  }
});
test('bonus narration is registered with stable IDs and Hebrew text',()=>{
  assert.deepEqual(bonusClips.map(c=>c.id),['bonus-runner','bonus-insects','bonus-failed','bonus-done']);
  assert.ok(bonusClips.every(c=>/[א-ת]/u.test(c.text)));
});

test('each child alternates independently in the current session',()=>{
  const take=createBonusRotation();
  assert.equal(take(0),'runner');
  assert.equal(take(0),'insects');
  assert.equal(take(1),'runner');
  assert.equal(take(0),'runner');
  assert.equal(take(1),'insects');
  assert.equal(createBonusRotation()(0),'runner');
});
test('reduced motion rewards a discrete jump without requiring animated timing',()=>{
  const jumped=jumpBonus(createBonusGame('runner'),true);
  assert.equal(jumped.score,1);
  assert.equal(jumpBonus(jumped,true),jumped);
  assert.equal(stepBonus(jumped,.05,true).score,1);
});
