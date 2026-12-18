import { useMemo, useState, type FormEvent } from "react";
import { CalendarDays, Plus, Trash2 } from "lucide-react";
type EventItem = { id: string; title: string; date: string; time: string };
const KEY = "webos-calendar-events-v1";
function loadEvents(): EventItem[] { try { return JSON.parse(localStorage.getItem(KEY) ?? "[]") as EventItem[]; } catch { return []; } }
const now = new Date();
const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
export default function CalendarApp() {
  const [events,setEvents] = useState<EventItem[]>(loadEvents);
  const [title,setTitle] = useState("");
  const [date,setDate] = useState(today);
  const [time,setTime] = useState("09:00");
  const [selected,setSelected] = useState(today);
  const save = (next: EventItem[]) => { setEvents(next); localStorage.setItem(KEY,JSON.stringify(next)); };
  const dayEvents = useMemo(() => events.filter(e=>e.date===selected).sort((a,b)=>a.time.localeCompare(b.time)),[events,selected]);
  const submit = (e: FormEvent) => { e.preventDefault(); if(!title.trim()) return; save([...events,{id:crypto.randomUUID(),title:title.trim(),date,time}]); setSelected(date); setTitle(""); };
  const dateLabel = new Date(selected+"T12:00:00").toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric",year:"numeric"});
  return <div className="calendar-full">
    <div className="calendar-header"><div><span className="calendar-kicker">YOUR SCHEDULE</span><h2>Calendar</h2><p>Plan your days and keep important moments close.</p></div><div className="calendar-today"><span>{new Date().toLocaleDateString(undefined,{month:"short"})}</span><b>{new Date().getDate()}</b></div></div>
    <div className="calendar-layout"><section className="calendar-event-panel"><div className="calendar-panel-title"><CalendarDays size={17}/><b>Events</b><span>{events.length} total</span></div><label className="calendar-field">Choose a day<input type="date" value={selected} onChange={e=>setSelected(e.target.value)}/></label><h3>{dateLabel}</h3>
      {dayEvents.length ? dayEvents.map(ev=><div className="calendar-event" key={ev.id}><div className="event-time">{ev.time}</div><div className="event-name">{ev.title}</div><button aria-label={"Delete "+ev.title} onClick={()=>save(events.filter(x=>x.id!==ev.id))}><Trash2 size={14}/></button></div>) : <div className="calendar-no-events">No events for this day yet.</div>}
    </section><form className="calendar-create" onSubmit={submit}><div className="calendar-panel-title"><Plus size={17}/><b>Add an event</b></div><label className="calendar-field">Event name<input required maxLength={80} value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Project meeting"/></label><label className="calendar-field">Date<input type="date" required value={date} onChange={e=>setDate(e.target.value)}/></label><label className="calendar-field">Time<input type="time" required value={time} onChange={e=>setTime(e.target.value)}/></label><button className="calendar-submit" type="submit"><Plus size={15}/> Save event</button></form></div>
  </div>;
}