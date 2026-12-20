import { useRef, type PointerEvent } from 'react';
import { PlaygroundArt, PlaygroundShapes, type PlaygroundPicture } from './PlaygroundArt';
import { movingKinds, playgroundInput, playgroundLayout, objectBox, pointerToPlayground } from './playground-games.js';
import { bonusRegistry, type createBonusGame } from './bonus-game.js';
export type BonusKind='runner'|'insects'|'bunnies'|'turtle'|'fish'|'bubbles'|'puppies';
export type PlaygroundState=ReturnType<typeof createBonusGame>;
export type GameInput={type:'tap';id:number}|{type:'move';x:number;y:number}|{type:'direction';dx:number;dy:number};
export { playgroundInput };
export function PlaygroundProgress({game,reduced}:{game:PlaygroundState;reduced:boolean}){
  const meta=bonusRegistry[game.kind as BonusKind];
  const goal=meta.goal;
  const celebrating=game.effects.some(e=>e.glowing)||game.collectedFor>0;
  const hint=game.hintFor>0?'זו בועה רגילה. נחפש בועה נוצצת עם כוכב!':celebrating&&'collected' in meta?meta.collected:meta.hint;
  return <div className="playground-progress">
    <strong role="status">{hint}</strong>
    {goal>0?<div className="playground-goal" dir="ltr" aria-label={`${game.score} מתוך ${goal}`}>{Array.from({length:goal},(_,i)=><span key={i} className={i<game.score?'playground-goal-filled':''} aria-hidden="true">{i<game.score?meta.reward:'○'}</span>)}</div>:<><label>מתקדמים אל {game.kind==='turtle'?'הים':'החבר שמחכה להצלה'} <progress max={25} value={game.time}/></label></>}
    {reduced&&movingKinds.includes(game.kind)&&game.objects.length>0&&<small>בוחרים מקום פנוי · עוד {Math.ceil(game.decisionIn)} שניות</small>}
  </div>;
}
export function PlaygroundScene({game,reduced,onInput}:{game:PlaygroundState;reduced:boolean;onInput:(action:GameInput)=>void}){
  return movingKinds.includes(game.kind)?<MovingScene game={game} reduced={reduced} onInput={onInput}/>:<TappingScene game={game} reduced={reduced} onInput={onInput}/>;
}
function TappingScene({game,reduced,onInput}:{game:PlaygroundState;reduced:boolean;onInput:(action:GameInput)=>void}){
  const bunnies=game.kind==='bunnies';
  return <div className={`playground-tapping ${bunnies?'playground-meadow':'playground-ocean'}`}>
    {bunnies?[0,1,2,3].map(slot=><span key={slot} className="bunny-burrow" style={{left:`${slot%2?75:25}%`,top:`${slot<2?30:67.5}%`}} aria-hidden="true"/>):<div className="playground-octopus" aria-hidden="true"><PlaygroundArt kind="octopus"/></div>}
    {game.actors.map(a=><button key={a.id} className={`playground-target ${bunnies?'playground-bunny':a.glowing?'playground-sparkling':'playground-plain-bubble'}`} style={{left:`${a.x/10}%`,top:`${a.y/4}%`}} aria-label={bunnies?'נותנים גזר לארנב':a.glowing?'בועה נוצצת עם כוכב':'בועה רגילה בלי כוכב'} onClick={()=>onInput({type:'tap',id:a.id})}>
      <PlaygroundArt kind={bunnies?'bunny':'bubble'}/>{!bunnies&&a.glowing&&<span className="bubble-star" aria-hidden="true">★</span>}
    </button>)}
    {game.effects.map(e=><div key={e.id} data-playground-effect={bunnies?'fed':'popped'} className={`playground-tap-effect ${e.glowing?'':'playground-miss'}`} style={{left:`${e.x/10}%`,top:`${e.y/4-(reduced?0:(1-e.life/.85)*8)}%`,opacity:Math.min(1,e.life*3)}} aria-hidden="true">
      {bunnies?<><PlaygroundArt kind="bunny"/><span className="bunny-carrot"><PlaygroundArt kind="carrot"/></span></>:<span className="bubble-pop">✧ ✦ ✧</span>}
      <b>{e.glowing?'+1 '+(bunnies?'🥕':'✨'):'○'}</b>
    </div>)}
  </div>;
}
function MovingScene({game,reduced,onInput}:{game:PlaygroundState;reduced:boolean;onInput:(action:GameInput)=>void}){
  const start=useRef<{x:number;pointer:number}|null>(null);
  const laneGame=game.kind==='puppies';
  const layout=playgroundLayout(game);
  function aim(e:PointerEvent<HTMLDivElement>){const p=pointerToPlayground(e.clientX,e.clientY,e.currentTarget.getBoundingClientRect());onInput({type:'move',...p});}
  return <div className="playground-moving" tabIndex={0} role="group" aria-label="אפשר לגרור או להשתמש בכפתורי הכיוון" onPointerDown={e=>{
    if(!e.isPrimary||e.button!==0)return;
    e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);start.current={x:e.clientX,pointer:e.pointerId};if(!laneGame)aim(e);
  }} onPointerMove={e=>{if(!laneGame&&e.currentTarget.hasPointerCapture(e.pointerId))aim(e);}} onPointerUp={e=>{
    if(start.current?.pointer===e.pointerId&&laneGame){const dx=e.clientX-start.current.x;if(Math.abs(dx)>25)onInput({type:'direction',dx:Math.sign(dx),dy:0});}
    start.current=null;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);
  }} onPointerCancel={()=>{start.current=null;}} onKeyDown={e=>{
    const keys:Record<string,[number,number]>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    const direction=keys[e.key];if(direction){e.preventDefault();onInput({type:'direction',dx:direction[0],dy:direction[1]});}
  }}>
    <svg viewBox="0 0 1000 400" preserveAspectRatio="none" className="playground-world" aria-hidden="true">
      {game.kind==='turtle'?<><rect width="1000" height="400" fill="#f1dfb2"/><rect width="1000" height={75+(reduced?0:game.time*10)} fill="#93cdd1"/><path d={`M0 ${65+(reduced?0:game.time*10)}q80 25 160 0t160 0 160 0 160 0 160 0 200 0`} fill="none" stroke="#e1f5ed" strokeWidth="12"/></>:laneGame?<><rect width="1000" height="400" fill="#c6d49f"/><rect x="70" width="860" height="400" fill="#a4b1b3"/><path d="M360 0v400M640 0v400" stroke="#fff2cc" strokeWidth="10" strokeDasharray="35 35" strokeDashoffset={reduced?0:-game.time*80}/><g transform="translate(800 3) scale(.5)"><PlaygroundShapes kind="bunny"/></g></>:<><rect width="1000" height="400" fill="#c4e6e8"/><path d="M0 360q150-30 300 0t300 0 400 0v40H0" fill="#a2cfc0"/><g stroke="#7caf91" strokeWidth="9" fill="none"><path d="M60 400q40-50 0-85M940 400q-40-60 0-100"/></g></>}
      {game.objects.map(o=>{const b=objectBox(o);return <g key={o.id} data-playground-object={o.kind} transform={`translate(${b.x} ${b.y}) scale(${b.width/160} ${b.height/140})`}><PlaygroundShapes kind={o.kind as PlaygroundPicture}/></g>;})}
      <g transform={`translate(${layout.player.x} ${layout.player.y}) scale(${layout.player.width/160} ${layout.player.height/140})`}>
        <g data-playground-player={game.kind} transform={game.failed?'rotate(-20 80 75)':undefined}>
          <PlaygroundShapes kind={game.kind==='turtle'?'turtle':laneGame?'rescue-car':'fish'}/>
          {game.failed&&<text x="80" y="13" textAnchor="middle" fontSize="32" fill="#9d572e">✦ ★ ✦</text>}
        </g>
      </g>
      {game.effects.map(e=><g key={e.id} data-playground-effect="collected" transform={`translate(${e.x} ${e.y-(reduced?0:(1-e.life/.85)*55)})`} opacity={Math.min(1,e.life*3)}><circle r="35" fill="#fff3ae"/><text textAnchor="middle" dominantBaseline="middle" fontSize="32" fill="#48713e">+1</text></g>)}
    </svg>
  </div>;
}
export function PlaygroundControls({kind,onInput,disabled,reduced}:{kind:BonusKind;onInput:(action:GameInput)=>void;disabled:boolean;reduced:boolean}){
  if(!movingKinds.includes(kind))return null;
  const directions=kind==='fish'&&!reduced?[[-1,0,'←','שמאלה'],[0,-1,'↑','למעלה'],[0,1,'↓','למטה'],[1,0,'→','ימינה']]:[[-1,0,'←','שמאלה'],[1,0,'→','ימינה']];
  return <div className="playground-controls" dir="ltr" aria-label="כפתורי הכיוון">{directions.map(([dx,dy,symbol,label])=><button key={String(label)} className="primary" disabled={disabled} aria-label={String(label)} onClick={()=>onInput({type:'direction',dx:Number(dx),dy:Number(dy)})}>{symbol}<small>{label}</small></button>)}</div>;
}
