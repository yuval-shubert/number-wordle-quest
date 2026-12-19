import React, { useRef, useState } from 'react';
import { makeWordTiles, dropWordTile, findDropSlot } from './word-building.js';
import { buildHint, wordFeedback, wordOrderHint } from './curriculum.js';

type Tile={id:number;letter:string};
type WordLesson={id:string;text:string;pointed:string;item?:string;sounds?:{display:string;ipa?:string;silent?:boolean;vowel?:boolean;speech?:string}[];ipa?:string};
type Props={word:WordLesson;illustration?:React.ReactNode;onWrite:()=>void;onSpeak:(text:string)=>void};
type Drag={tile:Tile;pointer:number;startX:number;startY:number;x:number;y:number};
export function WordBuilder({word,illustration,onWrite,onSpeak}:Props) {
  const {text,pointed,item}=word;
  const [chosen,setChosen]=useState<number[]>([]);
  const [selected,setSelected]=useState<Tile|null>(null);
  const [feedback,setFeedback]=useState('');
  const [isHint,setIsHint]=useState(false);
  const [drag,setDrag]=useState<Drag|null>(null);
  const active=useRef<Drag|null>(null);
  const slots=useRef<(HTMLButtonElement|null)[]>([]);
  const tiles=makeWordTiles(text);
  const ready=chosen.length===[...text].length;
  function explain(){const message=wordOrderHint(word,chosen.length);setFeedback(message);setIsHint(true);onSpeak(message);}
  function drop(tile:Tile,slot:number){
    const result=dropWordTile(text,chosen,tile,slot);
    if(result.reason!=='placed'){explain();return;}
    const response=wordFeedback(word,chosen.length);
    setChosen(result.chosen);setSelected(null);setFeedback(response.text);setIsHint(false);onSpeak(response.text);
  }
  function begin(e:React.PointerEvent<HTMLButtonElement>,tile:Tile){
    if(active.current||e.button!==0||chosen.includes(tile.id))return;
    e.preventDefault();
    const state={tile,pointer:e.pointerId,startX:e.clientX,startY:e.clientY,x:e.clientX,y:e.clientY};
    active.current=state;setDrag(state);setSelected(tile);
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e:React.PointerEvent<HTMLButtonElement>){
    if(active.current?.pointer!==e.pointerId)return;e.preventDefault();
    active.current={...active.current,x:e.clientX,y:e.clientY};setDrag(active.current);
  }
  function end(e:React.PointerEvent<HTMLButtonElement>){
    const state=active.current;if(!state||state.pointer!==e.pointerId)return;
    e.preventDefault();active.current=null;setDrag(null);
    if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);
    const slot=findDropSlot(slots.current.map(el=>el?.getBoundingClientRect()),e.clientX,e.clientY);
    if(slot>=0){drop(state.tile,slot);return;}
    if(state.tile.letter!==[...text][chosen.length]){explain();return;}
    if(Math.hypot(e.clientX-state.startX,e.clientY-state.startY)<10){setFeedback(buildHint);setIsHint(false);onSpeak(buildHint);}
    else explain();
  }
  return <div className="word-builder">
    <div className="word-illustration" aria-hidden="true">{illustration||item}</div>
    <h2>מרכיבים את המילה <span>{pointed}</span></h2>
    <p id="drag-instructions">גוררים אות למשבצת שלה. מתחילים מימין!</p>
    <div className="word-slots" dir="rtl" aria-label={`המילה ${text}, ${chosen.length} מתוך ${[...text].length} אותיות הונחו`}>
      {[...text].map((char,i)=><button ref={el=>{slots.current[i]=el;}} key={i} className={`word-slot ${i<chosen.length?'filled':''} ${i===chosen.length?'next-slot':''} ${drag&&i===chosen.length?'drop-invitation':''}`} disabled={i<chosen.length} aria-label={`משבצת ${i+1} ${i===0?'מימין':''}${i<chosen.length?', מלאה':i===chosen.length?', לכאן גוררים את האות הבאה':''}`} onClick={()=>{if(selected)drop(selected,i);else explain();}}><span aria-hidden="true">{char}</span>{i===chosen.length&&<small>לכאן גוררים ↓</small>}</button>)}
    </div>
    <div className="letter-bank" aria-label="אותיות לגרירה" aria-describedby="drag-instructions" dir="rtl">{tiles.map(tile=><button key={tile.id} className={`${selected?.id===tile.id?'tile-selected':''} ${drag?.tile.id===tile.id?'tile-dragging':''}`} disabled={chosen.includes(tile.id)} aria-label={`האות ${tile.letter}, גררו למשבצת`} aria-pressed={selected?.id===tile.id} onPointerDown={e=>begin(e,tile)} onPointerMove={move} onPointerUp={end} onPointerCancel={()=>{active.current=null;setDrag(null);}} onLostPointerCapture={e=>{if(active.current?.pointer===e.pointerId){active.current=null;setDrag(null);}}} onClick={e=>{if(e.detail===0){setSelected(tile);if(tile.letter!==[...text][chosen.length])explain();else{setFeedback(buildHint);onSpeak(buildHint);}}}}>{tile.letter}<span className="tile-grip" aria-hidden="true">⠿</span></button>)}</div>
    {drag&&<div className="drag-letter-ghost" aria-hidden="true" style={{left:drag.x,top:drag.y}}>{drag.tile.letter}</div>}
    <p className={`build-feedback ${isHint?'order-hint':''}`} role="status">{feedback||'בוחרים אות, גוררים למקום, והנה נוצרת מילה.'}</p>
    {ready?<button className="primary" onClick={onWrite}>✎ עכשיו כותבים את המילה</button>:<button className="text-button" onClick={explain}>♫ איזו אות נגרור עכשיו?</button>}
    <button className="text-button" onClick={()=>{active.current=null;setDrag(null);setChosen([]);setSelected(null);setFeedback('');setIsHint(false);onSpeak(buildHint);}}>↻ להרכיב מחדש</button>
    <small className="drag-alternative">אפשר גם לגעת באות ואז במשבצת שלה.</small>
  </div>;
}
