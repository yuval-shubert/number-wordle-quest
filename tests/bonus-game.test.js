import test from 'node:test';
import assert from 'node:assert/strict';
import { createBonusGame, jumpBonus, tapBonusTarget, stepBonus, createBonusRotation, createBonusOffer, canOpenBonusOffer, openBonusOffer, closeBonusOffer, insectGoal, insectFlight, bonusFinished, runnerSpeed, runnerLayout, bonusClips, bonusKinds, bonusRegistry } from '../src/bonus-game.js';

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
  assert.deepEqual(bonusClips.slice(0,4).map(c=>c.id),['bonus-runner','bonus-insects-flowers','bonus-failed-learning','bonus-done']);
  for(const meta of Object.values(bonusRegistry))for(const text of [meta.intro,meta.success,meta.failure].filter(Boolean))assert.ok(bonusClips.some(clip=>clip.text===text));
  assert.ok(bonusClips.every(c=>/[א-ת]/u.test(c.text)));
});

test('each child gets all seven games in a shuffled bag independently',()=>{
  const take=createBonusRotation(()=>.999);
  const first=Array.from({length:7},()=>take(0));
  assert.deepEqual(new Set(first),new Set(bonusKinds));
  assert.equal(take(1),first[0]);
  assert.equal(take(1),first[1]);
  assert.equal(take(0),first[0]);
});
test('a reshuffle cannot immediately repeat the last game of the previous bag',()=>{
  let draws=0;
  const take=createBonusRotation(()=>draws++===6?0:.999);
  const first=Array.from({length:7},()=>take(0));
  const second=Array.from({length:7},()=>take(0));
  assert.notEqual(second[0],first[6]);
  assert.deepEqual(new Set(second),new Set(bonusKinds));
});
test('reduced motion rewards a discrete jump without requiring animated timing',()=>{
  const jumped=jumpBonus(createBonusGame('runner'),true);
  assert.equal(jumped.score,1);
  assert.equal(jumpBonus(jumped,true),jumped);
  assert.equal(stepBonus(jumped,.05,true).score,1);
});

test('a bonus cannot reopen after losing, finishing, or leaving it',()=>{
  let offer=createBonusOffer();
  assert.equal(canOpenBonusOffer(offer),true);
  offer=openBonusOffer(offer,'runner');
  assert.equal(canOpenBonusOffer(offer),false);
  assert.equal(openBonusOffer(offer,'insects'),offer);
  const closed=closeBonusOffer(offer);
  assert.equal(closed.used,true);
  assert.equal(closed.kind,null);
  assert.equal(canOpenBonusOffer(closed),false);
  assert.equal(openBonusOffer(closed,'runner'),closed);
  assert.equal(closeBonusOffer(closed),closed);
});
test('a new learning task unlocks one new round and preserves the game rotation',()=>{
  const take=createBonusRotation(()=>.999);
  const completed=closeBonusOffer(openBonusOffer(createBonusOffer(),take(0)));
  assert.equal(canOpenBonusOffer(completed),false);
  const nextTask=openBonusOffer(createBonusOffer(),take(0));
  assert.equal(nextTask.kind,'insects');
  assert.equal(canOpenBonusOffer(closeBonusOffer(nextTask)),false);
});

test('runner speeds up gradually with active round time and has a gentle upper limit',()=>{
  assert.equal(runnerSpeed(0),220);
  assert.ok(runnerSpeed(5)<runnerSpeed(15));
  assert.ok(runnerSpeed(15)<runnerSpeed(25));
  assert.equal(runnerSpeed(25),330);
  assert.equal(runnerSpeed(100),330);
  assert.equal(runnerSpeed(-1),220);
  const distances=[0,12,24].map(time=>{
    const before={...createBonusGame('runner'),time};
    const after=stepBonus(before,.05);
    assert.ok(Math.abs((before.obstacle-after.obstacle)-(before.leaf-after.leaf))<1e-10);
    return before.obstacle-after.obstacle;
  });
  assert.ok(distances[0]<distances[1]&&distances[1]<distances[2]);
});
test('accelerating rounds remain jumpable and collectible through the final seconds',()=>{
  for(const dt of [1/60,1/30,1/20]){
    let game=createBonusGame('runner');
    while(game.time<25&&!game.failed){
      if(game.obstacle<=350&&game.obstacle>170&&game.jump===0)game=jumpBonus(game);
      game=stepBonus(game,dt);
    }
    assert.equal(game.failed,false,`full round at ${dt}s per frame`);
    assert.equal(game.time,25);
    assert.ok(game.score>=5,`collectible leaves throughout the round at ${dt}s`);
  }
});

test('tapping a friend starts its flight to a flower and cannot count it twice',()=>{
  const original=createBonusGame('insects');
  const caught=tapBonusTarget(original,0);
  assert.equal(caught.rescued.length,1);
  assert.equal(original.rescued.length,0);
  assert.deepEqual(insectFlight(caught.rescued[0]),{x:22,y:25});
  assert.equal(tapBonusTarget(caught,0),caught);
  const moved=stepBonus(caught,.05);
  assert.ok(insectFlight(moved.rescued[0]).y>25);
  assert.deepEqual(insectFlight(caught.rescued[0],true),{x:20,y:83});
  const arrived={...caught.rescued[0],remaining:0};
  assert.deepEqual(insectFlight(arrived),{x:20,y:83});
});
test('eight friends complete the game after their flights, with no extra taps or rounds',()=>{
  let game=createBonusGame('insects');
  for(let n=0;n<insectGoal;n++){
    game=tapBonusTarget(game,game.targets[0].id);
    game=stepBonus(game,.01);
  }
  assert.equal(game.score,8);
  assert.equal(game.targets.length,0);
  assert.equal(bonusFinished(game),false);
  assert.equal(tapBonusTarget(game,7),game);
  for(let i=0;i<30;i++)game=stepBonus(game,.05);
  assert.equal(game.rescued.length,0);
  assert.equal(bonusFinished(game),true);
  assert.ok(game.time<25);
  assert.equal(stepBonus(game,.05),game);
  assert.equal(canOpenBonusOffer(closeBonusOffer(openBonusOffer(createBonusOffer(),'insects'))),false);
});
