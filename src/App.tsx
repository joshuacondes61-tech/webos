import { useEffect, useMemo, useRef, useState } from "react";
import FileExplorer from "./apps/FileExplorer";
import CalendarApp from "./apps/CalendarApp";
import MediaPlayer from "./apps/MediaPlayer";
import {
  Activity, AppWindow, Bell, Calculator, CalendarDays, Check, ChevronDown,
  Clock3, Command, File, FileText, Folder, Grid2X2, HardDrive, Maximize2,
  Minus, Monitor, MoreHorizontal, Music2, Plus, Power, Search, Settings,
  ShieldCheck, Sparkles, Wifi, X
} from "lucide-react";

type AppId = "files" | "notes" | "calculator" | "settings" | "monitor" | "store" | "calendar" | "music";
type Win = { id: number; app: AppId; title: string; x: number; y: number; width: number; height: number; minimized: boolean; maximized: boolean; z: number; workspace: number };

const appInfo: Record<AppId, { title: string; subtitle: string; icon: typeof Folder; color: string }> = {
  files: { title: "File Explorer", subtitle: "Your files, beautifully organized", icon: Folder, color: "#7c9cff" },
  notes: { title: "Notes", subtitle: "Capture a thought", icon: FileText, color: "#f4c96b" },
  calculator: { title: "Calculator", subtitle: "A little help with the numbers", icon: Calculator, color: "#83d6b2" },
  settings: { title: "Settings", subtitle: "Make WebOS yours", icon: Settings, color: "#a9a5ff" },
  monitor: { title: "System Monitor", subtitle: "A live view of your workspace", icon: Activity, color: "#6dd5e8" },
  store: { title: "App Library", subtitle: "A universe of useful apps", icon: Grid2X2, color: "#e6a2d6" },
  calendar: { title: "Calendar", subtitle: "Make room for what matters", icon: CalendarDays, color: "#ff9e91" },
  music: { title: "Media Player", subtitle: "Your listening space", icon: Music2, color: "#c3a2ff" }
};

const initialNotes = localStorage.getItem("webos-notes") ?? "Welcome to WebOS.\n\nYour ideas have a home here.";
const initialWallpaper = localStorage.getItem("webos-wallpaper") ?? "aurora";

