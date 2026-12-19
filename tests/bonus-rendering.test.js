import test from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createServer} from 'vite';

test('runner renders collection and collision feedback from real game state',async t=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},appType:'custom'});
  try {
    const {RunnerScene,InsectScene,InsectProgress}=await server.ssrLoadModule('/src/BonusReward.tsx');
    const {createBonusGame,stepBonus,tapBonusTarget}=await server.ssrLoadModule('/src/bonus-game.js');
    const render=game=>renderToStaticMarkup(createElement(RunnerScene,{game}));
    await t.test('a collected leaf disappears from the track and creates a visible +1 effect',()=>{
      const game={...createBonusGame('runner'),jump:.6,leaf:220,obstacle:900};
      assert.match(render(game),/data-runner-object="leaf"/);
      const collected=stepBonus(game,.02);
      assert.equal(collected.score,1);
      const html=render(collected);
      assert.doesNotMatch(html,/data-runner-object="leaf"/);
      assert.match(html,/data-runner-effect="collected"/);
      assert.match(html,/>\+1<\/text>/);
      const effect=stepBonus({...collected,collectedFor:.01},.02);
      assert.doesNotMatch(render(effect),/data-runner-effect="collected"/);
    });
    await t.test('a collision leaves the scene visible with a tilted, stunned caterpillar and highlighted log',()=>{
      const collided=stepBonus({...createBonusGame('runner'),obstacle:280},.02);
      assert.equal(collided.failed,true);
      const html=render(collided);
      assert.match(html,/data-runner-object="log"/);
      assert.match(html,/class="bonus-caterpillar-hit"/);
      assert.match(html,/rotate\(-24 80 100\)/);
      assert.match(html,/data-runner-effect="hit"/);
      assert.match(html,/#b5513e/);
      assert.doesNotMatch(html,/data-runner-effect="collected"/);
    });
    await t.test('insect taps visibly fly to flowers and fill the eight-friend progress indicator',()=>{
      const caught=stepBonus(tapBonusTarget(createBonusGame('insects'),0),.01);
      const scene=renderToStaticMarkup(createElement(InsectScene,{game:caught,onTap:()=>{}}));
      assert.match(scene,/data-insect-flight="0"/);
      assert.match(scene,/>\+1 ✨<\/b>/);
      assert.equal((scene.match(/class="insect-destination"/g)||[]).length,3);
      const progress=renderToStaticMarkup(createElement(InsectProgress,{score:1,celebrating:true}));
      assert.match(progress,/1 מתוך 8 חברים/);
      assert.equal((progress.match(/class="insect-goal-filled"/g)||[]).length,1);
    });
    await t.test('caterpillar, leaf and log all use one SVG viewport without nested scaling',()=>{
      const html=render(createBonusGame('runner'));
      assert.equal((html.match(/<svg/g)||[]).length,1);
      assert.match(html,/viewBox="0 0 1000 400"/);
      assert.match(html,/translate\(164 231\) scale\(0\.7\)/);
    });
  } finally {await server.close();}
});
