"use client";
import TemplateEditor from "./TemplateEditor";
import {useLiveSignals} from "./liveSignals";
import {eligible, mentioned} from "../api/bazzly.mjs";
import {
  identity,
  renderDM,
  useMonitor,
  Monitor,
  Instructions, ReplyEditor,
  settings,
  call,
} from "./monitor";
import {
  Overview,
  Signals,
  Tasks,
  Account,
  Help,
  Assistant,
  Filters, DiscoveryList,
  classes,
} from "./panels";
import {
  Studying,
  discover,
  ProductReview,
  Channels,
  Referral,
} from "./discovery";
import { useEffect, useState, useRef } from "react";
import {
  Send, FileText, ArrowBigUp,
  ScanSearch,
  Inbox,
  Bot,
  MessageSquarePlus,
  Radio,
  Users,
  Settings2,
  LayoutDashboard,
  Zap,
  Menu,
  Link as LinkIcon,
  Sparkles,
  MessageSquare,
  ChevronDown,
  Plus,
  HelpCircle,
} from "lucide-react";
import "./studio.css";
const tabs = [
  "Overview",
  "Custom Task",
  "Queue",
  "Opportunities",
  "Brand Signals",
  "Leads",
  "Autopilot",
  "Project Settings",
  "Help Center",
  "Account Settings",
];
const routes = [
  "overview",
  "custom-task",
  "queue",
  "opportunities",
  "brand-signals",
  "leads",
  "reply-autopilot",
  "projects/edit",
  "help",
  "account-settings",
];
const currentTab = () =>
  tabs[routes.indexOf(location.pathname.slice(11))] || "Overview";
