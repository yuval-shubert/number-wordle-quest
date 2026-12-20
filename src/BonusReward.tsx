import { PlaygroundArt, type PlaygroundPicture } from './PlaygroundArt';
import { PlaygroundScene, PlaygroundProgress, PlaygroundControls, playgroundInput, type BonusKind, type GameInput } from './PlaygroundGames';
import { playgroundKinds } from './playground-games.js';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { bonusMessages, bonusRegistry, bonusResult, bonusFinished, insectGoal, insectFlight, createBonusOffer, canOpenBonusOffer, openBonusOffer, closeBonusOffer, createBonusRotation, createBonusGame, runnerLayout, runnerScene, jumpBonus, stepBonus, tapBonusTarget } from './bonus-game.js';
import { CaterpillarArt, GardenArt } from './GardenArt';

type Kind=BonusKind;
const BonusContext=createContext({child:0,speak:(_text:string)=>{},stop:()=>{},take:():Kind=>'runner'});
export function BonusProvider({child,onSpeak,onStop,children}:{child:number;onSpeak:(text:string)=>void;onStop:()=>void;children:ReactNode}) {
  const rotation=useRef(createBonusRotation());
  return <BonusContext.Provider value={{child,speak:onSpeak,stop:onStop,take:()=>rotation.current(child) as Kind}}>{children}</BonusContext.Provider>;
}
type Offer={used:boolean;kind:Kind|null};
export function BonusReward() {
  const {child,speak,stop,take}=useContext(BonusContext);
  const [offer,setOffer]=useState<Offer>(createBonusOffer);
  const currentOffer=useRef(offer);
  const trigger=useRef<HTMLButtonElement>(null);
  function open(){
    if(!canOpenBonusOffer(currentOffer.current))return;
    const next=openBonusOffer(currentOffer.current,take());
    currentOffer.current=next;setOffer(next);
  }
  function close(){
    const next=closeBonusOffer(currentOffer.current);
    currentOffer.current=next;setOffer(next);
    requestAnimationFrame(()=>trigger.current?.focus());
  }
  return <div className="bonus-offer"><p>{offer.used?'כדי לפתוח משחק נוסף, נמשיך למשימת הלימוד הבאה.':'השלמתם משימה! מחכה לכם משחק קצר בגינה.'}</p><button ref={trigger} aria-disabled={!canOpenBonusOffer(offer)} className="bonus-play" onClick={open}>{offer.used?'🌼 המשחק הסתיים':'🎮 למשחק הבונוס'}</button>{offer.kind&&<BonusGame key={`${child}-${offer.kind}`} kind={offer.kind} onSpeak={speak} onStop={stop} onClose={close}/>}</div>;
}
function BonusGame({kind,onSpeak,onStop,onClose}:{kind:Kind;onSpeak:(text:string)=>void;onStop:()=>void;onClose:()=>void}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const result=useRef<HTMLDivElement>(null);
  const [game,setGame]=useState(()=>createBonusGame(kind));
  const [phase,setPhase]=useState<'ready'|'play'|'pause'|'done'|'failed'>('ready');
  const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  const speakRef=useRef(onSpeak);speakRef.current=onSpeak;
  const stopRef=useRef(onStop);stopRef.current=onStop;
  const done=bonusFinished(game);
  const meta=bonusRegistry[kind];
  const outcome=bonusResult(game);
  const extra=playgroundKinds.includes(kind);
  const introArt=kind==='runner'?<GardenArt kind="caterpillar" decorative/>:kind==='insects'?<GardenArt kind="butterfly" decorative/>:<PlaygroundArt kind={meta.art as PlaygroundPicture}/>;
  useEffect(()=>{const el=dialog.current;el?.showModal();const media=matchMedia('(prefers-reduced-motion: reduce)');const change=()=>setReduced(media.matches);media.addEventListener('change',change);return()=>{el?.close();media.removeEventListener('change',change);stopRef.current();};},[]);
  useEffect(()=>{if(done){setPhase(game.failed?'failed':'done');speakRef.current(bonusResult(game).spoken);}},[done,game.failed]);
  useEffect(()=>{if(phase!=='play'||done)return;let frame=0,last=performance.now();function tick(now:number){const dt=(now-last)/1000;last=now;setGame(g=>stepBonus(g,dt,reduced));frame=requestAnimationFrame(tick);}frame=requestAnimationFrame(tick);const hide=()=>{if(document.hidden){setPhase('pause');stopRef.current();}};document.addEventListener('visibilitychange',hide);return()=>{cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',hide);};},[phase,done,reduced]);
  useEffect(()=>{if(phase==='failed'||phase==='done')result.current?.focus();},[phase]);
  function jump(){if(phase==='play')setGame(g=>jumpBonus(g,reduced));}
  function input(action:GameInput){if(phase==='play'&&!done)setGame(g=>playgroundInput(g,action,reduced));}
  function close(){onStop();onClose();}
  return <dialog ref={dialog} className="bonus-dialog" aria-labelledby="bonus-title" onCancel={e=>{e.preventDefault();close();}} dir="rtl">
    <div className="bonus-header"><h2 id="bonus-title">{meta.title}</h2><button onClick={close}>חוזרים להרפתקה ✕</button></div>
    <p>{meta.intro}</p>
    {phase==='ready'?<div className="bonus-intro">{introArt}<p>{meta.hint}</p><p>משחק קצר אחד, ואז ממשיכים ללמוד.</p><button className="primary" onClick={()=>{setPhase('play');onSpeak(meta.intro);}}>בואו נשחק!</button></div>:phase==='done'?<div ref={result} className="bonus-intro" role="status" tabIndex={-1}>{introArt}<h3>{outcome.title}</h3><p>{outcome.spoken}</p><p>{meta.reward} {game.score} {meta.unit}</p><button className="primary" onClick={close}>ממשיכים ללמוד ←</button></div>:<>

      <div className="bonus-meter"><span className={game.collectedFor>0?'bonus-score-earned':''}>{meta.reward} {game.score}{meta.goal>0?` / ${meta.goal}`:''} {meta.unit}</span>{phase!=='failed'&&<><span>עוד {Math.ceil(25-game.time)} שניות</span><button onClick={()=>{setPhase(phase==='play'?'pause':'play');onStop();}}>{phase==='pause'?'ממשיכים ▶':'הפסקה ❚❚'}</button></>}</div>
      {phase==='failed'&&<div ref={result} className="bonus-hit-message" role="status" tabIndex={-1}><strong>{outcome.title}</strong><span>נמשיך למשימת הלימוד הבאה, ואז ייפתח משחק נוסף!</span><div className="bonus-finish-controls"><button className="primary" onClick={close}>ממשיכים ללמוד ←</button></div></div>}
      {kind==='runner'&&phase!=='failed'&&<div className={`bonus-collection-message ${game.collectedFor>0?'bonus-collection-success':''}`} role="status">{game.collectedFor>0?'🍃 אספנו עלה! +1':reduced?'כל קפיצה אוספת עלה':'קופצים מעל הענף ונוגעים בעלה כדי לאסוף אותו'}</div>}
      {extra&&!game.failed&&<PlaygroundProgress game={game} reduced={reduced}/>}
      {kind==='insects'&&<InsectProgress score={game.score} celebrating={game.rescued.length>0}/>}
      <div className={`bonus-field ${phase==='pause'?'bonus-paused':''} ${game.failed?'bonus-field-hit':''}`} aria-label={meta.title}>
        {kind==='runner'&&<div className="bonus-flowers" aria-hidden="true">{[0,1,2,3,4].map(i=><GardenArt key={i} kind="flower" decorative/>)}</div>}
        {phase==='pause'?<div className="bonus-pause-message">נחים קצת 🌸</div>:extra?<PlaygroundScene game={game} reduced={reduced} onInput={input}/>:kind==='insects'?<InsectScene game={game} reduced={reduced} onTap={id=>setGame(g=>tapBonusTarget(g,id))}/>:<div className="bonus-runner" role="button" tabIndex={0} aria-label="נוגעים כדי לקפוץ" aria-disabled={done} onPointerDown={e=>{e.preventDefault();jump();}} onKeyDown={e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();jump();}}}>
          <RunnerScene game={game} reduced={reduced}/>

        </div>}
      </div>
      {extra&&<PlaygroundControls kind={kind} reduced={reduced} onInput={input} disabled={phase!=='play'||done}/>}
      {kind==='runner'&&phase!=='failed'&&<button className="primary bonus-jump" disabled={phase!=='play'} onClick={jump}>קפיצה! ↑</button>}
    </>}
  </dialog>;
}


export function RunnerScene({game,reduced=false}:{game:ReturnType<typeof createBonusGame>;reduced?:boolean}) {
  const layout=runnerLayout(game,reduced);
  const progress=1-game.collectedFor/1.4;
  return <>
    <svg className="bonus-runner-scene" viewBox={`0 0 ${runnerScene.width} ${runnerScene.height}`} preserveAspectRatio="none" aria-hidden="true">
      <g transform={`translate(${layout.player.x} ${layout.player.y}) scale(${runnerScene.playerScale})`}>
        <g className={game.failed?'bonus-caterpillar-hit':''} transform={game.failed?'rotate(-24 80 100)':undefined}>
          <CaterpillarArt/>
          {game.failed&&<g data-runner-effect="hit"><path d="M115 67l14 14m0-14-14 14M137 65l10 10m0-10-10 10" stroke="#7e4038" strokeWidth="4"/><text x="85" y="20" textAnchor="middle" fontSize="36" fill="#b77427">✦ ★ ✦</text></g>}
        </g>
      </g>
      {!reduced&&<>
        <g data-runner-object="log" transform={`translate(${layout.log.x} ${layout.log.y})`}>
          <rect width={layout.log.width} height={layout.log.height} rx="12" fill={game.failed?'#b5513e':'#a77950'}/>
          <ellipse cx="37" cy="24" rx="10" ry="20" fill="#dfbc83"/><ellipse cx="37" cy="24" rx="5" ry="12" fill="none" stroke="#a77950" strokeWidth="2"/>
          <path d="M5 12h18M3 34h22M10 23h12" stroke="#805b3f" strokeWidth="4" strokeLinecap="round"/>
          {game.failed&&<circle cx="24" cy="24" r="43" fill="none" stroke="#ce5b48" strokeWidth="5"/>}
        </g>
        {!game.leafCollected&&<g data-runner-object="leaf" transform={`translate(${layout.leaf.x} ${layout.leaf.y})`}>
          <ellipse cx="28" cy="24" rx="40" ry="34" fill="#fff3a7" opacity=".75"/>
          <RunnerLeaf/>
        </g>}
      </>}
      {game.collectedFor>0&&!game.failed&&<g data-runner-effect="collected" transform={`translate(${reduced?220:game.collectX} ${(reduced?110:game.collectY)-progress*95})`} opacity={Math.min(1,game.collectedFor*2)}>
        <circle cx="28" cy="24" r={40+progress*20} fill="#fff7b8" opacity=".8"/><RunnerLeaf/>
        <text x="28" y="-15" textAnchor="middle" fill="#365e29" fontSize="48" fontWeight="bold">+1</text>
        <text x="-22" y="15" fill="#b37d29" fontSize="32">✦</text><text x="80" y="30" fill="#b37d29" fontSize="32">✦</text>
      </g>}
    </svg>
    {reduced&&<span className="bonus-jump-prompt">נקפוץ ונאסוף עלה! 🍃</span>}
  </>;
}
function RunnerLeaf(){return <><path d="M5 43Q-7 1 53 3Q62 51 5 43Z" fill="#588542" stroke="#fff9c8" strokeWidth="3"/><path d="M2 47L43 11M17 34l-2-12M29 23h12" stroke="#d8ec91" strokeWidth="3" fill="none"/></>;}


export function InsectProgress({score,celebrating}:{score:number;celebrating:boolean}) {
  return <div className="insect-progress">
    <strong role="status">{score>=insectGoal?'כל שמונת החברים בדרך לפרחים! 🌼':celebrating?'כל הכבוד! עוד חבר בדרך לפרח! +1':'נוגעים בחברים ועוזרים להם לעוף לפרחים 👇'}</strong>
    <div className="insect-goal" aria-label={`${score} מתוך ${insectGoal} חברים`} dir="ltr">{Array.from({length:insectGoal},(_,i)=><span key={i} className={i<score?'insect-goal-filled':''} aria-hidden="true">{i<score?'🌼':'○'}</span>)}</div>
  </div>;
}
export function InsectScene({game,reduced=false,onTap}:{game:ReturnType<typeof createBonusGame>;reduced?:boolean;onTap:(id:number)=>void}) {
  return <>
    {[0,1,2].map(i=><div key={i} className="insect-destination" style={{left:`${20+i*30}%`}} aria-hidden="true"><GardenArt kind="flower" decorative/></div>)}
    {game.targets.map(t=><button key={t.id} className="bonus-insect" style={{left:`${t.x}%`,top:`${t.y}%`}} aria-label={t.id%2?'נוגעים בחיפושית כדי לעזור לה להגיע לפרח':'נוגעים בפרפר כדי לעזור לו להגיע לפרח'} onClick={()=>onTap(t.id)}><GardenArt kind={t.id%2?'ladybug':'butterfly'} decorative/></button>)}
    {game.rescued.map(t=>{const position=insectFlight(t,reduced);return <div key={t.id} className="insect-rescued" data-insect-flight={t.id} style={{left:`${position.x}%`,top:`${position.y}%`}} aria-hidden="true"><GardenArt kind={t.id%2?'ladybug':'butterfly'} decorative/><b>+1 ✨</b></div>;})}
  </>;
}
