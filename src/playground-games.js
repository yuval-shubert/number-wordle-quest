// Pure simulations for the five animal playgrounds. Coordinates match the SVG scenes.
export const playgroundRegistry = {
  bunnies: {
    title:'מאכילים ארנבים', goal:8, unit:'ארנבים', art:'bunny', reward:'🥕',
    intro:'הארנבים רעבים! נוגעים בכל ארנב שמציץ כדי לתת לו גזר. נאכיל שמונה ארנבים!',
    success:'איזה יופי! שמונה ארנבים קיבלו גזר. עכשיו חוזרים ללמוד!',
    hint:'נוגעים בארנב שמציץ ונותנים לו גזר 🥕', collected:'הארנב קיבל גזר! +1 🥕',
  },
  turtle: {
    title:'הצב בדרך לים', goal:0, unit:'כוכבים', art:'turtle', reward:'⭐',
    intro:'נעזור לצב הקטן להגיע לים! מזיזים אותו ימינה ושמאלה, אוספים כוכבים ונזהרים מהסלעים.',
    success:'הצב הגיע לים! כל הכבוד על העזרה. עכשיו חוזרים ללמוד!',
    failure:'אופס, נתקלנו בסלע! חוזרים ללמוד. אחרי המשימה הבאה מחכה עוד משחק!',
    failureTitle:'אופס! הצב נתקל בסלע', hint:'מזיזים את הצב לצדדים ונזהרים מהסלעים', collected:'אספנו כוכב! +1 ⭐',
  },
  fish: {
    title:'הרפתקת הדג הקטן', goal:8, unit:'בועות', art:'fish', reward:'🫧',
    intro:'נשחה עם הדג הקטן! גוררים אותו כדי לאסוף שמונה בועות, ונזהרים מהמדוזות.',
    success:'הדג אסף שמונה בועות! איזה יופי. עכשיו חוזרים ללמוד!',
    failure:'אופס, פגשנו מדוזה! חוזרים ללמוד. אחרי המשימה הבאה מחכה עוד משחק!',
    failureTitle:'אופס! הדג פגש מדוזה', hint:'גוררים את הדג אל הבועות ומתרחקים מהמדוזות', collected:'אספנו בועה! +1 🫧',
  },
  bubbles: {
    title:'בועות התמנון', goal:8, unit:'בועות נוצצות', art:'octopus', reward:'✨',
    intro:'התמנון מפריח בועות! נוגעים רק בבועות הנוצצות שיש בהן כוכב. נאסוף שמונה בועות נוצצות!',
    success:'אספתם שמונה בועות נוצצות! התמנון שמח. עכשיו חוזרים ללמוד!',
    hint:'נוגעים בבועות הזהובות עם הכוכב ★', collected:'בועה נוצצת התפוצצה! +1 ✨',
  },
  puppies: {
    title:'צוות הגורים המצילים', goal:0, unit:'תגי הצלה', art:'rescue-car', reward:'🏅',
    intro:'צוות הגורים יוצא להצלה! בוחרים נתיב עם החיצים, אוספים תגי הצלה ונזהרים מהקונוסים.',
    success:'הגורים הגיעו ועזרו לחבר! משימת ההצלה הצליחה. עכשיו חוזרים ללמוד!',
    failure:'אופס, נתקלנו בקונוס! חוזרים ללמוד. אחרי המשימה הבאה מחכה עוד משחק!',
    failureTitle:'אופס! הרכב נתקל בקונוס', hint:'מחליפים נתיב עם החיצים או בהחלקה לצדדים', collected:'אספנו תג הצלה! +1 🏅',
  },
};
export const playgroundKinds=Object.keys(playgroundRegistry);
export const movingKinds=['turtle','fish','puppies'];
export const playgroundScene={width:1000,height:400,lanes:[220,500,780]};
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const slots=[{x:250,y:120},{x:750,y:120},{x:250,y:270},{x:750,y:270}];
// Seed belongs to the state: React may evaluate a state updater more than once.
function random(state){state.seed=(Math.imul(state.seed,1664525)+1013904223)>>>0;return state.seed/4294967296;}
function actor(state,bubbles=false){
  const occupied=new Set([...state.actors,...state.effects].map(a=>a.slot));
  const available=Array.from({length:bubbles?6:4},(_,i)=>i).filter(i=>!occupied.has(i));
  if(!available.length)return;
  const slot=available[Math.floor(random(state)*available.length)];
  const point=bubbles?{x:200+(slot%3)*300,y:140+Math.floor(slot/3)*145}:slots[slot];
  state.actors.push({id:state.nextObject++,slot,...point,life:bubbles?5:2.6,glowing:!bubbles||random(state)>.3});
  // Always keep a sparkling target available.
  if(bubbles&&!state.actors.some(a=>a.glowing))state.actors[state.actors.length-1].glowing=true;
}
export function createPlaygroundState(kind,rng=Math.random){
  const state={
    seed:Math.floor(rng()*4294967296)>>>0,nextObject:0,spawnIn:1,decisionIn:2.8,lane:1,
    player:{x:500,y:310},aim:{x:500,y:310},hintFor:0,
    objects:/** @type {{id:number,x:number,y:number,kind:string}[]} */ ([]),
    actors:/** @type {{id:number,slot:number,x:number,y:number,life:number,glowing:boolean}[]} */ ([]),
    effects:/** @type {{id:number,slot:number,x:number,y:number,life:number,glowing:boolean}[]} */ ([]),
  };
  if(kind==='bunnies'||kind==='bubbles'){
    actor(state,kind==='bubbles');actor(state,kind==='bubbles');state.spawnIn=.5;
  }
  return state;
}
function terminal(state){return state.failed||state.time>=25||(playgroundRegistry[state.kind]?.goal>0&&state.score>=playgroundRegistry[state.kind].goal);}
export function playgroundInput(state,action,reduced=false){
  if(!playgroundRegistry[state.kind]||terminal(state))return state;
  if(action.type==='tap'&&(state.kind==='bunnies'||state.kind==='bubbles')){
    const target=state.actors.find(a=>a.id===action.id);
    if(!target)return state;
    const correct=state.kind==='bunnies'||target.glowing;
    return {...state,actors:state.actors.filter(a=>a.id!==target.id),score:state.score+(correct?1:0),hintFor:correct?0:1,
      effects:[...state.effects,{...target,glowing:correct,life:.85}]};
  }
  if(!movingKinds.includes(state.kind))return state;
  let x=state.aim.x,y=state.aim.y,lane=state.lane;
  if(state.kind==='puppies'){
    if(action.type!=='direction'||!action.dx)return state;
    lane=clamp(lane+Math.sign(action.dx),0,2);x=playgroundScene.lanes[lane];
  } else if(action.type==='move'){
    x=action.x;if(state.kind==='fish'&&!reduced)y=action.y;
  } else if(action.type==='direction'){
    if(action.dx>0)x=playgroundScene.lanes.find(l=>l>x+1)??780;
    if(action.dx<0)x=[...playgroundScene.lanes].reverse().find(l=>l<x-1)??220;
    if(state.kind==='fish'&&!reduced)y+=action.dy*100;
  } else return state;
  const aim={x:clamp(x,80,920),y:clamp(y,65,320)};
  return {...state,aim,lane,player:reduced?aim:state.player};
}
export function pointerToPlayground(clientX,clientY,rect){
  return {x:clamp((clientX-rect.left)/Math.max(1,rect.width)*1000,80,920),y:clamp((clientY-rect.top)/Math.max(1,rect.height)*400,65,320)};
}
export function playgroundLayout(state){
  const size=state.kind==='fish'?{width:110,height:70}:{width:112,height:90};
  const player={x:state.player.x-size.width/2,y:state.player.y-size.height/2,...size};
  return {player,body:{x:player.x+12,y:player.y+12,width:size.width-24,height:size.height-24}};
}
export function objectBox(object){
  const size=object.kind==='rock'?{width:74,height:56}:object.kind==='jellyfish'?{width:68,height:72}:{width:60,height:60};
  return {x:object.x-size.width/2,y:object.y-size.height/2,...size};
}
const overlap=(a,b)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
const hazard=kind=>['rock','jellyfish','cone'].includes(kind);
export function spawnPlaygroundRow(state,reduced=false){
  const blocked=Math.floor(random(state)*3);
  const collectible=(blocked+1+Math.floor(random(state)*2))%3;
  const kinds=state.kind==='turtle'?['rock','star']:state.kind==='fish'?['jellyfish','bubble']:['cone','badge'];
  state.objects.push({id:state.nextObject++,x:playgroundScene.lanes[blocked],y:reduced?190:-65,kind:kinds[0]},
    {id:state.nextObject++,x:playgroundScene.lanes[collectible],y:reduced?190:-65,kind:kinds[1]});
}
function collect(state,object){
  state.score++;state.collectedFor=.85;
  state.effects.push({id:object.id,slot:-1,x:object.x,y:object.y,life:.85,glowing:true});
}
export function stepPlayground(state,dt,reduced=false){
  const goal=playgroundRegistry[state.kind].goal;
  const s={...state,time:Math.min(25,state.time+dt),collectedFor:Math.max(0,state.collectedFor-dt),hintFor:Math.max(0,state.hintFor-dt),
    actors:state.actors.map(a=>({...a})),objects:state.objects.map(o=>({...o})),effects:state.effects.map(e=>({...e,life:e.life-dt})).filter(e=>e.life>0),spawnIn:state.spawnIn-dt};
  if(state.kind==='bunnies'||state.kind==='bubbles'){
    const bubbles=state.kind==='bubbles';
    s.actors=s.actors.map(a=>({...a,life:a.life-dt,y:bubbles&&!reduced?a.y-dt*(22+s.time):a.y})).filter(a=>a.life>0&&a.y>45);
    if(goal&&s.score>=goal){s.actors=[];return s;}
    if(s.spawnIn<=0&&s.actors.length<(bubbles?5:2)){actor(s,bubbles);s.spawnIn=bubbles ? .5 : .4;}
    return s;
  }
  // Speed-limited movement avoids teleporting through hazards on a drag or lane change.
  const dx=s.aim.x-s.player.x,dy=s.aim.y-s.player.y,length=Math.hypot(dx,dy);
  const distance=Math.min(length,dt*(state.kind==='puppies'?1600:520));
  s.player=reduced?s.aim:length?{x:s.player.x+dx/length*distance,y:s.player.y+dy/length*distance}:s.player;
  if(goal&&s.score>=goal)return s;
  if(reduced){
    if(!s.objects.length&&s.time>=1){spawnPlaygroundRow(s,true);s.decisionIn=2.8;}
    else if(s.objects.length){
      s.decisionIn-=dt;
      if(s.decisionIn<=0){
        for(const object of s.objects){
          if(Math.abs(s.player.x-object.x)<90){if(hazard(object.kind))s.failed=true;else collect(s,object);}
        }
        s.objects=[];
      }
    }
    return s;
  }
  if(s.spawnIn<=0){spawnPlaygroundRow(s);s.spawnIn=1.8-.4*(s.time/25);}
  const speed=200+80*(s.time/25);
  s.objects=s.objects.map(o=>({...o,y:o.y+speed*dt})).filter(o=>o.y<460);
  const {body}=playgroundLayout(s);
  const keep=[];
  for(const object of s.objects){
    const box=objectBox(object);
    if(s.time>=1&&overlap(body,box)){
      if(hazard(object.kind)){s.failed=true;keep.push(object);}else collect(s,object);
    }else keep.push(object);
  }
  s.objects=keep;
  return s;
}
