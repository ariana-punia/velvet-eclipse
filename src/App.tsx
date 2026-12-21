import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Moon, Star, LockKeyhole, BookOpen, Feather, Clock3, Sparkles, Plus, Trash2, Check, X, WandSparkles, ScrollText, CalendarDays, Timer, FolderOpen, Eye, EyeOff, RotateCcw } from 'lucide-react'

type Task = { id:number; text:string; done:boolean }
type Note = { id:number; title:string; body:string }
type Mystery = { title:string; setting:string; intro:string; suspects:{name:string; role:string; detail:string}[]; clues:string[]; answer:string; reveal:string }
const mysteries:Mystery[] = [
 {title:'The Vanishing at Crimson Observatory',setting:'The mountain observatory · October',intro:'A celebrated astronomer has vanished, leaving a locked study, a stopped celestial clock and four people with reasons to keep the night quiet.',suspects:[{name:'Dr. Elara Voss',role:'The astronomer’s assistant',detail:'She knew the observatory routines better than anyone.'},{name:'Lord Cassian Vale',role:'The patron',detail:'He funded the observatory and feared its newest discovery.'},{name:'Mira Bell',role:'The archivist',detail:'She catalogued a letter that has since disappeared.'},{name:'Jonas Reed',role:'The groundskeeper',detail:'He reported hearing the dome mechanism after midnight.'}],clues:['A fine line of red sealing wax lies beneath the eastern desk.','The celestial clock stopped at a time that does not match the watchman’s account.','A page is missing from the observatory’s visitor ledger.','The telescope was angled toward the old winter garden, not the sky.','A note mentions a key kept inside the atlas of southern stars.'],answer:'Mira Bell',reveal:'Mira moved the astronomer to the old winter garden to protect the discovery from being sold. The missing page and the telescope’s unusual direction reveal the route.'},
 {title:'Midnight on the Velvet Express',setting:'The overnight train · November',intro:'A sealed dispatch disappears between stations. Four passengers insist they never left their compartments, but the timetable tells a different story.',suspects:[{name:'Ada Wren',role:'The conductor',detail:'She controlled the carriage keys and timetable.'},{name:'Silas Crowe',role:'The illusionist',detail:'He travelled with a locked travelling case.'},{name:'Professor Ives',role:'The historian',detail:'He was researching the railway’s forgotten tunnels.'},{name:'Nell Hart',role:'The pianist',detail:'She heard footsteps during the midnight recital.'}],clues:['A ticket stub bears a station name removed from the public timetable.','The corridor clock is seven minutes slow.','A trace of violet ink appears on the dispatch ribbon.','The luggage register lists a case that no passenger claims.','A piano score contains a pencilled map of the service passage.'],answer:'Professor Ives',reveal:'Professor Ives used the forgotten service passage to retrieve the dispatch, believing it contained a map that belonged to his family.'},
 {title:"The Alchemist's Silent Hourglass",setting:'The winter laboratory · December',intro:'An unfinished formula and a rare hourglass have disappeared from a locked laboratory. The snow outside holds only one clear trail.',suspects:[{name:'Dr. Rowan Ash',role:'The apprentice',detail:'He copied the formula several times.'},{name:'Celeste Mar',role:'The glassmaker',detail:'She repaired the hourglass the previous week.'},{name:'Benedict Shaw',role:'The benefactor',detail:'He wanted the formula kept from public view.'},{name:'Iris Fen',role:'The housekeeper',detail:'She alone knew the old servants’ stair.'}],clues:['The hourglass sand contains a fleck of blue glass.','A warm teacup sits beside the cold laboratory window.','The snow trail ends at the conservatory door.','The formula’s final line is written in mirror script.','A repair invoice names a second chamber inside the hourglass.'],answer:'Celeste Mar',reveal:'Celeste hid the formula in the hourglass’s concealed chamber to prevent an unsafe experiment from being repeated.'},
 {title:'Whispers at Bloodmoon Manor',setting:'The manor by the moor · January',intro:'A family heirloom disappears during a storm. The manor doors remain locked, yet muddy footprints appear in the gallery.',suspects:[{name:'Vivienne Rook',role:'The eldest daughter',detail:'She knew the family portraits and their hidden compartments.'},{name:'Edmund Rook',role:'The solicitor',detail:'He had recently revised the estate papers.'},{name:'Thomas Grey',role:'The gardener',detail:'He was seen near the gallery windows.'},{name:'June Bell',role:'The visiting singer',detail:'She arrived with a trunk that was never opened.'}],clues:['The gallery dust is undisturbed except beneath one portrait.','A muddy print has a dry heel, unlike the storm-soaked path.','The portrait frame has a recently polished hinge.','A receipt records a duplicate key made last spring.','A pressed violet marks the page describing the family vault.'],answer:'Vivienne Rook',reveal:'Vivienne placed the heirloom behind the portrait to keep it from being sold during the estate dispute. The polished hinge and violet-marked page point to her.'}
]
const readStore = <T,>(key:string, fallback:T):T => { try { const v=localStorage.getItem(key); return v ? JSON.parse(v) as T : fallback } catch { return fallback } }
const save = (key:string,value:unknown) => localStorage.setItem(key,JSON.stringify(value))
const initializeFreshRewards = () => {
 if (localStorage.getItem('ve-rewards-reset-v3') !== 'done') {
  localStorage.setItem('ve-streak','0')
  localStorage.setItem('ve-last-ledger-date',JSON.stringify(''))
  localStorage.setItem('ve-compliment-unlocked',JSON.stringify(false))
  localStorage.setItem('ve-wax-envelopes',JSON.stringify([]))
  localStorage.setItem('ve-rewards-reset-v3','done')
 }
}
const pages = ['Daily Intentions','The Six Dossiers','Laws of the Eclipse']
const folderNames = ['Field Notes','The Vault','The Case File','Lunar Timetable','Focus Rituals','Habit & Streak Ledger']
const icons = [Feather,LockKeyhole,ScrollText,CalendarDays,Timer,Star]

