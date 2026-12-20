import test from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createServer} from 'vite';

test('new animal games render their controls, objectives and action feedback',async t=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},appType:'custom'});
  try{
    const {PlaygroundScene,PlaygroundProgress,PlaygroundControls}=await server.ssrLoadModule('/src/PlaygroundGames.tsx');
    const {createBonusGame,stepBonus}=await server.ssrLoadModule('/src/bonus-game.js');
    const {playgroundInput}=await server.ssrLoadModule('/src/playground-games.js');
    const render=(Component,props)=>renderToStaticMarkup(createElement(Component,props));
    const start=kind=>createBonusGame(kind,()=>.37);
    const scene=game=>render(PlaygroundScene,{game,reduced:false,onInput:()=>{}});
    await t.test('rabbits get carrots and a visible +1 when fed',()=>{
      const game=start('bunnies');
      assert.equal((scene(game).match(/נותנים גזר לארנב/g)||[]).length,2);
      const fed=playgroundInput(game,{type:'tap',id:game.actors[0].id});
      const html=scene(fed);
      assert.match(html,/data-playground-effect="fed"/);
      assert.match(html,/bunny-carrot/);
      assert.match(html,/>\+1 🥕<\/b>/);
      const progress=render(PlaygroundProgress,{game:fed,reduced:false});
      assert.match(progress,/1 מתוך 8/);
      assert.match(progress,/הארנב קיבל גזר/);
    });
    await t.test('octopus bubbles visibly distinguish correct sparkling targets',()=>{
      const game=start('bubbles');
      game.actors=game.actors.map((a,i)=>({...a,glowing:i===0}));
      const html=scene(game);
      assert.match(html,/בועה נוצצת עם כוכב/);assert.match(html,/בועה רגילה בלי כוכב/);
      assert.match(html,/class="bubble-star"/);assert.match(html,/playground-octopus/);
      const popped=playgroundInput(game,{type:'tap',id:game.actors[0].id});
      assert.match(scene(popped),/data-playground-effect="popped"/);
      const ordinary=playgroundInput(game,{type:'tap',id:game.actors[1].id});
      assert.match(render(PlaygroundProgress,{game:ordinary,reduced:false}),/זו בועה רגילה/);
    });
    await t.test('all movement games use one viewport for the player, hazards and collections',()=>{
      for(const [kind,hazard,reward] of [['turtle','rock','star'],['fish','jellyfish','bubble'],['puppies','cone','badge']]){
        const game={...start(kind),objects:[{id:100,x:220,y:170,kind:hazard},{id:101,x:780,y:170,kind:reward}]};
        const html=scene(game);
        assert.equal((html.match(/<svg/g)||[]).length,1);
        assert.match(html,/viewBox="0 0 1000 400"/);
        assert.ok(html.includes(`data-playground-object="${hazard}"`));
        assert.ok(html.includes(`data-playground-player="${kind}"`));
        const collected=stepBonus({...game,time:2,spawnIn:10,objects:[{id:101,x:500,y:310,kind:reward}]},.01);
        assert.match(scene(collected),/data-playground-effect="collected"/);
        const collided=stepBonus({...game,time:2,spawnIn:10,objects:[{id:100,x:500,y:310,kind:hazard}]},.01);
        assert.equal(collided.failed,true);
        assert.match(scene(collided),/rotate\(-20 80 75\)/);
      }
    });
    await t.test('large directional controls are labeled, pauseable, and simplified for reduced motion',()=>{
      for(const kind of ['turtle','fish','puppies']){
        const html=render(PlaygroundControls,{kind,onInput:()=>{},disabled:false,reduced:false});
        assert.match(html,/aria-label="שמאלה"/);assert.match(html,/aria-label="ימינה"/);
        assert.equal((html.match(/<button/g)||[]).length,kind==='fish'?4:2);
        const paused=render(PlaygroundControls,{kind,onInput:()=>{},disabled:true,reduced:false});
        assert.equal((paused.match(/disabled=""/g)||[]).length,kind==='fish'?4:2);
      }
      const reduced=render(PlaygroundControls,{kind:'fish',onInput:()=>{},disabled:false,reduced:true});
      assert.equal((reduced.match(/<button/g)||[]).length,2);
    });
  }finally{await server.close();}
});
