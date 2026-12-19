import test from 'node:test';
import assert from 'node:assert/strict';
import { createBonusGame, jumpBonus, tapBonusTarget, stepBonus, createBonusRotation, bonusClips } from '../src/bonus-game.js';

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
test('runner prevents repeated jumps while airborne and rewards a leaf crossing',()=>{
  const jumping=jumpBonus({...createBonusGame('runner'),leaf:22.2});
  assert.equal(jumpBonus(jumping),jumping);
  assert.equal(stepBonus(jumping,.02).score,1);
  assert.equal(stepBonus({...jumping,jump:0},.02).score,0);
});
test('a twig slows the runner without losing score or ending the round',()=>{
  const bumped=stepBonus({...createBonusGame('runner'),score:4,obstacle:22.1},.02);
  assert.equal(bumped.score,4);
  assert.ok(bumped.cooldown>0);
  assert.ok(bumped.time<25);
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
  assert.deepEqual(bonusClips.map(c=>c.id),['bonus-runner','bonus-insects','bonus-done']);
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
