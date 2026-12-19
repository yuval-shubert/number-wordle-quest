import React, { useEffect, useMemo, useRef, useState } from 'react';
import { advanceStroke, sampleStroke } from './tracing.js';
import { tracingHint } from './curriculum.js';

type Point = [number, number];
type Props = { strokes: number[][][]; label: string; width?: number; owners?: number[]; characters?: string[]; onComplete: () => void; onSpeak: (text: string) => void };
export function Tracing({ strokes, label, width = 360, owners, characters, onComplete, onSpeak }: Props) {
  const [guide, setGuide] = useState(true);
  const [stroke, setStroke] = useState(0);
  const [progress, setProgress] = useState(0);
  const [ink, setInk] = useState<Point[][]>([]);
  const [demo, setDemo] = useState(0);
  const active = useRef<number | null>(null);
  const progressRef = useRef(0);
  const strokeRef = useRef(0);
  const svg = useRef<SVGSVGElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const allSamples = useMemo(()=>strokes.map(s => sampleStroke(s)),[strokes]);
  const samples = allSamples[stroke] || [];
  const target = samples[progress] || samples[0];
  useEffect(()=>{
    if(width<=360||!scroll.current||!svg.current||!target)return;
    const scale=svg.current.getBoundingClientRect().width/width;
    scroll.current.scrollTo({left:target[0]*scale-scroll.current.clientWidth/2,behavior:'instant'});
  },[stroke,width]);
  function point(e: React.PointerEvent): Point {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse());
    return [p.x, p.y];
  }
  function down(e: React.PointerEvent<SVGSVGElement>) {
    if (active.current !== null || strokeRef.current >= strokes.length) return;
    const p = point(e);
    const next = allSamples[strokeRef.current][progressRef.current];
    if (Math.hypot(p[0]-next[0],p[1]-next[1]) > 38) return;
    e.preventDefault();
    active.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    setInk(old => [...old, [p]]);
  }
  function move(e: React.PointerEvent<SVGSVGElement>) {
    if (active.current !== e.pointerId || strokeRef.current >= strokes.length) return;
    e.preventDefault();
    const events = e.nativeEvent.getCoalescedEvents?.() || [e.nativeEvent];
    let next = progressRef.current;
    const currentSamples = allSamples[strokeRef.current];
    const points: Point[] = [];
    for (const event of events.length ? events : [e.nativeEvent]) {
      const p = new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse());
      const pos: Point = [p.x,p.y];
      const advanced = advanceStroke(currentSamples,next,pos);
      if (advanced > next) { next=advanced; points.push(pos); }
    }
    if (points.length) setInk(old => old.map((line,i)=>i===old.length-1?[...line,...points]:line));
    progressRef.current=next; setProgress(next);
    if (next >= currentSamples.length-3) {
      active.current=null;
      const nextStroke=strokeRef.current+1;
      strokeRef.current=nextStroke; progressRef.current=0; setProgress(0); setStroke(nextStroke);
      if (nextStroke===strokes.length) onComplete();
    }
  }
  function reset() { active.current=null; progressRef.current=0; strokeRef.current=0; setStroke(0); setProgress(0); setInk([]); }
  return <>
    <div className="trace-toolbar"><span>הקסם מתחיל בקו קטן</span><button onClick={()=>{setDemo(d=>d+1); onSpeak(tracingHint);}} aria-label="הדגמת הכתיבה">▷ הראו לי</button></div>
    {characters&&<div className="writing-word" aria-label="סדר כתיבת המילה">{characters.map((char,i)=><span key={i} className={owners?.[stroke]===i?'writing-active':(owners?.[stroke]??characters.length)>i?'writing-done':''}>{char}</span>)}</div>}
    <div className={`drawing-surface ${width>360?'word-paper':''}`}>
      <div className="trace-scroll" ref={scroll}>
      <span className="paper-star star-one">✧</span><span className="paper-star star-two">✧</span>
      <svg ref={svg} className={`tracing ${width>360?'word-tracing':''}`} style={width>360?{minWidth:characters?Math.max(360,characters.length*180):Math.min(width,680),aspectRatio:`${width} / 340`}:undefined} viewBox={`0 0 ${width} 340`} onPointerDown={down} onPointerMove={move} onPointerUp={e=>{if(active.current===e.pointerId) active.current=null;}} onPointerCancel={()=>{active.current=null;}} onLostPointerCapture={e=>{if(active.current===e.pointerId) active.current=null;}} aria-label={`משטח כתיבה: ${label}`} role="img">
        <path d={`M35 278H${width-35}M35 70H${width-35}`} stroke="#e7e7dc" strokeDasharray="3 7"/>
        {strokes.map((s,i)=><polyline key={i} points={s.map(p=>p.join(',')).join(' ')} fill="none" stroke={i<stroke?'#8eb79a':guide?'#e4e7dc':'#f1f0e7'} strokeWidth="32" strokeLinecap="round" strokeLinejoin="round"/>)}
        {strokes.map((s,i)=><polyline key={i} points={s.map(p=>p.join(',')).join(' ')} fill="none" stroke={guide?(i===stroke?'#acb5a4':'#c5cebf'):'transparent'} strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round"/>)}
        {ink.map((line,i)=><polyline key={i} points={line.map(p=>p.join(',')).join(' ')} fill="none" stroke="#4f8065" strokeWidth="19" strokeLinecap="round" strokeLinejoin="round"/>)}
        {demo>0 && strokes.map((s,i)=>i===stroke&&<polyline key={`${demo}-${i}`} className="demo-line" style={{animationDelay:`0s`}} points={s.map(p=>p.join(',')).join(' ')} pathLength="1" fill="none" stroke="#e5b44e" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round"/>)}
        {target&&<g className="start-dot" transform={`translate(${target[0]} ${target[1]})`}><circle r="21" fill="#e8b951" opacity=".2"/><circle r="12" fill="#e6b34a" stroke="#fffaf0" strokeWidth="3"/><text y="4" textAnchor="middle" fill="#624b20" fontSize="12" fontWeight="800">{stroke+1}</text></g>}
      </svg></div>
      <div className="paper-caption">מתחילים בנקודה הזהובה ועוקבים אחרי השביל</div>
    </div>
    <div className="trace-bottom"><button aria-pressed={!guide} onClick={()=>setGuide(!guide)}>{guide?'✧ פחות עזרה':'✧ להחזיר את השביל'}</button><button onClick={reset}>↻ נתחיל מחדש</button></div>
  </>;
}