function App() {
  const [windows, setWindows] = useState<Win[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [nextId, setNextId] = useState(1);
  const [workspace, setWorkspace] = useState(1);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [now, setNow] = useState(new Date());
  const [notes, setNotes] = useState(initialNotes);
  const [wallpaper, setWallpaper] = useState(initialWallpaper);
  const [theme, setTheme] = useState(localStorage.getItem("webos-theme") ?? "dark");
  const [brightness, setBrightness] = useState(85);
  const [volume, setVolume] = useState(55);
  const [wifi, setWifi] = useState(true);
  const [installedApps, setInstalledApps] = useState<AppId[]>(() => {
    try { return JSON.parse(localStorage.getItem("webos-installed-apps") || '["files","notes","calculator","settings","monitor","store","calendar","music"]'); }
    catch { return ["files","notes","calculator","settings","monitor","store","calendar","music"]; }
  });
  const [storeQuery, setStoreQuery] = useState("");
  const [storeCategory, setStoreCategory] = useState("All");
  const [toast, setToast] = useState("");
  const [calc, setCalc] = useState("0");
  const [calcStored, setCalcStored] = useState<string | null>(null);
  const [calcOp, setCalcOp] = useState<string | null>(null);
  const dragRef = useRef<{ id: number; dx: number; dy: number } | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => { localStorage.setItem("webos-notes", notes); }, [notes]);
  useEffect(() => { localStorage.setItem("webos-wallpaper", wallpaper); }, [wallpaper]);
  useEffect(() => { localStorage.setItem("webos-theme", theme); }, [theme]);
  useEffect(() => { localStorage.setItem("webos-installed-apps", JSON.stringify(installedApps)); }, [installedApps]);

  const active = windows.find(w => w.id === activeId);
  const openApp = (app: AppId) => {
    if (!installedApps.includes(app)) { notify("Install this application from the App Library first."); return; }
    const existing = windows.find(w => w.app === app);
    if (existing) {
      setWorkspace(existing.workspace);
      setWindows(ws => ws.map(w => w.id === existing.id ? { ...w, minimized: false, z: Math.max(0, ...ws.map(x => x.z)) + 1 } : w));
      setActiveId(existing.id);
    } else {
      const id = nextId;
      setNextId(v => v + 1);
      setWindows(ws => [...ws, { id, app, title: appInfo[app].title, x: 150 + (ws.length % 5) * 34, y: 95 + (ws.length % 5) * 28, width: app === "calculator" ? 360 : 720, height: app === "calculator" ? 520 : 500, minimized: false, maximized: false, z: Math.max(0, ...ws.map(w => w.z)) + 1, workspace }]);
      setActiveId(id);
    }
    setMenuOpen(false);
    setSearch("");
  };
  const focus = (id: number) => {
    const target = windows.find(w => w.id === id);
    if (target) setWorkspace(target.workspace);
    setWindows(ws => ws.map(w => w.id === id ? { ...w, minimized: false, z: Math.max(0, ...ws.map(x => x.z)) + 1 } : w));
    setActiveId(id);
  };
  const updateWindow = (id: number, patch: Partial<Win>) => setWindows(ws => ws.map(w => w.id === id ? { ...w, ...patch } : w));
  const minimizeWindow = (id: number) => {
    const next = windows.filter(w => w.id !== id && !w.minimized).sort((a, b) => b.z - a.z)[0];
    setActiveId(next?.id ?? null);
    updateWindow(id, { minimized: true });
  };
  const closeWindow = (id: number) => {
    const remaining = windows.filter(w => w.id !== id);
    setWindows(remaining);
    const next = remaining.filter(w => !w.minimized).sort((a, b) => b.z - a.z)[0];
    setActiveId(next?.id ?? null);
  };
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(""), 2400); };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!dragRef.current) return;
      const { id, dx, dy } = dragRef.current;
      setWindows(ws => ws.map(w => { if (w.id !== id || w.maximized) return w; const x = Math.max(-w.width + 120, Math.min(window.innerWidth - 100, e.clientX - dx)); const y = Math.max(44, Math.min(window.innerHeight - 100, e.clientY - dy)); if (e.clientY < 52) return { ...w, x: 12, y: 54, width: window.innerWidth - 24, height: window.innerHeight - 132, maximized: true }; if (e.clientX < 12) return { ...w, x: 12, y: 54, width: (window.innerWidth - 36) / 2, height: window.innerHeight - 132, maximized: false }; if (e.clientX > window.innerWidth - 12) return { ...w, x: window.innerWidth / 2 + 6, y: 54, width: (window.innerWidth - 36) / 2, height: window.innerHeight - 132, maximized: false }; return { ...w, x, y }; }));
    };
    const onUp = () => { dragRef.current = null; };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => { window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setMenuOpen(true); }
      if (e.key === "Escape") { setMenuOpen(false); setNotificationsOpen(false); setQuickOpen(false); setOverviewOpen(false); }
      if (e.ctrlKey && e.key >= "1" && e.key <= "4") { e.preventDefault(); setWorkspace(Number(e.key)); setOverviewOpen(false); }
      if (e.metaKey && e.key === "Tab") { e.preventDefault(); setOverviewOpen(v => !v); }
      if (e.altKey && e.key === "Tab") {
        e.preventDefault();
        const visible = windows.filter(w => !w.minimized);
        if (visible.length) {
          const index = visible.findIndex(w => w.id === activeId);
          focus(visible[(index + 1) % visible.length].id);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [windows, activeId]);

  const apps = useMemo(() => (Object.keys(appInfo) as AppId[]).filter(id => installedApps.includes(id) && appInfo[id].title.toLowerCase().includes(search.toLowerCase())), [search, installedApps]);
  const installApp = (id: AppId) => { setInstalledApps(current => current.includes(id) ? current : [...current, id]); notify(appInfo[id].title + " installed successfully."); };
  const uninstallApp = (id: AppId) => {
    if (["files","settings","store"].includes(id)) { notify("This essential system application cannot be removed."); return; }
    setInstalledApps(current => current.filter(app => app !== id));
    setWindows(current => current.filter(win => win.app !== id));
    if (active?.app === id) setActiveId(null);
    notify(appInfo[id].title + " uninstalled.");
  };

  const calculate = (key: string) => {
    if (/^[0-9.]$/.test(key)) setCalc(v => v === "0" ? key : v + key);
    else if (key === "AC") { setCalc("0"); setCalcStored(null); setCalcOp(null); }
    else if (key === "±") setCalc(v => String(Number(v) * -1));
    else if (key === "%") setCalc(v => String(Number(v) / 100));
    else if (["+", "−", "×", "÷"].includes(key)) { setCalcStored(calc); setCalcOp(key); setCalc("0"); }
    else if (key === "=" && calcStored !== null && calcOp) {
      const a = Number(calcStored), b = Number(calc);
      const result = calcOp === "+" ? a + b : calcOp === "−" ? a - b : calcOp === "×" ? a * b : b === 0 ? NaN : a / b;
      setCalc(Number.isFinite(result) ? String(Number(result.toFixed(8))) : "Error");
      setCalcStored(null); setCalcOp(null);
    }
  };

  const renderApp = (app: AppId) => {
    if (app === "notes") return <div className="notes-app"><div className="app-toolbar"><span>PERSONAL NOTES</span><span className="saved"><Check size={13}/> Saved automatically</span></div><textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Start writing something wonderful..." /></div>;
    if (app === "calculator") return <div className="calculator"><div className="calc-display"><small>{calcStored && calcOp ? calcStored + " " + calcOp : " "}</small><strong>{calc}</strong></div><div className="calc-keys">{["AC","±","%","÷","7","8","9","×","4","5","6","−","1","2","3","+","0",".","="].map(k => <button key={k} className={["÷","×","−","+","="].includes(k) ? "calc-op" : ["AC","±","%"].includes(k) ? "calc-muted" : ""} onClick={() => calculate(k)}>{k}</button>)}</div></div>;
    if (app === "files") return <FileExplorer />;
    if (app === "settings") return <div className="settings-app"><div className="settings-intro"><div className="settings-avatar"><Monitor size={25}/></div><div><h2>Personalize WebOS</h2><p>Make this space feel like yours.</p></div></div><section><h3>Appearance</h3><div className="setting-row"><div><b>Interface theme</b><small>Choose your preferred look</small></div><select value={theme} onChange={e => setTheme(e.target.value)}><option value="dark">Midnight dark</option><option value="light">Soft light</option></select></div><div className="setting-row"><div><b>Desktop wallpaper</b><small>Set the mood for your workspace</small></div><div className="wallpaper-options">{["aurora","violet","ocean"].map(w => <button aria-label={w + " wallpaper"} key={w} className={"wallpaper-dot " + w + (wallpaper === w ? " selected" : "")} onClick={() => setWallpaper(w)}/>)}</div></div><div className="setting-row"><div><b>Display brightness</b><small>Adjust desktop appearance</small></div><input type="range" min="35" max="100" value={brightness} onChange={e => setBrightness(Number(e.target.value))}/></div></section><section><h3>Sound</h3><div className="setting-row"><div><b>Output volume</b><small>Interface volume preference</small></div><input type="range" min="0" max="100" value={volume} onChange={e => setVolume(Number(e.target.value))}/></div></section><section><h3>About</h3><div className="about-card"><Sparkles size={19}/><div><b>WebOS Preview 0.1</b><small>A browser-based desktop experience.</small></div></div></section></div>;
    if (app === "monitor") return <div className="monitor-app"><div className="metric-grid"><div><small>OPEN WINDOWS</small><strong>{windows.filter(w => !w.minimized).length}</strong><span>Active workspace</span></div><div><small>INSTALLED APPS</small><strong>{Object.keys(appInfo).length}</strong><span>Built-in applications</span></div><div><small>UPTIME</small><strong>{now.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}</strong><span>Current session</span></div></div><div className="monitor-panel"><h3>Running applications</h3>{windows.map(w => <div className="process-row" key={w.id}><span>{appInfo[w.app].title}</span><span>{w.minimized ? "Minimized" : "Running"}</span><button onClick={() => minimizeWindow(w.id)}><Minus size={14}/></button></div>)}{windows.length === 0 && <p className="muted">No applications are currently open.</p>}</div></div>;
    if (app === "store") return <div className="store-app"><div className="store-hero"><Sparkles size={22}/><div><h2>WebOS App Library</h2><p>Manage the applications in your desktop workspace.</p></div></div><div className="store-toolbar"><div className="store-search"><Search size={14}/><input value={storeQuery} onChange={e=>setStoreQuery(e.target.value)} placeholder="Search applications..."/></div><div className="store-categories">{["All","Productivity","System","Lifestyle"].map(category=><button key={category} className={storeCategory===category?"category-active":""} onClick={()=>setStoreCategory(category)}>{category}</button>)}</div></div><div className="store-summary"><span><b>{installedApps.length}</b> installed</span><span>{(Object.keys(appInfo) as AppId[]).length} available</span></div><div className="store-grid">{(Object.keys(appInfo) as AppId[]).filter(id=>id!=="store").filter(id=>appInfo[id].title.toLowerCase().includes(storeQuery.toLowerCase()) || appInfo[id].subtitle.toLowerCase().includes(storeQuery.toLowerCase())).filter(id=>storeCategory==="All" || (storeCategory==="Productivity" && ["notes","calendar"].includes(id)) || (storeCategory==="System" && ["files","settings","monitor","calculator"].includes(id)) || (storeCategory==="Lifestyle" && ["music"].includes(id))).map(id=>{const item=appInfo[id];const Icon=item.icon;const installed=installedApps.includes(id);const essential=["files","settings"].includes(id);return <div className="store-card" key={id}><div className="store-icon" style={{color:item.color}}><Icon size={23}/></div><div className="store-card-info"><b>{item.title}</b><small>{item.subtitle}</small><em>{installed?"Installed": "Available to install"}</em></div>{installed?<div className="store-actions"><button onClick={()=>openApp(id)}>Open</button>{!essential&&<button className="store-remove" title="Uninstall" onClick={()=>uninstallApp(id)}>Remove</button>}</div>:<button className="store-install" onClick={()=>installApp(id)}>Install</button>}</div>;})}{(Object.keys(appInfo) as AppId[]).filter(id=>id!=="store").filter(id=>appInfo[id].title.toLowerCase().includes(storeQuery.toLowerCase()) || appInfo[id].subtitle.toLowerCase().includes(storeQuery.toLowerCase())).filter(id=>storeCategory==="All" || (storeCategory==="Productivity" && ["notes","calendar"].includes(id)) || (storeCategory==="System" && ["files","settings","monitor","calculator"].includes(id)) || (storeCategory==="Lifestyle" && ["music"].includes(id))).length===0&&<div className="store-empty">No applications match your search.</div>}</div></div>;
    if (app === "calendar") return <CalendarApp />;
    return <MediaPlayer />;
  };

  return <div className={"webos-shell theme-" + theme} style={{filter: "brightness(" + brightness / 100 + ")"}}>
    <div className={"desktop wallpaper-" + wallpaper} onClick={() => { setMenuOpen(false); setNotificationsOpen(false); setQuickOpen(false); }}>
      <div className="desktop-brand"><div className="brand-mark"><Command size={18}/></div><span>webos</span><i>PREVIEW</i></div>
      <div className="desktop-shortcuts">
        {(["files","notes","store","settings"] as AppId[]).filter(id=>installedApps.includes(id)).map(id => { const Icon = appInfo[id].icon; return <button key={id} className="desktop-shortcut" onClick={e => { e.stopPropagation(); openApp(id); }}><span style={{color:appInfo[id].color}}><Icon size={25}/></span><small>{appInfo[id].title}</small></button>; })}
      </div>
      <header className="topbar" onClick={e => e.stopPropagation()}>
        <button className="top-brand" onClick={() => setMenuOpen(v => !v)}><span className="brand-mark small"><Command size={14}/></span><b>WebOS</b><ChevronDown size={13}/></button>
        <div className="topbar-center">{active?.workspace === workspace ? <><span className="active-app-dot"/> {active.title}</> : <span>Your space, reimagined</span>}</div>
        <div className="workspace-switcher" aria-label="Virtual desktops">{[1,2,3,4].map(n => <button key={n} className={workspace===n?"workspace-current":""} title={"Desktop "+n+" (Ctrl+"+n+")"} onClick={()=>{setWorkspace(n);setActiveId(windows.filter(w=>w.workspace===n&&!w.minimized).sort((a,b)=>b.z-a.z)[0]?.id??null);}}>{n}</button>)}<button title="Window overview" onClick={()=>setOverviewOpen(v=>!v)}><AppWindow size={13}/></button></div>
        <div className="system-tray">
          <button aria-label="Quick settings" onClick={() => {setQuickOpen(v => !v);setNotificationsOpen(false);}}><Wifi size={15}/><span>{wifi ? "Connected" : "Offline"}</span></button>
          <button aria-label="Notifications" onClick={() => {setNotificationsOpen(v => !v);setQuickOpen(false);}}><Bell size={16}/></button>
          <button className="tray-clock" onClick={() => openApp("calendar")}><b>{now.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}</b><small>{now.toLocaleDateString([], {month:"short",day:"numeric"})}</small></button>
        </div>
      </header>

      {windows.filter(w => !w.minimized && w.workspace === workspace).map(w => { const Icon = appInfo[w.app].icon; return <section key={w.id} className={"app-window " + (activeId === w.id ? "window-active" : "") + (w.maximized ? " maximized" : "")} style={w.maximized ? {zIndex:w.z} : {left:w.x,top:w.y,width:w.width,height:w.height,zIndex:w.z}} onPointerDown={() => focus(w.id)}>
        <div className="window-titlebar" onPointerDown={e => { if ((e.target as HTMLElement).closest("button")) return; if (!w.maximized) dragRef.current = {id:w.id,dx:e.clientX-w.x,dy:e.clientY-w.y}; focus(w.id); }} onDoubleClick={() => updateWindow(w.id,{maximized:!w.maximized})}>
          <div className="window-app-name"><span style={{color:appInfo[w.app].color}}><Icon size={15}/></span><b>{w.title}</b></div>
          <div className="window-controls"><button aria-label="Minimize" onClick={() => minimizeWindow(w.id)}><Minus size={14}/></button><button aria-label="Maximize" onClick={() => updateWindow(w.id,{maximized:!w.maximized})}><Maximize2 size={13}/></button><button aria-label="Close" className="close-window" onClick={() => closeWindow(w.id)}><X size={14}/></button></div>
        </div>
        <div className="window-content">{renderApp(w.app)}</div>
      </section>; })}

      {overviewOpen && <div className="overview-overlay" onClick={()=>setOverviewOpen(false)}><div className="overview-panel" onClick={e=>e.stopPropagation()}><div className="overview-heading"><div><b>Workspace overview</b><small>Switch desktops or return to an open window</small></div><button onClick={()=>setOverviewOpen(false)}><X size={16}/></button></div><div className="overview-desktops">{[1,2,3,4].map(n=><button key={n} className={workspace===n?"overview-desktop selected":"overview-desktop"} onClick={()=>{setWorkspace(n);setOverviewOpen(false);}}><span>Desktop {n}</span><small>{windows.filter(w=>w.workspace===n).length} windows</small></button>)}</div><div className="overview-windows">{windows.filter(w=>w.workspace===workspace).map(w=><button key={w.id} onClick={()=>{focus(w.id);setOverviewOpen(false);}}><b>{w.title}</b><small>{w.minimized?"Minimized":"Open"}</small></button>)}</div></div></div>}

      {menuOpen && <><div className="menu-dismiss" onClick={() => setMenuOpen(false)}/><div className="start-menu" onClick={e => e.stopPropagation()}><div className="start-search"><Search size={16}/><input autoFocus placeholder="Search apps..." value={search} onChange={e => setSearch(e.target.value)}/><kbd>ESC</kbd></div><div className="start-label"><span>YOUR APPLICATIONS</span><span>{apps.length} APPS</span></div><div className="start-app-grid">{apps.map(id => {const Icon=appInfo[id].icon;return <button key={id} onClick={()=>openApp(id)}><span style={{color:appInfo[id].color}}><Icon size={22}/></span><small>{appInfo[id].title}</small></button>;})}</div><div className="start-footer"><span><div className="profile-mini">W</div> WebOS User</span><button onClick={()=>notify("Your WebOS session is active.")}><Power size={16}/></button></div></div></>}

      {quickOpen && <div className="quick-panel" onClick={e=>e.stopPropagation()}><div className="panel-heading"><div><b>Quick settings</b><small>Make quick adjustments</small></div><button onClick={()=>setQuickOpen(false)}><X size={16}/></button></div><div className="quick-grid"><button className={wifi?"quick-on":""} onClick={()=>setWifi(v=>!v)}><Wifi size={19}/><span>Wi-Fi</span><small>{wifi?"Connected":"Off"}</small></button><button className="quick-on" onClick={()=>notify("Focus mode enabled for this session.")}><Sparkles size={19}/><span>Focus</span><small>Ready</small></button></div><label className="range-label">Brightness <b>{brightness}%</b><input type="range" min="35" max="100" value={brightness} onChange={e=>setBrightness(Number(e.target.value))}/></label><label className="range-label">Volume <b>{volume}%</b><input type="range" min="0" max="100" value={volume} onChange={e=>setVolume(Number(e.target.value))}/></label></div>}

      {notificationsOpen && <div className="notification-panel" onClick={e=>e.stopPropagation()}><div className="panel-heading"><div><b>Notifications</b><small>You're all caught up</small></div><button onClick={()=>setNotificationsOpen(false)}><X size={16}/></button></div><div className="empty-notifications"><div><Bell size={22}/></div><b>Nothing new right now</b><p>When something needs your attention, you'll find it here.</p></div></div>}

      <div className="dock-wrap" onClick={e=>e.stopPropagation()}><div className="dock">
        {(["files","notes","calculator","calendar","music","store","monitor","settings"] as AppId[]).filter(id=>installedApps.includes(id)).map(id=>{const Icon=appInfo[id].icon;const isOpen=windows.some(w=>w.app===id);return <button key={id} className={"dock-app "+(active?.app===id?"dock-selected":"")} title={appInfo[id].title} onClick={()=>openApp(id)}><Icon size={22}/>{isOpen&&<i/>}</button>;})}
        <div className="dock-divider"/><button className="dock-app" title="All applications" onClick={()=>setMenuOpen(v=>!v)}><Grid2X2 size={20}/></button>
      </div></div>
      {toast && <div className="toast"><Check size={15}/>{toast}</div>}
      <div className="desktop-caption">A calmer kind of computing <span>•</span> WebOS Preview</div>
    </div>
  </div>;
}

export default App;