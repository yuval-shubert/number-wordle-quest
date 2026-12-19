export const bonusMessages = {
  runner: 'בואו נקפוץ בגינה! נוגעים בכפתור כדי לקפוץ מעל הענפים ולאסוף עלים.',
  insects: 'בואו נעזור לחברים להגיע לפרחים! נוגעים בפרפרים ובחיפושיות.',
  done: 'איזה יופי! עזרתם לחברים בגינה. עכשיו אפשר להמשיך בהרפתקה.',
};
export const bonusClips = Object.entries(bonusMessages).map(([id,text])=>({id:`bonus-${id}`,text}));
export function createBonusGame(kind) {
  return {kind,time:0,score:0,jump:0,cooldown:0,nextId:3,targets:[0,1,2].map(id=>({id,x:22+id*29,y:25+(id%2)*28})),obstacle:110,leaf:75};
}
export function tapBonusTarget(state,id) {
  if(state.time>=25||!state.targets.some(t=>t.id===id))return state;
  return {...state,score:state.score+1,targets:state.targets.filter(t=>t.id!==id)};
}
export function jumpBonus(state,reduced=false) {
  return state.time>=25||state.jump>0?state:{...state,jump:0.95,score:state.score+(reduced?1:0)};
}
export function stepBonus(state,seconds,reduced=false) {
  const dt=Math.max(0,Math.min(seconds,0.05));
  if(state.time>=25)return state;
  let s={...state,time:Math.min(25,state.time+dt),jump:Math.max(0,state.jump-dt),cooldown:Math.max(0,state.cooldown-dt)};
  if(s.kind==='insects') {
    s.targets=state.targets.map(t=>({...t,y:reduced?t.y:Math.max(15,Math.min(70,t.y+Math.sin(s.time+t.id)*dt*5))}));
    if(s.targets.length<3) {s.targets=[...s.targets,{id:s.nextId,x:18+(s.nextId*31)%65,y:20+(s.nextId*19)%48}];s.nextId++;}
  } else if(!reduced) {
    const speed=s.cooldown>0?14:24;
    s.obstacle-=dt*speed;s.leaf-=dt*speed;
    if(state.obstacle>22&&s.obstacle<=22&&s.jump===0)s.cooldown=0.8;
    if(state.leaf>22&&s.leaf<=22&&s.jump>0)s.score++;
    if(s.obstacle< -8)s.obstacle=110;
    if(s.leaf< -8)s.leaf=110;
  }
  return s;
}

export function createBonusRotation() {
  const rounds=new Map();
  return child=>{const n=rounds.get(child)||0;rounds.set(child,n+1);return n%2?'insects':'runner';};
}
