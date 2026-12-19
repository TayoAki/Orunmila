"use client";
import {SignalControls} from "./liveSignals";
import {keyFor,mergeMentions} from "./signalSync.mjs";
import { useState, useEffect, useRef } from "react";
import {
  Radar,
  Inbox,
  CheckCircle,
  ChevronRight,
  MessageCircle,
  ArrowBigUp,
  FilePlus2,
  X,
  EyeOff,
  Plus,
  Settings2,
  Mail,
} from "lucide-react";
export function Overview({ p, go, update }) {
  const [history, H] = useState("Credit log");
  const ranked=p.posts.filter(x=>x.kind==="Top-Ranked"&&!x.skipped&&!p.tasks.some(t=>t.source===x.id&&t.status==="Posted"));
  const traffic=ranked.reduce((sum,x)=>sum+(Number(x.traffic)||0),0);
  const pending=p.tasks.filter(t=>t.status==="Draft");
  return (
    <>
      <p>All your Reddit marketing activity in one place.</p>
      {!p.dismissed && (
        <article className="intro">
          <button
            style={{ float: "right" }}
            aria-label="Dismiss getting started"
            onClick={() => update({ dismissed: true })}
          >
            <X />
          </button>
          <small>Getting started</small>
          <h2>Let's get Bazzly working for you</h2>
          <small>1 of 2 done — review your first thread to get started.</small>
          <div className="done">
            <CheckCircle color="#059669" /> <del>Set up your project</del>
          </div>
          <div className="step">
            <b>Post your first comment</b>
            <small>
              Reply to a suggested post, or use a custom task to prepare a
              comment on a Reddit post you choose.
            </small>
            <button className="dark" onClick={() => go("Opportunities")}>
              Review &amp; post →
            </button>{" "}
            <button className="outline" onClick={() => go("Custom Task")}>
              Use a custom task
            </button>
          </div>
        </article>
      )}
      <article>
        <h3>{p.name} on Reddit</h3>
        <small>ALREADY FOUND FOR YOU</small>
        <h1>{traffic?"~"+traffic.toLocaleString():ranked.length}</h1>
        <h4>{traffic?"Estimated monthly traffic within reach":"Reddit threads ranking on Google"}</h4>
        <p>Across {ranked.length} ranked threads with no published reply.</p>
        <a className="outline" href="/dashboard/opportunities?tab=top_ranked">Post your first comment</a>
      </article>
      <article><small>WAITING ON YOU</small>
        <div className="waiting">
          <a href="/dashboard/opportunities?tab=top_ranked">Google-ranking posts you haven’t replied to <b>{ranked.length}</b></a>
          <a href="/dashboard/opportunities?tab=recent">Recent conversations <b>{p.posts.filter(x=>x.kind==="Recent"&&!x.skipped).length}</b></a>
          <button onClick={()=>go("Queue")}>Drafts ready for review <b>{pending.length}</b></button>
        </div></article>
      <article>
        <small>HISTORY</small>
        {["Activity log", "Credit log"].map((v) => (
          <button
            key={v}
            className={history === v ? "chosen" : ""}
            onClick={() => H(v)}
          >
            {v}
          </button>
        ))}
        <div>
          {history === "Credit log"
            ? "No credit activity · local mode"
            : p.log.length ? p.log.map((line,i)=><p key={i}>{line}</p>) : "No activity yet"}
        </div>
      </article>
    </>
  );
}
export function Signals({ ReplyEditor, p, update, go, queue, draft, pending, sync }) {
  const [brand, B] = useState("All mentions"),
    [sent, S] = useState("All sentiment"),
    dialog = useRef(null),
    [v, V] = useState("");
  const brands = [
    ...new Set(
      [p.name, ...p.competitors.split(",")]
        .map((x) => x.trim())
        .filter(Boolean),
    ),
  ];
  const known=new Set((p.signals||[]).map(keyFor));
  const rows = [...(p.signals||[]),...p.posts.filter(x=>!known.has(keyFor(x)))]
    .filter((x) => !x.created || Date.now() - x.created < 2592000000)
    .map((x) => {
      let body = (x.title + " " + x.body).toLowerCase();
      return {
        ...x,
        brands: x.discovered?[]:brands.filter((b) => x.signal?b.toLowerCase()===x.brand.toLowerCase():body.includes(b.toLowerCase())),
        sent:
          x.sentiment ||
          (/bad|hate|expensive|awful|broken|disappoint/.test(body)
            ? "Negative"
            : /great|love|excellent|amazing/.test(body)
              ? "Positive"
              : "Neutral"),
      };
    })
    .filter((x) => x.discovered||x.brands.length);
  const inGroup=(x,b)=>b==="All mentions"|| (b==="Your brand"?x.brands.includes(p.name):b==="Competitors"?x.discovered||x.brands.some(n=>n!==p.name):x.brands.includes(b));
  const visible = rows.filter(
    (x) =>
      !x.hidden &&
      inGroup(x,brand) &&
      (sent === "All sentiment" || sent === x.sent),
  );
  const hidden=rows.filter(x=>x.hidden);
  const active=rows.filter(x=>!x.hidden&&(sent==="All sentiment"||x.sent===sent));
  const valid=v.trim()&&!v.includes(",")&&!brands.some(b=>b.toLowerCase()===v.trim().toLowerCase());
  function add(e) {
    e.preventDefault();
    if (!valid) return;
    update({competitors:[p.competitors,v.trim()].filter(Boolean).join(", ")});
    V("");
  }
  function stop(name){
    if(brand===name)B("All mentions");
    update({competitors:brands.slice(1).filter(b=>b!==name).join(", ")});
  }
  const [expanded,expand]=useState({}),[composer,write]=useState(""),[error,warn]=useState("");
  const patch=(x,changes)=>{
    const field=x.signal?"signals":"posts";
    update({[field]:p[field].map(y=>y.id===x.id?{...y,...changes}:y)});
  };
  function importRows(e){
    e.preventDefault();
    try {
      const data=JSON.parse(e.currentTarget.elements.records.value);
      if(!Array.isArray(data)||!data.length||data.length>500)throw Error();
      const incoming=new Map();
      const tracked=new Set(p.competitors.split(",").map(x=>x.trim()).filter(Boolean));
      for(const row of data){
        const url=new URL(row.url);
        if(url.protocol!=="https:"||!/(^|\.)reddit\.com$/.test(url.hostname)||url.username||url.password||!row.title||!row.sub||!Number.isFinite(row.created))throw Error();
        const brand=String(row.brand||"").trim().slice(0,100);
        const discovered=row.discovered===true;
        if(!brand&&!discovered)throw Error();
        if(brand&&brand.toLowerCase()!==p.name.toLowerCase()&&!discovered)tracked.add(brand);
        const id="signal:"+url.pathname+":"+brand;
        const old=incoming.get(id);
        incoming.set(id,{id,brand,discovered,signal:true,url:url.href,title:String(row.title).slice(0,500),
          sub:String(row.sub).slice(0,48),created:row.created,body:String(row.body||""),full:row.full===true,author:String(row.author||"").slice(0,70),
          reason:String(row.reason||"").slice(0,1500),kind:row.kind==="Comment"?"Comment":"Post",
          sentiment:["Negative","Neutral","Positive"].includes(row.sentiment)?row.sentiment:"Neutral",
          hidden:old?.hidden,reply:old?.reply,prior:old?.prior});
      }
      const merged=mergeMentions(p.signals||[],[...incoming.values()]);
      if(update({signals:merged.signals,competitors:[...tracked].join(", ")})===false)return;
      e.currentTarget.reset();warn("");
    }catch{warn("Use a JSON list of Reddit mentions with title, subreddit (sub), URL, brand and creation time in milliseconds.")}
  }
  const [limit,setLimit]=useState(20),moreRef=useRef(null);
  useEffect(()=>{setLimit(20);expand({});write("")},[brand,sent]);
  useEffect(()=>{
    const el=moreRef.current;
    if(!el)return;
    const io=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting)setLimit(n=>n+20);
    },{rootMargin:"240px"});
    io.observe(el);
    return ()=>io.disconnect();
  },[brand,sent,limit,visible.length]);
  let remaining=limit;
  function card(x) {
    const age=Math.floor((Date.now()-x.created)/3600000);
    const raw=x.body||"";
    const snippet=((x.kind==="Post"?x.title+" ":"")+raw).replace(/\s+/g," ").trim();
    const at=x.brand?snippet.toLowerCase().indexOf(x.brand.toLowerCase()):-1;
    const start=Math.max(0,at-70);
    const end=at<0?150:at+x.brand.length+70;
    const long=start>0||snippet.length>end;
    const body=long&&!expanded[x.id]?(start?"…":"")+snippet.slice(start,end)+(end<snippet.length?"…":""):raw;
    const pos=x.brand?body?.toLowerCase().indexOf(x.brand.toLowerCase()):-1;
    return <article key={x.id} className="signalCard">
      <strong data-sentiment={x.sent}>{x.discovered?"New competitor found":x.sent}</strong>
      <small>🟠 r/{x.sub}{x.author&&x.kind==="Post"?" · u/"+x.author.replace(/^u\//,""):""} · {age>=24?Math.floor(age/24)+"d":age>0?age+"h":"now"}</small>
      <h3>{x.kind==="Comment"&&"Comment on "}{x.title}
      {/^https:\/\//.test(x.url)&&<a href={x.url} target="_blank" rel="noreferrer" aria-label="View on Reddit"> ↗</a>}</h3>
      {x.signal&&x.reason&&<p className="fitReason">✧ {x.reason}</p>}
      <p>{pos>=0?<>{body.slice(0,pos)}<mark>{body.slice(pos,pos+x.brand.length)}</mark>{body.slice(pos+x.brand.length)}</>:body}</p>
      {long&&<button aria-label={expanded[x.id]?"Show less":"Show more"} aria-expanded={!!expanded[x.id]} onClick={()=>expand({...expanded,[x.id]:!expanded[x.id]})}>{expanded[x.id]?"Show less":"Show more"}</button>}
      {x.parentBody&&<details><summary>Original Reddit post</summary><p>{x.parentBody}</p></details>}
      <div className="bar"><small style={{marginRight:"auto"}}>{x.kind==="Comment"?"Comment":"Post"}{x.provider?" · "+x.provider:""}{x.signal&&!x.full?" · Excerpt":""}</small>
      <button onClick={()=>patch(x,{hidden:!x.hidden})}>{x.hidden?"Restore":"Not relevant"}</button>
      {!x.hidden&&<button aria-expanded={composer===x.id} className={composer===x.id?"chosen":"dark"} onClick={()=>write(composer===x.id?"":x.id)}><MessageCircle/>Comment</button>}</div>
      {!x.hidden&&composer===x.id&&<ReplyEditor item={x} p={p} update={update} busy={pending[x.id]}
        patch={changes=>patch(x,changes)} draft={()=>draft(x)}
        queue={()=>queue(x.title,x.reply,"Comments",x.url,x.id)}/>}
    </article>;
  }
  return (
    <>
      <p>
        See who is talking about your product and your competitors on Reddit.
      </p>
      <div className="bar">
        <select
          aria-label="Mentions"
          value={brand}
          onChange={(e) => B(e.target.value)}
        >
          {["All mentions","Your brand","Competitors",...brands].map((b) => (
            <option key={b} value={b}>{b} ({active.filter(x=>inGroup(x,b)).length})</option>
          ))}
        </select>
        <select
          aria-label="Sentiment"
          value={sent}
          onChange={(e) => S(e.target.value)}
        >
          {["All sentiment", "Positive", "Neutral", "Negative"].map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
        <SignalControls {...{p,update,sync}}/>
        <button
          style={{ marginLeft: "auto" }}
          onClick={()=>dialog.current.showModal()}
        ><EyeOff/>Hidden mentions</button>
      </div>
        <article className="brandShare">
          Share of voice (last 30 days){sent!=="All sentiment"&&<small> · {sent.toLowerCase()} mentions only</small>}
          <br />
          <br />
          {brands.map((b, i) => {
            let n = active.filter(
              (x) => !x.hidden && x.brands.includes(b),
            ).length;
            let total = active.reduce(
              (sum, x) => sum + (x.hidden ? 0 : x.brands.length),
              0,
            );
            return (
              <div className="voice" key={b}>
                <small style={{ float: "right" }}>
                  {n
                    ? n + " · " + Math.round((100 * n) / total) + "%"
                    : "No mentions yet"}
                </small>
                <span>{b}</span>
                {!i ? " (you)" : <button className="stopBrand" aria-label={"Stop tracking "+b} onClick={()=>stop(b)}><X/></button>}
                <div>
                  <div
                    style={{width:(n*100/Math.max(1,...brands.map(name=>active.filter(y=>y.brands.includes(name)).length)))+"%"}}
                  />
                </div>
              </div>
            );
          })}
          <form className="addRow" onSubmit={add}>
            <input
              placeholder="Add competitors (e.g. Buffer)"
              value={v}
              onChange={(e) => V(e.target.value)}
            />
            <button disabled={!valid} aria-label="Stage competitor">
              <Plus />
            </button>
          </form>
        </article>
      {!visible.length && (
        <article className="blank signalBlank">
          <Radar />
          <h3>{active.length?"No matching mentions":"No brand activity in the last 30 days"}</h3>
          {active.length?<button onClick={()=>{B("All mentions");S("All sentiment")}}>Clear filters</button>:
          <small>Mentions of your product and tracked competitors appear here when you import or monitor Reddit threads. Only the last 30 days are shown.</small>}
        </article>
      )}
      {["Your brand","Competitors","New competitors we found"].map((name,i)=>{
        const group=visible.filter(x=>(x.discovered?2:x.brands.includes(p.name)?0:1)===i);
        const page=group.slice(0,remaining);remaining-=page.length;
        return page.length?<section key={name}>{(brand==="All mentions"||i===2)&&<h4 className="signalGroup">{name} ({group.length})</h4>}{page.map(card)}</section>:null
      })}
      {visible.length>limit&&<button ref={moreRef} onClick={()=>setLimit(n=>n+20)}>Load more mentions</button>}
      <details><summary>Import brand mentions</summary><form onSubmit={importRows}>
        <textarea name="records" aria-label="Brand mentions JSON" required/><button className="dark">Import mentions</button>
        {error&&<small role="alert">{error}</small>}</form></details>
      <dialog ref={dialog} aria-labelledby="hidden-title" className="hiddenSignals" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
        <div>
          <button className="outline" style={{float:"right"}} aria-label="Close" onClick={()=>dialog.current.close()}><X/></button>
          <h3 id="hidden-title">Hidden mentions</h3>
          <small>Mentions you marked as not relevant. They stay out of your feed and future digests. Changed your mind? Restore them here. Available within your 30-day history.</small>
          {!hidden.length&&<article className="blank"><EyeOff/><h3>No hidden mentions</h3><small>Anything you mark as not relevant will appear here.</small></article>}
          {hidden.map(card)}
        </div>
      </dialog>
    </>
  );
}
const actions = [
  "Post to a subreddit",
  "Comment on a Reddit thread",
  "Add upvotes",
];
const taskKinds=["post","comment","upvote"];
const readTask=()=>taskKinds.indexOf(new URLSearchParams(location.search).get("type"));
export function Tasks({ queue,project,generate,instructions }) {
  const storageKey="taskForm:"+project.url+":"+project.name;
  const getDraft=()=>{
    try{const d=JSON.parse(sessionStorage.getItem(storageKey));return d?.type===readTask()?d:{}}catch{return {}}
  };
  const [initial]=useState(getDraft);
  const [type, T] = useState(readTask),
    [busy,setBusy]=useState(false),[error,setError]=useState(""),[prior,setPrior]=useState(null),
    [context,setContext]=useState(initial.context||""),version=useRef(0),
    [url, U] = useState(initial.url||""),
    [text, D] = useState(initial.text||""),
    [count, C] = useState(()=>readTask()===2?3:1),
    [protect, P] = useState(false),
    [angle, A] = useState("Ask for recommendations"),
    [boost, B] = useState("None");
  const post = type === 0,
    vote = type === 2;
  useEffect(()=>{
    if(type>=0 && type===readTask()){
      try{sessionStorage.setItem(storageKey,JSON.stringify({type,context,url,text}))}catch{}
    }
  },[type,context,url,text,storageKey]);
  function choose(i,push=true){
    version.current++;
    T(i);C(i===2?3:1);D("");U("");P(false);B("None");A("Ask for recommendations");
    setBusy(false);setPrior(null);setContext("");setError("");
    if(push)history.pushState(null,"",location.pathname+(i<0?"":"?type="+taskKinds[i]));
  }
  useEffect(()=>{
    const back=()=>{if(readTask()!==type)choose(readTask(),false)};
    window.addEventListener("popstate",back);
    return ()=>window.removeEventListener("popstate",back);
  },[type]);
  const id=url.trim().match(/^https?:\/\/(?:(?:www|old|new|np|m)\.)?reddit\.com\/(?:r\/[a-z0-9_]+\/)?comments\/([a-z0-9]+)(?:[/?#]|$)/i)?.[1];
  const valid=post?/^(?:r\/)?[a-z0-9_]{2,21}$/i.test(url.trim()):!!id;
  const thread=id&&project.posts.find(x=>x.url?.match(/comments\/([a-z0-9]+)/i)?.[1]===id);
  async function draft(){
    const token=++version.current;
    setBusy(true);setError("");
    try {
      const result=await generate(thread||{title:"Reddit thread",body:context},text);
      if(token===version.current){setPrior(text);D(result.text)}
    }catch(e){if(token===version.current)setError(e.message)}
    finally{if(token===version.current)setBusy(false)}
  }
  if (type < 0)
    return (
      <>
        <p>Order a one-off Reddit action outside your automated workflows.</p>
        <article>
          <b>What do you want to order?</b>
          <small>Choose a Reddit action. Local estimates only.</small>
          <div className="taskGrid">
            {actions.map((a, i) => {
              const I = [FilePlus2, MessageCircle, ArrowBigUp][i];
              return (
                <button
                  key={a}
                  onClick={() => {
                    choose(i);
                  }}
                >
                  <I />
                  <h3>
                    {a}
                    <ChevronRight />
                  </h3>
                  <small>
                    {
                      [
                        "Create a new discussion from a subreddit-ready account.",
                        "Post a comment on any thread you found.",
                        "Order gradual upvotes for a Reddit post or comment.",
                      ][i]
                    }
                  </small>
                  <hr />
                  <small>
                    {
                      [
                        "Any public subreddit",
                        "Paste any Reddit post or comment link",
                        "Works on posts and comments",
                      ][i]
                    }
                  </small>
                  <small>
                    {
                      [
                        "50 credits, upvotes included",
                        "10 credits, upvotes optional",
                        "0.2 credits per upvote",
                      ][i]
                    }
                  </small>
                </button>
              );
            })}
          </div>
        </article>
      </>
    );
  const price =
    (post ? 50 : vote ? 0 : 10) +
    (protect ? 100 : 0) +
    (vote || boost === "Custom" ? count * 0.2 : 0);
  return (
    <>
      <button className="taskBack" onClick={()=>choose(-1)}>← Custom Task</button>
      <b>{post?"Order a post":vote?"Order upvotes":"Comment on a thread"}</b>
      <p>{post?"Start a new discussion in a subreddit.":vote?"Boost a live Reddit post or comment with upvotes that arrive gradually.":"Pick a Reddit thread and prepare a comment for review."}</p>
      <div className="order">
        <article>
          <h3>{post?"Order a managed post":vote?"Upvote order":"Create a one-off comment"}</h3>
          <small>{post?"Prepare the brief and select a writing angle.":vote?"Tell us what to boost and choose the number of upvotes to add.":"Paste the Reddit thread, then write the reply or generate a draft."}</small>
          <hr/>
          <label>
            {post ? "Choose the subreddit" : vote?"Paste the Reddit link":"Paste the Reddit thread"}
            <input
              value={url}
              onChange={(e) => {version.current++;setBusy(false);setError("");setPrior(null);setContext("");U(e.target.value)}}
              placeholder={
                post
                  ? "Type or paste a subreddit (e.g. SaaS)"
                  : "https://www.reddit.com/r/SideProject/..."
              }
            />
          </label>
          {url.trim()&&!valid&&<small role="alert">{post?"Enter a subreddit name.":"Enter a Reddit post or comment URL."}</small>}
          {post && (
            <>
              <hr/><h3>Who writes the post?</h3>
              <div className="taskChoices"><button className="chosen" aria-pressed="true">Bazzly writes it<small>Pick an angle and add a brief.</small></button><button disabled>I’ll write it<small>Request access</small></button></div>
              <hr/><h3>Pick an angle</h3>
              {[
                "Ask for recommendations",
                "Ask for alternatives",
                "Ask how to solve a problem",
              ].map((x) => (
                <label key={x}>
                  <input
                    type="radio"
                    checked={angle === x}
                    onChange={() => A(x)}
                  />
                  {x}
                </label>
              ))}
            </>
          )}
          {type===1&&<>
            <hr/>
            {valid&&(thread?<p>{thread.title}</p>:<label>Thread context<textarea value={context} placeholder="Paste the discussion for a local AI draft" disabled={busy} onChange={e=>setContext(e.target.value)}/></label>)}
            <button className="outline" disabled={busy||!valid||(!thread&&!context.trim())} onClick={draft}>{busy?"Drafting…":"Draft reply"}</button>{instructions}
            {prior!==null&&<button disabled={busy} onClick={()=>{D(prior);setPrior(null)}}>Undo draft</button>}
            {error&&<small role="alert">{error}</small>}
          </>}
          {!vote && (
            <label>
              {post ? "What to include in the post" : "Write the comment"}
              <textarea
                value={text}
                onChange={(e) => D(e.target.value)}
                disabled={!valid||busy}
              />
            </label>
          )}
          {type === 1 && (
            <>
              <hr/><h3>Add upvotes</h3><div className="taskChoices">
              {["None", "Custom", "Rank #1"].map((x) => (
                <button
                  className={boost === x ? "chosen" : ""}
                  key={x}
                  onClick={() => B(x)}
                >
                  <span>{x}</span><small>{x==="None"?"Just the comment":x==="Custom"?"Pick a specific number of upvotes":"Aim for the top comment"}</small>
                </button>
              ))}</div>
            </>
          )}
          {(vote || boost === "Custom") && (
            <label className="quantityField">
              Quantity
              <input
                type="number"
                min="1"
                max="1000"
                value={count}
                onChange={(e) =>
                  C(
                    Math.min(
                      1000,
                      Math.max(1, Math.floor(Number(e.target.value))),
                    ),
                  )
                }
              />
            </label>
          )}
          {(vote||boost==="Custom")&&<div className="bar quantityBar"><button aria-label="Fewer upvotes" disabled={count<=1} onClick={()=>C(count-1)}>−</button><button aria-label="More upvotes" disabled={count>=1000} onClick={()=>C(count+1)}>+</button><small>{+(count*.2).toFixed(1)} credits at 0.2 each</small></div>}
        </article>
        <article>
          <h3>Order summary</h3>
          <small>Review the order before adding it to the queue.</small><hr/>
          <p>{post?"Subreddit":"Target"} <b>{valid?(post?"r/"+url.trim().replace(/^r\//i,""):"Reddit thread"):post?"Pick a subreddit":"Paste a link first"}</b></p>
          {post&&<><p>Written by · Bazzly</p><p>Supporting comments · 2 included</p><p>Upvotes · Included</p></>}
          {vote&&<p>Delivery · Gradual</p>}
          {post ? angle : vote ? count + " upvotes" : "Comment · " + boost}
          {!vote && (
            <label>
              <input
                type="checkbox"
                checked={protect}
                onChange={() => P(!protect)}
              />
              30-day removal protection (+100 credits)
            </label>
          )}
          <h3>
            {vote?"One-time cost":"Total"} {+price.toFixed(1)} credits{" "}
            {boost === "Rank #1" ? " + variable upvotes" : ""}
          </h3>
          {!vote&&<details><summary>How removal protection works</summary>
            <p>Protection adds 100 credits to this estimate for a 30-day coverage window. Local orders never buy coverage or issue refunds.</p></details>}
          <small>Estimate only. Nothing is sent or purchased.</small>
          <button
            className="dark"
            disabled={!valid || busy || (!post && !vote && !text.trim())}
            onClick={() => {
              try{sessionStorage.removeItem(storageKey)}catch{}
              queue(
                actions[type],
                [
                  post ? angle : "",
                  text,
                  vote || boost === "Custom"
                    ? count + " upvotes"
                    : boost === "Rank #1"
                      ? boost
                      : "",
                  protect ? "30-day protection" : "",
                  url,
                ]
                  .filter(Boolean)
                  .join("\n"),
                ["Posts", "Comments", "Upvotes"][type],
                url,
              );
            }}
          >
            Add to queue
          </button>
        </article>
      </div>
    </>
  );
}
export const classes = [
  "Is looking for a product like yours",
  "Describes a problem your product solves",
  "Is unsatisfied with your competitor",
  "Is comparing products like yours",
  "Shares advice related to your product",
  "Your product is mentioned directly",
  "A direct mention of a competitor",
];
export function Filters({ p, update }) {
  return (
    <details open>
      <summary>Opportunity Filters</summary>
      <label>
        Minimum Fit Score{" "}
        <select
          value={p.minimum || 0}
          onChange={(e) => update({ minimum: +e.target.value })}
        >
          {[0, 75, 80, 85, 90].map((n) => (
            <option key={n} value={n}>
              {n ? ">= " + n + "%" : "All scores"}
            </option>
          ))}
        </select>
      </label>
      <b>Opportunity Classifications</b>
      {classes.map((c) => (
        <label key={c}>
          <input
            type="checkbox"
            checked={!p.excludedTypes?.includes(c)}
            onChange={(e) =>
              update({
                excludedTypes: e.target.checked
                  ? p.excludedTypes.filter((x) => x !== c)
                  : [...(p.excludedTypes || []), c],
              })
            }
          />
          {c}
        </label>
      ))}
      <label>
        Custom Scoring Instructions
        <textarea
          maxLength={1500}
          value={p.scoring || ""}
          onChange={(e) => update({ scoring: e.target.value })}
        />
      </label>
      <small>{(p.scoring || "").length} / 1,500 · Stored for reference</small>
    </details>
  );
}
export function Assistant({ p }) {
  const [open, O] = useState(false),
    [q, Q] = useState(""),
    [messages, M] = useState([]);
  function ask(text) {
    if (!text.trim()) return;
    const answer = /credit/i.test(text)
      ? "This local workspace uses no credits."
      : /queue/i.test(text)
        ? p.tasks.length +
          " queue items. " +
          p.tasks.map((x) => x.title + " (" + x.status + ")").join(", ")
        : /autopilot/i.test(text)
          ? "Local drafting is " +
            (p.auto ? "on" : "off") +
            ". It prepares drafts for matching imports at or above " +
            p.threshold +
            "%."
          : /lead/i.test(text)
            ? p.leads.length + " saved leads."
            : /opportunit/i.test(text)
              ? "You have " +
                p.posts.filter((x) => !x.skipped).length +
                " active threads. Import JSON or RSS in Opportunities and check your filters."
              : "I can answer local questions about credits, leads, opportunities, Autopilot and the queue.";
    M([...messages, { text, answer }]);
    Q("");
  }
  if (!open)
    return (
      <button aria-label="Ask Bazzly" className="ask primary" onClick={() => O(true)}>
        <MessageCircle />
        Ask Bazzly
      </button>
    );
  return (
    <div className="bot">
      <button
        style={{ float: "right" }}
        onClick={() => O(false)}
        aria-label="Close"
      >
        <X />
      </button>
      <b>Bazzly Assistant</b>
      <small>Helping with {p.name} · local answers</small>
      <br />
      {!messages.length &&
        [
          "How many credits do I have left?",
          "What is in my reply queue right now?",
          "How does Autopilot pick which posts to reply to?",
          "Why am I not getting more opportunities?",
        ].map((x) => (
          <button className="outline" key={x} onClick={() => ask(x)}>
            {x}
          </button>
        ))}
      {messages.map((m, i) => (
        <article key={i}>
          <b>{m.text}</b>
          <br />
          {m.answer}
        </article>
      ))}
      <form
        className="addRow"
        onSubmit={(e) => {
          e.preventDefault();
          ask(q);
        }}
      >
        <input
          value={q}
          onChange={(e) => Q(e.target.value)}
          placeholder="Ask a question"
        />
        <button disabled={!q.trim()}>Send</button>
      </form>
    </div>
  );
}
const accountTabs = {general:"General",billing:"Billing",team:"Team","api-keys":"API & MCP"};
const notificationRows = [
  ["Daily Opportunities","New relevant Reddit posts"],
  ["Daily Leads","New relevant leads"],
  ["Daily Brand Signals","New mentions of your brand and competitors"],
  ["Weekly Autopilot Summary","What Autopilot posted last week, when Autopilot is on"],
  ["Comment Published","Each time one of your comments goes live on Reddit"],
  ["Milestones","When a comment reaches Google's first page or becomes the top answer in its thread"],
];
const mcpAddress="https://api.bazzly.ai/mcp/connect";
function readAccountTab(){
  return accountTabs[new URLSearchParams(location.search).get("tab")]||"General";
}
export function Account({ p, update }) {
  const [tab,setTab]=useState(readAccountTab), [profile,P]=useState(p.profile||{}),
    [saved,S]=useState(false),[copied,copy]=useState(""),[email,E]=useState(""),[role,R]=useState("Member");
  useEffect(()=>{
    const back=()=>setTab(readAccountTab());
    window.addEventListener("popstate",back);
    return ()=>window.removeEventListener("popstate",back);
  },[]);
  const team=p.inviteDrafts||[], address=email.trim().toLowerCase();
  const duplicate=team.some(t=>t.email===address);
  function select(id){
    if(tab===accountTabs[id])return;
    history.pushState(null,"",location.pathname+(id==="general"?"":"?tab="+id));
    setTab(accountTabs[id]);copy("");
  }
  function change(key,value){P({...profile,[key]:value});S(false)}
  return <div className="accountPane">
    <div className="segments" role="tablist" aria-label="Account settings">
      {Object.entries(accountTabs).map(([id,label])=>
        <button role="tab" key={id} aria-selected={tab===label} className={tab===label?"chosen":""} onClick={()=>select(id)}>{label}</button>)}
    </div>
    {tab==="General"&&<>
      <article><h3>Profile Information</h3><small>How you appear to your team.</small>
      <div className="profileLine"><b>{(profile.name?.trim()||"Local workspace").slice(0,1).toUpperCase()}</b>{profile.name||"Local workspace"}</div>
      <label>Name<input value={profile.name||""} onChange={e=>change("name",e.target.value)}/></label></article>
      <article><h3>Email Notifications</h3><small>Saved locally. No emails are sent.</small>
      {notificationRows.map(([name,description])=><label className="notifyRow" key={name}>
        <span>{name}<small>{description}</small></span>
        <input type="checkbox" role="switch" aria-label={name} checked={profile[name]??name!=="Comment Published"} onChange={e=>change(name,e.target.checked)}/>
      </label>)}
      <button className="dark" onClick={()=>{if(update({profile})!==false)S(true)}}>{saved?"Saved":"Save Settings"}</button></article>
    </>}
    {tab==="Billing"&&<article><h3>Billing Information</h3><small>Your current subscription details and usage.</small>
      <div className="notifyRow"><span>Current Plan</span><b>Local workspace</b></div>
      <p>This local workspace has no subscription or payment method.</p>
      <small>Drafts and estimates never deduct Bazzly credits.</small></article>}
    {tab==="Team"&&<>
      <article><h3>Invite a Teammate</h3><small>Prepare an invitation locally. No email is sent and no access is granted.</small>
      <form className="bar" onSubmit={e=>{e.preventDefault();if(!address||duplicate)return;update({inviteDrafts:[...team,{email:address,role}]});E("");R("Member")}}>
        <input type="email" required aria-label="Teammate email" placeholder="name@example.com" value={email} onChange={e=>E(e.target.value)}/>
        <select aria-label="Teammate role" value={role} onChange={e=>R(e.target.value)}><option>Member</option><option>Admin</option></select>
        <button className="dark" disabled={!address||duplicate}>Save invite draft</button>
      </form>{duplicate&&<small role="alert">An invitation draft already exists for this address.</small>}</article>
      <article><h3>Team</h3><div className="notifyRow">{p.profile?.name||"Local workspace"}<b>Owner</b></div>
      {!team.length&&<small>No teammates yet.</small>}
      {team.map(t=><div className="notifyRow" key={t.email}><span>{t.email}<small>{t.role} · Unsent draft</small></span>
        <button onClick={()=>update({inviteDrafts:team.filter(x=>x!==t)})}>Discard draft</button></div>)}</article>
    </>}
    {tab==="API & MCP"&&<>
      <article><h3>Connect your AI</h3><small>Paste this address into your AI app and sign in to Bazzly. This connects to the hosted service.</small>
      <div className="bar"><input aria-label="Bazzly MCP address" readOnly value={mcpAddress}/>
      <button className="dark" onClick={async()=>{try{await navigator.clipboard.writeText(mcpAddress);copy("Copied")}catch{copy("Select and copy the address manually")}}}>{copied||"Copy"}</button></div>
      <details><summary>Where do I paste this?</summary><p>Open your AI app’s connector settings, add a remote MCP server and paste the address into the server URL field. Review permissions before signing in.</p></details></article>
      <article><h3>Connected apps</h3><small>Apps connected to this local project.</small><p>Nothing connected yet.</p></article>
      <article><details><summary>For developers: API keys</summary><p>The optional Bazzly monitor reads a separately configured server-side key. The browser cannot reveal or create hosted credentials.</p>
      <a download="project.json" href={"data:application/json;charset=utf-8,"+encodeURIComponent(JSON.stringify({...p,monitorKey:undefined,received:undefined,inviteDrafts:undefined}))}>Export JSON</a></details></article>
    </>}
  </div>
}
export function Help() {
  const answers=[
    ["How many opportunities and leads per day should I expect to get?","Volume varies with new Reddit discussions, the communities you monitor and the minimum fit score. Check the last scan time before widening your filters."],
    ["How does Autopilot work?","Choose the target and relevance score. Autopilot prepares local drafts for qualifying new threads. Open the Queue to review them."],
    ["Should I use Autopilot or post manually?","Use manual drafting for individual threads. Use Autopilot to prepare a batch of suggestions. You decide what to publish."],
    ["How do I comment on or upvote a specific Reddit post or comment?","Open Custom Task and paste the Reddit link. You can draft a reply or estimate an order. This workspace does not buy or deliver engagement."],
    ["What are credits?","Bazzly uses credits for hosted actions. Local drafting uses Ollama and the totals in Custom Task are estimates."],
    ["What happens when I run out of credits?","Your local projects and drafts remain available. Hosted actions depend on your Bazzly account balance."],
    ["How do I invite team members?","Open Account Settings and choose Team. Save an invitation draft to record a role and email address locally. No invitation is sent."],
    ["Can I use Bazzly through an API or MCP?","The API & MCP panel has the hosted connector address. The optional read-only monitoring integration uses a server-side token."],
    ["Is the browser extension safe to use?","Review the publisher and requested permissions before installing an extension. The local dashboard needs no extension."],
    ["On which browsers can I use the extension?","Check Bazzly’s Help Center for its current browser support. This local project runs directly in your browser."]
  ];
  const [selected,set]=useState(-1);
  return <section className="faqPanel">
    <iframe title="Bazzly Demo" loading="lazy" src="https://www.youtube.com/embed/yrZYlf1WX4g"/>
    <article><a className="dark" style={{float:"right"}} href="/dashboard/account-settings?tab=api-keys">Connect</a><h3>Connect your AI</h3><small>Find the hosted MCP connector address in Account Settings.</small></article>
    <article>{answers.map(([question,answer],i)=><div key={question}>
      <button aria-expanded={selected===i} aria-controls={"faq"+i} onClick={()=>set(selected===i?-1:i)}>{question}<span>{selected===i?"−":"+"}</span></button>
      <p id={"faq"+i} hidden={selected!==i}>{answer}</p>
    </div>)}</article>
    <article><h3>Looking for something else?</h3><a href="https://www.bazzly.ai/help" target="_blank" rel="noreferrer">Open the Help Center ↗</a></article>
    <article><h3>Need More Help?</h3><div className="bar"><a href="https://x.com/FilipPanoski" target="_blank" rel="noreferrer">Reach out on X</a><a href="mailto:support@bazzly.ai">Email Support</a><a href="mailto:support@bazzly.ai?subject=Feature%20request">Request a feature</a></div></article>
  </section>;
}
import { communities } from "./discovery";
export function DiscoveryList({p,update,field}) {
  const queries=field==="terms", blocked=field==="exclude", limit=queries?15:blocked?Infinity:10;
  const [input,setInput]=useState(""),[more,expand]=useState(false),[cursor,move]=useState(0),[error,warn]=useState("");
  const clean=s=>queries?s.trim():s.trim().replace(/^r\//i,"");
  const entries=(p[field]||"").split(",").map(clean).filter(Boolean);
  const key=s=>s.toLowerCase();
  const label=queries?"Add a search query":blocked?"Search subreddits to exclude":"Search subreddits to monitor";
  const term=clean(input);
  const choices=queries||!term?[]:[...new Map([term,...Object.keys(communities)].filter(x=>key(x).includes(key(term))&&!entries.some(y=>key(x)===key(y))).map(x=>[key(x),x])).values()].slice(0,6);
  function commit(next){
    update({[field]:next.join(", ")});
    setInput("");move(0);warn("");
  }
  function add(value){
    const v=clean(value);
    if(!v || v.includes(",") || (!queries&&!/^[a-z0-9_]{2,21}$/i.test(v))) return warn(queries?"Enter one search query.":"Use 2–21 letters, numbers or underscores.");
    if(entries.some(x=>key(x)===key(v))) return warn("Already in this list.");
    if(entries.length<limit)commit([...entries,v]);
  }
  return <section className="discoveryList">
    <h3>{queries?"Top-ranking Reddit posts on Google":blocked?"Excluded Subreddits":"Real-time monitoring in Reddit communities"}</h3>
    <small>{queries?"Google searches associated with imported ranking data.":blocked?"Exclude these communities from new matches and Autopilot.":"Monitor up to ten communities. Counts reflect imported posts."}</small>
    <div className={queries?"queryRows":"communityRows"}>
    {entries.slice(0,queries&&!more?5:undefined).map((item,i)=>{
      const count=p.posts.filter(x=>key((queries?x.query:x.sub)||"")===key(item)).length;
      return <div key={i+item}><button type="button" aria-label={"Remove "+item} onClick={()=>commit(entries.filter((_,j)=>i!==j))}><X/></button>
      <span>{queries?item:"r/"+item}</span>{!queries&&communities[item]&&<small>· {communities[item]}</small>}
      {!blocked&&<small>{count} {count===1?"post":"posts"}</small>}</div>})}
    </div>
    {queries&&entries.length>5&&<button onClick={()=>expand(!more)}>{more?"Show less":"Show "+(entries.length-5)+" more"}</button>}
    <div className="entryLine"><input aria-label={label} role={queries?"textbox":"combobox"} aria-expanded={queries?undefined:!!choices.length} disabled={entries.length>=limit} placeholder={label+(queries?" (e.g. best scheduling software reddit)":" (e.g. SaaS)")} value={input}
    onChange={e=>{setInput(e.target.value);move(0);warn("")}}
    onKeyDown={e=>{
      if(e.key==="Escape"){setInput("");warn("");move(0)}
      if(e.key==="Enter"){e.preventDefault();add(choices[cursor]||term)}
      if(choices.length&&["ArrowDown","ArrowUp"].includes(e.key)){e.preventDefault();move((cursor+(e.key==="ArrowDown"?1:-1)+choices.length)%choices.length)}
    }}/>{input&&<button onClick={()=>add(term)}>Add</button>}</div>
    {!!choices.length&&<div role="listbox">{choices.map((v,i)=><button role="option" aria-selected={i===cursor} key={v} onClick={()=>add(v)}>r/{v}</button>)}</div>}
    {error&&<small role="alert">{error}</small>}
  </section>
}
