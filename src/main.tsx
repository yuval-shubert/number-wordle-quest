import { ProfilePicker } from './ProfilePicker';
import { BonusProvider, BonusReward } from './BonusReward';
import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import { createHebrewNarrator } from './narration.js';
import { voices, defaultVoice, isVoice, readVoicePreferences } from './voices.js';
import { voicePreview } from './narration-clips.js';
import { letters, words, groups, letterByChar, missingLetters, composeWordStrokes, letterIntro, letterSuccess, wordSuccess, tracingHint, wordBuildIntro, wordLockedHint } from './curriculum.js';
import { awardLesson, freshProfiles, loadProfiles, progressKey, clearProfileProgress, createProfile } from './progress.js';
import { Island } from './Island';
import { Tracing } from './TraceBoard';
import { WordBuilder } from './WordBuilder';
import { GardenAdventure, type GardenAward } from './GardenAdventure';
import { GardenArt } from './GardenArt';
import { gardenWords, gardenNumbers, gardenMath, gardenWelcome } from './garden-curriculum.js';
import { MathAdventure } from './MathAdventure';
import { numbers, mathExercises } from './math-curriculum.js';

type Profile = { name:string; icon:string; done:string[]; words:string[]; numbers:string[]; math:string[]; gardenWords:string[]; gardenNumbers:string[]; gardenMath:string[] };
type Lesson = { kind:'letter'|'word'; id:string };
const narrator=createHebrewNarrator(new Audio());
function App() {
  const [profiles,setProfiles]=useState<Profile[]>(()=>{try{return loadProfiles(localStorage);}catch{return freshProfiles();}});
  const [profile,setProfile]=useState(0);
  const [voicePreferences,setVoicePreferences]=useState<string[]>(()=>{try{return readVoicePreferences(localStorage,profiles.length);}catch{return profiles.map(()=>defaultVoice);}});
  const [sound,setSound]=useState(true);
  const [voiceUnavailable,setVoiceUnavailable]=useState(false);
  const [storageWarning,setStorageWarning]=useState(false);
  const clearDialog=useRef<HTMLDialogElement>(null);
  const [clearTarget,setClearTarget]=useState<number|null>(null);
  const [clearError,setClearError]=useState('');
  const [adventure,setAdventure]=useState<'letters'|'words'|'math'|'garden'>('letters');
  const [group,setGroup]=useState(0);
  const [mathVisit,setMathVisit]=useState(0);
  const [gardenVisit,setGardenVisit]=useState(0);
  const [wordLength,setWordLength]=useState(2);
  const [lesson,setLesson]=useState<Lesson|null>(null);
  const [stage,setStage]=useState<'build'|'write'>('write');
  const [won,setWon]=useState(false);
  const [attempt,setAttempt]=useState(0);
  const [lockedWord,setLockedWord]=useState<string|null>(null);
  const practice=useRef<HTMLElement>(null);
  const requirements=useRef<HTMLDivElement>(null);
  const current=profiles[profile], voice=voicePreferences[profile]??defaultVoice;
  const activeLetter=lesson?.kind==='letter'?letters.find(l=>l.id===lesson.id):undefined;
  const activeWord=lesson?.kind==='word'?words.find(w=>w.id===lesson.id):undefined;
  const activeName=activeLetter?.name||activeWord?.pointed||'';
  const activeItem=activeLetter?.item||activeWord?.item||'';
  const composition=activeWord?composeWordStrokes(activeWord.text):undefined;
  const selectedGroup=groups[group];
  const groupLetters=letters.filter(l=>l.group===group);
  const availableWords=words.filter(w=>missingLetters(w,current.done).length===0);
  const blocked=words.find(w=>w.id===lockedWord);
  const missing=blocked?missingLetters(blocked,current.done):[];
  const nextLetter=activeLetter?letters.slice(letters.indexOf(activeLetter)+1).concat(letters.slice(0,letters.indexOf(activeLetter))).find(l=>!current.done.includes(l.id)):undefined;
  const nextWord=activeWord?availableWords.filter(w=>w.id!==activeWord.id).find(w=>!current.words.includes(w.id)):undefined;
  function playNarration(text:string,selectedVoice=voice) {
    void narrator.speak(text,selectedVoice).then(result=>{if(result!=='cancelled')setVoiceUnavailable(result==='unavailable');});
  }
  function speak(text:string) {if(sound)playNarration(text);}
  function chooseVoice(id:string) {
    if(!isVoice(id))return;
    narrator.cancel();
    const updated=profiles.map((_,i)=>i===profile?id:(voicePreferences[i]??defaultVoice));setVoicePreferences(updated);
    try{localStorage.setItem('letter-quest-voices-v1',JSON.stringify(updated));}catch{setStorageWarning(true);}
    if(sound)playNarration(voicePreview,id);
  }
  function home(tab=adventure) {if(tab==='garden')setGardenVisit(v=>v+1);if(tab==='math')setMathVisit(v=>v+1);narrator.cancel();setLesson(null);setWon(false);setLockedWord(null);setAdventure(tab);}
  function startLetter(id:string) {
    const letter=letters.find(l=>l.id===id);if(!letter)return;
    setLesson({kind:'letter',id});setStage('write');setWon(false);setLockedWord(null);setGroup(letter.group);setAdventure('letters');setAttempt(n=>n+1);speak(letterIntro(letter));
  }
  function startWord(id:string) {
    const word=words.find(w=>w.id===id);if(!word)return;
    if(missingLetters(word,current.done).length) {narrator.cancel();setLockedWord(id);speak(wordLockedHint);return;}
    setLesson({kind:'word',id});setStage('build');setWon(false);setLockedWord(null);setAdventure('words');setWordLength(word.text.length);setAttempt(n=>n+1);speak(wordBuildIntro(word));
  }
  function selectProfile(index:number) {
    narrator.cancel();setProfile(index);setLesson(null);setWon(false);setLockedWord(null);setVoiceUnavailable(false);
  }
  function addProfile(name:string,icon:string) {
    const created=createProfile(name,icon);
    if(!created)return 'בחרו סמל והקלידו שם באורך של עד 24 תווים.';
    const updated=[...profiles,created];
    try{localStorage.setItem(progressKey,JSON.stringify(updated));}
    catch{return 'לא הצלחנו לשמור את הפרופיל. נסו שוב.';}
    setProfiles(updated);setVoicePreferences(profiles.map((_,i)=>voicePreferences[i]??defaultVoice).concat(defaultVoice));
    selectProfile(updated.length-1);setStorageWarning(false);
    return null;
  }
  function requestClearCollection() {
    narrator.cancel();setClearError('');setClearTarget(profile);clearDialog.current?.showModal();
  }
  function confirmClearCollection() {
    if(clearTarget===null)return;
    const updated=clearProfileProgress(profiles,clearTarget);
    try{localStorage.setItem(progressKey,JSON.stringify(updated));}
    catch{setClearError('לא הצלחנו לשמור את השינוי. האוסף נשאר כפי שהיה. נסו שוב.');return;}
    setProfiles(updated);setLockedWord(null);setStorageWarning(false);clearDialog.current?.close();
  }
  function awardGarden(kind:GardenAward,id:string) {
    const updated=awardLesson(profiles,profile,kind,id);setProfiles(updated);
    try{localStorage.setItem(progressKey,JSON.stringify(updated));}catch{setStorageWarning(true);}
  }
  function awardMath(kind:'number'|'math',id:string) {
    const updated=awardLesson(profiles,profile,kind,id);setProfiles(updated);
    try{localStorage.setItem(progressKey,JSON.stringify(updated));}catch{setStorageWarning(true);}
  }
  function complete() {
    if(!lesson||won)return;
    setWon(true);
    const updated=awardLesson(profiles,profile,lesson.kind,lesson.id);setProfiles(updated);
    try{localStorage.setItem(progressKey,JSON.stringify(updated));}catch{setStorageWarning(true);}
    if(activeLetter)speak(letterSuccess(activeLetter));else if(activeWord)speak(wordSuccess(activeWord));
  }
  function next() {
    if(activeLetter&&nextLetter)startLetter(nextLetter.id);
    else if(activeLetter)home('words');
    else if(nextWord)startWord(nextWord.id);
    else home('words');
  }
  useEffect(()=>()=>narrator.cancel(),[]);
  useEffect(()=>{
    if(lesson){practice.current?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});practice.current?.focus({preventScroll:true});}
  },[attempt,stage]);
  useEffect(()=>{if(lockedWord)requirements.current?.scrollIntoView({behavior:'smooth',block:'center'});},[lockedWord]);
  const stars=current.done.length+current.words.length+current.numbers.length+current.math.length+current.gardenWords.length+current.gardenNumbers.length+current.gardenMath.length;
  return <BonusProvider child={profile} onSpeak={speak} onStop={()=>narrator.cancel()}><div className="app" dir="rtl">
    <header>
      <button className="brand brand-button" onClick={()=>home()} aria-label="אי האותיות והמספרים, חזרה למפה"><span className="brand-mark">א<span>✦</span></span><span>אי האותיות והמספרים<small>הרפתקה קטנה, קסם גדול</small></span></button>
      <div className="header-actions">
        <div className="voice-picker"><label htmlFor="narrator-voice">הקול שלנו</label><div className="voice-picker-controls"><select id="narrator-voice" value={voice} onChange={e=>chooseVoice(e.target.value)}>{voices.map(v=><option key={v.id} value={v.id}>{v.label}</option>)}</select><button className="voice-preview" aria-label="שמיעת דוגמה של הקול שנבחר" onClick={()=>{setSound(true);playNarration(voicePreview);}}>▷</button></div></div>
        <button className="sound-button" onClick={()=>{setSound(!sound);if(sound)narrator.cancel();}} aria-label={sound?'כיבוי קול':'הפעלת קול'} aria-pressed={sound}>{sound?'♫':'♪'}<span>{sound?'הקול פועל':'ללא קול'}</span></button>
        <ProfilePicker profiles={profiles} selected={profile} onSelect={selectProfile} onCreate={addProfile} onOpen={()=>narrator.cancel()}/>
      </div>
    </header>
    <main>
      <div className="intro"><div className="eyebrow"><span/> מגלים, מציירים, יוצרים קסמים</div><h1>{adventure==='garden'?<>חברים קטנים, <span>גינה של קסמים!</span></>:adventure==='letters'?<>כל אות היא <span>הרפתקה.</span></>:adventure==='words'?<>אות ועוד אות, <span>והנה מילה!</span></>:<>קצת סקרנות, <span>המון מספרים!</span></>}</h1><p>{adventure==='garden'?'לומדים מילים ומספרים עם הזחל והפרפרים.':adventure==='letters'?'מסע שלם מאלף ועד תו, עם חברים חדשים בכל תחנה.':adventure==='words'?'מרכיבים מילים, כותבים מימין לשמאל ומגלים סיפורים חדשים.':'סופרים, מצרפים ונותנים לחברים. כל מספר הוא קסם חדש.'}</p></div>
      <nav className="adventure-tabs" aria-label="בחירת הרפתקה">
        <button className={adventure==='letters'?'selected':''} aria-pressed={adventure==='letters'} onClick={()=>home('letters')}><span>🌿</span><span><strong>מסע האותיות</strong><small>{current.done.length} מתוך {letters.length} אותיות וצורות</small></span><b>1</b></button>
        <button className={adventure==='words'?'selected':''} aria-pressed={adventure==='words'} onClick={()=>home('words')}><span>⛵</span><span><strong>הרפתקת המילים</strong><small>{current.words.length} מתוך {words.length} מילים</small></span><b>2</b></button>
        <button className={adventure==='math'?'selected':''} aria-pressed={adventure==='math'} onClick={()=>home('math')}><span>🍎</span><span><strong>גינת המספרים</strong><small>{current.numbers.length+current.math.length} קסמים של חשבון</small></span><b>3</b></button>
        <button className={adventure==='garden'?'selected':''} aria-pressed={adventure==='garden'} onClick={()=>{home('garden');speak(gardenWelcome);}}><span><GardenArt kind="butterfly" decorative/></span><span><strong>גינת הפרפרים</strong><small>{current.gardenWords.length+current.gardenNumbers.length+current.gardenMath.length} קסמים מהגינה</small></span><b>4</b></button>
      </nav>
      {adventure==='garden'?<GardenAdventure key={`${profile}-${gardenVisit}`} completedLetters={current.done} completedWords={current.gardenWords} completedNumbers={current.gardenNumbers} completedMath={current.gardenMath} onAward={awardGarden} onSpeak={speak} onStop={()=>narrator.cancel()}/>:adventure==='math'?<MathAdventure key={`${profile}-${mathVisit}`} completedNumbers={current.numbers} completedMath={current.math} onAward={awardMath} onSpeak={speak} onStop={()=>narrator.cancel()}/>:!lesson?<>
        <div className="journey-overview"><span>✦ {stars} קסמים נאספו</span><span>{adventure==='letters'?`${current.done.filter(id=>letters.find(l=>l.id===id)?.group!==5).length} / 22 אותיות · ${current.done.filter(id=>letters.find(l=>l.id===id)?.group===5).length} / 5 סופיות`:`${availableWords.length} הרפתקאות מילים פתוחות`}</span></div>
        {adventure==='letters'?<>
          <nav className="island-tabs" aria-label="תחנות במסע">{groups.map((g,i)=><button key={g.name} className={i===group?'active-island':''} aria-pressed={i===group} onClick={()=>setGroup(i)}><span>{g.icon}</span>{g.name}<small>{letters.filter(l=>l.group===i&&current.done.includes(l.id)).length}/{letters.filter(l=>l.group===i).length}</small></button>)}</nav>
          <div className="quest-layout expanded-layout">
            <section className="world-card" style={{background:selectedGroup.color}} aria-label="מפת האי"><div className="world-header"><span className="chapter">תחנה {group+1} מתוך {groups.length}</span><span className="world-label">{selectedGroup.icon} {selectedGroup.name}</span></div><Island completed={current.done}/><div className="world-footer"><div className="guide-face">{selectedGroup.icon}</div><div><strong>{selectedGroup.description}</strong><p>{group===5?'בסוף מילה, חמש אותיות מקבלות צורה מיוחדת.':'כל אות שתכתבו תוסיף חבר חדש לאוסף שלכם.'}</p></div></div><div className="progress-strip"><span>הקסמים בתחנה הזאת</span><div className="collected">{groupLetters.map(l=><span key={l.id} className={current.done.includes(l.id)?'earned':''}>{current.done.includes(l.id)?'★':'☆'}</span>)}</div><span>{groupLetters.filter(l=>current.done.includes(l.id)).length} / {groupLetters.length}</span></div></section>
            <section className="mission-panel"><div className="section-heading"><h2>איזו אות נגלה היום?</h2><span>✧</span></div><p className="panel-description">אפשר לבחור כל אות ולחזור להתאמן מתי שרוצים.</p><div className="alphabet-grid">{groupLetters.map(l=><button className={`alphabet-card ${current.done.includes(l.id)?'lesson-complete':''}`} key={l.id} onClick={()=>startLetter(l.id)}><span className="alphabet-glyph" style={{color:l.color}}>{l.letter}</span><strong>{l.name}</strong><span className="alphabet-example">{l.item} {l.word}</span><span className="card-check">{current.done.includes(l.id)?'✓':'✎'}</span></button>)}</div>{group<groups.length-1&&<button className="text-button next-island" onClick={()=>setGroup(group+1)}>לתחנה הבאה ←</button>}</section>
          </div>
        </>:<>
          <div className="word-intro-banner"><span>⛵</span><div><h2>יוצאים אל מפרץ המילים</h2><p>קודם מכירים את האותיות, אחר כך מרכיבים מילה וכותבים אותה כולה. כל מילה נפתחת אחרי שמתאמנים באותיות שלה.</p></div></div>
          <nav className="word-levels" aria-label="אורך המילים">{[2,3,4].map(length=><button key={length} className={wordLength===length?'active-level':''} aria-pressed={wordLength===length} onClick={()=>{setWordLength(length);setLockedWord(null);}}>{length===2?'🌱 מתחילים':length===3?'🌼 מתקדמים':'🌳 חוקרים'}<small>{length} אותיות</small></button>)}</nav>
          {blocked&&<div className="word-requirements" ref={requirements} role="status"><span>{blocked.item}</span><div><strong>עוד קצת תרגול, והמילה {blocked.pointed} תיפתח!</strong><p>קודם נכיר את האותיות: {missing.map(id=>letters.find(l=>l.id===id)?.letter).join(' · ')}</p><button className="primary" onClick={()=>startLetter(missing[0])}>נכיר את {letters.find(l=>l.id===missing[0])?.name} ←</button></div><button className="text-button" aria-label="סגירת ההסבר" onClick={()=>setLockedWord(null)}>✕</button></div>}
          <div className="word-quest-grid">{words.filter(w=>w.text.length===wordLength).map(w=>{const remaining=missingLetters(w,current.done);const done=current.words.includes(w.id);return <button key={w.id} className={`word-quest ${remaining.length?'word-locked':''} ${done?'lesson-complete':''}`} onClick={()=>startWord(w.id)} aria-label={`${w.pointed}, ${remaining.length?'קודם מתאמנים באותיות':done?'הושלם, אפשר לשחק שוב':'אפשר להתחיל'}`}><span className="word-quest-picture">{w.item}</span><strong>{w.pointed}</strong><span>{w.title}</span><small>{remaining.length?'🔒 נכיר עוד אותיות':done?'★ נכתב בהצלחה':'✎ מרכיבים וכותבים'}</small></button>;})}</div>
        </>}
        <section className="treasure-shelf"><div className="section-heading"><h2>אוסף הקסמים שלי</h2><div className="collection-actions"><span>{stars} / {letters.length+words.length+numbers.length+mathExercises.length+gardenWords.length+gardenNumbers.length+gardenMath.length}</span><button className="clear-collection" disabled={stars===0} onClick={requestClearCollection}>ניקוי האוסף</button></div></div>{stars===0?<p>כאן יחכו כל האותיות והמילים שתגלו. מתחילים בקסם קטן אחד!</p>:<div className="treasures">{letters.filter(l=>current.done.includes(l.id)).map(l=><button key={l.id} title={`${l.name} — לתרגול נוסף`} onClick={()=>startLetter(l.id)}><span>{l.item}</span><small>{l.letter}</small></button>)}{words.filter(w=>current.words.includes(w.id)).map(w=><button key={w.id} title={`${w.pointed} — לתרגול נוסף`} onClick={()=>startWord(w.id)}><span>{w.item}</span><small>{w.text}</small></button>)}{numbers.filter(n=>current.numbers.includes(n.id)).map(n=><button key={n.id} title={`המספר ${n.name}, בחזרה לגינת המספרים`} onClick={()=>home('math')}><span>🔢</span><small>{n.value}</small></button>)}{mathExercises.filter(e=>current.math.includes(e.id)).map(e=><button key={e.id} title="בחזרה לגינת המספרים" onClick={()=>home('math')}><span>🍎</span><small dir="ltr">{e.a}{e.op==='plus'?'+':'−'}{e.b}</small></button>)}{gardenWords.filter(w=>current.gardenWords.includes(w.id)).map(w=><button key={w.id} title={w.pointed} onClick={()=>home('garden')}><GardenArt kind="flower" decorative/><small>{w.text}</small></button>)}{gardenNumbers.filter(n=>current.gardenNumbers.includes(n.id)).map(n=><button key={n.id} onClick={()=>home('garden')}><GardenArt kind="leaf" decorative/><small>{n.value}</small></button>)}{gardenMath.filter(e=>current.gardenMath.includes(e.id)).map(e=><button key={e.id} onClick={()=>home('garden')}><GardenArt kind="butterfly" decorative/><small dir="ltr">{e.a}{e.op==='plus'?'+':'−'}{e.b}</small></button>)}</div>}</section>
      </>:<section className="lesson-view" ref={practice} tabIndex={-1} aria-label={activeLetter?`לומדים ${activeName}`:`כותבים ${activeName}`}>
        <div className="lesson-navigation"><button className="back" onClick={()=>home()}>→ חזרה למפת {activeLetter?'האותיות':'המילים'}</button><span>{activeLetter?`${groups[activeLetter.group].icon} ${groups[activeLetter.group].name}`:'⛵ מפרץ המילים'}</span></div>
        <div className={`practice-card expanded-practice ${activeWord?'word-practice':''}`}><aside className="practice-aside"><span className="eyebrow">{activeLetter?'סדנת הקסמים':'סדנת המילים'}</span><h2>{activeLetter?<>נכיר את האות<br/><span style={{color:activeLetter.color}}>{activeLetter.letter}</span></>:<>נכתוב יחד<br/><span className="word-title">{activeWord?.pointed}</span></>}</h2><strong>{activeLetter?.title||activeWord?.title}</strong><p>{activeLetter?.story||activeWord?.story}</p><span className="practice-decoration">{activeItem}</span><button className="text-button" onClick={()=>speak(activeLetter?`${activeLetter.name}. ${activeLetter.word}`:`זו המילה ${activeWord?.pointed}.`)}>♫ נשמע שוב</button><div className="lesson-steps"><span className={stage==='build'?'step-current':'step-done'}>{activeWord?'1 מרכיבים':'✓ מכירים'}</span><span className={stage==='write'&&!won?'step-current':''}>2 כותבים</span><span className={won?'step-current':''}>3 יוצרים קסם</span></div></aside>
          <div className="trace-area">{won?<div className="celebration" role="status"><div className="confetti">✦ · ✧ · ✦</div><span className="reward-item">{activeItem}</span><h2>{activeWord?'כתבתם מילה שלמה!':'הצלחתם! איזה קסם!'}</h2><div className="success-writing">{activeLetter?.letter||activeWord?.text}</div><BonusReward key={`${profile}-${attempt}`}/><p>{activeLetter?`${activeName} הצטרפה לאוסף שלכם.`:`המילה ${activeName} הצטרפה לאוסף שלכם.`}</p><button className="primary" onClick={next}>{activeLetter?(nextLetter?'לאות הבאה ←':'להרפתקת המילים ←'):(nextWord?'למילה הבאה ←':'בחזרה למפרץ המילים ←')}</button><button className="replay" onClick={()=>speak(activeLetter?letterSuccess(activeLetter):wordSuccess(activeWord!))}>לשמוע שוב ♫</button><button className="replay" onClick={()=>activeLetter?startLetter(activeLetter.id):startWord(activeWord!.id)}>נתאמן שוב ↻</button></div>:stage==='build'&&activeWord?<WordBuilder key={`${profile}-${attempt}`} word={activeWord} onSpeak={speak} onWrite={()=>{setStage('write');speak(tracingHint);}}/>:<><div className="writing-instructions"><strong>{activeLetter?'עוקבים אחרי השביל, קו אחרי קו':'כותבים את כל המילה — מימין לשמאל'}</strong><span>✎ בעיפרון או באצבע</span></div><Tracing key={`${profile}-${attempt}`} strokes={activeLetter?.strokes||composition!.strokes} label={activeName} width={composition?.width} owners={composition?.owners} characters={activeWord?[...activeWord.text]:undefined} onComplete={complete} onSpeak={speak}/>{activeWord&&<button className="text-button" onClick={()=>{setStage('build');setAttempt(n=>n+1);}}>→ נחזור להרכיב את המילה</button>}</>}</div>
        </div>
      </section>}
      {voiceUnavailable&&sound&&<p role="status" className="storage-warning">לא הצלחנו לנגן את הקול. בדקו שהקול במכשיר פועל ולחצו שוב על כפתור ההשמעה.</p>}
      {storageWarning&&<p role="status" className="storage-warning">המשחק עובד, אבל הדפדפן לא מאפשר לשמור התקדמות כרגע.</p>}
      <details className="install-tip"><summary>📲 אי האותיות והמספרים במסך הבית של האייפד</summary><p>פתחו את המשחק ב־Safari, לחצו על שיתוף, בחרו ״הוסף למסך הבית״ והפעילו ״פתח כיישום אינטרנט״ אם האפשרות מופיעה. בפעם הבאה תוכלו להיכנס ישר דרך הסמל של אי האותיות והמספרים.</p></details>
      <footer><span>נוצר בשביל ידיים קטנות ודמיון גדול <span className="heart">♡</span></span><span>אותיות · מילים · מספרים · אי אחד מלא קסם</span></footer>
    </main>
    <dialog ref={clearDialog} className="clear-dialog" aria-labelledby="clear-collection-title" aria-describedby="clear-collection-description" onClose={()=>setClearTarget(null)}>
      <span className="clear-dialog-icon" aria-hidden="true">✧</span>
      <h2 id="clear-collection-title">לנקות את אוסף הקסמים?</h2>
      <p id="clear-collection-description">כל ההתקדמות של <strong>{profiles[clearTarget??profile].name}</strong> באותיות, במילים, במספרים, בתרגילי החשבון ובגינת הפרפרים תתאפס.</p>
      <p>בחירת הקול תישמר. האוסף של הילד השני יישמר. אי אפשר לבטל את הניקוי.</p>
      {clearError&&<p className="clear-error" role="alert">{clearError}</p>}
      <div className="clear-dialog-actions"><button className="primary" autoFocus onClick={()=>clearDialog.current?.close()}>ביטול, נשמור את הקסמים</button><button className="confirm-clear" onClick={confirmClearCollection}>כן, לנקות את האוסף</button></div>
    </dialog>
  </div></BonusProvider>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
