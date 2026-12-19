import { BonusReward } from './BonusReward';
import { ObjectBasket, type CountingObjects } from './CountingObjects';
import { useEffect, useRef, useState } from 'react';
import { Tracing } from './TraceBoard';
import { createExerciseState, joinExercise, tapExerciseObject, answerExercise } from './math-activity.js';
import { tracingHint } from './curriculum.js';
import { numbers, mathExercises, numberIntro, numberReady, numberSuccess, mathIntro, mathCountPrompt, mathSuccess, mathTryAgain, mathAnswerPrompt, mathChoices } from './math-curriculum.js';

type NumberLesson=typeof numbers[number];
type Exercise=typeof mathExercises[number];
type Props={completedNumbers:string[];completedMath:string[];onAward:(kind:'number'|'math',id:string)=>void;onSpeak:(text:string)=>void;onStop:()=>void};
const appleObjects:CountingObjects={picture:'🍎',label:'תפוח',plural:'תפוחים',empty:'הסל ריק',place:'בסל',departure:'עבר לחברים'};
export type NumberPresentation={objects:CountingObjects;intro:string;ready:string;success:string;nextLabel?:string};
export type ExercisePresentation={objects:CountingObjects;intro:string;count:string;success:string;tryAgain:string;answerPrompt:string;removalInstruction:string};
export function NumberQuest({number,onAward,onSpeak,onNext,presentation}: {number:NumberLesson;onAward:()=>void;onSpeak:(text:string)=>void;onNext:()=>void;presentation?:NumberPresentation}) {
  const objects=presentation?.objects||appleObjects;
  const intro=presentation?.intro??numberIntro(number),ready=presentation?.ready??numberReady(number),success=presentation?.success??numberSuccess(number);
  const [counted,setCounted]=useState<number[]>([]);
  const [stage,setStage]=useState<'count'|'write'|'done'>('count');
  const countedAll=counted.length===number.value;
  function count(id:number){
    if(counted.includes(id))return;
    const next=[...counted,id];setCounted(next);
    onSpeak(next.length===number.value?ready:numbers[next.length].name);
  }
  return <div className="number-quest">
    <div className="math-stage-label">{stage==='count'?'1 · מגלים וסופרים':stage==='write'?'2 · כותבים מספר':'3 · יוצרים קסם'}</div>
    {stage==='done'?<div className="celebration"><div className="confetti">✦ · ✧ · ✦</div><h2>עוד מספר הצטרף לאי!</h2><strong className="number-hero">{number.value}</strong><BonusReward/><p>{success}</p><button className="primary" onClick={onNext}>{presentation?.nextLabel||(number.value<10?'למספר הבא ←':'להרפתקת החיבור ←')}</button><button className="text-button" onClick={()=>onSpeak(success)}>♫ נשמע שוב</button></div>:stage==='write'?<><h2>כותבים {number.name} <span className="number-badge">{number.value}</span></h2><Tracing strokes={number.strokes} width={number.width} label={String(number.value)} onSpeak={onSpeak} onComplete={()=>{setStage('done');onAward();onSpeak(success);}}/><button className="text-button" onClick={()=>{setStage('count');setCounted([]);onSpeak(intro);}}>→ נחזור לספור</button></>:<>
      <h2>נכיר את המספר <span>{number.name}</span></h2><strong className="number-hero">{number.value}</strong><p>{number.value===0?`${objects.empty}. כשאין בכלל, אומרים אפס!`:'נוגעים בכל אחד פעם אחת וסופרים יחד.'}</p><ObjectBasket objects={objects} total={number.value} marked={counted} onTap={count} label={`סופרים עד ${number.value}`}/><div className="count-meter" aria-live="polite">{number.value===0?`אפס ${objects.plural}`:<>ספרנו <strong>{counted.length}</strong> מתוך {number.value}</>}</div>{countedAll?<button className="primary" onClick={()=>{setStage('write');onSpeak(tracingHint);}}>✎ נכתוב {number.name}</button>:<button className="text-button" onClick={()=>onSpeak(intro)}>♫ נספור יחד</button>}
    </>}
  </div>;
}
export function ExerciseQuest({exercise:e,onAward,onSpeak,onNext,presentation}: {exercise:Exercise;onAward:()=>void;onSpeak:(text:string)=>void;onNext:()=>void;presentation?:ExercisePresentation}) {
  const objects=presentation?.objects||appleObjects;
  const intro=presentation?.intro??mathIntro(e),countPrompt=presentation?.count??mathCountPrompt(e),success=presentation?.success??mathSuccess(e);
  const answerPrompt=presentation?.answerPrompt??mathAnswerPrompt,tryAgain=presentation?.tryAgain??mathTryAgain;
  const [state,setState]=useState(createExerciseState);
  const {phase,removed,counted,hint}=state;
  function remove(id:number){
    const next=tapExerciseObject(e,state,id);if(next===state)return;setState(next);
    onSpeak(next.phase!=='act'?countPrompt:numbers[next.removed.length].name);
  }
  function count(id:number){
    const next=tapExerciseObject(e,state,id);if(next===state)return;setState(next);
    onSpeak(next.phase==='answer'?answerPrompt:numbers[next.counted.length].name);
  }
  function answer(value:number){
    const next=answerExercise(e,state,value);if(next===state)return;setState(next);
    if(next.phase==='done'){onAward();onSpeak(success);}else onSpeak(tryAgain);
  }
  return <div className="exercise-quest">
    <div className="math-stage-label">{phase==='done'?'קסם של חשבון!':phase==='act'?(e.op==='plus'?'1 · מצרפים':presentation?'1 · עפים לפרח אחר':'1 · נותנים לחברים'):phase==='count'?'2 · סופרים יחד':'3 · בוחרים תשובה'}</div>
    <h2>{phase==='done'?'איזה יופי! פתרתם יחד.':e.op==='plus'?`כמה ${objects.plural} יהיו ביחד?`:`כמה ${objects.plural} יישארו ${objects.place}?`}</h2>
    <div className={`math-equation ${e.op==='plus'?'equation-with-baskets':''}`} dir="ltr" aria-label={`${e.a} ${e.op==='plus'?'ועוד':'פחות'} ${e.b} שווה ${phase==='done'?e.result:'כמה'}`}><span>{e.a}</span><b>{e.op==='plus'?'+':'−'}</b><span>{e.b}</span><b>=</b><span className={phase==='done'?'answer-revealed':'question-box'}>{phase==='done'?e.result:'?'}</span>{e.op==='plus'&&<><div className="operand-basket first-operand-basket" dir="rtl"><small>כבר {objects.place}</small><ObjectBasket objects={objects} total={e.a} marked={counted} onTap={phase==='count'?count:undefined} label={`${e.a} ${objects.plural} בקבוצה הראשונה`}/></div><div className="operand-basket second-operand-basket" dir="rtl"><small>{e.b===0?'לא נוסיף הפעם':phase==='act'?'מצטרפים אלינו':'עכשיו ביחד'}</small><ObjectBasket objects={objects} total={e.b} offset={e.a} marked={counted} onTap={phase==='count'?count:undefined} label={`${e.b} ${objects.plural} בקבוצה השנייה`}/></div></>}</div>
    {phase==='done'?<>{e.op==='minus'&&<ObjectBasket objects={objects} total={e.result} label={`${e.result} ${objects.plural} בתשובה`}/>}<p className="math-explanation" role="status">{success}</p><BonusReward/><button className="primary" onClick={onNext}>לעוד קסם של חשבון ←</button><button className="text-button" onClick={()=>onSpeak(success)}>♫ הסבירו לי שוב</button></>:<>
      {phase==='act'&&e.op==='plus'?<><p>כשמחברים, מצרפים שתי קבוצות וסופרים את כולן יחד.</p><button className="primary" onClick={()=>{setState(joinExercise(e,state));onSpeak(countPrompt);}}>נצרף ונראה מה קורה ✨</button></>:<>
        {phase==='act'?<p className="math-instruction">{presentation?.removalInstruction||`ניגע ב־${e.b} תפוחים כדי לתת אותם לחברים.`} סימנו <strong>{removed.length}</strong> מתוך {e.b}.</p>:<p className="math-instruction">{e.result===0?`${objects.empty}! איזה מספר מתאים?`:phase==='count'?(e.op==='plus'?'נספור את שתי הקבוצות יחד. נוגעים בכל אחד פעם אחת.':'עכשיו נספור יחד את מי שנשאר כאן.'):'ספרתם יפה! בחרו את המספר שמתאים.'}</p>}
        {e.op==='minus'&&<ObjectBasket objects={objects} total={e.a} marked={counted} removed={removed} onTap={phase==='act'?remove:phase==='count'?count:undefined} label={`סופרים ${objects.plural} ${objects.place}`}/>}
        {phase==='count'&&<div className="count-meter" aria-live="polite">ספרנו <strong>{counted.length}</strong> {objects.plural}</div>}
        {phase==='answer'&&<div className="math-answers" aria-label="בחירת התשובה">{mathChoices(e.result).map(value=><button key={value} onClick={()=>answer(value)} aria-label={`התשובה ${value}`}>{value}</button>)}</div>}
      </>}
      {hint&&<p role="status" className="math-gentle-hint">כמעט! אפשר לנסות שוב. הסתכלו על מה שסימנתם.</p>}
      <button className="text-button" onClick={()=>onSpeak(phase==='act'?intro:phase==='count'?countPrompt:answerPrompt)}>♫ עזרו לי לחשוב</button>
    </>}
  </div>;
}
export function MathAdventure({completedNumbers,completedMath,onAward,onSpeak,onStop}:Props){
  const [mode,setMode]=useState<'numbers'|'plus'|'minus'>('numbers');
  const [selected,setSelected]=useState<string|null>(null);
  const [attempt,setAttempt]=useState(0);
  const activity=useRef<HTMLElement>(null);
  const activeNumber=numbers.find(n=>n.id===selected);
  const activeExercise=mathExercises.find(e=>e.id===selected);
  function startNumber(n:NumberLesson){setSelected(n.id);setAttempt(a=>a+1);onSpeak(numberIntro(n));}
  function startExercise(e:Exercise){setSelected(e.id);setAttempt(a=>a+1);onSpeak(mathIntro(e));}
  useEffect(()=>{if(selected){activity.current?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});activity.current?.focus({preventScroll:true});}},[selected,attempt]);
  return <section className="math-adventure">
    <div className="journey-overview"><span>✦ {completedNumbers.length+completedMath.length} קסמים של חשבון</span><span>{completedNumbers.length} / 11 מספרים · {completedMath.length} / {mathExercises.length} תרגילים</span></div>
    <div className="math-intro-banner"><span>🧺</span><div><h2>הגינה של המספרים</h2><p>סופרים, כותבים, מצרפים ונותנים לחברים. תפוח אחרי תפוח, בקצב שלכם.</p></div></div>
    <nav className="word-levels math-levels" aria-label="סוג ההרפתקה בחשבון">{[{id:'numbers',title:'🔢 מכירים מספרים',caption:'אפס עד עשר'},{id:'plus',title:'🍎 מצרפים ביחד',caption:'חיבור עד עשר'},{id:'minus',title:'🤲 נותנים לחברים',caption:'חיסור עד עשר'}].map(tab=><button key={tab.id} className={mode===tab.id?'active-level':''} aria-pressed={mode===tab.id} onClick={()=>{onStop();setMode(tab.id as typeof mode);setSelected(null);}}>{tab.title}<small>{tab.caption}</small></button>)}</nav>
    {!selected?<>{mode==='numbers'?<div className="number-grid">{numbers.map(n=><button key={n.id} className={`number-card ${completedNumbers.includes(n.id)?'lesson-complete':''}`} onClick={()=>startNumber(n)}><strong>{n.value}</strong><span>{n.name}</span><small>{completedNumbers.includes(n.id)?'★ ספרנו וכתבנו':'סופרים וכותבים'}</small></button>)}</div>:<><p className="math-description">{mode==='plus'?'מחברים קבוצות קטנות ורואים כמה יש ביחד.':'נותנים קצת לחברים ורואים כמה נשאר. התוצאה תמיד אפס או יותר.'}</p><div className="exercise-grid">{mathExercises.filter(e=>e.op===mode).map(e=><button key={e.id} className={`exercise-card ${completedMath.includes(e.id)?'lesson-complete':''}`} onClick={()=>startExercise(e)}><span>🍎</span><strong dir="ltr">{e.a} {e.op==='plus'?'+':'−'} {e.b}</strong><small>{completedMath.includes(e.id)?'★ פתרתם! אפשר שוב':Math.max(e.a,e.b,e.result)<=5?'צעדים קטנים · עד חמש':'גדלים יחד · עד עשר'}</small></button>)}</div></>}</>:<section className="math-activity" ref={activity} tabIndex={-1} aria-label="סדנת החשבון"><button className="back" onClick={()=>{onStop();setSelected(null);}}>→ בחזרה לגינת המספרים</button>{activeNumber?<NumberQuest key={`${selected}-${attempt}`} number={activeNumber} onSpeak={onSpeak} onAward={()=>onAward('number',activeNumber.id)} onNext={()=>activeNumber.value<10?startNumber(numbers[activeNumber.value+1]):(setSelected(null),setMode('plus'))}/>:activeExercise?<ExerciseQuest key={`${selected}-${attempt}`} exercise={activeExercise} onSpeak={onSpeak} onAward={()=>onAward('math',activeExercise.id)} onNext={()=>{const pool=mathExercises.filter(e=>e.op===mode);const index=pool.indexOf(activeExercise);startExercise(pool[(index+1)%pool.length]);}}/>:null}</section>}
  </section>;
}
