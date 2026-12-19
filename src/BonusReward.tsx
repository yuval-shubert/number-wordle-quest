import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { bonusMessages, createBonusRotation, createBonusGame, runnerLayout, runnerScene, jumpBonus, stepBonus, tapBonusTarget } from './bonus-game.js';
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
  const result=useRef<HTMLDivElement>(null);
  const [game,setGame]=useState(()=>createBonusGame(kind));
  const [phase,setPhase]=useState<'ready'|'play'|'pause'|'done'|'failed'>('ready');
  const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  const speakRef=useRef(onSpeak);speakRef.current=onSpeak;
  const stopRef=useRef(onStop);stopRef.current=onStop;
  const done=game.failed||game.time>=25;
  const layout=runnerLayout(game,reduced);
  useEffect(()=>{const el=dialog.current;el?.showModal();const media=matchMedia('(prefers-reduced-motion: reduce)');const change=()=>setReduced(media.matches);media.addEventListener('change',change);return()=>{el?.close();media.removeEventListener('change',change);stopRef.current();};},[]);
  useEffect(()=>{if(done){setPhase(game.failed?'failed':'done');speakRef.current(game.failed?bonusMessages.failed:bonusMessages.done);}},[done,game.failed]);
  useEffect(()=>{if(phase!=='play'||done)return;let frame=0,last=performance.now();function tick(now:number){const dt=(now-last)/1000;last=now;setGame(g=>stepBonus(g,dt,reduced));frame=requestAnimationFrame(tick);}frame=requestAnimationFrame(tick);const hide=()=>{if(document.hidden){setPhase('pause');stopRef.current();}};document.addEventListener('visibilitychange',hide);return()=>{cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',hide);};},[phase,done,reduced]);
  useEffect(()=>{if(phase==='failed'||phase==='done')result.current?.focus();},[phase]);
  function jump(){if(phase==='play')setGame(g=>jumpBonus(g,reduced));}
  function close(){onStop();onClose();}
  return <dialog ref={dialog} className="bonus-dialog" aria-labelledby="bonus-title" onCancel={e=>{e.preventDefault();close();}} dir="rtl">
    <div className="bonus-header"><h2 id="bonus-title">{kind==='runner'?'קופצים בגינה':'חברים מעופפים'}</h2><button onClick={close}>חוזרים להרפתקה ✕</button></div>
    <p>{bonusMessages[kind]}</p>
    {phase==='ready'?<div className="bonus-intro"><GardenArt kind={kind==='runner'?'caterpillar':'butterfly'} decorative/><p>{kind==='runner'?'קופצים מעל הענפים ותופסים עלים. אם נתקלים בענף, אפשר לנסות שוב.':'עוזרים לחברים להגיע לפרחים. אפשר לעצור בכל רגע.'}</p><button className="primary" onClick={()=>{setPhase('play');onSpeak(bonusMessages[kind]);}}>בואו נשחק!</button></div>:phase==='failed'?<div ref={result} className="bonus-intro bonus-failed" role="status" tabIndex={-1}><GardenArt kind="caterpillar" decorative/><h3>אופס! נתקלנו בענף 🪵</h3><p>נקפוץ קצת לפני הענף וננסה שוב!</p><p>אספתם {game.score} עלים</p><button className="primary" onClick={()=>{setGame(createBonusGame(kind));setPhase('play');onSpeak(bonusMessages.runner);}}>ננסה שוב ↻</button><button className="text-button" onClick={close}>חוזרים להרפתקה ←</button></div>:phase==='done'?<div ref={result} className="bonus-intro" role="status" tabIndex={-1}><GardenArt kind="flower" decorative/><h3>איזה יופי! עזרתם לגינה לפרוח!</h3><p>אספתם {game.score} {kind==='runner'?'עלים':'חברים'} 🌼</p><button className="primary" onClick={close}>חוזרים להרפתקה ←</button></div>:<>
      <div className="bonus-meter"><span>🌼 {game.score}</span><span>עוד {Math.ceil(25-game.time)} שניות</span><button onClick={()=>{setPhase(phase==='play'?'pause':'play');onStop();}}>{phase==='pause'?'ממשיכים ▶':'הפסקה ❚❚'}</button></div>
      <div className={`bonus-field ${phase==='pause'?'bonus-paused':''}`} aria-label={kind==='runner'?'שביל הקפיצות':'נוגעים בחברים כדי לעזור להם'}>
        <div className="bonus-flowers" aria-hidden="true">{[0,1,2,3,4].map(i=><GardenArt key={i} kind="flower" decorative/>)}</div>
        {phase==='pause'?<div className="bonus-pause-message">נחים קצת 🌸</div>:kind==='insects'?game.targets.map(t=><button key={t.id} className="bonus-insect" style={{left:`${t.x}%`,top:`${t.y}%`}} aria-label={t.id%2?'עוזרים לחיפושית':'עוזרים לפרפר'} onClick={()=>setGame(g=>tapBonusTarget(g,t.id))}><GardenArt kind={t.id%2?'ladybug':'butterfly'} decorative/></button>):<div className="bonus-runner" role="button" tabIndex={0} aria-label="נוגעים כדי לקפוץ" onPointerDown={e=>{e.preventDefault();jump();}} onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();jump();}}}>
          <svg className="bonus-runner-scene" viewBox={`0 0 ${runnerScene.width} ${runnerScene.height}`} preserveAspectRatio="none" aria-hidden="true">
            <g transform={`translate(${layout.player.x} ${layout.player.y})`}><GardenArt kind="caterpillar" decorative/></g>
            {!reduced&&<>
              <g transform={`translate(${layout.log.x} ${layout.log.y})`}>
                <rect width={layout.log.width} height={layout.log.height} rx="12" fill="#a77950"/>
                <ellipse cx="37" cy="24" rx="10" ry="20" fill="#dfbc83"/><ellipse cx="37" cy="24" rx="5" ry="12" fill="none" stroke="#a77950" strokeWidth="2"/>
                <path d="M5 12h18M3 34h22M10 23h12" stroke="#805b3f" strokeWidth="4" strokeLinecap="round"/>
              </g>
              {!game.leafCollected&&<g transform={`translate(${layout.leaf.x} ${layout.leaf.y})`}>
                <path d="M5 43Q-7 1 53 3Q62 51 5 43Z" fill="#588542" stroke="#fff9c8" strokeWidth="3"/><path d="M2 47L43 11M17 34l-2-12M29 23h12" stroke="#d8ec91" strokeWidth="3" fill="none"/>
              </g>}
            </>}
            {game.collectedFor>0&&<text x="220" y={layout.player.y-5} textAnchor="middle" fill="#365e29" fontSize="40" fontWeight="bold">+1 🍃</text>}
          </svg>
          {reduced&&<span className="bonus-jump-prompt">נקפוץ ונאסוף עלה! 🍃</span>}

        </div>}
      </div>
      {kind==='runner'&&<button className="primary bonus-jump" disabled={phase!=='play'} onClick={jump}>קפיצה! ↑</button>}
    </>}
  </dialog>;
}