const icons = [
  LayoutDashboard,
  MessageSquarePlus,
  Inbox,
  ScanSearch,
  Radio,
  Users,
  Bot,
  Settings2,
  HelpCircle,
  Settings2,
];
const empty = {
  name: "",
  url: "",
  description: "",
  competitors: "",
  subs: "",
  terms: "",
  audience: "",
  threshold: 85,
  template:
    "Hey! Saw that you're {post_problem_summary}.\nI built a tool that {product_benefit}. Want to try it out?",
  posts: [],
  leads: [],
  tasks: [],
  pace: "Standard",
  log: [],
};
const examples = [
  "How to grow a dev tool organically and get first couple of users?",
  "I answered 10 questions on r/entrepreneur and got 2 leads without using a single link.",
  "How do startup apps gain users without a budget?",
].map((title, i) => ({
  title,
  sub: ["SaaS", "GrowthHacking", "startups"][i],
  body: [
    "Building a dev tool and trying to figure out how people actually get their first users without an ad budget. Still pre-launch, finishing the MVP. What worked for you?",
    "I have been experimenting with Reddit for my business lately. What makes a helpful answer stand out?",
    "We have a tiny team and want to reach the right audience. What tools should we try first?",
  ][i],
  score: 90 - i * 5,
  kind: ["Recent", "Top-Ranked", "Own account"][i],
  sample: true,
  id: String(i),
}));
function Field({ title, value, change, area = false, ...props }) {
  const Tag = area ? "textarea" : "input";
  return (
    <label>
      {title}
      <Tag
        {...props}
        value={value ?? ""}
        onChange={(e) => change(e.target.value)}
      />
    </label>
  );
}
function suggest(p) {
  let words = (p.description.toLowerCase().match(/[a-z]{4,}/g) || []).filter(
    (x) =>
      !"your with from that this have into more about their they what make using best"
        .split(" ")
        .includes(x),
  );
  return {
    ...p,
    terms: p.terms || [...new Set([p.name, ...words])].slice(0, 6).join(", "),
    subs:
      p.subs ||
      (/code|developer|software/i.test(p.description)
        ? "webdev, programming, SaaS"
        : /marketing|reddit|leads/i.test(p.description)
          ? "marketing, GrowthHacking, SaaS"
          : "startups, entrepreneur"),
  };
}
export default function Studio({ fresh }) {
  const [db, set] = useState(null),
    [tab, goTo] = useState("Overview"),
    [modal, M] = useState(false),
    [step, S] = useState(0),
    [draft, D] = useState(empty),
    [msg, N] = useState(""),
    [stage, setStage] = useState(0),
    [busy, B] = useState(false),
    [filter, F] = useState(""),
    [collapsed, collapse] = useState(false),
    [status, statusSet] = useState("All statuses"),
    [undo, remember] = useState(null),
    [editing, editingSet] = useState(null),
    [query, Q] = useState(""),
    [sort, R] = useState("Best Match"),
    [open, O] = useState(""),
    [form, A] = useState({}),
    [menu, U] = useState(false);
  const trigger=useRef(null),sidebar=useRef(null);
  useEffect(()=>{
    if(!menu)return;
    const close=e=>{if(e.key==="Escape"){U(false);trigger.current?.focus()}};
    const desktop=matchMedia("(min-width:768px)");
    const resize=()=>{if(desktop.matches)U(false)};
    desktop.addEventListener("change",resize);
    document.addEventListener("keydown",close);
    sidebar.current?.querySelector("a")?.focus();
    return ()=>{document.removeEventListener("keydown",close);desktop.removeEventListener("change",resize)};
  },[menu]);
  useEffect(() => {
    let data = JSON.parse(
      localStorage.getItem("baz1") || '{"all":[],"index":0}',
    );
    set(data);
    M(fresh || !data.all.length);
    goTo(currentTab());
    if(currentTab()==="Opportunities")F(({top_ranked:"Top-Ranked",recent:"Recent",own_account:"Own account",skipped:"Skipped"})[new URLSearchParams(location.search).get("tab")]||"");
    if(currentTab()==="Project Settings")F({"#leads":"Leads","#opportunities":"Opportunities"}[location.hash]||"Product");
    const back = () => {
      if (JSON.parse(localStorage.getItem("baz1") || "{}").all?.length) {
        go(currentTab(), false);
        if(currentTab()==="Opportunities")F(({top_ranked:"Top-Ranked",recent:"Recent",own_account:"Own account",skipped:"Skipped"})[new URLSearchParams(location.search).get("tab")]||"");
    if(currentTab()==="Project Settings")F({"#leads":"Leads","#opportunities":"Opportunities"}[location.hash]||"Product");
        M(location.pathname.endsWith("/new"));
      }
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);
  useEffect(() => {
    if (undo) {
      const t = setTimeout(() => remember(null), 5000);
      return () => clearTimeout(t);
    }
  }, [undo]);
  useEffect(() => {
    if (modal) window.scrollTo(0, 0);
  }, [step, modal, busy]);
  const latest = useRef(null);
  latest.current = db;
  const index = db?.index;
  const [pending, waitFor] = useState({});
  function apply(fn) {
    const now = latest.current,
      current = now?.all[index];
    if (!current) return;
    const patch = fn(current);
    if (!patch) return;
    save({
      ...now,
      all: now.all.map((x, i) => (i === index ? { ...x, ...patch } : x)),
    });
  }
  const sync=useLiveSignals(db?.all[index],apply);
  const monitor = useMonitor(db?.all[index], apply);
  if (!db) return null;
  let p = db.all[db.index] || empty;
  function save(next) {
    try {
      localStorage.setItem("baz1", JSON.stringify(next));
    } catch {
      N(
        "Browser storage full. Export your project and free space before continuing.",
      );
      return false;
    }
    latest.current = next;
    set(next);
  }
  function update(changes) {
    return save({
      ...db,
      all: db.all.map((x, i) => (i === db.index ? { ...x, ...changes } : x)),
    });
  }
  function go(t, push = true) {
    goTo(t);
    remember(null);
    statusSet("All statuses");
    R("Best Match");
    F("");
    editingSet(null);
    Q("");
    A({});
    O("");
    N("");
    U(false);
    M(false);
    const url = "/dashboard/" + routes[tabs.indexOf(t)];
    if (push && location.pathname !== url) history.pushState(null, "", url);
    window.scrollTo(0, 0);
  }
  function edit(obj, fn, key, title, area = false, props = {}) {
    return (
      <Field
        title={title}
        value={obj[key]}
        area={area}
        change={(v) => fn({ ...obj, [key]: v })}
        {...props}
      />
    );
  }
  const field = (...a) => edit(draft, D, ...a),
    input = (...a) => edit(form, A, ...a),
    pref = (...a) => edit(p, update, ...a);
  async function analyze() {
    let url;
    try {
      url = new URL(
        /^https?:/.test(draft.url) ? draft.url : "https://" + draft.url,
      );
      if (
        !url.hostname.includes(".") ||
        url.protocol !== "https:" ||
        url.username ||
        url.password
      )
        throw Error();
    } catch {
      document.querySelector(".url input")?.focus();
      return N("Please enter a valid URL");
    }
    setStage(0);
    B(true);
    N("");
    try {
      let res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "x-local": "1" },
        body: JSON.stringify({ url: url.href }),
      });
      if (!res.ok) throw Error();
      const meta = await res.json();
      setStage(1);
      const product = { ...empty, url: url.href, ...meta };
      await new Promise((r) => setTimeout(r, 240));
      setStage(2);
      const enriched = discover(product);
      await new Promise((r) => setTimeout(r, 240));
      setStage(3);
      const ready = suggest(enriched);
      await new Promise((r) => setTimeout(r, 240));
      setStage(4);
      D(ready);
      await new Promise((r) => setTimeout(r, 240));
    } catch {
      D({
        ...empty,
        url: url.href,
        name: url.hostname.replace(/^www\./, "").split(".")[0],
      });
      N("Could not read that site. Enter product details manually.");
    } finally {
      S(1);
      B(false);
    }
  }
  function create(product = draft) {
    save({ all: [...db.all, product], index: db.all.length });
    go("Opportunities");
    S(0);
    D(empty);
  }
  function choices(names) {
    return (
      <div className="bar">
        {names.map((name, i) => (
          <button
            key={name}
            className={(filter || names[0]) === name ? "chosen" : ""}
            onClick={() => F(name)}
          >
            {name}
          </button>
        ))}
      </div>
    );
  }
  function combo(values, value, fn) {
    return (
      <select value={value} onChange={(e) => fn(e.target.value)}>
        {values.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    );
  }
  const composeDM=lead=>renderDM(p,lead);
  function queue(title, text, type, url = "", source = "") {
    if (!text?.trim()) return N("Enter a message first.");
    if(source && p.tasks.some(t=>t.source===source && t.status!=="Cancelled")) {
      go("Queue"); N("A draft already exists. Edit it in the queue.");return;
    }
    update({
      tasks: [
        {
          title,
          text,
          type,
          url,
          id: crypto.randomUUID(),
          status: "Draft",
          source,
        },
        ...p.tasks,
      ],
    });
    go("Queue");
  }
  function post(x, patch) {
    update({
      posts: p.posts.map((y) => (y.id === x.id ? { ...x, ...patch } : y)),
    });
  }
  async function draftAI(x, mode) {
    const dm = mode === "dm",
      automated = mode === "auto",
      key = index + ":" + x.id;
    if (pending[key]) return;
    waitFor((prev) => ({ ...prev, [key]: true }));
    N("");
    const col = dm ? "leads" : x.signal ? "signals" : "posts",
      field = dm ? "dm" : "reply";
    try {
      const { text } = await call("draft", {
        project: settings(automated ? latest.current.all[index] : p),
        thread: dm
          ? { title: "Respond to this prospect’s problem", body: x.notes }
          : { title: x.title, sub: x.sub, body: x.body },
        mode,
        previous: x[field],
      });
      apply((current) => {
        const found = current[col].find((y) => y.id === x.id);
        if (!found || found.skipped) return;
        if (automated) {
          if (
            !eligible(current,found) ||
            current.tasks.some(t=>t.source===x.id)
          )
            return;
          return {
            tasks: [
              {
                id: crypto.randomUUID(),
                source: x.id,
                title: x.title,
                type: "Comments",
                text,
                status: "Draft",
                url: x.url,
                ai: true,
              },
              ...current.tasks,
            ],
            log: ["Draft ready · " + x.title, ...current.log],
          };
        }
        if (found[field] !== x[field]) {
          N("Kept your manual edits. Generate again to replace them.");
          return;
        }
        return {
          [col]: current[col].map((y) =>
            y.id === x.id
              ? {
                  ...y,
                  [field]: text,
                  prior: y[field] ?? (dm ? composeDM(y) : ""),
                }
              : y,
          ),
        };
      });
    } catch (e) {
      if (automated)
        apply((current) => ({
          log: [
            "Draft failed · " + x.title + " · " + e.message,
            ...current.log,
          ],
        }));
      N(e.message);
    } finally {
      waitFor((prev) => ({ ...prev, [key]: false }));
    }
  }
  async function generateBatch(items) {
    for (const row of items) {
      const current=latest.current?.all[index];
      if (!current?.auto) break;
      const found=current.posts.find(y=>y.id===row.id) || row;
      if (!eligible(current,found) || current.tasks.some(t=>t.source===row.id)) continue;
      await draftAI(row, "auto");
    }
  }
  function addPost() {
    if (!form.title?.trim()) return N("Enter a thread title.");
    importPosts([form]);
  }
  async function fileImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    try {
      if (file.size > 3000000) throw Error();
      const raw = await file.text();
      let rows = [];
      if (raw.trim().startsWith("<")) {
        const doc = new DOMParser().parseFromString(raw, "application/xml");
        rows = [...doc.querySelectorAll("entry,item")].map((node) => {
          let link = node.querySelector("link");
          return {
            date: node.querySelector("published,updated,pubDate")?.textContent,
            author: node.querySelector("author name")?.textContent,
            title: node.querySelector("title")?.textContent,
            body: (
              node.querySelector("content, description")?.textContent || ""
            ).replace(/<[^>]*>/g, " "),
            url: link?.getAttribute("href") || link?.textContent,
            sub: node.querySelector("category")?.getAttribute("term"),
          };
        });
      } else {
        let data = JSON.parse(raw);
        rows = Array.isArray(data)
          ? data
          : data.data.children.map(({ data: d }) => ({
              title: d.title,
              date: d.created_utc * 1000,
              author: d.author,
              ups: d.ups,
              comments: d.num_comments,
              body: d.selftext,
              sub: d.subreddit,
              url: "https://www.reddit.com" + d.permalink,
            }));
      }
      importPosts(rows);
    } catch {
      N("Choose a valid JSON or RSS file up to 3 MB.");
    }
  }
  function importPosts(rows) {
    let seen = new Set(p.posts.map(identity));
    let incoming = rows
      .filter((x) => {
        if (!x?.title?.trim() || seen.has(identity(x))) return false;
        seen.add(identity(x));
        return true;
      })
      .slice(0, 100)
      .map((row) => {
        let form = {
          created:
            new Date(row.date || row.created || Date.now()).getTime() ||
            Date.now(),
          classification: classes.includes(row.classification)
            ? row.classification
            : classes[0],
          rank: Number(row.rank) || 0,
          sentiment: ["Positive", "Neutral", "Negative"].includes(row.sentiment)
            ? row.sentiment
            : undefined,
          author: String(row.author || ""),
          traffic: Number(row.traffic) || 0,
          ups: Number(row.ups) || 0,
          comments: Number(row.comments) || 0,
          title: String(row.title).slice(0, 500),
          body: String(row.body || ""),
          sub: String(row.sub || "Reddit"),
          url: String(row.url || ""),
          kind: ["Top-Ranked", "Own account"].includes(row.kind)
            ? row.kind
            : "Recent",
        };
        let words = [p.name, ...p.terms.split(","), ...p.competitors.split(",")]
          .map((w) => w.trim().toLowerCase())
          .filter(Boolean);
        let hits = [...new Set(words)].filter((w) =>
          (form.title + " " + form.body).toLowerCase().includes(w),
        );
        let x = {
          ...form,
          id: crypto.randomUUID(),
          score: Number.isFinite(row.score)
            ? Math.max(0, Math.min(100, row.score))
            : Math.min(100, 50 + 20 * hits.length),
          kind: form.kind || "Recent",
          reason: hits.join(", ") || "No keywords found",
        };
        return x;
      });
    const blocked = (p.exclude || "")
      .toLowerCase()
      .split(",")
      .map((x) => x.trim().replace(/^r\//, ""))
      .filter(Boolean);
    incoming = incoming.filter(
      (x) =>
        !blocked.includes(x.sub.toLowerCase().replace(/^r\//, "")) &&
        !p.excludedTypes?.includes(x.classification) &&
        x.score >= Number(p.minimum || 0),
    );
    if (!incoming.length) return N("No new threads found.");
    const tasks = incoming.filter(x=>eligible(p,x));
    update({ posts: [...incoming, ...p.posts] });
    void generateBatch(tasks);
    go("Opportunities");
  }
  let posts = p.posts.filter((x) => !x.skipped),
    active = filter || "All Posts";
  function ageLabel(t){
    const days=Math.max(0,Math.floor((Date.now()-t)/86400000));
    const [n,u]=days>=365?[Math.floor(days/365),"year"]:days>=30?[Math.floor(days/30),"month"]:[days,"day"];
    return days?(days>=365?"over ":"")+n+" "+u+(n===1?"":"s")+" ago":"today";
  }
  const stale = posts.filter(
    (x) => x.created && x.created < Date.now() - 604800000,
  );
  function skip(rows) {
    const ids = rows.map((x) => x.id);
    update({
      posts: p.posts.map((x) =>
        ids.includes(x.id) ? { ...x, skipped: true } : x,
      ),
    });
    remember({ ids });
  }
  function restore() {
    if (undo.ids)
      update({
        posts: p.posts.map((x) =>
          undo.ids.includes(x.id) ? { ...x, skipped: false } : x,
        ),
      });
    else
      update({
        tasks: p.tasks.map((x) =>
          x.id === undo.id ? { ...x, status: undo.status } : x,
        ),
      });
    remember(null);
  }
  const title = modal ? "Add New Project" : tab;
  const groups={"All statuses":null,Queued:["Draft","Reviewed","Queued"],"Posted or sent":["Posted","Sent"],Removed:["Removed"],"Cancelled or failed":["Cancelled","Failed"],Draft:["Draft"],Reviewed:["Reviewed"],Cancelled:["Cancelled"]};
  const matches=(key,x)=>!groups[key] || groups[key].includes(x.status);
  const subset=p.tasks.filter(x=>(!filter||filter==="All activity"||filter===x.type)&&(editing===x.id||[x.title,x.text,x.url].join(" ").toLowerCase().includes(query.trim().toLowerCase())));
  const visible=subset.filter(x=>matches(status,x));
  const Icon = icons[tabs.indexOf(tab)];
  return (
    <div
      className={
        db.all.length
          ? collapsed
            ? "studio folded"
            : "studio"
          : "studio firstProject"
      }
    >
      <button ref={trigger} aria-label="Open menu" aria-expanded={menu} className="burger" onClick={() => U(!menu)}>
        <Menu />
      </button>
      {menu&&<button className="menuShade" aria-label="Close menu" onClick={()=>{U(false);trigger.current?.focus()}}/>}
      <aside ref={sidebar} className={menu ? "visible" : ""}>
        <a href="/">
          <img width="96" src="/logo.svg" alt="Bazzly" />
        </a>
        {db.all.length > 0 && (
          <>
            <button
              aria-label="Toggle Sidebar"
              className="fold"
              onClick={() => collapse(!collapsed)}
            >
              ☰
            </button>
            <select
              aria-label="Choose project"
              value={db.index}
              onChange={(e) => {
                if (e.target.value === "new") {
                  D(empty);
                  S(0);
                  N("");
                  M(true);
                  history.pushState(null, "", "/dashboard/onboarding/new");
                  U(false);
                } else {
                  save({ ...db, index: +e.target.value });
                  go("Overview");
                }
              }}
            >
              {db.all.map((x, i) => (
                <option value={i} key={i}>
                  {x.name}
                </option>
              ))}
              <option value="new">＋ Add New Project</option>
            </select>
            <button
              aria-label="Autopilot"
              className="primary"
              onClick={() => go("Autopilot")}
            >
              <Zap /> {p.auto ? "Manage" : "Enable"} Autopilot <Settings2 />
            </button>
            {tabs.map((t, i) => {
              if (i === 6 || i === 9) return null;
              const I = icons[i];
              return (
                <div key={t}>
                  {[3, 5, 7].includes(i) && (
                    <small>
                      {
                        {
                          3: "Commenting",
                          5: "Lead Generation",
                          7: "Support & Other",
                        }[i]
                      }
                    </small>
                  )}
                  <button
                    className={!modal && t === tab ? "active" : ""}
                    onClick={() => go(t)}
                  >
                    <I />
                    {t}
                  </button>
                </div>
              );
            })}
          </>
        )}
        <div className="foot">
          <small>Local workspace · No billing</small>
          <button aria-label="Account Settings" onClick={() => go("Account Settings")}>
            <Settings2 />
            {p.profile?.name || "Account Settings"}
          </button>
        </div>{" "}
      </aside>
      {modal ? (
        <main className="welcome">
          {busy ? (
            <Studying url={draft.url} stage={stage} />
          ) : (
            <form
              className={step ? "wizard w" + step : ""}
              onSubmit={(e) => {
                e.preventDefault();
                if (!step) return analyze();
                if (step === 1) {
                  D({
                    ...suggest(draft),
                    ...(draft.terms
                      ? { terms: draft.terms, subs: draft.subs }
                      : {}),
                  });
                  N("");
                  S(2);
                } else if (step === 2 && !db.all.length) S(3);
                else create();
              }}
            >
              {step === 0 ? (
                <>
                  {!db.all.length && (
                    <img className="identity" src="/logo.svg" alt="Bazzly" />
                  )}
                  <h1>
                    {db.all.length ? title : "Welcome – Let's get you started"}
                  </h1>
                  <p>
                    Paste your product URL and we'll set up your Reddit growth
                    engine automatically.
                  </p>
                  <div className={msg ? "url invalid" : "url"}>
                    <LinkIcon />
                    {field("url", "Product URL", false, {
                      placeholder: "https://yourawesomeproduct.com",
                      onChange: (e) => {
                        D({ ...draft, url: e.target.value });
                        N("");
                      },
                    })}
                  </div>
                  <center>
                    We'll analyze your site and fill in your product details and
                    subreddits for you.
                  </center>
                </>
              ) : step === 1 ? (
                <ProductReview draft={draft} set={D} />
              ) : step === 2 ? (
                <Channels draft={draft} set={D} />
              ) : (
                <Referral draft={draft} set={D} finish={create} />
              )}
              {msg && <p role="alert">{msg}</p>}
              {step < 3 && (
                <button className="primary">
                  {!step && <Sparkles />}
                  {
                    [
                      "Analyze My Product",
                      "Looks good, continue",
                      db.all.length
                        ? "Start finding opportunities"
                        : "Continue",
                    ][step]
                  }
                  {step > 0 && <span>→</span>}
                </button>
              )}
              {step === 1 && (
                <button
                  className="quiet"
                  type="button"
                  onClick={() => {
                    S(0);
                    N("");
                  }}
                >
                  Not your product? Analyze a different URL
                </button>
              )}
              {step === 2 && (
                <center>
                  You can adjust all of this anytime in your project settings.
                </center>
              )}
              {db.all.length > 0 && (
                <button type="button" onClick={() => go("Overview")}>
                  Cancel
                </button>
              )}
            </form>
          )}
        </main>
      ) : (
        <main inert={menu} key={db.index}>
          <Assistant p={p} />
          {undo && (
            <div role="status" className="toast">
              {undo.ids ? undo.ids.length + " skipped" : "Task cancelled"}{" "}
              <button onClick={restore}>Undo</button>
            </div>
          )}
          <h2>
            {tab==="Project Settings"?<Settings2/>:tab==="Leads"?<Users/>:<Icon />}
            {tab==="Help Center"?"FAQ & Contact":tab}{tab==="Project Settings"&&<span className="projectTrail"> › {p.name}</span>}
          </h2>
          {msg && <p role="alert">{msg}</p>}
          {tab === "Overview" && (
            <>
              <Overview {...{ p, go, update }} />{" "}
              <div className="metrics">
                {[
                  ["Opportunities", posts.length],
                  ["Queue", p.tasks.length],
                  ["Leads", p.leads.length],
                ].map(([t, n]) => (
                  <button key={t} onClick={() => go(t)}>
                    {t}
                    <h1>{n}</h1>
                  </button>
                ))}
              </div>
              <article>
                <h2>Project data</h2>
                <a
                  className="dark"
                  href={
                    "data:application/json;charset=utf-8," +
                    encodeURIComponent(
                      JSON.stringify(
                        { ...p, monitorKey: undefined, received: undefined, inviteDrafts:undefined },
                        null,
                        2,
                      ),
                    )
                  }
                  download="project.json"
                >
                  Export JSON
                </a>
              </article>
            </>
          )}
          {tab === "Help Center" && <Help />}
          {tab === "Account Settings" && (
            <Account {...{ p, update, filter, F }} />
          )}
          {tab === "Brand Signals" && <Signals ReplyEditor={ReplyEditor} {...{ p, update, go, queue, sync }} draft={x=>draftAI(x,"comment")} pending={Object.fromEntries(Object.entries(pending).filter(([k])=>k.startsWith(index+":")).map(([k,v])=>[k.slice(String(index).length+1),v]))} />}
          {tab === "Opportunities" && (
            <>
              <p>
                Find relevant Reddit posts for you to plug and promote your
                product.
              </p>
              <div className="bar">
                <div className="segments">
                  {[
                    "All Posts",
                    "Recent",
                    "Top-Ranked",
                    "Own account",
                    "Skipped",
                  ].map((k) => {
                    let count =
                      k === "Skipped"
                        ? p.posts.length - posts.length
                        : posts.filter((x) =>
                            k === "All Posts"
                              ? x.kind !== "Own account"
                              : x.kind === k,
                          ).length;
                    return k === "Skipped" && !count ? null : (
                      <button
                        key={k}
                        aria-label={k}
                        className={active === k ? "chosen" : ""}
                        onClick={() => {
                          F(k);
                          R("Best Match");
                        }}
                      >
                        <span>
                          {k === "All Posts"
                            ? "All"
                            : k === "Top-Ranked"
                              ? "Top-Ranked (SEO/LLM)"
                              : k}
                        </span>
                        <small>{count}</small>
                      </button>
                    );
                  })}
                </div>
                {combo(
                  active === "Recent"
                    ? ["Best Match", "Most Recent"]
                    : ["Best Match", "Most Recent", "Google Traffic"],
                  sort,
                  R,
                )}
                <button onClick={() => go("Project Settings")}>
                  <Settings2 />
                  Project Settings
                </button>
              </div>
              {p.posts
                .filter((x) =>
                  active === "Skipped"
                    ? x.skipped
                    : !x.skipped &&
                      (active === "All Posts"
                        ? x.kind !== "Own account"
                        : active === x.kind),
                )
                .sort((a, b) =>
                  sort === "Most Recent"
                    ? (b.created || 0) - (a.created || 0)
                    : (sort === "Google Traffic" && active !== "Recent"
                        ? (b.traffic || 0) - (a.traffic || 0)
                        : 0) ||
                      b.score - a.score ||
                      Number(b.kind === "Top-Ranked") -
                        Number(a.kind === "Top-Ranked"),
                )
                .map((x) => (
                  <article key={x.id}>
                    <strong title={x.reason}>{x.score}% Match</strong>
                    <small>
                      🟠 r/{x.sub} {x.author && " · u/" + x.author.replace(/^u\//,"")}{" "}
                      {x.created &&
                        " · " + ageLabel(x.created)}{" "}
                      {x.sample && " · Sample"}
                    </small>
                    <h3>
                      {x.title}{" "}
                      {/^https:\/\//.test(x.url) && (
                        <a href={x.url} target="_blank" rel="noreferrer">
                          ↗
                        </a>
                      )}
                    </h3>
                    {mentioned(p,x) && <p className="brandWarning">{p.name} is already mentioned here. Feel free to skip it. Autopilot won’t comment on this thread.</p>}
                    <div className={x.more ? "" : "clip"}>{x.body}</div>
                    {x.body?.length > 100 && (
                      <button onClick={() => post(x, { more: !x.more })}>
                        <ChevronDown />
                        {x.more ? "Show less" : "Show more"}
                      </button>
                    )}
                    <div className="bar">
                      <em className="oppKind">{x.kind}</em>
                      {!!x.created && (
                        <small>
                          ↑ {x.ups} · {x.comments} comments{" "}
                          {x.rank > 0 && " · Google: #" + x.rank}
                          {x.traffic > 0 && " · " + x.traffic + " visits/mo"}
                        </small>
                      )}
                      <button
                        onClick={() =>
                          x.skipped ? post(x, { skipped: false }) : skip([x])
                        }
                      >
                        {x.skipped ? "Restore" : "Skip"}
                      </button>
                      <button
                        className="dark"
                        onClick={() => O(open === x.id ? "" : x.id)}
                      >
                        <MessageSquare />
                        Comment
                      </button>
                    </div>
                    {open === x.id && (
                      <ReplyEditor p={p} update={update} item={x} busy={pending[index+":"+x.id]}
                        patch={changes=>post(x,changes)} draft={()=>draftAI(x,"comment")}
                        queue={()=>queue(x.title,x.reply,"Comments",x.url,x.id)}/>
                    )}
                  </article>
                ))}
              {active !== "Skipped" &&
                !posts.some((x) =>
                  active === "All Posts"
                    ? x.kind !== "Own account"
                    : x.kind === active,
                ) && (
                  <article className="blank">
                    <ScanSearch />
                    <h3>No posts ready to comment right now</h3>
                    <small>
                      Import posts or adjust the matching threshold.
                    </small>
                    <button className="primary" onClick={() => go("Autopilot")}>
                      Enable Autopilot
                    </button>{" "}
                    <button
                      className="outline"
                      onClick={() => {
                        go("Project Settings");
                        F("Opportunities");
                      }}
                    >
                      Adjust threshold
                    </button>
                  </article>
                )}
              <Monitor {...{ p, update, monitor }} />
              <div className="bar">
                <button onClick={() => O(open === "add" ? "" : "add")}>
                  <Plus />
                  Add thread
                </button>
                <button
                  onClick={() =>
                    document.getElementById("importThreads").click()
                  }
                >
                  Import JSON / RSS
                </button>
                <input
                  hidden
                  type="file"
                  id="importThreads"
                  accept=".xml,.rss,.json,.atom"
                  onChange={fileImport}
                />
                {!p.posts.some((x) => x.sample) && (
                  <button
                    onClick={() => update({ posts: [...p.posts, ...examples] })}
                  >
                    Load sample posts
                  </button>
                )}
                <a
                  href={
                    "https://www.reddit.com/search/?q=" +
                    encodeURIComponent(p.terms.split(",")[0])
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  Search Reddit ↗
                </a>
              </div>
              {open === "add" && (
                <article>
                  {input("title", "Title")}
                  {input("body", "Post text", true)}
                  {input("url", "Reddit URL")}
                  {input("sub", "Subreddit")}
                  {combo(
                    ["Recent", "Top-Ranked", "Own account"],
                    form.kind || "Recent",
                    (v) => A({ ...form, kind: v }),
                  )}
                  <button className="dark" onClick={addPost}>
                    Save thread
                  </button>
                </article>
              )}
              {stale.length > 0 &&
                tab === "Opportunities" &&
                active !== "Skipped" && (
                  <div>
                    You have {stale.length} stale opportunities older than 7
                    days. <button onClick={() => skip(stale)}>Skip them</button>
                  </div>
                )}
            </>
          )}
          {tab === "Queue" && (
            <>
              <p><button className="dark queueNew" onClick={()=>go("Custom Task")}><FileText/>New custom task</button>Track every comment, post, upvote order and DM in one place.</p>
              <div className="queueTools">
                <div className="segments" role="tablist">
                {["All activity","Comments","Posts","Upvotes","DMs"].map((name,i)=>
                  <button key={name} role="tab" aria-selected={(filter||"All activity")===name}
                    className={(filter||"All activity")===name?"chosen":""}
                    data-total={p.tasks.filter(x=>!i||x.type===name).length}
                    onClick={()=>{F(name);editingSet(null)}}>{[<Inbox/>,<MessageSquare/>,<FileText/>,<ArrowBigUp/>,<Send/>][i]}{name}</button>)}
                </div>
                <input placeholder="Search queue" value={query} onChange={e=>{editingSet(null);Q(e.target.value)}}/>
                <select aria-label="Filter by status" value={status} onChange={e=>statusSet(e.target.value)}>
                  {Object.keys(groups).filter((k,i)=>i<5||status===k||p.tasks.length>0).map(k=><option key={k} value={k}>{k} ({subset.filter(x=>matches(k,x)).length})</option>)}
                </select>
              </div>
              {!!p.tasks.length && !visible.length && <article className="blank"><h3>No matching activity</h3><button onClick={()=>{Q("");F("");statusSet("All statuses")}}>Clear filters</button></article>}
              {!p.tasks.length && (
                <article className="blank">
                  <Inbox />
                  <h3>Nothing in your queue yet</h3>
                  <small>
                    Queue a reply from Opportunities or a DM from Leads and it
                    will appear here.
                  </small>
                  <button
                    className="outline"
                    onClick={() => go("Opportunities")}
                  >
                    <ScanSearch/>Find Opportunities
                  </button>{" "}
                  <button className="outline" onClick={() => go("Leads")}>
                    <Users/>Find Leads
                  </button>
                </article>
              )}
              {visible.map((x) => {
                  let patch = (c) =>
                    update({
                      tasks: p.tasks.map((y) => (x === y ? { ...x, ...c } : y)),
                    });
                  return (
                    <article key={x.id}>
                      <strong>{x.status}</strong>
                      <small>
                        {x.type}
                        {x.ai ? " · Local AI · review before use" : ""}
                      </small>
                      <h3>{x.title}</h3>
                      <Field
                        area
                        title="Draft"
                        value={x.text}
                        change={(text) => {
                          editingSet(x.id);
                          patch({ text, ...(x.status==="Reviewed"?{status:"Draft"}:{}) });
                        }}
                      />
                      <div className="bar">
                        <button
                          onClick={() =>
                            navigator.clipboard.writeText(x.text).then(
                              () => N("Copied"),
                              () => N("Copy manually from the draft"),
                            )
                          }
                        >
                          Copy
                        </button>
                        {/^https:\/\//.test(x.url) && (
                          <a href={x.url} target="_blank" rel="noreferrer">
                            View thread ↗
                          </a>
                        )}
                        <button
                          onClick={() =>
                            patch({
                              status:
                                x.status === "Draft" ? "Reviewed" : "Draft",
                            })
                          }
                        >
                          {x.status === "Draft" ? "Mark reviewed" : "Reopen"}
                        </button>
                        {x.status !== "Cancelled" && (
                          <button
                            onClick={() => {
                              patch({ status: "Cancelled" });
                              remember({ id: x.id, status: x.status });
                            }}
                          >
                            Cancel {x.type === "Comments" ? "Comment" : "task"}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
            </>
          )}
          {tab === "Custom Task" && <Tasks key={index} instructions={<Instructions p={p} update={update}/>} queue={queue} project={p} generate={(thread,previous)=>call("draft",{thread,previous,mode:"comment",project:settings(p)})} />}
          {tab === "Leads" && (
            <>
              <p>
                Find relevant Reddit users who might be interested in your
                product.
              </p>
              <div className="bar leadToolbar">
                <b><Users/> New leads <span>{p.leads.filter(x=>!x.skipped).length}</span></b>
                <select aria-label="Sort leads" value={sort} onChange={e=>R(e.target.value)}>
                  {["Best Match","Most Recent"].map(v=><option value={v} key={v}>Sort: {v}</option>)}
                </select>
                <button
                  onClick={() => {
                    go("Project Settings");
                    F("Leads");
                  }}
                >
                  Project Settings
                </button>
              </div>
              {!p.leads.length && (
                <article className="blank">
                  <Radio className="leadRadar" />
                  <h3>{p.monitorKey&&p.provider==="Bazzly"?"Scanning Reddit for leads":"No leads yet"}</h3>
                  <small>{p.monitorKey&&p.provider==="Bazzly"?"New leads will appear here automatically.":"Start Bazzly monitoring or add a prospect below to prepare a message."}</small>
                </article>
              )}
              {p.leads.some(x=>x.skipped)&&<details><summary>Skipped leads ({p.leads.filter(x=>x.skipped).length})</summary>
              {p.leads.filter(x=>x.skipped).map(x=><div className="bar" key={x.id}>u/{x.user}
              <button onClick={()=>update({leads:p.leads.map(y=>y===x?{...y,skipped:false}:y)})}>Restore</button></div>)}</details>}
              {p.leads.filter(x=>!x.skipped)
                .sort((a, b) =>
                  sort === "Best Match"
                    ? (b.score || 0) - (a.score || 0)
                    : (b.created || 0) - (a.created || 0),
                )
                .map((x) => (
                  <article key={x.id} className="leadCard">
                    <strong>{x.score}% Match</strong>
                    <h3><a href={"https://reddit.com/user/"+encodeURIComponent(x.user)} target="_blank" rel="noreferrer">u/{x.user}</a></h3>
                    {x.notes&&<section className="fitReason"><b>Why they're a good fit</b><p>{x.notes}</p></section>}
                    {x.evidence?.map((r,i)=><section className="sourcePost" key={i}>
                      <small>They created a post · r/{r.sub}{r.created?" · "+ageLabel(r.created):""}</small>
                      <h4>{r.title} {r.url&&<a href={r.url} aria-label="View thread" target="_blank" rel="noreferrer">↗</a>}</h4>
                      {r.body&&<details><summary><span>Show more</span><span>Show less</span></summary><p>{r.body}</p></details>}
                    </section>)}
                    <div className="bar leadActions">
                      <button onClick={()=>{O("");update({leads:p.leads.map(y=>x===y?{...y,skipped:true}:y)})}}>Skip</button>
                      <button className="dark" aria-expanded={open===x.id} onClick={()=>O(open===x.id?"":x.id)}><MessageSquare/> Write DM</button>
                      {!x.evidence?.length&&<button onClick={()=>update({leads:p.leads.filter(y=>y!==x)})}>Remove</button>}
                    </div>
                    {open===x.id&&<>
                    <Field
                      area
                      title="Message"
                      value={x.dm ?? composeDM(x)}
                      change={(dm) =>
                        update({
                          leads: p.leads.map((y) =>
                            x === y ? { ...x, dm } : y,
                          ),
                        })
                      }
                    />
                    <button
                      className="outline"
                      disabled={pending[index + ":" + x.id]}
                      onClick={() => draftAI(x, "dm")}
                    >
                      {pending[index + ":" + x.id] ? "Drafting…" : "Draft DM"}
                    </button>
                    {x.prior !== undefined && (
                      <button
                        onClick={() =>
                          update({
                            leads: p.leads.map((y) =>
                              x === y
                                ? { ...y, dm: x.prior, prior: undefined }
                                : y,
                            ),
                          })
                        }
                      >
                        Undo draft
                      </button>
                    )}
                    <button
                      className="dark"
                      onClick={() => queue(x.user, x.dm ?? composeDM(x), "DMs", "", "dm:"+x.user.trim().toLowerCase())}
                    >
                      Queue DM
                    </button>
                    </>}
                  </article>
                ))}
              <Monitor {...{ p, update, monitor }} />
              <article>
                {input("user", "Reddit username")}
                {input("notes", "Notes")}
                <details><summary>Source post and fit score</summary>
                {input("scoreOverride","Match percentage")}
                {input("sub","Subreddit")}
                {input("title","Post title")}
                {input("sourceUrl","Reddit post URL")}
                {input("sourceBody","Post text",true)}
                </details>
                <button
                  className="dark"
                  onClick={() => {
                    if (form.user?.trim()) {
                      if(form.scoreOverride&&!/^(?:100|[1-9]?\d)$/.test(form.scoreOverride.trim()))return N("Enter a percentage between 0 and 100.");
                      if(form.sourceUrl&&!/^https:\/\/(?:www\.)?reddit\.com\/r\/[^/]+\/comments\//i.test(form.sourceUrl))return N("Enter a valid Reddit post URL.");
                      if(p.leads.some(y=>y.user.trim().toLowerCase()===form.user.trim().toLowerCase()))return N("Lead already exists.");
                      update({
                        ...(p.autoDM && p.template?.trim()
                          ? {
                              tasks: [
                                {
                                  title: form.user,
                                  source:"dm:"+form.user.trim().toLowerCase(),
                                  type: "DMs",
                                  status: "Draft",
                                  id: crypto.randomUUID(),
                                  text: composeDM(form),
                                },
                                ...p.tasks,
                              ],
                            }
                          : {}),
                        leads: [
                          ...p.leads,
                          {
                            ...form,
                            created: Date.now(),
                            evidence: form.title?[{sub:form.sub||"Reddit",body:form.sourceBody||"",url:form.sourceUrl,title:form.title}]:[],
                            score: form.scoreOverride?Number(form.scoreOverride):Math.min(
                              100,
                              50 +
                                p.terms
                                  .split(",")
                                  .filter(
                                    (w) =>
                                      w.trim() &&
                                      (form.notes || "")
                                        .toLowerCase()
                                        .includes(w.trim().toLowerCase()),
                                  ).length *
                                  15,
                            ),
                            id: crypto.randomUUID(),
                          },
                        ],
                      });
                      A({});
                    }
                  }}
                >
                  Add lead
                </button>
              </article>
            </>
          )}
          {tab === "Autopilot" && (
            <>
              <p>
                Let Bazzly prepare replies to relevant Reddit posts for local
                review.
              </p>
              <div className="segments autoTabs">{["Settings","Activity Log"].map((name,i)=><button key={name} className={(filter||"Settings")===name?"chosen":""} onClick={()=>F(name)}>{i?<FileText/>:<Settings2/>}{name}</button>)}</div>
              {filter === "Activity Log" ? (
                <article className={p.log.length?"":"blank emptyActivity"}>
                  {p.log.length ? p.log.map((entry,i)=><p key={i}>{entry}</p>) : (
                    <>
                      <Zap/><h3>No autopilot activity yet</h3>
                      <small>
                        Local drafts and monitoring results appear here.
                      </small>
                    </>
                  )}
                </article>
              ) : (
                <>
                  <article className="automation">
                    <h2>
                      <Zap />
                      Autopilot
                    </h2>
                    <button
                      role="switch"
                      aria-checked={!!p.auto}
                      className="switchTrack"
                      onClick={() =>
                        update({
                          auto: !p.auto,
                          log: [
                            new Date().toLocaleString() +
                              " · " +
                              (p.auto ? "Disabled" : "Enabled"),
                            ...p.log,
                          ],
                        })
                      }
                    >
                      {p.auto ? "Enabled" : "Disabled"}
                    </button>
                    <div className="hints">
                      <section>
                        <MessageSquare/> Drafts on your behalf
                        <small>
                          Finds relevant imported threads and prepares comments.
                        </small>
                      </section>
                      <section>
                        <Users/> Local drafts only
                        <small>Review your queue before copying a reply.</small>
                      </section>
                      <section>
                        <Bot/> Comments only, no DMs
                        <small>
                          Manage lead drafts separately in project settings.
                        </small>
                      </section>
                    </div>
                  </article>
                  <article>
                    <button style={{float:"right"}} className="switchTrack" aria-label="Auto top-up credits" role="switch" aria-checked="false" disabled/>
                    <h3><Inbox/>Auto top-up credits</h3>
                    <small>
                      Unavailable in local mode. No purchases or credit balance.
                    </small>
                  </article>
                  <article>
                    <h3><Radio/>Pace</h3>
                    <small>
                      The live schedule is shown for reference. Local drafts run
                      when you import threads.
                    </small>
                    <div className="summary">
                      <section className="selectedPlan">
                        Standard<small>About 17 comments a month</small><small>Spreads your plan credits evenly across the month, so your product shows up every week.</small>
                      </section>
                      <section>
                        Growth<small>Needs auto top-up</small><small>30+ comments a month. Unavailable locally.</small>
                      </section>
                    </div>
                  </article>
                  <Monitor {...{ p, update, monitor }} />
                  <article>
                    <h3>Relevance Threshold</h3>
                    {[80, 85, 90].map((n, i) => (
                      <button
                        key={n}
                        className={Number(p.threshold) === n ? "chosen" : ""}
                        onClick={() => update({ threshold: n })}
                      >
                        {["Relevant", "Very Relevant", "Ultra Relevant"][i]} {n}
                        %+
                      </button>
                    ))}
                    <h3>Target</h3>
                    {["All posts", "Recent", "Top-Ranked"].map((k) => (
                      <button
                        key={k}
                        className={
                          (p.target || "All posts") === k ? "chosen" : ""
                        }
                        onClick={() => update({ target: k })}
                      >
                        <span>{k}</span>{k!=="All posts"?" only":""}
                      </button>
                    ))}
                    <h3>Upvotes</h3><button role="switch" aria-checked="false" disabled>Off</button><small>Purchasing upvotes is disabled locally.</small>
                    {pref("instructions", "Reply Instructions", true,{maxLength:1500})}
                    <small>{(p.instructions||"").length} / 1,500</small>
                    <small>Applied to the next local AI draft.</small>
                  </article>
                </>
              )}
            </>
          )}
          {tab === "Project Settings" && (
            <>
              <div className="segments projectTabs">{["Product","Opportunities","Leads"].map((name,i)=>
                <button key={name} className={(filter||"Product")===name?"chosen":""} onClick={()=>F(name)}>{[<Inbox/>,<ScanSearch/>,<Users/>][i]}{name}</button>)}</div>
              {!filter || filter === "Product" ? (
                <>
                  <article>
                    <h2>Product Details</h2>
                    <p>Your product identity. Changes save locally.</p>
                    <div className="metrics">
                      {pref("name", "Product Name")}
                      {pref("url", "Product URL")}
                    </div>
                  </article>
                  <article>
                    <details>
                      <summary>What Bazzly knows about your product</summary>
                      {pref("description", "Product Description", true, {
                        maxLength: 500,
                      })}
                      <small>{p.description.length} / 500</small>
                      {pref("competitors", "Competitors (comma separated)")}
                      {pref("audience", "Who you sell to", true)}
                      {[
                        "What it does",
                        "How it works",
                        "Who buys it",
                        "What people use it for",
                        "Not a fit",
                        "Problems it solves",
                        "Key features",
                        "Benefits",
                        "Pricing",
                      ].map((k) => (
                        <details key={k}>
                          <summary>{k}</summary>
                          {pref(k, "Edit " + k, true)}
                        </details>
                      ))}
                    </details>
                  </article>
                </>
              ) : filter === "Opportunities" ? (
                <div className="channelSettings">
                  <article><h3><Sparkles color="#357cf5"/>Custom AI Reply Instructions</h3>
                  <small>Guide how the AI writes comments for your opportunities.</small>
                  <textarea aria-label="Custom AI Reply Instructions" maxLength={1500} value={p.instructions||""} onChange={e=>update({instructions:e.target.value})} placeholder="e.g. Always mention our privacy-first policy"/>
                  <small style={{textAlign:"right"}}>{(p.instructions||"").length} / 1,500</small></article>
                  <DiscoveryList p={p} update={update} field="subs"/>
                  <DiscoveryList p={p} update={update} field="terms"/>
                  <article><Filters p={p} update={update} /></article>
                  <DiscoveryList p={p} update={update} field="exclude"/>
                  <details><summary>Edit lists in bulk</summary>
                  {pref("terms", "Search keywords", true)}
                  {pref("subs", "Subreddits", true)}
                  {pref("exclude", "Excluded Subreddits")}
                  </details>
                </div>
              ) : (
                <>
                  <article>
                    <h3>
                      <MessageSquare color="#8b5cf6"/> DM Template {p.template===empty.template&&<small>Default</small>}
                    </h3>
                    <small>
                      Use this template when generating DMs to send to leads on
                      Reddit.
                    </small>
                    <br />
                    <TemplateEditor value={p.template} update={update}/>
                  </article>
                  <article>
                    <button
                      style={{float:"right"}} className="switchTrack"
                      role="switch"
                      aria-label="Auto-Queue DMs" aria-checked={!!p.autoDM}
                      onClick={() => update({ autoDM: !p.autoDM })}
                    >
                      Auto-Queue DMs · {p.autoDM ? "On" : "Off"}
                    </button>
                    <h3><Bot/>Auto-Queue DMs</h3><small>
                      Creates local drafts for new leads when a template is set.
                    </small>
                  </article>
                </>
              )}{" "}
              <button
                className="dark"
                onClick={() => {
                  update({});
                  N("Project saved");
                }}
              >
                Save Project
              </button>
            </>
          )}
        </main>
      )}
    </div>
  );
}
