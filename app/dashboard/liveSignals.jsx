"use client";
import {useEffect,useRef,useState} from "react";
import {mergeMentions} from "./signalSync.mjs";
const list=s=>(s||"").split(",").map(x=>x.trim().replace(/^r\//i,"")).filter(Boolean);
const time=n=>n?new Date(n).toLocaleString():"Pending";
export function useLiveSignals(p,apply){
  const [status,show]=useState({}),[revision,restart]=useState(0);
  const excluded=list(p?.exclude).map(x=>x.toLowerCase());
  const subs=[...new Set(list(p?.subs).map(x=>x.toLowerCase()))].filter(x=>/^[a-z0-9_]{2,21}$/.test(x)&&!excluded.includes(x)).slice(0,10);
  const brands=[p?.name,...list(p?.competitors)].filter(Boolean);
  const config=JSON.stringify({subs,brands,enabled:!!p?.liveSignals,interval:p?.signalInterval||5,provider:p?.signalProvider||"archive",project:p?.url});
  const latest=useRef(apply);latest.current=apply;
  useEffect(()=>{
    const {subs,brands,enabled,interval,provider}=JSON.parse(config);
    let stopped=false,timer;
    const control=new AbortController();
    show({});
    if(!enabled||!subs.length||!brands.length)return;
    async function run(){
      let checked=0,newest=0,failed=0,denied=false,limited=false,partial=0,finished=0;
      const fast=provider==="reddit"&&interval===0.25;
      const feeds=fast?[subs.join("+")]:subs;
      const started=Date.now(),total=feeds.length*2,rows=[];
      for(const sub of feeds)for(const kind of ["posts","comments"]){
        if(stopped||limited)return;
        show({running:true,checked,finished,total,sub,kind});
        try{
          const request=()=>fetch("/api/signals",{method:"POST",headers:{"Content-Type":"application/json","x-local":"1"},signal:control.signal,body:JSON.stringify({sub,kind,brands,provider})});
          let r=await request();
          if(r.status===503){
            await new Promise(resolve=>setTimeout(resolve,2000));
            if(stopped)return;
            r=await request();
          }
          if(!r.ok){limited=r.status===429;denied=r.status===403;throw Error()}
          const j=await r.json();
          rows.push(...j.rows);checked+=j.checked;newest=Math.max(newest,j.newest);if(j.partial)partial++;
        }catch{if(stopped)return;failed++}
        finished++;
        if(limited||denied||finished===total){
          const now=Date.now(),next=now+(limited?Math.max(300000,interval*60000):fast?Math.max(5000,15000-(now-started)):interval*60000);
          const summary={denied,provider,checked,failed,newest,partial,limited,finished,total,at:now,next};
          if(!stopped){
            latest.current(current=>{
              if(!current.liveSignals)return;
              const merged=mergeMentions((current.signals||[]).filter(x=>x.created>now-2592000000||x.reply),rows);
              return {signals:merged.signals,liveSignals:!denied,signalCheck:{...summary,added:merged.added}};
            });
            show({});if(!denied)timer=setTimeout(run,next-now);
          }
          return;
        }
        await new Promise(resolve=>setTimeout(resolve,1100));
      }
    }
    run();
    return ()=>{stopped=true;clearTimeout(timer);control.abort()};
  },[config,revision]);
  return {status,refresh:()=>restart(x=>x+1),subs};
}
export function SignalControls({p,update,sync}){
  const {status,subs,refresh}=sync,s=p.signalCheck;
  return <details className="signalSync">
    <summary>Live updates · {p.liveSignals?(status.running?"Checking":"On"):"Off"}</summary>
    <div className="syncPanel">
    <div className="bar">
      <select aria-label="Signal source" value={p.signalProvider||"archive"} onChange={e=>update({signalProvider:e.target.value,signalInterval:e.target.value==="reddit"?0.25:5,signalCheck:undefined})}>
        <option value="archive">Arctic Shift</option><option value="reddit">Reddit OAuth</option>
      </select>
      <select aria-label="Signal refresh interval" value={p.signalInterval||5} onChange={e=>update({signalInterval:+e.target.value})}>
      {p.signalProvider==="reddit"&&<option value="0.25">Every 15 seconds</option>}
      {[5,15,30,60].map(n=><option key={n} value={n}>Every {n} minutes</option>)}</select>
      <button className="dark" disabled={!p.liveSignals&&!subs.length} onClick={()=>update({liveSignals:!p.liveSignals})}>{p.liveSignals?"Stop live updates":"Start live updates"}</button>
      {p.liveSignals&&<button disabled={status.running} onClick={refresh}>Refresh now</button>}
    </div>
    <small>{subs.length} communities · Latest 100 posts and 100 comments {p.signalProvider==="reddit"&&p.signalInterval===0.25?"across all communities":"per community"}. {p.signalProvider==="reddit"?"Direct Reddit polling requires a server-side read token.":"Archive updates can lag by a day or more."} Keep this project open to refresh.</small>
    {!subs.length&&<small>Add communities in Project Settings → Opportunities.</small>}
    {status.running&&<small role="status">Checking r/{status.sub} {status.kind} · {status.finished}/{status.total} sources</small>}
    {s&&<small>Last check {time(s.at)} · {s.checked} scanned · {s.added} new · Newest source item {time(s.newest)}{p.liveSignals&&!status.running?" · Next check "+time(s.next):""}</small>}
    {s?.denied&&<small role="alert">Monitoring stopped. Configure REDDIT_READ_TOKEN on the local server or choose Arctic Shift.</small>}
    {s&&!s.denied&&(s.failed||s.partial)?<small role="alert">{s.limited?"Rate limited. ": ""}{s.failed} failed requests · {s.partial} incomplete thread lookups. Existing matches retained.</small>:null}
    </div>
  </details>
}
