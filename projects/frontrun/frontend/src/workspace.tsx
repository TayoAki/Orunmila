import React, { useState, useEffect, useRef } from "react";
import {
  Plus,
  ArrowUp,
  ArrowRight,
  Users,
  Star,
  Copy,
  Check,
  ArrowLeft,
  Mail,
  Send,
  Minus,
  ThumbsUp,
  ThumbsDown,
  Square,
  CalendarDays,
  ListFilter,
  Building2,
  Target,
  BellRing,
  X,
  Bookmark,
  Pencil,
  FileSpreadsheet,
  Layers,
  Network,
  Hash,
  BookOpen,
  Archive,
  RotateCcw,
} from "lucide-react";
import {
  useApp,
  Stack,
  Field,
  Icon,
  Seg,
  Identity,
  Save,
  Brand,
  Tag,
  Empty,
  asset,
} from "./shared";
import {
  companies,
  prompts,
  people,
  toggle,
  includes,
  Thread,
  handles,
} from "./data";
const activities = [
  "Reading your request",
  "Identifying sectors and companies",
  "Setting the date window",
  "Checking tracked accounts",
  "Searching startup follows",
  "Reviewing company profiles",
  "Checking audience sizes",
  "Matching names and handles",
  "Removing duplicates",
  "Counting distinct sources",
  "Sorting by convergence",
  "Checking the earliest follow",
  "Gathering source accounts",
  "Preparing the results table",
  "Reviewing citations",
  "Writing the answer",
];
export function Chat() {
  let { s, p, update, modal, go, company, bookmark, exportRows, toast } =
      useApp(),
    [text, set] = useState(""),
    [lib, tab] = useState("Prompt Library"),
    [group, category] = useState("All"),
    [q, search] = useState(""),
    [founders, mode] = useState(false),
    [now, tick] = useState(0),
    [preview, showImage] = useState(""),
    [image, file] = useState(""),
    [turn, cycle] = useState(0),
    [selection, selectFor] = useState(-1),
    [selected, select] = useState<number[]>([]),
    [feedback, rate] = useState(""),
    ref = useRef<HTMLTextAreaElement>(null),
    input = useRef<HTMLInputElement>(null),
    last = useRef<HTMLDivElement>(null);
  let t = s.threads.find((x) => String(x.id) === p.thread),
    active = t?.messages.at(-1),
    busy = !!active?.started,
    elapsed = busy
      ? Math.max(0, Math.floor((now - active!.started!) / 1000))
      : 0,
    step = Math.min(15, Math.floor((elapsed * 16) / 12));
  useEffect(() => {
    let i = setInterval(() => cycle((v) => (v + 1) % 3), 4200);
    return () => clearInterval(i);
  }, []);
  useEffect(() => {
    if (ref.current) {
      ref.current.style.height = "64px";
      ref.current.style.height = Math.min(208, ref.current.scrollHeight) + "px";
    }
  }, [text]);
  useEffect(() => {
    if (!busy) return;
    tick(Date.now());
    const timer = setInterval(() => tick(Date.now()), 300);
    return () => clearInterval(timer);
  }, [busy, active?.started]);
  useEffect(() => {
    last.current?.scrollIntoView({ block: "nearest" });
  }, [t?.messages.length, busy]);
  useEffect(() => {
    select([]);
    selectFor(-1);
    rate("");
    if (!t) {
      set(p.prompt || "");
      file("");
      showImage("");
      select([]);
      mode(false);
    }
  }, [p.thread]);
  function ask(prompt = text, chosenIds?: number[]) {
    if (!prompt.trim()) return;
    let sector = [
      "Robotics",
      "AI",
      "DevTools",
      "Infra",
      "Software",
      "Consumer",
      "Health",
    ].find((x) => new RegExp("\\b" + x + "\\b", "i").test(prompt));
    const howMany =
        Number(prompt.match(/\b(\d+)\s+(?:\w+ )?startups/i)?.[1]) || 3,
      limit = prompt.match(/under\s+([\d.]+)(k?)/i),
      floor = Number(prompt.match(/(\d+)\+/)?.[1] || 0),
      max = limit ? Number(limit[1]) * (limit[2] ? 1000 : 1) : Infinity;
    let ids =
      chosenIds ||
      companies
        .filter(
          (c) =>
            (!sector || c.sector === sector) &&
            c.followers < max &&
            c.count >= floor &&
            c.hours <= 168,
        )
        .sort((a, b) => b.count - a.count)
        .slice(0, Math.min(20, howMany))
        .map((c) => c.id);
    let id = t?.id || Date.now(),
      msg = {
        q: prompt.trim(),
        ids,
        founders: chosenIds ? false : founders,
        image: chosenIds ? "" : image,
        preview: chosenIds ? "" : preview,
      },
      next: Thread =
        t && busy
          ? { ...t, queue: [...(t.queue || []), msg] }
          : {
              ...t,
              id,
              messages: [
                ...(t?.messages || []),
                { ...msg, started: Date.now() },
              ],
            };
    update({ threads: [next, ...s.threads.filter((a) => a.id !== id)] });
    set("");
    file("");
    showImage("");
    select([]);
    rate("");
    if (!t) go("chat", { thread: String(id) });
    tick(Date.now());
  }
  function stop() {
    if (!t) return;
    const [next, ...queue] = t.queue || [];
    changeThread({
      ...t,
      queue,
      messages: [
        ...t.messages.slice(0, -1),
        { ...t.messages.at(-1)!, started: undefined, stopped: true, elapsed },
        ...(next ? [{ ...next, started: Date.now() }] : []),
      ],
    });
  }
  function changeThread(thread: Thread) {
    update({
      threads: s.threads.map((x) => (x.id === thread.id ? thread : x)),
    });
  }
  function attach(f: File) {
    if (
      !/^image\/(png|jpeg|gif|webp|avif)$/.test(f.type) ||
      f.size > 10 * 1024 * 1024
    )
      return toast("Choose an image up to 10 MB.");
    const src = URL.createObjectURL(f),
      img = new Image();
    img.onload = () => {
      file(f.name);
      showImage(src);
    };
    img.onerror = () => {
      URL.revokeObjectURL(src);
      toast("Could not open that image.");
    };
    img.src = src;
  }
  function restore(m: Thread["messages"][number]) {
    set(m.q);
    file(m.image || "");
    mode(m.founders);
    showImage(m.preview || "");
    ref.current?.focus();
  }

  const composer = (
    <div className="composer">
      {t?.queue?.map((m, i) => (
        <div className="row queued" key={i}>
          <small>Queued</small>
          <button
            disabled={!!text}
            className="flex truncate left"
            title="Edit queued question"
            onClick={() => {
              restore(m);
              changeThread({ ...t, queue: t.queue?.filter((_, j) => j !== i) });
            }}
          >
            {m.q}
          </button>
          <Icon
            title="Remove queued question"
            click={() =>
              changeThread({ ...t, queue: t.queue?.filter((_, j) => j !== i) })
            }
          >
            <X />
          </Icon>
        </div>
      ))}
      <div
        className="composeBox"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files[0]) attach(e.dataTransfer.files[0]);
        }}
      >
        {image && (
          <button
            className="chip thumb"
            onClick={() => {
              file("");
              showImage("");
            }}
          >
            {preview && <img src={preview} alt="Attachment" />}
            {image}
            <X size={13} />
          </button>
        )}
        <textarea
          ref={ref}
          onPaste={(e) => {
            if (e.clipboardData.files[0]) {
              e.preventDefault();
              attach(e.clipboardData.files[0]);
            }
          }}
          rows={1}
          value={text}
          onChange={(e) => set(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              ask();
            }
          }}
          aria-label="Ask Frontrun"
          placeholder={
            busy
              ? "Queue a follow-up…"
              : t
                ? "Ask a follow-up…"
                : [
                    "Which AI infra startups did 3+ VCs follow this week?",
                    "Find me 10 robotics startups under 1K followers",
                    "Show me startups followed by Sequoia partners",
                  ][turn]
          }
        />
        <div className="row composeTools">
          <input
            type="file"
            accept="image/*"
            hidden
            ref={input}
            onChange={(e) => {
              if (e.target.files?.length) attach(e.target.files[0]);
              e.target.value = "";
            }}
          />
          <Icon title="Add images" click={() => input.current?.click()}>
            <Plus />
          </Icon>
          <button
            className={"row " + (founders ? "selected" : "")}
            title="Founders"
            aria-label="Founders"
            aria-pressed={founders}
            onClick={() => mode(!founders)}
          >
            <Users />
            {founders && "Founders"}
          </button>
          <span className="flex" />
          {busy && text.trim() && (
            <button aria-label="Queue question" onClick={() => ask()}>
              <ArrowUp />
              Queue
            </button>
          )}
          <button
            title={busy ? "Stop" : "Send"}
            aria-label={busy ? "Stop" : "Send"}
            disabled={!busy && !text.trim()}
            onClick={busy ? stop : () => ask()}
          >
            {busy ? <Square /> : <ArrowUp />}
          </button>
        </div>
      </div>
      <small className="row">
        𝕏 <span className="blue">✦</span> search enabled
      </small>
    </div>
  );
  let cats = ["All", "Starred", "Companies", "People", "Funds"],
    match = (k: string, i: number) =>
      k === "All" ||
      (k === "Starred" ? s.stars.includes(i) : prompts[i][2] === k),
    items = prompts
      .map((_, i) => i)
      .filter((i) => match(group, i) && includes(q, ...prompts[i]));
  return (
    <section className={"chat " + (t ? "talking" : "")}>
      <div className="mobileOnly">
        <button onClick={() => modal("threads")}>Threads</button>
        <button onClick={() => go("chat")}>+ New chat</button>
      </div>
      {t ? (
        <>
          <div className="conversation">
            <div className="row chatHeading">
              <small className="truncate">{t.title || t.messages[0].q}</small>
              <Icon
                title="Rename chat"
                click={() => modal("rename-chat", String(t.id))}
              >
                <Pencil size={13} />
              </Icon>
            </div>
            {t.messages.map((m, k) => {
              let working = busy && k === t.messages.length - 1,
                selectedHere = selection === k ? selected : [],
                ids = selectedHere.length ? selected : m.ids,
                outreach = m.q === "Reach out to the founders",
                answer = outreach
                  ? "Drafts ready for review. No messages have been sent."
                  : !m.ids.length
                    ? "No matches in the last seven days. Try a wider audience size or a smaller minimum follow count."
                    : m.ids.length +
                      " " +
                      (m.founders ? "founders" : "startups") +
                      " matched your search this week. " +
                      m.ids
                        .map((id) => {
                          const c = companies[id];
                          return (
                            (m.founders ? people[c.source] : c.name) +
                            " (" +
                            c.count +
                            " tracked " +
                            (c.count === 1 ? "account" : "accounts") +
                            ")"
                          );
                        })
                        .join(", ") +
                      ".",
                steps = working
                  ? step + 1
                  : m.stopped
                    ? Math.max(1, Math.floor(((m.elapsed || 0) * 16) / 12) + 1)
                    : 16;
              return (
                <div key={k}>
                  <div className="question">
                    {m.preview && (
                      <img
                        className="attached"
                        src={m.preview}
                        alt="Attachment"
                      />
                    )}
                    {m.image && <small>{m.image}</small>}
                    {m.q}
                  </div>
                  <details
                    key={working ? "busy" : "done"}
                    open={working}
                    className="activity"
                  >
                    <summary
                      onClick={(e) => {
                        if (working) e.preventDefault();
                      }}
                    >
                      <Brand compact />
                      {working
                        ? "Frontrun is working · 0:" +
                          String(elapsed).padStart(2, "0")
                        : (m.stopped ? "Stopped after " : "Worked for ") +
                          (m.elapsed ?? 12) +
                          "s · " +
                          steps +
                          (steps === 1 ? " step" : " steps")}
                    </summary>
                    {activities.slice(0, steps).map((v, j) => (
                      <p
                        key={v}
                        className={working && j === steps - 1 ? "current" : ""}
                      >
                        {working && j === steps - 1 ? "● " : "✓ "}
                        {v}
                        {working && j === steps - 1 ? "…" : ""}
                      </p>
                    ))}
                  </details>
                  {m.stopped && (
                    <button className="row blue" onClick={()=>restore(m)}>
                      <RotateCcw size={14} />
                      Retry
                    </button>
                  )}
                  {!working && !m.stopped && !ids.length && <p>{answer}</p>}
                  {!working && !m.stopped && !!ids.length && (
                    <>
                      {outreach ? (
                        <section className="drafts">
                          {ids.map((id) => (
                            <div key={id}>
                              <b>{companies[id].name}</b>
                              <p>
                                Hi, I came across {companies[id].name} while
                                looking at new {companies[id].sector} companies.
                                I’d love to hear what you’re building. Would you
                                have time for a short call next week?
                              </p>
                              <button
                                className="blue"
                                onClick={() =>
                                  modal("draft", companies[id].name)
                                }
                              >
                                Review draft
                              </button>
                            </div>
                          ))}
                        </section>
                      ) : (
                        <div className="answers">
                          <div className="row">
                            <b className="flex">
                              {m.founders ? "Founders" : "Startups"} followed by
                              tracked accounts, Dec 11–18, 2026
                            </b>
                            <button onClick={() => bookmark(ids)}>
                              Save{selectedHere.length ? " " + ids.length : ""}
                            </button>
                            <button onClick={() => exportRows(ids)}>
                              Export
                            </button>
                          </div>
                          <div>
                            <div className="answerCols">
                              <span>Save</span>
                              <span>{m.founders ? "Founder" : "Startup"}</span>
                              <span>Followed by</span>
                              <span>Followed in window</span>
                            </div>
                            {m.ids.map((id, j) => {
                              let c = companies[id];
                              return (
                                <div key={id} className="row">
                                  <button
                                    aria-label={"Select " + c.name}
                                    className="tick"
                                    aria-checked={selectedHere.includes(id)}
                                    role="checkbox"
                                    onClick={() => {
                                      selectFor(k);
                                      select(toggle(selectedHere, id));
                                    }}
                                  >
                                    {selectedHere.includes(id) ? (
                                      <Check />
                                    ) : (
                                      j + 1
                                    )}
                                  </button>
                                  <Save c={c} />
                                  <button
                                    className="flex left"
                                    onClick={() => company(c)}
                                  >
                                    {m.founders ? (
                                      <b>
                                        {people[c.source]}
                                        <small>Founder · {c.name}</small>
                                      </b>
                                    ) : (
                                      <Identity c={c} size={28} />
                                    )}
                                  </button>
                                  <button
                                    className="row answerBy"
                                    onClick={() =>
                                      go("tracking", {
                                        person: String(c.source),
                                      })
                                    }
                                  >
                                    <Stack
                                      i={c.source}
                                      n={c.count}
                                      max={3}
                                      size={22}
                                    />
                                    <span>@{handles[c.source]}</span>
                                  </button>
                                  <small>
                                    Dec {18 - Math.floor(c.hours / 24)}{" "}
                                    <span>· within the last 7 days</span>
                                  </small>
                                </div>
                              );
                            })}
                          </div>
                          {!!selectedHere.length && (
                            <button onClick={() => select([])}>
                              Clear selection
                            </button>
                          )}
                        </div>
                      )}
                      <p>{answer}</p>
                      <p className="answerSources">
                        {m.ids.map((id) => (
                          <span key={id}>
                            <button onClick={() => company(companies[id])}>
                              @{companies[id].handle}
                            </button>{" "}
                            was followed by{" "}
                            <button
                              onClick={() =>
                                go("tracking", {
                                  person: String(companies[id].source),
                                })
                              }
                            >
                              {people[companies[id].source]}
                            </button>{" "}
                            on Dec {18 - Math.floor(companies[id].hours / 24)}
                            .{" "}
                          </span>
                        ))}
                      </p>
                      <div className="row">
                        <Icon
                          title="Copy answer"
                          click={async () => {
                            try {
                              await navigator.clipboard.writeText(
                                answer +
                                  "\n" +
                                  m.ids
                                    .map((id) => {
                                      const c = companies[id];
                                      return (
                                        "@" +
                                        c.handle +
                                        " · @" +
                                        handles[c.source] +
                                        " · Dec " +
                                        (18 - Math.floor(c.hours / 24))
                                      );
                                    })
                                    .join("\n"),
                              );
                              toast("Copied");
                            } catch {
                              toast("Clipboard unavailable");
                            }
                          }}
                        >
                          <Copy />
                        </Icon>
                        {[ThumbsUp, ThumbsDown].map((I, i) => (
                          <Icon
                            title={i ? "Unhelpful" : "Helpful"}
                            cls={feedback === k + "-" + i ? "blue" : ""}
                            key={i}
                            click={() =>
                              rate(feedback === k + "-" + i ? "" : k + "-" + i)
                            }
                          >
                            <I />
                          </Icon>
                        ))}
                        <button
                          className="chip"
                          onClick={() => ask("Reach out to the founders", ids)}
                          disabled={busy}
                        >
                          Outreach <ArrowRight size={13} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
            <div ref={last} />
          </div>
          {composer}
        </>
      ) : (
        <>
          <div className="intro">
            <h1>What do you want to find?</h1>
            <p>
              Ask across every tracked investor and every account they follow.
            </p>
          </div>
          {composer}
          <div className="grok row">
            <img src={asset("agents/grok-bot.jpg")} />
            <div className="flex">
              <b>Connect Frontrun to Grok Bot</b>
              <small>
                Let Grok Bot run Frontrun searches for you and come back with
                finished lists.
              </small>
            </div>
            <button
              className="secondary"
              onClick={() =>
                modal(
                  "resource",
                  "Grok Bot · connection unavailable in this preview",
                )
              }
            >
              Learn more <ArrowRight />
            </button>
          </div>
          <Seg
            values={["Prompt Library", "Prompting tips"]}
            active={lib}
            choose={tab}
            cls="bigseg"
          />
          {lib === "Prompt Library" ? (
            <>
              <div className="promptFilters">
                <Field placeholder="Search prompts" set={search} value={q} />
                <Seg
                  cls="promptCats"
                  values={cats.map(
                    (x) =>
                      x + " " + prompts.filter((_, i) => match(x, i)).length,
                  )}
                  active={
                    group +
                    " " +
                    prompts.filter((_, i) => match(group, i)).length
                  }
                  choose={(v) => category(v.split(" ")[0])}
                />
              </div>
              {!items.length && (
                <Empty>
                  {group === "Starred" && !q
                    ? "Star a prompt to keep it here."
                    : "No matching prompts."}
                </Empty>
              )}
              {items.map((i) => (
                <div key={i} className="prompt row">
                  <button
                    className="flex left"
                    onClick={() => {
                      set(prompts[i][1]);
                      mode(prompts[i][2] === "People");
                      ref.current?.focus();
                      ref.current?.scrollIntoView({ block: "center" });
                    }}
                  >
                    <b>{prompts[i][0]}</b>
                    <p>{prompts[i][1]}</p>
                    <small>{prompts[i][2]}</small>
                    <span className="usePrompt">Use →</span>
                  </button>
                  <Icon
                    title={s.stars.includes(i) ? "Unstar" : "Star prompt"}
                    click={() => update({ stars: toggle(s.stars, i) })}
                  >
                    <Star
                      fill={s.stars.includes(i) ? "currentColor" : "none"}
                    />
                  </Icon>
                </div>
              ))}
            </>
          ) : (
            [
              "Name a sector and a window (Robotics, last 7 days) so the answer is a list, not an essay.",
              "Ask for a minimum convergence (3+ tracked VCs) to cut noise.",
              "Name a fund or a person to audit one follow graph.",
              "Add a follower limit to surface smaller teams.",
              "Ask for changes since your last report.",
            ].map((x, i) => {
              const I = [CalendarDays, ListFilter, Building2, Target, BellRing][
                i
              ];
              return (
                <div className="tipRow row" key={x}>
                  <span className="bubble">
                    <I size={16} />
                  </span>
                  {x}
                </div>
              );
            })
          )}
        </>
      )}
    </section>
  );
}
export function Saved() {
  let { s, p, query, allowed, modal, toast, company, update } = useApp(),
    [q, set] = useState(""),
    [blocked, block] = useState(false),
    f = p.folder,
    ids = Object.hasOwn(s.folders, f) ? s.folders[f] : [],
    list = ids
      .map((i) => companies[i])
      .filter((c) => includes(q, c.name, c.handle, c.bio)),
    handle = q
      .trim()
      .replace(/^(https?:\/\/)?(www\.)?(x\.com|twitter\.com)\//, "")
      .replace(/^@/, "")
      .split(/[?#]/)[0]
      .replace(/\/$/, "")
      .toLowerCase();
  function add() {
    if (!/^[a-z0-9_]{1,15}$/i.test(handle)) return;
    if (!allowed()) return block(true);
    let c = companies.find((c) => c.handle === handle);
    if (!c) return toast("No matching handle in this mock catalog");
    let folders = { ...s.folders };
    for (let k of [f, "All saved"])
      folders[k] = Array.from(new Set([...folders[k], c.id]));
    update({ folders });
    set("");
    toast("Added to " + f);
  }
  return (
    <section className="pad saved">
      <div className="row">
        {f && (
          <Icon
            title="Back to folders"
            click={() => {
              query({ folder: "" });
              set("");
              block(false);
            }}
          >
            <ArrowLeft />
          </Icon>
        )}
        <h1 className="flex">{f || "Saved"}</h1>
        <small>{f ? ids.length : s.folders["All saved"].length} startups</small>
      </div>
      {!f ? (
        <>
          <p>
            Startups you saved, in folders. All saved holds every one. Make a
            folder for a lane (outreach, next round, long-term).
          </p>
          <div className="folders">
            {Object.entries(s.folders).map(([name, items]) => (
              <button key={name} onClick={() => query({ folder: name })}>
                <div className="folder">
                  <span />
                  {!!items.length && <Bookmark size={21} />}
                </div>
                <b>{name}</b>
                <small>
                  {items.length} {items.length === 1 ? "startup" : "startups"}
                </small>
              </button>
            ))}
            <button
              className="newFolder"
              onClick={() => modal(allowed() ? "folder" : "plans")}
            >
              <Plus />
              New folder
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="row spaced">
            <input
              className="flex"
              placeholder="Search, or add an @handle / x.com link"
              value={q}
              onKeyDown={(e) => {
                if (e.key === "Enter") add();
                if (e.key === "Escape") {
                  set("");
                  block(false);
                }
              }}
              onChange={(e) => {
                set(e.target.value);
                block(false);
              }}
            />
            <button
              className="primary"
              onClick={add}
              disabled={!/^[a-z0-9_]{1,15}$/i.test(handle)}
            >
              Add
            </button>
          </div>
          {q &&
            /^(@|https?:|x\.com)/.test(q) &&
            !/^[a-z0-9_]{1,15}$/i.test(handle) && (
              <small role="alert">Enter an X handle or profile URL.</small>
            )}
          {blocked && (
            <button className="blue" onClick={() => modal("plans")}>
              Adding a company requires Pro. View plans →
            </button>
          )}
          {!list.length ? (
            <Empty>
              <Archive size={30} />
              <h3>
                {ids.length ? "No matching startups" : "Nothing saved yet"}
              </h3>
              {ids.length ? (
                <button className="blue" onClick={() => set("")}>
                  Clear search
                </button>
              ) : (
                <>
                  Paste an X handle or profile link above, or open any company
                  from your feed and hit Save.
                </>
              )}
            </Empty>
          ) : (
            list.map((c) => (
              <div className="row prompt" key={c.id}>
                <button className="flex left" onClick={() => company(c)}>
                  <Identity c={c} />
                </button>
                <Tag name={c.sector} />
                <Save c={c} />
              </div>
            ))
          )}
        </>
      )}
    </section>
  );
}
export function SettingsPage() {
  let { s, update, modal, toast } = useApp(),
    [destination, dest] = useState(s.delivery),
    [profile, edit] = useState({
      name: s.name,
      email: s.email,
      handle: s.handle,
    });
  function channel(name: string) {
    let on = s.channels.includes(name),
      exp = ["Notion", "Google Sheets", "Affinity", "Attio"].includes(name);
    return (
      <div key={name} className="settingRow row wrap">
        <span className="bubble">
          {name === "Email" ? (
            <Mail />
          ) : name === "Telegram" ? (
            <Send />
          ) : name === "X DMs" ? (
            "𝕏"
          ) : name === "Google Sheets" ? (
            <FileSpreadsheet color="#25b275" />
          ) : name === "Slack" ? (
            <Hash color="#e95b95" />
          ) : name === "Notion" ? (
            <BookOpen />
          ) : name === "Attio" ? (
            <Layers />
          ) : (
            <Network color="#836ffc" />
          )}
        </span>
        <div className="flex">
          <b>{name}</b>
          <small>
            {on
              ? "Connected · simulated"
              : name === "X DMs"
                ? "Draft outreach from a company card"
                : "Not connected"}
          </small>
        </div>
        {name === "Email" ? (
          <>
            <input
              aria-label="Reports destination"
              type="email"
              value={destination}
              aria-invalid={!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(destination)}
              onChange={(e) => dest(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") dest(s.delivery);
                if (e.key === "Enter") e.currentTarget.blur();
              }}
              onBlur={() => {
                if (
                  destination !== s.delivery &&
                  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(destination)
                ) {
                  update({ delivery: destination });
                  toast("Report destination saved locally");
                }
              }}
            />
            {destination !== s.email && (
              <button
                className="blue"
                onClick={() => {
                  dest(s.email);
                  update({ delivery: s.email });
                }}
              >
                Use login email
              </button>
            )}
            <button
              aria-label="Email reports"
              role="switch"
              aria-checked={on}
              className="switch"
              onClick={() => update({ channels: toggle(s.channels, name) })}
            />
          </>
        ) : (
          <>
            {on && exp && (
              <button
                className="chip"
                onClick={() => update({ auto: toggle(s.auto, name) })}
              >
                Auto {s.auto.includes(name) ? "on" : "off"}
              </button>
            )}
            {on && (
              <button
                className="blue"
                onClick={() =>
                  toast(
                    exp
                      ? "Mock export · 3 added, 2 skipped"
                      : "Preview ready · nothing sent",
                  )
                }
              >
                {exp ? "Export" : "Test"}
              </button>
            )}
            <button
              className="secondary"
              onClick={() => modal("connect", name)}
            >
              {on ? "Manage" : name === "X DMs" ? "Enable" : "Connect"}
            </button>
          </>
        )}
      </div>
    );
  }
  return (
    <section className="settings">
      <h1>Settings</h1>
      <h4>Profile</h4>
      <div className="panel profile">
        <div className="between">
          <div className="row profileHead">
            <span>{s.name[0]?.toUpperCase()}</span>
            <div className="min truncate">
              <b>{s.name}</b>
              <small>@{s.handle}</small>
            </div>
          </div>
          <Seg
            values={["Dark", "Light"]}
            active={s.theme === "dark" ? "Dark" : "Light"}
            choose={(v) => update({ theme: v.toLowerCase() })}
          />
        </div>
        {(["name", "handle", "email"] as const).map((k, i) => (
          <label key={k}>
            {["Display name", "X handle", "Login email"][i]}
            <input
              value={profile[k]}
              onChange={(e) => edit({ ...profile, [k]: e.target.value })}
            />
          </label>
        ))}
        <button
          className="primary"
          disabled={
            !profile.name.trim() ||
            !/^@?[a-z0-9_]{1,15}$/i.test(profile.handle) ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)
          }
          onClick={() => {
            const delivery =
              s.delivery === s.email ? profile.email : s.delivery;
            dest(delivery);
            update({
              ...profile,
              handle: profile.handle.replace(/^@/, ""),
              delivery,
            });
            toast("Local profile saved");
          }}
        >
          Save
        </button>
      </div>
      {[
        ["Reports", "Email", "Telegram", "Slack"],
        ["Outreach", "X DMs"],
        ["Export", "Notion", "Google Sheets", "Affinity", "Attio"],
      ].map(([group, ...names]) => (
        <React.Fragment key={group}>
          <h4>
            {group}{" "}
            <small>
              {names.filter((x) => s.channels.includes(x)).length} of{" "}
              {names.length} connected
            </small>
          </h4>
          <div className="panel">{names.map(channel)}</div>
        </React.Fragment>
      ))}
      <h4>Billing</h4>
      <div className="panel">
        <div className="settingRow between">
          <strong>Subscription · {s.plan}</strong>
          <button className="primary small" onClick={() => modal("plans")}>
            Change plan
          </button>
        </div>
        <div className="settingRow">
          <div className="between">
            <b>Usage this month</b>
            <small>
              {Math.min(
                100,
                24 + s.threads.reduce((n, t) => n + t.messages.length, 0) * 3,
              )}
              % used
            </small>
          </div>
          <progress
            value={
              24 + s.threads.reduce((n, t) => n + t.messages.length, 0) * 3
            }
            max={100}
          />
          <small>
            {s.tracked.length} tracked accounts ·{" "}
            {Math.max(0, 5 - s.unlocks.length)} free looks left
          </small>
        </div>
      </div>
      <h4>Danger zone</h4>
      <div className="panel settingRow between">
        <span>
          Delete account<small>Local simulation only</small>
        </span>
        <button
          className="secondary red"
          onClick={() => modal("delete-preview")}
        >
          Delete account
        </button>
      </div>
      <div className="panel settingRow between">
        <span>Delete local demo data</span>
        <button className="secondary red" onClick={() => modal("reset")}>
          Reset demo
        </button>
      </div>
    </section>
  );
}
export function Team() {
  let [plan, set] = useState("Pro"),
    [seats, size] = useState(2),
    [name, rename] = useState(""),
    [emails, change] = useState<string[]>([]),
    { modal, s } = useApp(),
    price = plan === "Pro" ? 99 : 199,
    discount = price * 0.75;
  const invited = emails
      .slice(0, seats - 1)
      .filter(Boolean)
      .map((x) => x.trim().toLowerCase()),
    duplicate =
      new Set(invited).size !== invited.length ||
      invited.includes(s.email.toLowerCase());
  return (
    <section className="team">
      <div className="panel">
        <h1>Create your team</h1>
        <div className="row teamForm">
          <div className="teamName">
            <label>Team name</label>
            <input
              aria-label="Team name"
              placeholder="My team"
              value={name}
              onChange={(e) => rename(e.target.value)}
            />
          </div>
          <label>
            Plan
            <select value={plan} onChange={(e) => set(e.target.value)}>
              <option value="Pro">Pro · $74.25/seat</option>
              <option value="Max">Max · $149.25/seat</option>
            </select>
          </label>
          <label>
            Team size
            <div className="row stepper">
              <button
                aria-label="Fewer seats"
                disabled={seats === 2}
                onClick={() => size(seats - 1)}
              >
                <Minus />
              </button>
              {seats}
              <button aria-label="More seats" onClick={() => size(seats + 1)}>
                <Plus />
              </button>
            </div>
          </label>
        </div>
        <p>Teammates</p>
        {Array.from({ length: seats - 1 }, (_, i) => (
          <input
            key={i}
            aria-label={"Teammate " + (i + 1) + " email"}
            aria-invalid={
              !!emails[i] && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emails[i])
            }
            placeholder={"Teammate " + (i + 1) + " email"}
            type="email"
            value={emails[i] || ""}
            onChange={(e) => {
              let v = emails.slice();
              v[i] = e.target.value;
              change(v);
            }}
          />
        ))}
        {duplicate && (
          <small role="alert">
            Use a different email for each seat, excluding your own.
          </small>
        )}
        {emails
          .slice(0, seats - 1)
          .some((x) => x && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x)) && (
          <small role="alert">
            Enter a valid email address for each teammate.
          </small>
        )}
        <div className="quote">
          <div className="between">
            <b>
              Monthly total{" "}
              <small>
                for {seats} people on {plan}
              </small>
            </b>
            <h3>${(discount * seats).toFixed(2)}/mo</h3>
          </div>
          <p className="between">
            Your seat{" "}
            <span>
              <s>${price}/mo</s>　${discount}/mo
            </span>
          </p>
          <p className="between">
            {seats - 1} {seats === 2 ? "teammate" : "teammates"} × ${discount}
            /mo
            <span>${((seats - 1) * discount).toFixed(2)}/mo</span>
          </p>
          <p className="between green">
            You save 25% on every seat
            <span>${(price * 0.25 * seats).toFixed(2)}/mo</span>
          </p>
        </div>
        <button
          className="primary full"
          disabled={
            duplicate ||
            !name.trim() ||
            Array.from({ length: seats - 1 }, (_, i) => emails[i]).some(
              (x) => !x || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x),
            )
          }
          onClick={() =>
            modal("resource", "Quote preview only. No invitations or payment.")
          }
        >
          Start team for ${(discount * seats).toFixed(2)}/month
        </button>
        <small>
          {plan} seats. Each person gets their own feed, reports and chat.
          Teammates get an email invite.
        </small>
      </div>
      <div className="panel">
        <b>For team members</b>
        <p>
          Ask your team owner to add your email. Already on a plan? Cancel it in
          Billing once you have joined.
        </p>
      </div>
    </section>
  );
}
export function Developer() {
  let { s, update, allowed, modal, go, toast } = useApp(),
    [tab, set] = useState("API"),
    [brief, edit] = useState(s.brief);
  return (
    <section className="pad settings">
      <h1>API / MCP</h1>
      <p className="spaced">
        Local preview · The authenticated developer view was unavailable during
        the audit.
      </p>
      <Seg
        values={["API", "MCP", "Webhooks", "Brief"]}
        active={tab}
        choose={set}
      />
      <div className="panel profile spaced">
        <h3>{tab === "API" ? "API access" : tab}</h3>
        {tab === "Brief" ? (
          <>
            <textarea
              placeholder="Describe the companies you want to find"
              value={brief}
              onChange={(e) => edit(e.target.value)}
            />
            <button
              className="primary"
              onClick={() => {
                update({ brief });
                toast("Saved locally");
              }}
            >
              Save brief
            </button>
          </>
        ) : (
          <>
            <p>
              {tab === "API"
                ? "Look up companies, funding and founders."
                : tab === "MCP"
                  ? "Connect an assistant to your discovery workflow."
                  : "Preview follow, convergence and accelerator events."}
            </p>
            <pre>
              {tab === "Webhooks"
                ? "new_follows · convergence · people"
                : JSON.stringify(
                    { demo: true, company: companies[5].name, sector: "AI" },
                    null,
                    2,
                  )}
            </pre>
            <button className="secondary" onClick={() => go("docs")}>
              Read documentation <ArrowRight />
            </button>
            <button
              className="primary"
              onClick={() =>
                modal(
                  allowed() ? "resource" : "plans",
                  "No live credentials or connections in this demo.",
                )
              }
            >
              {allowed() ? "Preview connection" : "View Pro access"}
            </button>
          </>
        )}
      </div>
    </section>
  );
}