export default function App(){
 if (typeof window !== 'undefined') initializeFreshRewards()
 const [opened,setOpened]=useState(false)
 const [page,setPage]=useState(0)
 const [tasks,setTasks]=useState<Task[]>(()=>readStore('ve-tasks',[]))
 const [taskText,setTaskText]=useState('')
 const [confirmed,setConfirmed]=useState(false)
 const [notes,setNotes]=useState<Note[]>(()=>readStore('ve-notes',[{id:1,title:'A thought for tonight',body:'The moon is a quiet witness. Remember to leave room for wonder.'}]))
 const [noteTitle,setNoteTitle]=useState('Untitled field note')
 const [noteBody,setNoteBody]=useState('')
 const [vaultPin,setVaultPin]=useState(()=>localStorage.getItem('ve-pin')||'')
 const [pinInput,setPinInput]=useState('')
 const [vaultUnlocked,setVaultUnlocked]=useState(false)
 const [secretLabel,setSecretLabel]=useState('')
 const [secretValue,setSecretValue]=useState('')
 const [secrets,setSecrets]=useState<{label:string;value:string}[]>(()=>readStore('ve-secrets',[]))
 const [mysteryIndex,setMysteryIndex]=useState(()=>readStore('ve-mystery-index',0))
 const [clueCount,setClueCount]=useState(()=>readStore('ve-clues',0))
 const [tagged,setTagged]=useState<Record<number,string>>({})
 const [accusation,setAccusation]=useState('')
 const [showReveal,setShowReveal]=useState(false)
 const [streak,setStreak]=useState(()=>readStore('ve-streak',0))
 const [lastLedgerDate,setLastLedgerDate]=useState(()=>readStore('ve-last-ledger-date',''))
 const [compliment,setCompliment]=useState(()=>readStore('ve-compliment-unlocked',false))
 const [envelopes,setEnvelopes]=useState<{id:number;date:string;clue:string;opened:boolean}[]>(()=>readStore('ve-wax-envelopes',[]))
 const [schedule,setSchedule]=useState(()=>readStore('ve-schedule',[{day:'Monday',time:'09:00',item:'Plan the week'}]))
 const [focusSeconds,setFocusSeconds]=useState(25*60)
 const [focusRunning,setFocusRunning]=useState(false)
 const [focusMode,setFocusMode]=useState<'focus'|'break'>('focus')
 const [habits,setHabits]=useState(()=>readStore('ve-habits',['Read','Plan tomorrow','Tidy desk']))
 const [doneHabits,setDoneHabits]=useState<string[]>([])
 const [demoOpen,setDemoOpen]=useState(false)
 const [autoFormat,setAutoFormat]=useState(false)
 const [mindNodes,setMindNodes]=useState<string[]>(['Central thought'])
 const [newNode,setNewNode]=useState('')
 const [flip,setFlip]=useState(false)
 const [turnDirection,setTurnDirection]=useState<'next'|'previous'|null>(null)
 const [folder,setFolder]=useState<number|null>(null)
 const [ambient,setAmbient]=useState(false)
 const [soundOn,setSoundOn]=useState(false)
 const mystery=mysteries[((mysteryIndex % mysteries.length)+mysteries.length)%mysteries.length]
 const complete=tasks.length>0 && tasks.every(t=>t.done)
 const todayKey=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
 const monthKey=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`}
 const dayBefore=(a:string,b:string)=>{const x=new Date(`${a}T12:00:00`);const y=new Date(`${b}T12:00:00`);return Math.round((y.getTime()-x.getTime())/86400000)===1}
 useEffect(()=>save('ve-tasks',tasks),[tasks])
 useEffect(()=>save('ve-notes',notes),[notes])
 useEffect(()=>save('ve-secrets',secrets),[secrets])
 useEffect(()=>save('ve-mystery-index',mysteryIndex),[mysteryIndex])
 useEffect(()=>save('ve-clues',clueCount),[clueCount])
 useEffect(()=>save('ve-streak',streak),[streak])
 useEffect(()=>save('ve-last-ledger-date',lastLedgerDate),[lastLedgerDate])
 useEffect(()=>save('ve-compliment-unlocked',compliment),[compliment])
 useEffect(()=>save('ve-wax-envelopes',envelopes),[envelopes])
 useEffect(()=>{
  const syncMonthlyCase=()=>{
   const key=monthKey()
   const previous=localStorage.getItem('ve-active-month')
   if(previous!==key){
    const d=new Date()
    const automaticIndex=((d.getFullYear()*12+d.getMonth())%mysteries.length+mysteries.length)%mysteries.length
    localStorage.setItem('ve-active-month',key)
    setMysteryIndex(automaticIndex)
    setClueCount(0);setTagged({});setAccusation('');setShowReveal(false)
   }
  }
  syncMonthlyCase()
  const timer=window.setInterval(syncMonthlyCase,60_000)
  window.addEventListener('focus',syncMonthlyCase)
  return()=>{window.clearInterval(timer);window.removeEventListener('focus',syncMonthlyCase)}
 },[])
 useEffect(()=>save('ve-schedule',schedule),[schedule])
 useEffect(()=>{if(!focusRunning)return;const id=window.setInterval(()=>setFocusSeconds(s=>{if(s<=1){setFocusRunning(false);return 0}return s-1}),1000);return()=>window.clearInterval(id)},[focusRunning])
 useEffect(()=>{if(!soundOn||!ambient)return;let ctx:AudioContext|undefined;try{ctx=new AudioContext();const noise=ctx.createBufferSource();const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.13;noise.buffer=buffer;noise.loop=true;const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=550;const gain=ctx.createGain();gain.gain.value=.12;noise.connect(filter);filter.connect(gain);gain.connect(ctx.destination);noise.start();return()=>{noise.stop();ctx?.close()}}catch{return}},[soundOn,ambient])
 const addTask=()=>{if(taskText.trim()){setTasks(t=>[...t,{id:Date.now(),text:taskText.trim(),done:false}]);setTaskText('');setConfirmed(false)}}
 const go=(direction:number)=>{if(flip)return;setTurnDirection(direction>0?'next':'previous');setFlip(true);window.setTimeout(()=>{setPage(p=>Math.max(0,Math.min(2,p+direction)));setFolder(null);setFlip(false);setTurnDirection(null)},920)}
 const openFolder=(i:number)=>setFolder(i)
 const unlockClue=()=>setClueCount(c=>Math.min(5,c+1))
 const fmt=(n:number)=>`${Math.floor(n/60).toString().padStart(2,'0')}:${(n%60).toString().padStart(2,'0')}`
 const formatNote=(s:string)=>s.split(/[.!?]\s+/).map(x=>x.trim()).filter(Boolean).map(x=>`• ${x.charAt(0).toUpperCase()+x.slice(1)}`).join('\n')
 const addNote=()=>{if(noteBody.trim()){setNotes(n=>[{id:Date.now(),title:noteTitle,body:autoFormat?formatNote(noteBody):noteBody},...n]);setNoteBody('')}}
 const addSecret=()=>{if(secretLabel.trim()&&secretValue.trim()){setSecrets(s=>[...s,{label:secretLabel,value:secretValue}]);setSecretLabel('');setSecretValue('')}}
 const setNewPin=()=>{if(/^\d{4,8}$/.test(pinInput)){localStorage.setItem('ve-pin',pinInput);setVaultPin(pinInput);setVaultUnlocked(true);setPinInput('')}}
 const checkPin=()=>{if(pinInput===vaultPin){setVaultUnlocked(true);setPinInput('')}else alert('That PIN does not match. Try again.')}
 const nextClue=(i:number)=>{if(i<clueCount)return; if(i===clueCount)unlockClue()}
 const addSchedule=()=>setSchedule(s=>[...s,{day:'Tuesday',time:'15:00',item:'New appointment'}])
 const recordPerfectDay=()=>{
  if(!habits.length||doneHabits.length!==habits.length){alert('Complete every habit before recording a perfect day.');return}
  const today=todayKey()
  if(lastLedgerDate===today){alert("Today's ledger has already been recorded. Come back tomorrow for your next day.");return}
  const nextStreak=lastLedgerDate&&dayBefore(lastLedgerDate,today)?streak+1:1
  setStreak(nextStreak)
  setLastLedgerDate(today)
  if(nextStreak>=2)setCompliment(true)
  if(nextStreak>=5&&nextStreak%5===0){
   const nextIndex=Math.min(clueCount,4)
   const clue=mystery.clues[nextIndex]
   setEnvelopes(list=>[...list,{id:Date.now(),date:today,clue,opened:false}])
   setClueCount(c=>Math.min(5,c+1))
  }
 }
 const openEnvelope=(id:number)=>setEnvelopes(list=>list.map(e=>e.id===id?{...e,opened:true}:e))
 const renderFolder=()=>{
  if(folder===null)return <div className="folder-grid">{folderNames.map((name,i)=>{const Icon=icons[i];return <button className="dossier" key={name} onClick={()=>openFolder(i)}><span className="folder-tab">DOSSIER 0{i+1}</span><Icon size={26}/><strong>{name}</strong><small>{['Thoughts, notes & diagrams','A private collection','A monthly mystery','Your week under the stars','A little time, deliberately spent','A record of small victories'][i]}</small><span className="open-label">Open file ↗</span></button>})}</div>
  if(folder===0)return <section className="inner-page"><div className="section-kicker">DOSSIER 01 · FIELD NOTES</div><h2>Gather your thoughts.</h2><p className="muted">A place for fragments, observations and ideas worth keeping.</p><input className="paper-input" value={noteTitle} onChange={e=>setNoteTitle(e.target.value)} placeholder="Note title"/><textarea className="paper-area" value={noteBody} onChange={e=>setNoteBody(e.target.value)} placeholder="Begin wherever your thoughts take you..."/><label className="checkline"><input type="checkbox" checked={autoFormat} onChange={e=>setAutoFormat(e.target.checked)}/> Auto-format into key points</label><button className="gold-button" onClick={addNote}>Preserve note</button><h3>Mind-map constellation</h3><div className="mindmap"><div className="mind-center">{mindNodes[0]}</div>{mindNodes.slice(1).map((n,i)=><span className="mind-node" key={i}>{n}</span>)}</div><div className="inline-form"><input className="paper-input" value={newNode} onChange={e=>setNewNode(e.target.value)} placeholder="Add a connected idea"/><button className="small-button" onClick={()=>{if(newNode.trim()){setMindNodes(n=>[...n,newNode.trim()]);setNewNode('')}}}>Add node</button></div><div className="saved-notes">{notes.map(n=><article className="note-card" key={n.id}><b>{n.title}</b><p>{n.body}</p></article>)}</div></section>
  if(folder===1)return <section className="inner-page"><div className="section-kicker">DOSSIER 02 · THE VAULT</div><h2>A private little archive.</h2><p className="muted">Create a local PIN to open this demo vault. Do not store real passwords here: this prototype is not secure encryption.</p>{!vaultUnlocked?<div className="pin-box"><LockKeyhole/><p>{vaultPin?'Enter your Master PIN':'Create your Master PIN (4–8 digits)'}</p><input className="paper-input pin-input" type="password" inputMode="numeric" maxLength={8} value={pinInput} onChange={e=>setPinInput(e.target.value.replace(/\D/g,''))}/><button className="gold-button" onClick={vaultPin?checkPin:setNewPin}>{vaultPin?'Unlock the Vault':'Create PIN'}</button></div>:<><div className="inline-form"><input className="paper-input" value={secretLabel} onChange={e=>setSecretLabel(e.target.value)} placeholder="Account label"/><input className="paper-input" value={secretValue} onChange={e=>setSecretValue(e.target.value)} placeholder="Demo secret"/><button className="small-button" onClick={addSecret}>Save card</button></div><div className="secret-grid">{secrets.map((s,i)=><article className="secret-card" key={i}><b>{s.label}</b><code>{s.value}</code><button className="small-button" onClick={()=>navigator.clipboard?.writeText(s.value)}>Copy</button></article>)}</div><button className="text-button" onClick={()=>setVaultUnlocked(false)}>Lock the Vault</button></>}</section>
  if(folder===2)return <section className="inner-page"><div className="section-kicker">DOSSIER 03 · THE CASE FILE</div><div className="case-heading"><div><h2>{mystery.title}</h2><p className="muted">{mystery.setting}</p></div><span className="month-lock">THIS MONTH’S CASE</span></div><p className="story-intro">{mystery.intro}</p><div className="case-actions"><span className="seal">CASE<br/>OPEN</span><div><b>{clueCount} / 5 clues uncovered</b><div className="progress"><i style={{width:`${clueCount*20}%`}}/></div><small>Clues are earned through your daily streak rewards.</small></div></div><h3>Clue ledger</h3><div className="clue-list">{mystery.clues.map((c,i)=><button className={`clue-row ${i<clueCount?'unlocked':''}`} key={i} onClick={()=>nextClue(i)}><span>{i<clueCount?'✦':'封'}</span><div><b>Clue {i+1}</b><p>{i<clueCount?c:'Sealed until unlocked'}</p></div></button>)}</div><h3>Suspect dossiers</h3><div className="suspect-grid">{mystery.suspects.map(s=><article className="suspect-card" key={s.name}><b>{s.name}</b><small>{s.role}</small><p>{s.detail}</p><select value={Object.entries(tagged).find(([k,v])=>v===s.name)?.[0]||''} onChange={e=>setTagged(t=>({...t,[e.target.value]:s.name}))}><option value="">Tag a clue to this suspect</option>{mystery.clues.slice(0,clueCount).map((_,i)=><option value={String(i)} key={i}>Clue {i+1}</option>)}</select></article>)}</div><h3>Final accusation</h3><div className="inline-form"><select className="paper-input" value={accusation} onChange={e=>setAccusation(e.target.value)}><option value="">Choose your suspect</option>{mystery.suspects.map(s=><option key={s.name}>{s.name}</option>)}</select><button className="gold-button" onClick={()=>setShowReveal(true)} disabled={!accusation}>Submit accusation</button></div>{showReveal&&<article className="reveal-card"><b>{accusation===mystery.answer?'Your deduction was correct.':'The mystery is revealed.'}</b><p>{mystery.reveal}</p><small>Solution: {mystery.answer}</small></article>}</section>
  if(folder===3)return <section className="inner-page"><div className="section-kicker">DOSSIER 04 · LUNAR TIMETABLE</div><h2>Time, arranged gently.</h2><p className="muted">A weekly schedule for classes, projects and deadlines.</p><div className="schedule-list">{schedule.map((s,i)=><div className="schedule-row" key={i}><b>{s.day}</b><span>{s.time}</span><input value={s.item} onChange={e=>setSchedule(a=>a.map((x,j)=>j===i?{...x,item:e.target.value}:x))}/><button onClick={()=>setSchedule(a=>a.filter((_,j)=>j!==i))}><Trash2 size={15}/></button></div>)}</div><button className="gold-button" onClick={addSchedule}><Plus size={15}/> Add schedule entry</button></section>
  if(folder===4)return <section className="inner-page"><div className="section-kicker">DOSSIER 05 · FOCUS RITUALS</div><h2>One thing at a time.</h2><p className="muted">A quiet Pomodoro ritual. Optional generated ambience is separate from speech; no voice or narration is used anywhere.</p><div className="timer-face"><span>{fmt(focusSeconds)}</span><small>{focusMode==='focus'?'FOCUS SESSION':'REST INTERVAL'}</small></div><div className="timer-controls"><button className="gold-button" onClick={()=>setFocusRunning(v=>!v)}>{focusRunning?'Pause':'Begin'}</button><button className="small-button" onClick={()=>{setFocusRunning(false);setFocusSeconds(focusMode==='focus'?25*60:5*60)}}><RotateCcw size={14}/> Reset</button><button className="small-button" onClick={()=>{setFocusRunning(false);setFocusMode(m=>m==='focus'?'break':'focus');setFocusSeconds(focusMode==='focus'?5*60:25*60)}}>Switch to {focusMode==='focus'?'break':'focus'}</button></div><label className="checkline"><input type="checkbox" checked={ambient} onChange={e=>setAmbient(e.target.checked)}/> Ambient rain</label><label className="checkline"><input type="checkbox" checked={soundOn} onChange={e=>setSoundOn(e.target.checked)}/> Enable ambient audio</label></section>
  return <section className="inner-page"><div className="section-kicker">DOSSIER 06 · HABIT & STREAK LEDGER</div><h2>Small things, faithfully done.</h2><p className="muted">Mark the habits you completed today.</p><div className="habit-list">{habits.map(h=><label className="habit-row" key={h}><input type="checkbox" checked={doneHabits.includes(h)} onChange={e=>setDoneHabits(a=>e.target.checked?[...a,h]:a.filter(x=>x!==h))}/><span>{h}</span></label>)}</div><button className="gold-button" onClick={recordPerfectDay} disabled={lastLedgerDate===todayKey()}> {lastLedgerDate===todayKey()?'Today’s ledger recorded':'Record today’s ledger'} </button><div className="streak-display"><Star/><strong>{streak}</strong><span>consecutive perfect days</span></div><small className="reward-note">{lastLedgerDate===todayKey()?'Your next ledger opens tomorrow.': 'Record one perfect ledger per calendar day. Missing a day resets the consecutive streak.'}</small>{compliment&&<div className="compliment reward-card"><span className="reward-stars">✦ ✧ ✦</span><b>THE SECOND-DAY HONOUR</b><p>Your discipline rivals the sharpest minds in the cosmos, Detective.</p></div>}<div className="inline-form"><input className="paper-input" value={newNode} onChange={e=>setNewNode(e.target.value)} placeholder="Add a habit"/><button className="small-button" onClick={()=>{if(newNode.trim()){setHabits(h=>[...h,newNode.trim()]);setNewNode('')}}}>Add habit</button></div></section>
 }
 return <main className="app-shell">
  {!opened?<section className="cover-screen"><div className="cover-stars">✧　·　☾　·　✦　·　✧</div><div className="cover-frame"><div className="cover-inner"><div className="cover-emblem">V</div><div className="cover-rule"/><p className="cover-overline">A CELESTIAL JOURNAL & MYSTERY</p><h1>Velvet Eclipse</h1><p className="cover-subtitle">The Grimoire of Quiet Ambitions</p><div className="cover-moon">☾</div><button className="open-button" onClick={()=>setOpened(true)}>Open the Grimoire <span>✧</span></button><small className="cover-note">NO VOICE · JUST THE TURN OF A PAGE</small></div></div><div className="cover-footer">BOUND IN VELVET · WRITTEN UNDER THE STARS</div></section>:
  <section className="book-room">
   <header className="book-top"><div className="mini-brand"><span>V</span><div><b>VELVET ECLIPSE</b><small>THE GRIMOIRE</small></div></div><div className="top-center"><Moon size={15}/> A QUIET UNIVERSE OF YOUR OWN</div><button className="demo-trigger" onClick={()=>setDemoOpen(v=>!v)}>Creator Demo</button></header>
   <div className="book-stage"><div className={`open-book ${flip?'turning':''}`}>
    {flip&&<div className={`page-turn-leaf ${turnDirection==='previous'?'turn-previous':'turn-next'}`} aria-hidden="true"><div className="turn-face turn-front"><span>✧</span><b>VELVET ECLIPSE</b><small>THE GRIMOIRE</small></div><div className="turn-face turn-back"><span>☾</span><small>✦ · ✧ · ✦</small></div></div>}
    <div className="book-spine"/>
    <div className="book-page left-page"><div className="page-corner">✧</div><div className="page-number">{page===0?'I':page===1?'III':'V'}</div>
     {page===0?<><div className="section-kicker">SPREAD I · BEGIN HERE</div><h2 className="page-script">Today's intentions</h2><p className="page-lede">Gather what matters. Give the day a shape.</p><div className="task-entry"><input value={taskText} onChange={e=>setTaskText(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addTask()} placeholder="Write an intention..."/><button onClick={addTask}><Plus size={16}/></button></div><div className="task-list">{tasks.map(t=><div className={`task-line ${t.done?'is-done':''}`} key={t.id}><button onClick={()=>setTasks(a=>a.map(x=>x.id===t.id?{...x,done:!x.done}:x))}>{t.done?<Check size={13}/>:null}</button><span>{t.text}</span><button className="delete-task" onClick={()=>setTasks(a=>a.filter(x=>x.id!==t.id))}><X size={13}/></button></div>)}</div><div className="confirm-row"><span>{tasks.filter(t=>t.done).length} of {tasks.length} intentions complete</span><button className="confirm-button" onClick={()=>setConfirmed(true)}>{confirmed?'Confirmed ✓':'Confirm the day'}</button></div><div className="page-footnote">A day is made of small, deliberate choices.</div></>:
      page===1?<><div className="section-kicker">SPREAD II · THE ARCHIVE</div><h2 className="page-script">The six dossiers</h2><p className="page-lede">Choose a folder. Each opens into its own chapter.</p><div className="folder-index">{folderNames.slice(0,3).map((n,i)=>{const Icon=icons[i];return <button key={n} onClick={()=>openFolder(i)}><Icon size={17}/><span>{n}</span><b>0{i+1}</b></button>})}</div><div className="page-footnote">Six doors. Six different rooms of thought.</div></>:
      <><div className="section-kicker">SPREAD III · THE LAWS OF ECLIPSE</div><h2 className="page-script">A promise to yourself.</h2><p className="page-lede">The smallest rituals become constellations.</p><div className="law-card"><span>✦</span><div><b>Two-day perfect streak</b><p>Celestial gold stars and a personal compliment card.</p>{compliment?<em>Your discipline rivals the sharpest minds in the cosmos, Detective.</em>:<small>{Math.max(0,2-streak)} more consecutive perfect day(s) to unlock.</small>}</div></div><div className="law-card"><span>✉</span><div><b>Five-day perfect streak</b><p>A crimson wax-sealed envelope containing a new case clue.</p><small>{streak>=5?`${envelopes.length} envelope(s) earned so far.`:`${5-streak} more consecutive perfect day(s) to unlock.`}</small></div></div><div className="wax-envelope-list">{envelopes.length===0?<p className="muted">Your first sealed letter will arrive after five consecutive perfect days.</p>:envelopes.map(e=><article className={`wax-envelope ${e.opened?'opened':''}`} key={e.id}><div className="envelope-flap">✧</div><div className="wax-seal">V</div><div className="envelope-copy"><b>LETTER OF THE ECLIPSE</b><small>Earned {e.date}</small>{e.opened?<p>{e.clue}</p>:<button className="gold-button" onClick={()=>openEnvelope(e.id)}>Break the wax seal & open</button>}</div></article>)}</div><div className="streak-display"><Star/><strong>{streak}</strong><span>consecutive perfect days</span></div><div className="page-footnote">Keep faith with the promises you make in quiet.</div></>}
    </div>
    <div className="book-page right-page"><div className="page-corner">✧</div><div className="page-number">{page===0?'II':page===1?'IV':'VI'}</div>
     {page===0?<><div className="right-illustration"><div className="orbital">☾</div><div className="tiny-star">✧</div><div className="right-quote">“Let the day be<br/> yours to author.”</div></div><div className="daily-summary"><span>THE DAY AT A GLANCE</span><b>{tasks.length} intentions</b><b>{tasks.filter(t=>t.done).length} completed</b><div className="summary-line"><i style={{width:`${tasks.length?tasks.filter(t=>t.done).length/tasks.length*100:0}%`}}/></div></div><div className="page-footnote">Turn the page when your intentions are set.</div></>:
      page===1?<>{folder!==null?<><button className="back-link" onClick={()=>setFolder(null)}>← Back to the six dossiers</button>{renderFolder()}</>:<><div className="section-kicker">THE OTHER THREE FILES</div><div className="folder-index">{folderNames.slice(3).map((n,j)=>{const i=j+3;const Icon=icons[i];return <button key={n} onClick={()=>openFolder(i)}><Icon size={17}/><span>{n}</span><b>0{i+1}</b></button>})}</div><div className="case-teaser"><span className="seal small-seal">CASE</span><div><b>Current mystery</b><p>{mystery.title}</p><button className="text-button" onClick={()=>openFolder(2)}>Enter the Case File ↗</button></div></div><div className="page-footnote">Return to the index at any time.</div></>}</>:
      <><div className="section-kicker">THE MONTHLY MYSTERY</div><h2 className="case-title">{mystery.title}</h2><p className="muted">{mystery.setting}</p><div className="case-summary">{mystery.intro}</div><div className="case-actions"><span className="seal">CASE<br/>OPEN</span><div><b>{clueCount} / 5 clues uncovered</b><div className="progress"><i style={{width:`${clueCount*20}%`}}/></div><small>The monthly case changes automatically on the first day of each month.</small></div></div><button className="gold-button" onClick={()=>openFolder(2)}>Open full case file ↗</button><div className="page-footnote">The next case arrives automatically with the new month.</div></>}
    </div>
   </div></div>
   <nav className="book-nav"><button onClick={()=>folder!==null?setFolder(null):go(-1)} disabled={page===0&&folder===null}><ChevronLeft size={17}/> Previous</button><div><span>PAGE {page*2+1} — {page*2+2}</span><div className="page-dots">{[0,1,2].map(i=><button className={page===i?'active':''} key={i} onClick={()=>{if(i!==page)go(i-page)}}/>)}</div></div><button onClick={()=>folder!==null?setFolder(null):go(1)} disabled={page===2}>Next <ChevronRight size={17}/></button></nav>
   {demoOpen&&<aside className="demo-drawer"><button className="drawer-close" onClick={()=>setDemoOpen(false)}><X size={16}/></button><b>Creator Demo</b><small>Test rewards only · monthly case changes automatically</small><button onClick={()=>setStreak(s=>s+1)}>+1 Streak Day</button><button onClick={unlockClue}>Unlock Next Clue</button><button onClick={()=>setCompliment(true)}>Test 2-Day Compliment</button></aside>}
  </section>}
 </main>
}