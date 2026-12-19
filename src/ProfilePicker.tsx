import { useRef, useState, type FormEvent } from 'react';
import { profileIcons } from './progress.js';

type Props={
  profiles:{name:string;icon:string}[];
  selected:number;
  onSelect:(index:number)=>void;
  onCreate:(name:string,icon:string)=>string|null;
  onOpen:()=>void;
};
export function ProfilePicker({profiles,selected,onSelect,onCreate,onOpen}:Props) {
  const dialog=useRef<HTMLDialogElement>(null);
  const nameField=useRef<HTMLInputElement>(null);
  const saving=useRef(false);
  const [creating,setCreating]=useState(false);
  const [name,setName]=useState('');
  const [icon,setIcon]=useState('🦋');
  const [error,setError]=useState('');
  const current=profiles[selected];
  function open(){onOpen();setCreating(false);setName('');setIcon('🦋');setError('');saving.current=false;dialog.current?.showModal();}
  function submit(event:FormEvent){
    event.preventDefault();
    if(saving.current)return;
    saving.current=true;
    const message=onCreate(name,icon);
    if(message){setError(message);saving.current=false;return;}
    dialog.current?.close();
  }
  return <>
    <button className="profile" onClick={open} aria-haspopup="dialog" title="בחירת פרופיל או יצירת פרופיל חדש"><span>{current.icon}</span><bdi>{current.name}</bdi><span className="switch">⌄</span></button>
    <dialog ref={dialog} className="profile-dialog" aria-labelledby="profile-title" dir="rtl">
      <div className="profile-dialog-heading"><h2 id="profile-title">{creating?'יוצרים פרופיל חדש':'מי יוצא להרפתקה?'}</h2><button autoFocus className="text-button" onClick={()=>dialog.current?.close()}>סגירה ✕</button></div>
      {creating?<form onSubmit={submit}>
        <div className="profile-preview"><span aria-hidden="true">{icon}</span><strong dir="auto">{name.trim()||'הפרופיל שלי'}</strong></div>
        <label className="profile-name-label" htmlFor="profile-name">איך קוראים לכם?</label>
        <input ref={nameField} id="profile-name" value={name} onChange={e=>{setName(e.target.value);setError('');}} maxLength={24} required dir="auto" autoComplete="off" placeholder="השם שלי" aria-describedby={error?'profile-error':undefined}/>
        <fieldset className="profile-icons"><legend>בוחרים סמל שאוהבים</legend><div>{profileIcons.map(item=><button key={item.icon} type="button" className={icon===item.icon?'profile-icon-selected':''} aria-pressed={icon===item.icon} aria-label={item.label} onClick={()=>setIcon(item.icon)}>{item.icon}</button>)}</div></fieldset>
        {error&&<p id="profile-error" className="profile-error" role="alert">{error}</p>}
        <button type="submit" className="primary">שומרים ומתחילים להרפתקה ←</button>
        <button type="button" className="text-button" onClick={()=>{setCreating(false);setError('');}}>בחזרה לפרופילים</button>
      </form>:<>
        <div className="profile-list" aria-label="הפרופילים שלנו">{profiles.map((item,i)=><button key={i} className={i===selected?'profile-selected':''} aria-pressed={i===selected} onClick={()=>{onSelect(i);dialog.current?.close();}}><span aria-hidden="true">{item.icon}</span><bdi>{item.name}</bdi>{i===selected&&<small>משחקים עכשיו ✓</small>}</button>)}</div>
        <button className="primary" onClick={()=>{setCreating(true);requestAnimationFrame(()=>nameField.current?.focus());}}>＋ פרופיל חדש</button>
        <p className="profile-note">כל פרופיל שומר את ההתקדמות שלו במכשיר ובדפדפן הזה.</p>
      </>}
    </dialog>
  </>;
}
