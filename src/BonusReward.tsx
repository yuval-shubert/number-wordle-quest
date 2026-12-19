import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { bonusMessages, createBonusRotation, createBonusGame, jumpBonus, stepBonus, tapBonusTarget } from './bonus-game.js';
import { GardenArt } from './GardenArt';

type Kind='runner'|'insects';
const BonusContext=createContext({child:0,speak:(_text:string)=>{},stop:()=>{},take:():Kind=>'runner'});
export function BonusProvider({child,onSpeak,onStop,children}:{child:number;onSpeak:(text:string)=>void;onStop:()=>void;children:ReactNode}) {
  const rotation=useRef(createBonusRotation());
  return <BonusContext.Provider value={{child,speak:onSpeak,stop:onStop,take:()=>rotation.current(child) as Kind}}>{children}</BonusContext.Provider>;
}
export function BonusReward() {
  const {child,speak,stop,take}=useContext(BonusContext);
  const [used,setUsed]=useState(false);
  const [kind,setKind]=useState<Kind|null>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  const started=useRef(false);
  return <div className="bonus-offer"><p>השלמתם משימה! מחכה לכם משחק קצר בגינה.</p><button ref={trigger} aria-disabled={used} className="bonus-play" onClick={()=>{if(started.current)return;started.current=true;setUsed(true);setKind(take());}}>{used?'🌼 שיחקתם בגינה!':'🎮 למשחק הבונוס'}</button>{kind&&<BonusGame key={`${child}-${kind}`} kind={kind} onSpeak={speak} onStop={stop} onClose={()=>{setKind(null);requestAnimationFrame(()=>trigger.current?.focus());}}/>}</div>;
}
function BonusGame({kind,onSpeak,onStop,onClose}:{kind:Kind;onSpeak:(text:string)=>void;onStop:()=>void;onClose:()=>void}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const [game,setGame]=useState(()=>createBonusGame(kind));
  const [phase,setPhase]=useState<'ready'|'play'|'pause'|'done'>('ready');
  const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  const speakRef=useRef(onSpeak);speakRef.current=onSpeak;
  const stopRef=useRef(onStop);stopRef.current=onStop;
  const done=game.time>=25;
  useEffect(()=>{const el=dialog.current;el?.showModal();const media=matchMedia('(prefers-reduced-motion: reduce)');const change=()=>setReduced(media.matches);media.addEventListener('change',change);return()=>{el?.close();media.removeEventListener('change',change);stopRef.current();};},[]);
  useEffect(()=>{if(done){setPhase('done');speakRef.current(bonusMessages.done);}},[done]);
  useEffect(()=>{if(phase!=='play'||done)return;let frame=0,last=performance.now();function tick(now:number){const dt=(now-last)/1000;last=now;setGame(g=>stepBonus(g,dt,reduced));frame=requestAnimationFrame(tick);}frame=requestAnimationFrame(tick);const hide=()=>{if(document.hidden){setPhase('pause');stopRef.current();}};document.addEventListener('visibilitychange',hide);return()=>{cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',hide);};},[phase,done,reduced]);
  function jump(){if(phase==='play')setGame(g=>jumpBonus(g,reduced));}
  function close(){onStop();onClose();}
  return <dialog ref={dialog} className="bonus-dialog" aria-labelledby="bonus-title" onCancel={e=>{e.preventDefault();close();}} dir="rtl">
    <div className="bonus-header"><h2 id="bonus-title">{kind==='runner'?'קופצים בגינה':'חברים מעופפים'}</h2><button onClick={close}>חוזרים להרפתקה ✕</button></div>
    <p>{bonusMessages[kind]}</p>
    {phase==='ready'?<div className="bonus-intro"><GardenArt kind={kind==='runner'?'caterpillar':'butterfly'} decorative/><p>משחק קצר, בלי להפסיד. אפשר לעצור בכל רגע.</p><button className="primary" onClick={()=>{setPhase('play');onSpeak(bonusMessages[kind]);}}>בואו נשחק!</button></div>:phase==='done'?<div className="bonus-intro" role="status" tabIndex={-1}><GardenArt kind="flower" decorative/><h3>איזה יופי! עזרתם לגינה לפרוח!</h3><p>אספתם {game.score} {kind==='runner'?'עלים':'חברים'} 🌼</p><button className="primary" onClick={close}>חוזרים להרפתקה ←</button></div>:<>
      <div className="bonus-meter"><span>🌼 {game.score}</span><span>עוד {Math.ceil(25-game.time)} שניות</span><button onClick={()=>{setPhase(phase==='play'?'pause':'play');onStop();}}>{phase==='pause'?'ממשיכים ▶':'הפסקה ❚❚'}</button></div>
      <div className={`bonus-field ${phase==='pause'?'bonus-paused':''}`} aria-label={kind==='runner'?'שביל הקפיצות':'נוגעים בחברים כדי לעזור להם'}>
        <div className="bonus-flowers" aria-hidden="true">{[0,1,2,3,4].map(i=><GardenArt key={i} kind="flower" decorative/>)}</div>
        {phase==='pause'?<div className="bonus-pause-message">נחים קצת 🌸</div>:kind==='insects'?game.targets.map(t=><button key={t.id} className="bonus-insect" style={{left:`${t.x}%`,top:`${t.y}%`}} aria-label={t.id%2?'עוזרים לחיפושית':'עוזרים לפרפר'} onClick={()=>setGame(g=>tapBonusTarget(g,t.id))}><GardenArt kind={t.id%2?'ladybug':'butterfly'} decorative/></button>):<div className="bonus-runner" role="button" tabIndex={0} aria-label="נוגעים כדי לקפוץ" onPointerDown={e=>{e.preventDefault();jump();}} onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();jump();}}}>
          <div className="bonus-caterpillar" style={{bottom:`${18+(!reduced&&game.jump>0?Math.sin(game.jump/0.95*Math.PI)*40:0)}%`}}><GardenArt kind="caterpillar" decorative/></div>
          {!reduced&&<><span className="bonus-twig" style={{left:`${game.obstacle}%`}}>🪵</span><span className="bonus-leaf" style={{left:`${game.leaf}%`}}>🍃</span></>}{reduced&&<span className="bonus-jump-prompt">נקפוץ ונאסוף עלה! 🍃</span>}
        </div>}
      </div>
      {kind==='runner'&&<button className="primary bonus-jump" disabled={phase!=='play'} onClick={jump}>קפיצה! ↑</button>}
    </>}
  </dialog>;
}
