import test from 'node:test';
import assert from 'node:assert/strict';
import {createBonusGame,stepBonus,bonusFinished,bonusRegistry,bonusResult,createBonusOffer,openBonusOffer,closeBonusOffer,canOpenBonusOffer} from '../src/bonus-game.js';
import {playgroundInput,pointerToPlayground,playgroundKinds,movingKinds,objectBox,playgroundLayout} from '../src/playground-games.js';
const seeded=kind=>createBonusGame(kind,()=>.37);
const hazardKinds={turtle:'rock',fish:'jellyfish',puppies:'cone'};
const rewardKinds={turtle:'star',fish:'bubble',puppies:'badge'};

test('all five new games have Hebrew instructions, outcome messages and a 25-second limit',()=>{
  assert.equal(playgroundKinds.length,5);
  for(const kind of playgroundKinds){
    assert.match(bonusRegistry[kind].intro,/[א-ת]/);
    let game=seeded(kind);
    for(let i=0;i<510;i++)game=stepBonus(game,.05);
    assert.ok(bonusFinished(game));
    assert.ok(game.time<=25);
    assert.equal(stepBonus(game,.05),game);
    assert.equal(playgroundInput(game,{type:'direction',dx:1,dy:0}),game);
    assert.ok(bonusResult(game).spoken);
    const closed=closeBonusOffer(openBonusOffer(createBonusOffer(),kind));
    assert.equal(canOpenBonusOffer(closed),false);
  }
});
test('seeded simulations are immutable and repeatable under repeated React state evaluation',()=>{
  for(const kind of playgroundKinds){
    const game=seeded(kind),original=structuredClone(game);
    assert.deepEqual(stepBonus(game,.05),stepBonus(game,.05));
    assert.deepEqual(game,original);
    assert.deepEqual(game,seeded(kind));
  }
});
test('each rabbit receives one carrot with visible feedback and eight rabbits finish the task',()=>{
  let game=seeded('bunnies');
  assert.equal(game.actors.length,2);
  const id=game.actors[0].id;
  const fed=playgroundInput(game,{type:'tap',id});
  assert.equal(fed.score,1);assert.equal(fed.effects.length,1);
  assert.equal(playgroundInput(fed,{type:'tap',id}),fed);
  game=fed;
  for(let i=0;i<500&&!bonusFinished(game);i++){
    if(game.actors[0])game=playgroundInput(game,{type:'tap',id:game.actors[0].id});
    game=stepBonus(game,.05);
    assert.ok(game.actors.length<=2);
  }
  assert.equal(game.score,8);assert.equal(game.failed,false);assert.equal(bonusFinished(game),true);
  assert.ok(game.time<25);
});
test('only sparkling bubbles earn points; ordinary bubbles give a gentle hint',()=>{
  let game=seeded('bubbles');
  game={...game,actors:game.actors.map((a,i)=>({...a,glowing:i!==0}))};
  const plain=playgroundInput(game,{type:'tap',id:game.actors[0].id});
  assert.equal(plain.score,0);assert.ok(plain.hintFor>0);assert.equal(plain.failed,false);
  const correct=playgroundInput(plain,{type:'tap',id:game.actors[1].id});
  assert.equal(correct.score,1);assert.equal(correct.hintFor,0);
  assert.equal(playgroundInput(correct,{type:'tap',id:game.actors[1].id}),correct);
});
test('sparkling bubbles can be collected to completion and never overcrowd the field',()=>{
  let game=seeded('bubbles');
  for(let i=0;i<500&&!bonusFinished(game);i++){
    const target=game.actors.find(a=>a.glowing);
    if(target)game=playgroundInput(game,{type:'tap',id:target.id});
    game=stepBonus(game,.05);
    assert.ok(game.actors.length<=5);
  }
  assert.equal(game.score,8);assert.equal(bonusFinished(game),true);assert.ok(game.time<25);
});
test('rocks, jellyfish and cones end a round; collected objects disappear and score once',()=>{
  for(const kind of movingKinds){
    let game={...seeded(kind),time:2,spawnIn:10,objects:[{id:100,x:500,y:310,kind:hazardKinds[kind]}]};
    const hit=stepBonus(game,.01);
    assert.equal(hit.failed,true,kind);assert.equal(stepBonus(hit,.05),hit);
    game={...game,objects:[{id:101,x:500,y:310,kind:rewardKinds[kind]}]};
    const collected=stepBonus(game,.01);
    assert.equal(collected.score,1);assert.equal(collected.objects.length,0);assert.equal(collected.effects.length,1);
    assert.equal(stepBonus(collected,.01).score,1);
  }
});
test('pointer input is scaled and clamped, and directional buttons align with collectible lanes',()=>{
  const rect={left:100,top:40,width:500,height:200};
  assert.deepEqual(pointerToPlayground(350,140,rect),{x:500,y:200});
  assert.deepEqual(pointerToPlayground(-100,900,rect),{x:80,y:320});
  for(const kind of movingKinds){
    let game=playgroundInput(seeded(kind),{type:'direction',dx:-1,dy:0});
    assert.equal(game.aim.x,220);
    game=playgroundInput(game,{type:'direction',dx:1,dy:0});assert.equal(game.aim.x,500);
    game=playgroundInput(game,{type:'direction',dx:1,dy:0});assert.equal(game.aim.x,780);
    game=playgroundInput(game,{type:'direction',dx:1,dy:0});assert.equal(game.aim.x,780);
  }
  const fish=playgroundInput(seeded('fish'),{type:'move',x:900,y:80});
  assert.equal(fish.player.x,500);assert.deepEqual(fish.aim,{x:900,y:80});
  const moved=stepBonus(fish,.05);assert.ok(moved.player.x>500&&moved.player.x<900);
});
test('dragging or shifting lanes cannot teleport through a hazard',()=>{
  for(const kind of movingKinds){
    let game={...seeded(kind),time:2,spawnIn:10,player:{x:220,y:310},aim:{x:220,y:310},lane:0,objects:[{id:100,x:500,y:220,kind:hazardKinds[kind]}]};
    if(kind==='puppies'){
      game=playgroundInput(game,{type:'direction',dx:1,dy:0});
      game=playgroundInput(game,{type:'direction',dx:1,dy:0});
    }else game=playgroundInput(game,{type:'move',x:780,y:310});
    for(let i=0;i<45&&!game.failed;i++)game=stepBonus(game,.016);
    assert.equal(game.failed,true,kind);
  }
});
test('obstacle rows always leave a reachable route and the fish can collect all eight bubbles',()=>{
  for(const kind of movingKinds)for(const dt of [1/60,1/30,1/20]){
    let game=seeded(kind),aimX=500;
    for(let i=0;i<2000&&!bonusFinished(game);i++){
      const front=game.objects.filter(o=>o.kind===hazardKinds[kind]&&o.y>=0&&o.y<390).sort((a,b)=>b.y-a.y)[0];
      if(front){const target=game.objects.find(o=>o.id===front.id+1);if(target)aimX=target.x;}
      if(kind==='puppies'){
        if(Math.abs(game.aim.x-aimX)>1)game=playgroundInput(game,{type:'direction',dx:Math.sign(aimX-game.aim.x),dy:0});
      }else game=playgroundInput(game,{type:'move',x:aimX,y:310});
      game=stepBonus(game,dt);
      for(const hazard of game.objects.filter(o=>o.kind===hazardKinds[kind])){
        const collectible=game.objects.find(o=>o.id===hazard.id+1);
        if(collectible)assert.notEqual(collectible.x,hazard.x);
      }
    }
    assert.equal(game.failed,false,`${kind} at ${dt}`);
    assert.equal(bonusFinished(game),true);
    if(kind==='fish')assert.equal(game.score,8);else assert.equal(game.time,25);
  }
});
test('reduced motion uses timed stationary decisions with fair time to choose a route',()=>{
  for(const kind of movingKinds){
    let game=seeded(kind);
    for(let i=0;i<22;i++)game=stepBonus(game,.05,true);
    assert.equal(game.failed,false);assert.equal(game.objects.length,2);
    assert.ok(game.decisionIn>2);
    const before=structuredClone(game.objects);
    game=stepBonus(game,.05,true);assert.deepEqual(game.objects,before);
    const collectible=game.objects.find(o=>o.kind===rewardKinds[kind]);
    if(kind==='puppies'){
      while(game.aim.x!==collectible.x)game=playgroundInput(game,{type:'direction',dx:Math.sign(collectible.x-game.aim.x),dy:0},true);
    }else game=playgroundInput(game,{type:'move',x:collectible.x,y:310},true);
    for(let i=0;i<58;i++)game=stepBonus(game,.05,true);
    assert.equal(game.failed,false);assert.equal(game.score,1);
  }
});
test('collision boxes and drawings use one scene coordinate system',()=>{
  for(const kind of movingKinds){
    const state=seeded(kind),{player,body}=playgroundLayout(state);
    assert.ok(body.x>=player.x&&body.y>=player.y);
    assert.ok(body.x+body.width<=player.x+player.width);
    const box=objectBox({x:220,y:310,kind:hazardKinds[kind]});
    assert.equal(box.x+box.width/2,220);assert.equal(box.y+box.height/2,310);
  }
});
