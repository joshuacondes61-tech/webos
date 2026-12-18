import { useEffect, useRef, useState } from "react";
import { AudioLines, Music2, Pause, Play, SkipBack, SkipForward, Upload } from "lucide-react";
export default function MediaPlayer() {
  const [track,setTrack] = useState<{name:string;url:string}|null>(null);
  const [playing,setPlaying] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  useEffect(()=>()=>{ if(track?.url) URL.revokeObjectURL(track.url); },[track?.url]);
  const choose = (file?:File) => { if(!file) return; if(track?.url) URL.revokeObjectURL(track.url); setTrack({name:file.name,url:URL.createObjectURL(file)}); setPlaying(false); };
  const toggle = async () => { const audio=audioRef.current; if(!audio) return; if(audio.paused){try{await audio.play();setPlaying(true);}catch{setPlaying(false);}}else{audio.pause();setPlaying(false);} };
  return <div className="media-player">
    <div className="media-art"><div className="media-orbit orbit-one"/><div className="media-orbit orbit-two"/><AudioLines size={58}/></div>
    <span className="media-eyebrow">WEBOS AUDIO</span><h2>{track?.name ?? "Your listening space"}</h2><p>{track ? "Playing from a file on this device" : "Choose an audio file to start listening."}</p>
    <audio ref={audioRef} src={track?.url} onEnded={()=>setPlaying(false)} onPause={()=>setPlaying(false)} onPlay={()=>setPlaying(true)} controls className="media-native-controls"/>
    <div className="media-controls"><button aria-label="Restart track" disabled={!track} onClick={()=>{if(audioRef.current)audioRef.current.currentTime=0;}}><SkipBack size={19}/></button><button className="media-play" aria-label={playing?"Pause":"Play"} disabled={!track} onClick={()=>void toggle()}>{playing?<Pause size={21}/>:<Play size={21}/>}</button><button aria-label="Skip to end" disabled={!track} onClick={()=>{if(audioRef.current)audioRef.current.currentTime=audioRef.current.duration||0;}}><SkipForward size={19}/></button></div>
    <button className="media-choose" onClick={()=>inputRef.current?.click()}><Upload size={16}/> Choose audio file</button><input ref={inputRef} type="file" accept="audio/*" hidden onChange={e=>choose(e.target.files?.[0])}/>
    {!track && <div className="media-supported"><Music2 size={14}/> MP3, WAV, M4A, OGG and other browser-supported audio formats</div>}
  </div>;
}