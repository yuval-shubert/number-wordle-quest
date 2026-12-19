export function createExerciseState() { return {phase:'act',removed:[],counted:[],hint:false}; }
export function joinExercise(exercise,state) {
  if(exercise.op!=='plus'||state.phase!=='act')return state;
  return {...state,phase:exercise.result===0?'answer':'count'};
}
export function tapExerciseObject(exercise,state,id) {
  const total=exercise.op==='plus'?exercise.result:exercise.a;
  if(!Number.isInteger(id)||id<0||id>=total||state.removed.includes(id)||state.counted.includes(id))return state;
  if(state.phase==='act'&&exercise.op==='minus') {
    const removed=[...state.removed,id];
    return {...state,removed,phase:removed.length===exercise.b?(exercise.result===0?'answer':'count'):'act'};
  }
  if(state.phase==='count') {
    const counted=[...state.counted,id];
    return {...state,counted,phase:counted.length===exercise.result?'answer':'count'};
  }
  return state;
}
export function answerExercise(exercise,state,value) {
  if(state.phase!=='answer'||!Number.isInteger(value)||value<0||value>10)return state;
  return value===exercise.result?{...state,phase:'done',hint:false}:{...state,hint:true};
}
