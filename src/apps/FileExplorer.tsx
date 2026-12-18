import { useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Download, File as FileIcon, FileText, Folder, FolderPlus, HardDrive, Home, Search, Trash2, Upload } from "lucide-react";

type Entry = { id: string; name: string; type: "folder" | "file"; parentId: string | null; size?: number; dataUrl?: string; mime?: string; updatedAt: number };
const STORAGE_KEY = "webos-files-v1";
const seed: Entry[] = [
  { id: "documents", name: "Documents", type: "folder", parentId: null, updatedAt: Date.now() },
  { id: "projects", name: "Projects", type: "folder", parentId: null, updatedAt: Date.now() },
  { id: "welcome", name: "Welcome.txt", type: "file", parentId: "documents", size: 74, mime: "text/plain", dataUrl: "data:text/plain;charset=utf-8,Welcome%20to%20WebOS.%0AYour%20workspace%20is%20ready.", updatedAt: Date.now() }
];
function loadEntries(): Entry[] {
  try { const value = localStorage.getItem(STORAGE_KEY); return value ? JSON.parse(value) as Entry[] : seed; }
  catch { return seed; }
}
const formatSize = (bytes = 0) => bytes < 1024 ? bytes + " B" : bytes < 1048576 ? (bytes / 1024).toFixed(1) + " KB" : (bytes / 1048576).toFixed(1) + " MB";

export default function FileExplorer() {
  const [entries, setEntries] = useState<Entry[]>(loadEntries);
  const [folderId, setFolderId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const uploadRef = useRef<HTMLInputElement>(null);
  const persist = (next: Entry[]) => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); setEntries(next); } catch { setNotice("Storage is full. Remove large files and try again."); } };
  const visible = useMemo(() => entries.filter(e => e.parentId === folderId && e.name.toLowerCase().includes(search.toLowerCase())).sort((a,b) => a.type === b.type ? a.name.localeCompare(b.name) : a.type === "folder" ? -1 : 1), [entries, folderId, search]);
  const current = entries.find(e => e.id === folderId);
  const createFolder = () => {
    const name = window.prompt("New folder name");
    if (!name?.trim()) return;
    if (entries.some(e => e.parentId === folderId && e.name.toLowerCase() === name.trim().toLowerCase())) { setNotice("An item with that name already exists."); return; }
    persist([...entries, { id: crypto.randomUUID(), name: name.trim(), type: "folder", parentId: folderId, updatedAt: Date.now() }]);
    setNotice("Folder created.");
  };
  const uploadFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    const additions: Entry[] = [];
    for (const file of Array.from(files)) {
      if (entries.some(e => e.parentId === folderId && e.name.toLowerCase() === file.name.toLowerCase()) || additions.some(e => e.name.toLowerCase() === file.name.toLowerCase())) { setNotice(file.name + " already exists."); continue; }
      if (file.size > 3 * 1024 * 1024) { setNotice(file.name + " is over the 3 MB local-storage limit."); continue; }
      const dataUrl = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error("Read failed")); reader.readAsDataURL(file); });
      additions.push({ id: crypto.randomUUID(), name: file.name, type: "file", parentId: folderId, size: file.size, mime: file.type, dataUrl, updatedAt: Date.now() });
    }
    if (additions.length) { persist([...entries, ...additions]); setNotice(additions.length + " file(s) added to this browser workspace."); }
  };
  const download = (entry: Entry) => {
    if (!entry.dataUrl) { setNotice("This item has no downloadable content."); return; }
    const link = document.createElement("a"); link.href = entry.dataUrl; link.download = entry.name; link.click();
  };
  const remove = (entry: Entry) => {
    if (!window.confirm("Delete " + entry.name + (entry.type === "folder" ? " and its contents?" : "?"))) return;
    const ids = new Set([entry.id]);
    let changed = true;
    while (changed) { changed = false; entries.forEach(e => { if (e.parentId && ids.has(e.parentId) && !ids.has(e.id)) { ids.add(e.id); changed = true; } }); }
    persist(entries.filter(e => !ids.has(e.id))); setNotice("Item moved out of your workspace.");
  };
  return <div className="files-app files-functional">
    <aside>
      <button className={!folderId ? "side-active" : ""} onClick={() => setFolderId(null)}><HardDrive size={16}/> My workspace</button>
      <button onClick={() => { setFolderId(null); setSearch(""); }}><Home size={16}/> Home</button>
      <div className="files-side-label">LOCATIONS</div>
      {entries.filter(e => e.type === "folder" && e.parentId === null).map(e => <button key={e.id} className={folderId === e.id ? "side-active" : ""} onClick={() => setFolderId(e.id)}><Folder size={16}/> {e.name}</button>)}
    </aside>
    <main>
      <div className="files-heading"><div><h2>{current?.name ?? "My workspace"}</h2><p>{visible.length} item(s) · Stored in this browser</p></div><div className="files-actions"><button className="icon-button" title="New folder" onClick={createFolder}><FolderPlus size={17}/></button><button className="icon-button" title="Upload files" onClick={() => uploadRef.current?.click()}><Upload size={17}/></button><input ref={uploadRef} type="file" multiple hidden onChange={e => { void uploadFiles(e.target.files); e.target.value = ""; }}/></div></div>
      <div className="files-search"><Search size={15}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search this folder..."/></div>
      {folderId && <button className="files-back" onClick={() => setFolderId(null)}><ArrowLeft size={14}/> Back to workspace</button>}
      <div className="file-grid">{visible.map(item => <div className="file-tile file-tile-action" key={item.id}>
        <button className="file-open" onClick={() => item.type === "folder" ? setFolderId(item.id) : download(item)} title={item.type === "folder" ? "Open folder" : "Download file"}>
          {item.type === "folder" ? <Folder size={29}/> : item.mime?.startsWith("image/") ? <FileIcon size={29}/> : <FileText size={29}/>}
          <strong>{item.name}</strong><small>{item.type === "folder" ? "Folder" : formatSize(item.size)}</small>
        </button>
        <div className="file-item-actions">{item.type === "file" && <button title="Download" onClick={() => download(item)}><Download size={13}/></button>}<button title="Delete" onClick={() => remove(item)}><Trash2 size={13}/></button></div>
      </div>)}</div>
      {!visible.length && <div className="files-empty"><Folder size={25}/><b>This folder is empty</b><span>Upload a file or create a folder to get started.</span></div>}
      {notice && <p className="files-notice" role="status">{notice}</p>}
    </main>
  </div>;
}