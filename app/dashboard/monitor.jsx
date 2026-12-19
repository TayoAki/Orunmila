"use client";
import { useState, useEffect, useRef } from "react";
import { Radio, Settings2, Sparkles } from "lucide-react";
import { classes } from "./panels";
export async function call(path, body) {
  const r = await fetch("/api/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-local": "1" },
    body: JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok) throw Error(data.error || "Request failed");
  return data;
}
export const identity = (x) =>
  x.url?.match(/comments\/([a-z0-9]+)/i)?.[1] || x.url || x.title;
export function renderDM(p,lead) {
  const values={
    name:lead.user.trim(),
    post_problem_summary:lead.notes || "looking for a solution",
    product_benefit:p.Benefits || (p.description||"").replace(/[.]$/, ""),
    product_url:p.url || ""
  };
  return (p.template||"").replace(/\{(name|post_problem_summary|product_benefit|product_url)\}/g,(_,key)=>values[key]);
}
export function settings(p) {
  const {
    url,
    subs,
    terms,
    competitors,
    minimum,
    exclude,
    excludedTypes,
    auto,
    threshold,
    target,
    instructions,
    description,
    name,
    audience,
    Benefits,
    provider = "Arctic Shift",
    minutes = 15,
  } = p;
  return {
    url,
    subs,
    terms,
    competitors,
    minimum,
    exclude,
    excludedTypes,
    auto,
    threshold,
    target,
    instructions,
    description,
    name,
    audience,
    Benefits,
    provider,
    minutes,
    classes,
  };
}
export function useMonitor(p, apply) {
  const [status, S] = useState({}),
    [checking, C] = useState(0);
  const enabled = p?.monitorKey,
    config = JSON.stringify(settings(p || {}));
  const ref = useRef(null);
  ref.current = { p, apply };
  useEffect(() => {
    if (!enabled) {
      S({});
      return;
    }
    let done = false,
      timer;
    async function receive(action) {
      try {
        const data = await call("monitor", {
          action,
          key: enabled,
          config:
            action === "configure"
              ? {
                  ...JSON.parse(config),
                  seen: ref.current.p.posts.map(identity),
                }
              : undefined,
        });
        if (done) return;
        if (!data.active) {
          timer = setTimeout(() => receive("configure"), 1500);
          return;
        }
        const { events, ...meta } = data;
        S(meta);
        ref.current.apply((current) => {
          if (current.monitorKey !== enabled) return;
          let seen = new Set(current.posts.map(identity)),
            received = new Set(current.received || []);
          const leads = [],
            rows = [],
            tasks = [];
          for (let event of events) {
            const x = event.task || event.row || event.lead;
            if (received.has(x.id)) continue;
            received.add(x.id);
            if (
              event.lead &&
              ![...leads, ...current.leads].some(
                (y) => y.user.toLowerCase() === x.user.toLowerCase(),
              )
            )
            {
              leads.push(x);
              const source="dm:"+x.user.trim().toLowerCase();
              if(current.autoDM && (x.dm?.trim() || current.template?.trim()) &&
                 ![...tasks,...current.tasks].some(t=>t.source===source)){
                const text=x.dm?.trim() || renderDM(current,x);
                if(text.trim()) tasks.push({id:crypto.randomUUID(),source,title:x.user,type:"DMs",status:"Draft",text});
              }
            }
            if (event.row && !seen.has(identity(x))) {
              seen.add(identity(x));
              rows.push(x);
            }
            if (
              event.task &&
              current.auto &&
              ![...tasks, ...current.tasks].some(
                (y) => y.source === x.source || (x.url && y.url === x.url),
              ) &&
              ![...rows, ...current.posts].some(
                (y) => y.id === x.source && y.skipped,
              )
            )
              tasks.push(x);
          }
          if (
            !rows.length &&
            !leads.length &&
            !tasks.length &&
            current.lastEvent === events.at(-1)?.row?.id &&
            current.lastHistory === data.history.at(-1)?.at
          )
            return;
          const logs = data.history
            .filter((x) => x.at > (current.lastHistory || 0))
            .map((x) => new Date(x.at).toLocaleString() + " · " + x.message)
            .reverse();
          if (!rows.length && !leads.length && !tasks.length && !logs.length)
            return;
          return {
            posts: [...rows, ...current.posts],
            leads: [...leads, ...current.leads],
            tasks: [...tasks, ...current.tasks],
            log: [...logs, ...current.log].slice(0, 250),
            received: [...received].slice(-700),
            lastEvent: events.at(-1)?.row?.id,
            lastHistory: data.history.at(-1)?.at ?? current.lastHistory,
          };
        });
      } catch (e) {
        if (!done) S({ error: e.message });
      }
      if (!done) timer = setTimeout(() => receive("poll"), 2000);
    }
    receive("configure");
    return () => {
      done = true;
      clearTimeout(timer);
    };
  }, [enabled, config]);
  async function action(type) {
    C(1);
    try {
      let result = await call("monitor", { key: enabled, action: type });
      if (type === "stop")
        ref.current.apply((c) =>
          c.monitorKey === enabled ? { monitorKey: null } : undefined,
        );
      else S(result);
    } catch (e) {
      S({ error: e.message });
    } finally {
      C(0);
    }
  }
  return { status, action, checking };
}
const date = (t) => (t ? new Date(t).toLocaleString() : "—");
export function Monitor({ p, update, monitor }) {
  const { status: s, action, checking } = monitor;
  const enabled = !!p.monitorKey;
  const [expanded, E] = useState(false);
  return (
    <section className="watch">
      <div className="bar">
        <Radio color={enabled ? "#059669" : "#71717a"} />
        <b>Reddit monitoring</b>
        <small>
          {enabled
            ? s.running
              ? "Checking…"
              : s.generating
                ? "Drafting locally…"
                : s.error
                  ? "Check failed"
                  : "Watching"
            : "Off"}
        </small>
        <button
          className="outline"
          onClick={() => E(!expanded)}
          aria-expanded={expanded}
        >
          {expanded ? "Close monitor" : "Monitor settings"}
        </button>
      </div>
      {(expanded || enabled) && (
        <div>
          <div className="bar">
            <select
              aria-label="Monitoring source"
              disabled={enabled}
              value={p.provider || "Arctic Shift"}
              onChange={(e) => update({ provider: e.target.value })}
            >
              <option value="Arctic Shift">Arctic Shift · delayed</option>
              <option value="Reddit">Reddit · OAuth</option>
              <option value="Bazzly">Bazzly · read-only</option>
            </select>
            <select
              aria-label="Check frequency"
              value={p.minutes || 15}
              onChange={(e) => update({ minutes: +e.target.value })}
            >
              {[5, 15, 30, 60].map((n) => (
                <option value={n} key={n}>
                  Every {n} minutes
                </option>
              ))}
            </select>
            {enabled ? (
              <>
                <button
                  disabled={
                    !!checking || s.running || Date.now() - s.last < 30000
                  }
                  onClick={() => action("check")}
                >
                  Check now
                </button>
                <button
                  disabled={!!checking}
                  className="dark"
                  onClick={() => action("stop")}
                >
                  Stop monitoring
                </button>
              </>
            ) : (
              <button
                className="dark"
                onClick={() => update({ monitorKey: crypto.randomUUID() })}
              >
                Start monitoring
              </button>
            )}
          </div>
          {p.provider === "Bazzly" ? (
            <small>
              Reads only the configured project’s matches. Requires a local read
              key.
            </small>
          ) : (
            <small>
              Public community names are sent to {p.provider || "Arctic Shift"}.
              Up to 10 communities ·{" "}
              {p.subs || "Set subreddits in Project Settings"}
            </small>
          )}
          <small>
            {enabled
              ? "Last check " +
                date(s.last) +
                " · " +
                (s.checked ?? 0) +
                " posts checked · Newest source post " +
                date(s.newest)
              : "Runs on this Mac while the server stays on. Pauses after 24 hours without a connected tab."}
          </small>
          {enabled && (
            <small>
              Next check {date(s.next)} · {s.pending || 0} awaiting local
              drafting
            </small>
          )}
          {enabled && s.profile && (
            <details>
              <summary>Review matching Bazzly settings</summary>
              <small>
                Fit score {s.profile.minimum}% · Autopilot threshold{" "}
                {s.profile.threshold}% · {s.profile.subs}
              </small>
              <button
                className="outline"
                onClick={() => {
                  if (
                    window.confirm(
                      "Replace local product details, filters, DM template and draft settings with this Bazzly profile? Your local queue and Autopilot switch will stay unchanged.",
                    )
                  )
                    update(s.profile);
                }}
              >
                Import settings locally
              </button>
            </details>
          )}
          {s.error && <div role="alert">{s.error}</div>}
        </div>
      )}
    </section>
  );
}
export function ReplyEditor({p,update,item,patch,busy,draft,queue}){
  const editor=useRef(null);
  useEffect(()=>{editor.current.scrollIntoView({block:"center",behavior:"instant"})},[]);
  return <div className="replyEditor" ref={editor}>
    <textarea autoFocus aria-label="Your comment" placeholder="Write your reply here... Avoid links or blatant self promotion to avoid ban." value={item.reply||""} onChange={e=>patch({reply:e.target.value})}/>
    <div className="bar">
      <button className="dark" disabled={busy} onClick={draft}><Sparkles/>{busy?"Drafting…":"Draft reply"}</button>
      <Instructions p={p} update={update}/>
      {item.prior!==undefined&&<button onClick={()=>patch({reply:item.prior,prior:undefined})}>Undo draft</button>}
      <button className="outline" disabled={busy||!item.reply?.trim()} onClick={queue} title="Save as a local draft. No message will be posted.">Add to queue</button>
    </div>
  </div>
}
export function Instructions({ p, update }) {
  const anchor=useRef(null);

  const [open, O] = useState(false),
    [v, V] = useState("");
  useEffect(()=>{
    if(!open)return;
    const position=()=>{
      const button=anchor.current.querySelector("button").getBoundingClientRect();
      const pop=anchor.current.querySelector(".instructions");
      if(!pop)return;
      pop.style.left=Math.max(8,Math.min(innerWidth-pop.offsetWidth-8,button.right-pop.offsetWidth))+"px";
      const top=button.top-pop.offsetHeight-6;
      pop.style.top=Math.max(8,Math.min(innerHeight-pop.offsetHeight-8,top>=8?top:button.bottom+6))+"px";
    };
    position();
    window.addEventListener("resize",position);
    window.addEventListener("scroll",position,true);
    const outside=e=>{if(!anchor.current?.contains(e.target))O(false)};
    document.addEventListener("pointerdown",outside);
    document.addEventListener("focusin",outside);
    return ()=>{window.removeEventListener("resize",position);window.removeEventListener("scroll",position,true);document.removeEventListener("pointerdown",outside);document.removeEventListener("focusin",outside)};
  },[open]);
  return (
    <div className="instructionAnchor" ref={anchor}>
      <button aria-expanded={open}
        aria-label="AI reply instructions"
        onClick={() => {
          V(p.instructions || "");
          O(!open);
        }}
      >
        <Settings2 />
      </button>
      {open && (
        <div
          className="instructions"
          role="dialog"
          onKeyDown={(e) => {
            if (e.key === "Escape") {O(false);anchor.current.querySelector("button").focus()}
          }}
        >
          <h3>AI Reply Instructions</h3>
          <small>
            Guide how the AI generates replies. Changes apply to the next draft.
          </small>
          <textarea
            autoFocus
            placeholder={`e.g. "Always mention our privacy-first policy", or "Refer to our product as 'ProductName' (one word) instead of 'Product Name'"`}
            maxLength={1500}
            value={v}
            onChange={(e) => V(e.target.value)}
          />
          <div className="instructionFooter"><small>{v.length} / 1,500</small>

          <button
            className="dark"
            onClick={() => {
              update({ instructions: v });
              anchor.current.querySelector("button").focus();
              O(false);
            }}
          >
            Save
          </button></div>
        </div>
      )}
    </div>
  );
}
