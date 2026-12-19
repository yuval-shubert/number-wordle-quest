import { BonusReward } from './BonusReward';
import { useEffect, useRef, useState } from 'react';
import { GardenArt, type GardenKind } from './GardenArt';
import type { CountingObjects } from './CountingObjects';
import { NumberQuest, ExerciseQuest } from './MathAdventure';
import { Tracing } from './TraceBoard';
import { WordBuilder } from './WordBuilder';
import { letters, letterByChar, letterSuccess, composeWordStrokes, wordBuildIntro, tracingHint } from './curriculum.js';
import { gardenWords, gardenNumbers, gardenMath, gardenPreparation, gardenWelcome, gardenWordsComplete, gardenNumbersComplete, gardenWordIntro, gardenWordSuccess, gardenLetterIntro, gardenNumberIntro, gardenNumberReady, gardenNumberSuccess, gardenMathIntro, gardenMathCount, gardenMathSuccess, gardenTryAgain, gardenAnswerPrompt, creatureLabel, creatureCount } from './garden-curriculum.js';

type GardenWord=typeof gardenWords[number];
type Letter=typeof letters[number];
export type GardenAward='letter'|'gardenWord'|'gardenNumber'|'gardenMath';
type Props={completedLetters:string[];completedWords:string[];completedNumbers:string[];completedMath:string[];onAward:(kind:GardenAward,id:string)=>void;onSpeak:(text:string)=>void;onStop:()=>void};
function objectsFor(kind:GardenKind):CountingObjects {
  const label=creatureLabel(kind);
  return {picture:<GardenArt kind={kind} decorative/>,label:label.single,plural:label.plural,empty:'כאן אין חברים כרגע',place:'בגינה',departure:'עבר לפרח אחר',className:'garden-objects'};
}
function GardenWordQuest({word,completedLetters,onAward,onSpeak,onNext,allDone}:{word:GardenWord;completedLetters:string[];onAward:Props['onAward'];onSpeak:Props['onSpeak'];onNext:()=>void;allDone:boolean}) {
  const [preparation,setPreparation]=useState<Letter[]>(()=>gardenPreparation(word,completedLetters));
  const [letterIndex,setLetterIndex]=useState(0);
  const [stage,setStage]=useState<'meet'|'letter'|'letter-reward'|'build'|'write'|'done'>('meet');
  const root=useRef<HTMLDivElement>(null);
  const letter=preparation[letterIndex];
  const uniqueLetters=[...new Set([...word.text])].map(char=>letterByChar[char]);
  const composition=composeWordStrokes(word.text);
  function startBuild(){setStage('build');onSpeak(wordBuildIntro(word));}
  function startLetters(list=preparation){
    if(!list.length){startBuild();return;}
    setPreparation(list);setLetterIndex(0);setStage('letter');onSpeak(gardenLetterIntro(word,list[0]).text);
  }
  function nextLetter(){
    if(letterIndex+1>=preparation.length){startBuild();return;}
    setLetterIndex(i=>i+1);setStage('letter');onSpeak(gardenLetterIntro(word,preparation[letterIndex+1]).text);
  }
  useEffect(()=>{root.current?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});},[stage,letterIndex]);
  return <div className="garden-word-lesson" ref={root}>
    {stage==='meet'?<div className="garden-meet"><GardenArt kind={word.art as GardenKind}/><span className="math-stage-label">מכירים חבר חדש בגינה</span><h2>{word.pointed}</h2><p>{word.story}</p><div className="garden-letter-trail" aria-label="האותיות במילה">{uniqueLetters.map(l=><button key={l.id} title={`נכיר את ${l.name}`} onClick={()=>startLetters([l,...preparation.filter(other=>other.id!==l.id)])}>{l.letter}<small>{l.name}</small></button>)}</div><button className="primary" onClick={()=>startLetters()}>{preparation.length?'נכיר את האותיות יחד ←':'נרכיב את המילה ←'}</button><button className="text-button" onClick={()=>onSpeak(gardenWordIntro(word))}>♫ ספרו לי שוב</button></div>
    :stage==='letter'&&letter?<><div className="garden-letter-header"><GardenArt kind={word.art as GardenKind} decorative/><div><small>מכירים את האותיות · {letterIndex+1} מתוך {preparation.length}</small><h2>{letter.name} במילה {word.pointed}</h2><div className="garden-context-word">{[...word.text].map((char,i)=><span key={i} className={char===letter.letter?'context-highlight':''}>{char}</span>)}</div></div><button className="text-button" onClick={()=>onSpeak(gardenLetterIntro(word,letter).text)}>♫ האות והצליל שלה</button></div><Tracing key={`${word.id}-${letterIndex}`} strokes={letter.strokes} label={letter.name} onSpeak={onSpeak} onComplete={()=>{setStage('letter-reward');onAward('letter',letter.id);onSpeak(letterSuccess(letter));}}/></>
    :stage==='letter-reward'&&letter?<div className="celebration"><GardenArt kind="leaf" decorative/><h2>כתבתם {letter.name}!</h2><div className="success-writing">{letter.letter}</div><BonusReward key={letterIndex}/><p>האות הצטרפה גם לאוסף האותיות שלכם.</p><button className="primary" onClick={nextLetter}>{letterIndex+1<preparation.length?'נכיר עוד אות ←':'עכשיו נרכיב את המילה ←'}</button><button className="text-button" onClick={()=>{setStage('letter');onSpeak(gardenLetterIntro(word,letter).text);}}>✎ נכתוב שוב</button></div>
    :stage==='build'?<WordBuilder word={word} illustration={<GardenArt kind={word.art as GardenKind} decorative/>} onSpeak={onSpeak} onWrite={()=>{setStage('write');onSpeak(tracingHint);}}/>
    :stage==='write'?<><div className="garden-writing-heading"><h2>נכתוב יחד: {word.pointed}</h2><button className="text-button" onClick={()=>onSpeak(gardenWordIntro(word))}>♫ המילה שלנו</button></div><Tracing key={`${word.id}-word`} strokes={composition.strokes} width={composition.width} owners={composition.owners} characters={[...word.text]} label={word.pointed} onSpeak={onSpeak} onComplete={()=>{setStage('done');onAward('gardenWord',word.id);onSpeak(gardenWordSuccess(word));}}/><button className="text-button" onClick={startBuild}>→ נחזור להרכיב</button></>
    :<div className="celebration garden-word-reward" role="status"><GardenArt kind="flower"/><h2>הגינה פורחת בזכותכם!</h2><div className="success-writing">{word.pointed}</div><BonusReward/><p>פרח חדש הצטרף לאוסף הקסמים שלכם.</p><button className="primary" onClick={onNext}>{allDone?'כל הגינה פורחת! ←':'למילה הבאה בגינה ←'}</button><button className="text-button" onClick={()=>onSpeak(gardenWordSuccess(word))}>♫ נשמע שוב</button></div>}
  </div>;
}
export function GardenAdventure({completedLetters,completedWords,completedNumbers,completedMath,onAward,onSpeak,onStop}:Props){
  const [quest,setQuest]=useState<'hub'|'words'|'numbers'>('hub');
  const [selected,setSelected]=useState<{kind:'word'|'number'|'math';id:string}|null>(null);
  const [attempt,setAttempt]=useState(0);
  const activity=useRef<HTMLElement>(null);
  const word=selected?.kind==='word'?gardenWords.find(w=>w.id===selected.id):undefined;
  const number=selected?.kind==='number'?gardenNumbers.find(n=>n.id===selected.id):undefined;
  const exercise=selected?.kind==='math'?gardenMath.find(e=>e.id===selected.id):undefined;
  const wordsDone=gardenWords.every(w=>completedWords.includes(w.id));
  const numbersDone=gardenNumbers.every(n=>completedNumbers.includes(n.id));
  const growth:GardenKind=numbersDone?'butterfly':completedNumbers.length>=6?'cocoon':'caterpillar';
  function selectQuest(next:'hub'|'words'|'numbers'){onStop();setSelected(null);setQuest(next);}
  function startWord(w:GardenWord){setSelected({kind:'word',id:w.id});setQuest('words');setAttempt(n=>n+1);onSpeak(gardenWordIntro(w));}
  function startNumber(n:typeof gardenNumbers[number]){setSelected({kind:'number',id:n.id});setQuest('numbers');setAttempt(a=>a+1);onSpeak(gardenNumberIntro(n));}
  function startMath(e:typeof gardenMath[number]){setSelected({kind:'math',id:e.id});setQuest('numbers');setAttempt(a=>a+1);onSpeak(gardenMathIntro(e));}
  useEffect(()=>{if(selected){activity.current?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});activity.current?.focus({preventScroll:true});}},[selected?.id,attempt]);
  return <section className="garden-adventure">
    <div className="journey-overview"><span>✦ {completedWords.length+completedNumbers.length+completedMath.length} קסמים מהגינה</span><span>גינה קטנה, חברים גדולים</span></div>
    <nav className="garden-navigation" aria-label="מסעות בגינת הפרפרים"><button className={quest==='hub'?'garden-tab-active':''} aria-pressed={quest==='hub'} onClick={()=>selectQuest('hub')}>הגינה שלנו</button><button className={quest==='words'?'garden-tab-active':''} aria-pressed={quest==='words'} onClick={()=>selectQuest('words')}>מילים עם הזחל</button><button className={quest==='numbers'?'garden-tab-active':''} aria-pressed={quest==='numbers'} onClick={()=>selectQuest('numbers')}>סופרים עם הפרפרים</button></nav>
    {!selected?<>
      <div className="garden-scene"><div className="garden-scene-copy"><span className="eyebrow">ברוכים הבאים לגינת הפרפרים</span><h2>{numbersDone?'הפרפר שלנו פורש כנפיים!':growth==='cocoon'?'הזחל שלנו נח בתוך הגולם':'הזחל הקטן מחכה להרפתקה'}</h2><p>נגלה מילים חדשות, נספור חברים ונעזור לגינה לפרוח. כל מסע פתוח, ובכל שלב אפשר להתאמן שוב.</p><button className="text-button" onClick={()=>onSpeak(numbersDone?gardenNumbersComplete:gardenWelcome)}>♫ שלום, גינה!</button></div><div className="garden-growth"><GardenArt kind={growth}/><div className="garden-flower-row" aria-label={`${completedWords.length} פרחים נאספו`}>{gardenWords.map(w=><GardenArt key={w.id} kind="flower" decorative className={completedWords.includes(w.id)?'flower-earned':'flower-waiting'}/>)}</div></div></div>
      {quest==='hub'?<div className="garden-quest-cards"><button className="garden-quest-card" onClick={()=>selectQuest('words')}><GardenArt kind="caterpillar" decorative/><div><small>מסע המילים</small><h3>מילים עם הזחל</h3><p>מכירים אותיות, גוררים למקום וכותבים מילים מהגינה.</p><strong>{completedWords.length} / 6 פרחים</strong></div><span>←</span></button><button className="garden-quest-card" onClick={()=>selectQuest('numbers')}><GardenArt kind="butterfly" decorative/><div><small>מסע המספרים</small><h3>סופרים עם הפרפרים</h3><p>סופרים חברים, כותבים מספרים ומגלים קסמים קטנים של חשבון.</p><strong>{completedNumbers.length} / 11 עלים</strong></div><span>←</span></button></div>
      :quest==='words'?<><div className="garden-section-title"><h2>איזו מילה נגלה היום?</h2><p>אפשר להתחיל מיד. את האותיות נכיר בתוך ההרפתקה!</p></div><div className="garden-word-grid">{gardenWords.map((w,i)=><button className={`garden-word-card ${completedWords.includes(w.id)?'lesson-complete':''}`} key={w.id} onClick={()=>startWord(w)}><span className="garden-lesson-number">{i+1}</span><GardenArt kind={w.art as GardenKind} decorative/><strong>{w.pointed}</strong><span>{w.title}</span><small>{completedWords.includes(w.id)?'✿ פרח חדש בגינה':'מכירים, מרכיבים וכותבים'}</small></button>)}</div>{wordsDone&&<div className="garden-milestone" role="status"><GardenArt kind="flower" decorative/><div><strong>כל ששת הפרחים פורחים!</strong><p>{gardenWordsComplete}</p><button className="text-button" onClick={()=>onSpeak(gardenWordsComplete)}>♫ נשמע את הסיפור</button></div></div>}</>
      :<><div className="garden-section-title"><h2>חברים קטנים, מספרים גדולים</h2><p>נוגעים בכל חבר פעם אחת, סופרים וכותבים את המספר.</p></div><div className="number-grid garden-number-grid">{gardenNumbers.map(n=><button className={`number-card ${completedNumbers.includes(n.id)?'lesson-complete':''}`} key={n.id} onClick={()=>startNumber(n)}><strong>{n.value}</strong><span>{n.name}</span><GardenArt kind={n.value===0?'leaf':n.art as GardenKind} decorative/><small>{completedNumbers.includes(n.id)?'✦ עוד עלה קסום':'סופרים וכותבים'}</small></button>)}</div>{numbersDone&&<div className="garden-milestone" role="status"><GardenArt kind="butterfly"/><div><strong>הזחל שלנו הפך לפרפר!</strong><p>{gardenNumbersComplete}</p><button className="text-button" onClick={()=>onSpeak(gardenNumbersComplete)}>♫ נשמע את הסיפור</button></div></div>}<div className="garden-section-title garden-optional"><h2>רוצים עוד קצת קסם?</h2><p>תרגילי חיבור וחיסור קטנים, עד חמש. אפשר לבחור לנסות, מתי שמתחשק.</p></div><div className="exercise-grid">{gardenMath.map(e=><button key={e.id} className={`exercise-card ${completedMath.includes(e.id)?'lesson-complete':''}`} onClick={()=>startMath(e)}><GardenArt kind="butterfly" decorative/><strong dir="ltr">{e.a} {e.op==='plus'?'+':'−'} {e.b}</strong><small>{completedMath.includes(e.id)?'✦ הצלחתם! אפשר שוב':e.op==='plus'?'מגיעים עוד חברים':'עפים לפרח אחר'}</small></button>)}</div></>}
    </>:<section className="math-activity garden-activity" ref={activity} tabIndex={-1} aria-label={word?'סדנת המילים בגינה':'סדנת המספרים בגינה'}><button className="back" onClick={()=>{onStop();setSelected(null);}}>→ בחזרה לגינה</button>
      {word?<GardenWordQuest key={`${word.id}-${attempt}`} word={word} completedLetters={completedLetters} onAward={onAward} onSpeak={onSpeak} allDone={wordsDone} onNext={()=>{const next=gardenWords.find(w=>w.id!==word.id&&!completedWords.includes(w.id));if(next)startWord(next);else{setSelected(null);onSpeak(gardenWordsComplete);}}}/>
      :number?<NumberQuest key={`${number.id}-${attempt}`} number={number} onSpeak={onSpeak} onAward={()=>onAward('gardenNumber',number.id)} presentation={{objects:objectsFor(number.art as GardenKind),intro:gardenNumberIntro(number),ready:gardenNumberReady(number),success:gardenNumberSuccess(number),nextLabel:numbersDone?'נפגוש את הפרפר שלנו ←':number.value<10?'למספר הבא בגינה ←':'בחזרה לגינה ←'}} onNext={()=>{if(numbersDone){setSelected(null);onSpeak(gardenNumbersComplete);}else if(number.value<10)startNumber(gardenNumbers[number.value+1]);else setSelected(null);}}/>
      :exercise?<ExerciseQuest key={`${exercise.id}-${attempt}`} exercise={exercise} onSpeak={onSpeak} onAward={()=>onAward('gardenMath',exercise.id)} presentation={{objects:objectsFor('butterfly'),intro:gardenMathIntro(exercise),count:gardenMathCount(exercise),success:gardenMathSuccess(exercise),tryAgain:gardenTryAgain,answerPrompt:gardenAnswerPrompt,removalInstruction:`נבחר ${creatureCount('butterfly',exercise.b)} ${exercise.b===1?'שיעבור':'שיעברו'} לפרח אחר.`}} onNext={()=>{const next=gardenMath.find(e=>e.id!==exercise.id&&!completedMath.includes(e.id));if(next)startMath(next);else setSelected(null);}}/>:null}
    </section>}
  </section>;
}
