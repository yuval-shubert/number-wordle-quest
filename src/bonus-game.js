import { playgroundRegistry, playgroundKinds, createPlaygroundState, stepPlayground } from './playground-games.js';
export const bonusMessages = {
  runner: 'בואו נקפוץ בגינה! נוגעים בכפתור כדי לקפוץ מעל הענפים ולאסוף עלים.',
  insects: 'בואו נעזור לשמונה חברים להגיע לפרחים! נוגעים בפרפרים ובחיפושיות, והם עפים אל הפרחים.',
  failed: 'אופס, נתקלנו בענף! חוזרים ללמוד. אחרי המשימה הבאה מחכה עוד משחק!',
  done: 'איזה יופי! עזרתם לחברים בגינה. עכשיו אפשר להמשיך בהרפתקה.',
};
export const bonusRegistry={
  runner:{title:'קופצים בגינה',intro:bonusMessages.runner,goal:0,unit:'עלים',art:'runner',reward:'🍃',failure:bonusMessages.failed,failureTitle:'אופס! נתקלנו בענף',success:bonusMessages.done,hint:'קופצים מעל הענף ונוגעים בעלה כדי לאסוף אותו',collected:'אספנו עלה! +1 🍃'},
  insects:{title:'חברים מעופפים',intro:bonusMessages.insects,goal:8,unit:'חברים',art:'insects',reward:'🦋',success:bonusMessages.done,hint:'נוגעים בחברים ועוזרים להם להגיע לפרחים'},
  ...playgroundRegistry,
};
export const bonusKinds=Object.keys(bonusRegistry);
export const bonusTimeout='הזמן הסתיים! כל הכבוד על הניסיון. עכשיו ממשיכים ללמוד, ואחרי המשימה הבאה מחכה עוד משחק.';
export function bonusResult(state){
  const game=bonusRegistry[state.kind];
  const success=!state.failed&&(!game.goal||state.score>=game.goal);
  return {success,title:state.failed?(game.failureTitle??'המשחק הסתיים'):success?'כל הכבוד! המשימה הושלמה!':'הזמן הסתיים — כל הכבוד על הניסיון!',spoken:state.failed?(game.failure??bonusTimeout):success?game.success:bonusTimeout};
}
export const bonusClips = [
  ...Object.entries(bonusMessages).map(([id,text])=>({id:id==='failed'?'bonus-failed-learning':id==='insects'?'bonus-insects-flowers':`bonus-${id}`,text})),
  ...Object.entries(playgroundRegistry).flatMap(([kind,game])=>['intro','success','failure'].filter(key=>game[key]).map(key=>({id:`bonus-${kind}-${key}`,text:game[key]}))),
  {id:'bonus-timeout-learning',text:bonusTimeout},
];
export const insectGoal=8;
export function bonusFinished(state) {
  return state.failed||state.time>=25||(state.kind==='insects'&&state.score>=insectGoal&&state.rescued.length===0)||(playgroundKinds.includes(state.kind)&&bonusRegistry[state.kind].goal>0&&state.score>=bonusRegistry[state.kind].goal&&state.effects.length===0);
}
export function createBonusGame(kind,random=Math.random) {
  return {...createPlaygroundState(kind,random),kind,time:0,score:0,jump:0,failed:false,leafCollected:false,collectedFor:0,collectX:0,collectY:0,rescued:/** @type {{id:number,x:number,y:number,remaining:number,flower:number}[]} */ ([]),nextId:3,targets:[0,1,2].map(id=>({id,x:22+id*29,y:25+(id%2)*28})),obstacle:960,leaf:960};
}
export function tapBonusTarget(state,id) {
  const target=state.targets.find(t=>t.id===id);
  if(state.kind!=='insects'||bonusFinished(state)||state.score>=insectGoal||!target)return state;
  const score=state.score+1;
  return {...state,score,targets:score>=insectGoal?[]:state.targets.filter(t=>t.id!==id),rescued:[...state.rescued,{...target,remaining:1.1,flower:id%3}]};
}
export function insectFlight(friend,reduced=false) {
  const progress=reduced?1:Math.max(0,Math.min(1,1-friend.remaining/1.1));
  return {x:friend.x+(20+friend.flower*30-friend.x)*progress,y:friend.y+(83-friend.y)*progress};
}
export function jumpBonus(state,reduced=false) {
  return state.failed||state.time>=25||state.jump>0?state:{...state,jump:1.15,score:state.score+(reduced?1:0),collectedFor:reduced?1.4:state.collectedFor,collectX:reduced?220:state.collectX,collectY:reduced?110:state.collectY};
}
// The scene renders these exact coordinates inside a shared SVG viewBox.
// Insets exclude thin antennae and the transparent space around the artwork.
export const runnerScene = { width:1000, height:400, ground:315, speed:220, maxSpeed:330, jumpDuration:1.15, playerScale:.7 };
// Use active round time, so pausing never increases the difficulty.
export function runnerSpeed(elapsed) {
  return runnerScene.speed+(runnerScene.maxSpeed-runnerScene.speed)*Math.max(0,Math.min(1,elapsed/25));
}
export function runnerLayout(state,reduced=false) {
  const lift=!reduced&&state.jump>0?Math.sin(state.jump/runnerScene.jumpDuration*Math.PI)*130:0;
  const scale=runnerScene.playerScale;
  const player={x:220-80*scale,y:runnerScene.ground-120*scale-lift,width:160*scale,height:140*scale};
  return {
    player,
    body:{x:player.x+24*scale,y:player.y+60*scale,width:120*scale,height:56*scale},
    log:{x:state.obstacle-24,y:runnerScene.ground-48,width:48,height:48},
    leaf:{x:state.leaf-28,y:runnerScene.ground-162,width:56,height:48},
  };
}
function overlaps(a,b,padding=0) {
  return a.x+a.width+padding>=b.x&&a.x-padding<=b.x+b.width&&a.y+a.height+padding>=b.y&&a.y-padding<=b.y+b.height;
}
export function stepBonus(state,seconds,reduced=false) {
  const dt=Math.max(0,Math.min(seconds,0.05));
  if(bonusFinished(state))return state;
  if(playgroundKinds.includes(state.kind))return stepPlayground(state,dt,reduced);
  let s={...state,time:Math.min(25,state.time+dt),jump:Math.max(0,state.jump-dt),collectedFor:Math.max(0,state.collectedFor-dt)};
  if(s.kind==='insects') {
    s.rescued=state.rescued.map(t=>({...t,remaining:t.remaining-dt})).filter(t=>t.remaining>0);
    s.targets=state.targets.map(t=>({...t,x:reduced?t.x:Math.max(15,Math.min(85,t.x+Math.cos(s.time*.6+t.id)*dt*8)),y:reduced?t.y:Math.max(15,Math.min(60,t.y+Math.sin(s.time+t.id)*dt*8))}));
    if(s.score<insectGoal&&s.targets.length<3) {s.targets=[...s.targets,{id:s.nextId,x:18+(s.nextId*31)%65,y:20+(s.nextId*19)%48}];s.nextId++;}
  } else if(!reduced) {
    const distance=(runnerSpeed(state.time)+runnerSpeed(s.time))/2*(s.time-state.time);
    s.obstacle-=distance;s.leaf-=distance;
    const {body,log,leaf}=runnerLayout(s);
    if(overlaps(body,log))return {...s,failed:true};
    if(!s.leafCollected&&overlaps(body,leaf,10)) {
      s.score++;s.leafCollected=true;s.collectedFor=1.4;s.collectX=s.leaf;s.collectY=leaf.y;
    }
    if(s.obstacle< -80)s.obstacle=1030;
    if(s.leaf< -80){s.leaf=1030;s.leafCollected=false;}
  }
  return s;
}

export function createBonusRotation(random=Math.random) {
  const children=new Map();
  return child=>{
    const previous=children.get(child)||{bag:[],last:null};
    if(!previous.bag.length){
      previous.bag=[...bonusKinds];
      for(let i=previous.bag.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[previous.bag[i],previous.bag[j]]=[previous.bag[j],previous.bag[i]];}
      if(previous.bag[0]===previous.last)[previous.bag[0],previous.bag[1]]=[previous.bag[1],previous.bag[0]];
    }
    previous.last=previous.bag.shift();children.set(child,previous);return previous.last;
  };
}

export function createBonusOffer() {
  return {used:false,kind:null};
}
export function canOpenBonusOffer(offer) {
  return offer.kind===null&&!offer.used;
}
export function openBonusOffer(offer,kind) {
  if(!canOpenBonusOffer(offer))return offer;
  return {used:true,kind};
}
export function closeBonusOffer(offer) {
  if(offer.kind===null)return offer;
  return {...offer,kind:null};
}
