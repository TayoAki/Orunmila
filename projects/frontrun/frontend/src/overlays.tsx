import { useState, useLayoutEffect } from "react";
import {
  House,
  Database,
  FileText,
  MessageCircle,
  Users,
  Search,
  Code,
  LockKeyhole,
  ArrowRight,
  Check,
  ArrowUpRight,
  Bookmark,
} from "lucide-react";
import {
  initialState,
  sectors,
  people,
  Company,
  toggle,
  short,
  companies,
  lanes,
} from "./data";
import {
  useApp,
  Sheet,
  Links,
  Logo,
  Tag,
  Stack,
  Seg,
  Face,
  Close,
  Overlay,
} from "./shared";
const benefits = [
  "Frontrun Network",
  "Database",
  "Reports",
  "Chat + Outreach",
  "Custom Accounts",
  "Enrichment",
  "Exports + API",
  "Stealth Founders",
  "Accelerator Cohorts",
];
const features = [
  [
    "Snapshot of your sectors",
    "Your sectors, last 7 days",
    "3 Daily Reports, then a Weekly Top 5",
    "Limited Chat, Saves and Folders",
  ],
  [
    "10,000+ tracked accounts, real time",
    "Every sector, last 30 days",
    "Network Report daily + Custom Reports",
    "More Chat, Outreach on X",
    "100 of your own to track",
    "Founder + Fundraising lookups",
    "2,000 rows / mo · API + MCP",
  ],
  [
    "10,000+ tracked accounts, real time",
    "Full History, 7k+ startups",
    "Daily + Custom + Stealth + Accelerator",
    "4× usage. Outreach on X",
    "500 of your own to track",
    "Founder + Fundraising lookups",
    "5,000 rows / mo · API + MCP",
    "Includes founder discovery",
    "500+ startups live",
  ],
];
export function Plans({
  onboarding = false,
  landing = false,
}: {
  onboarding?: boolean;
  landing?: boolean;
}) {
  let { s, update, close, go, toast, startTour } = useApp();
  return (
    <div className="plans">
      <div className="plansTitle">
        <h2>{landing ? "Plans for every stage" : "Unlock your deal flow"}</h2>
        <p>Start free. Go live with Pro. Get there first with Max.</p>
      </div>
      <div className="planCards">
        {["Free", "Pro", "Max"].map((plan, i) => (
          <div key={plan} className={"tier t" + i}>
            <div className="tierTop">
              <div className="between">
                <b>{plan.toUpperCase()}</b>
                <small className="badge">
                  {s.plan === plan
                    ? "Current plan"
                    : ["Starter", "7-day free trial", "4x the usage"][i]}
                </small>
              </div>
              <strong>${[0, 99, 199][i]}</strong>
              {!!i && <small>/mo</small>}
              <p className="truncate">
                {
                  [
                    "Your sectors. 3 daily reports. No card.",
                    "Every sector, every morning. Exports and API.",
                    "For funds and GTM teams that have to be first.",
                  ][i]
                }
              </p>
              <button
                disabled={!onboarding && !landing && s.plan === plan}
                onClick={() => {
                  update({ plan });
                  if (landing) go("onboarding", { step: "you" });
                  else if (onboarding) startTour();
                  else close();
                  if (!onboarding) toast(plan + " demo · no billing");
                }}
                className={"primary full small " + (i === 1 ? "accent" : "")}
              >
                {onboarding && !i
                  ? "Continue free"
                  : !landing && !onboarding && s.plan === plan
                    ? "Current plan"
                    : landing
                      ? "Get started"
                      : "Preview " + plan}
                {!!i && <ArrowRight size={14} />}
              </button>
            </div>
            <div className="benefits">
              {features[i].map((x, j) => {
                let I = [
                  House,
                  Database,
                  FileText,
                  MessageCircle,
                  Users,
                  Search,
                  Code,
                  LockKeyhole,
                  ArrowUpRight,
                ][j];
                return (
                  <div className="row" key={x}>
                    <span className="bubble">
                      <I size={14} />
                    </span>
                    <div className="min">
                      <b>{benefits[j]}</b>
                      <small className="truncate">{x}</small>
                    </div>
                  </div>
                );
              })}
              {i < 2 && (
                <div className="row muted">
                  <LockKeyhole size={15} />
                  {!i
                    ? "Custom accounts, enrichment, exports, API, stealth founders and accelerator cohorts on paid plans"
                    : "Stealth founders and accelerator cohorts on Max"}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      <p className="fine">
        Research demo · Switch plans locally to preview restricted screens. No
        card, purchase or live trial.
      </p>
      <div className="teamPromo row">
        <Users />
        <b className="flex">
          Teams
          <small>
            Pro seats on one invoice. Every seat is a private workspace.
          </small>
        </b>
        <button className="primary small" onClick={() => go("team")}>
          Set up a team →
        </button>
      </div>
    </div>
  );
}
export function CompanyCard({ c }: { c: Company }) {
  let { page, query, allowed, modal, bookmark } = useApp(),
    [tab, change] = useState("Overview"),
    exit = () => query({ company: "" }, true);
  return (
    <Sheet
      close={exit}
      title="Company"
      cls={page === "home" ? "sidecard" : "companyModal"}
    >
      <div className="coCard">
        <div className="row">
          <Logo i={c.id} size={50} />
          <div className="flex min">
            <div className="row wrap">
              <h3>{c.name}</h3>
              <Tag name={c.sector} />
            </div>
            <small>@{c.handle}</small>
          </div>
          <Close click={exit} />
        </div>
        <p>{c.bio}</p>
        {!allowed() ? (
          <div className="covered">
            <div className="skeleton">
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} />
              ))}
            </div>
            <div>
              <span className="bubble">
                <LockKeyhole size={17} />
              </span>
              <h3>See the full company card</h3>
              <p>Team, fundraise and signal are on Pro.</p>
              <button className="primary small" onClick={() => modal("plans")}>
                Start free trial
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="between">
              <Links c={c} />
              <small>Simulated premium view</small>
            </div>
            <Seg values={["Overview", "Signal"]} active={tab} choose={change} />
            {tab === "Overview" ? (
              <>
                <h4>Overview</h4>
                <p>
                  {c.name} builds products for the {c.sector} market. Its latest
                  release is being tested with a small group of design partners.
                </p>
                <h4>Fundraise</h4>
                <h3>Seed · $2.4M</h3>
                <small>Led by Meridian Capital · October 2026</small>
                <h4>Founding team</h4>
                {[0, 1].map((i) => (
                  <div key={i} className="row spaced">
                    <Face i={i + c.source} size={38} />
                    <div className="flex">
                      <b>{people[(c.source + i) % people.length]}</b>
                      <small>Co-founder · {i ? "CTO" : "CEO"}</small>
                    </div>
                    <button
                      onClick={() => modal("draft", c.name)}
                      className="secondary"
                    >
                      Draft
                    </button>
                  </div>
                ))}
              </>
            ) : (
              <>
                <h4>Network activity</h4>
                <h3>{c.count} tracked follows</h3>
                <div className="spaced">
                  <Stack i={c.source} n={c.count} size={36} />
                </div>
                <p>{short(c.followers)} followers on X</p>
                <div className="miniBars">
                  {[4, 7, 5, 9, 4, 11, 17].map((v, i) => (
                    <i key={i} style={{ height: v * 5 }} />
                  ))}
                </div>
              </>
            )}
            <button className="primary full" onClick={() => bookmark([c.id])}>
              <Bookmark />
              Save
            </button>
          </>
        )}
      </div>
    </Sheet>
  );
}
export function ReportForm() {
  let { s, update, close, toast } = useApp(),
    [name, set] = useState(""),
    [sector, choose] = useState("Any"),
    [source, src] = useState("For You"),
    [cadence, time] = useState("Daily"),
    [ceiling, limit] = useState(10000),
    [minimum, min] = useState(1);
  return (
    <>
      <h2>Create report</h2>
      <small>Local preview · no delivery</small>
      <input
        placeholder="Report name"
        value={name}
        onChange={(e) => set(e.target.value)}
      />
      <label>
        Source
        <select value={source} onChange={(e) => src(e.target.value)}>
          {["For You", ...lanes, ...s.lists].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <label>
        Sector
        <select value={sector} onChange={(e) => choose(e.target.value)}>
          {["Any", ...sectors].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <div className="row">
        <label>
          Max followers
          <input
            type="number"
            value={ceiling}
            onChange={(e) => limit(+e.target.value)}
          />
        </label>
        <label>
          Min tracked
          <input
            type="number"
            value={minimum}
            onChange={(e) => min(+e.target.value)}
          />
        </label>
      </div>
      <Seg values={["Daily", "Weekly"]} active={cadence} choose={time} />
      <button
        className="primary"
        disabled={!name.trim() || ceiling < 1 || minimum < 1}
        onClick={() => {
          update({
            reports: [
              ...s.reports,
              { name, sector, source, cadence, ceiling, minimum },
            ],
          });
          close();
          toast("Report created locally");
        }}
      >
        Create report
      </button>
    </>
  );
}
export function Dialog({ o }: { o: Overlay }) {
  let { s, update, go, modal, close, toast, p } = useApp(),
    k = o.kind,
    v = o.value || "",
    ids = o.ids || [],
    [q, set] = useState(
      k === "draft"
        ? "Hi! I came across " +
            v +
            " through our network. I’d love to hear what you’re building."
        : "",
    ),
    [checked, check] = useState(
      Object.keys(s.folders).filter((x) =>
        ids.every((id) => s.folders[x].includes(id)),
      ),
    ),
    [focus, pick] = useState(s.sectors),
    [custom, edit] = useState(s.lists),
    on = s.channels.includes(v);
  const duplicate = Object.keys(s.folders).some(
    (x) => x.toLowerCase() === q.trim().toLowerCase(),
  );
  let saveFolder = () => {
    let name = q.trim();
    if (!name || duplicate) return;
    update({ folders: { ...s.folders, [name]: [] } });
    set("");
    if (k === "folder") close();
    else check([...checked, name]);
  };
  return (
    <Sheet close={close} title={k} cls={k === "plans" ? "pricing" : "simple"}>
      <div className="dialogClose">
        <Close click={close} />
      </div>
      {k === "founder" ? (
        <>
          <h2>{people[companies[+v].source]}</h2>
          <small>Simulated Max profile · Stealth</small>
          <p>
            Working on a new {companies[+v].sector} company after leaving{" "}
            {companies[+v].name}.
          </p>
          <h4>Network signal</h4>
          <Stack i={companies[+v].source} n={companies[+v].count} />
          <button
            className="primary"
            onClick={() => modal("draft", "your new company")}
          >
            Draft outreach
          </button>
        </>
      ) : k === "plans" ? (
        <Plans />
      ) : k === "report" ? (
        <ReportForm />
      ) : k === "folder" || k === "bookmark" ? (
        <>
          <h2>{k === "folder" ? "New folder" : "Save to a folder"}</h2>
          {k === "bookmark" &&
            Object.keys(s.folders).map((x) => (
              <button
                key={x}
                className="row"
                onClick={() => check(toggle(checked, x))}
              >
                <span className="tick">{checked.includes(x) && <Check />}</span>
                {x}
              </button>
            ))}
          <div className="row">
            <input
              className="flex"
              maxLength={60}
              placeholder="Folder name"
              aria-invalid={duplicate}
              onKeyDown={(e) => {
                if (e.key === "Enter") saveFolder();
              }}
              value={q}
              onChange={(e) => set(e.target.value)}
            />
            <button
              className="secondary"
              disabled={!q.trim() || duplicate}
              title={duplicate ? "Folder already exists" : ""}
              onClick={saveFolder}
            >
              Create
            </button>
          </div>
          {k === "bookmark" && (
            <>
              <button
                className="primary"
                onClick={() => {
                  let folders = Object.fromEntries(
                    Object.entries(s.folders).map(([x, prev]) => [
                      x,
                      Array.from(
                        new Set([
                          ...prev.filter((i) => !ids.includes(i)),
                          ...(x === "All saved" || checked.includes(x)
                            ? ids
                            : []),
                        ]),
                      ),
                    ]),
                  );
                  update({ folders });
                  close();
                  toast("Saved locally");
                }}
              >
                Save {ids.length} {ids.length === 1 ? "startup" : "startups"}
              </button>
              <button
                className="red"
                onClick={() => {
                  update({
                    folders: Object.fromEntries(
                      Object.entries(s.folders).map(([x, list]) => [
                        x,
                        list.filter((i) => !ids.includes(i)),
                      ]),
                    ),
                  });
                  close();
                }}
              >
                Remove from all folders
              </button>
            </>
          )}
        </>
      ) : k === "focus" ? (
        <>
          <h2>Your Sector List</h2>
          <p>Choose up to four sectors.</p>
          <div className="row wrap">
            {sectors.map((x) => (
              <button
                className={"chip " + (focus.includes(x) ? "selected" : "")}
                key={x}
                disabled={!focus.includes(x) && focus.length === 4}
                onClick={() => pick(toggle(focus, x))}
              >
                {x}
              </button>
            ))}
          </div>
          <button
            className="primary"
            disabled={!focus.length}
            onClick={() => {
              update({ sectors: focus });
              close();
            }}
          >
            Save focus
          </button>
        </>
      ) : k === "lists" ? (
        <>
          <h2>Custom accounts</h2>
          <p>Paste handles separated by spaces, commas or new lines.</p>
          <textarea
            value={q}
            onChange={(e) => set(e.target.value)}
            placeholder="@founder @investor"
          />
          <div className="row wrap">
            {custom.map((x) => (
              <button
                className="chip"
                key={x}
                onClick={() => edit(toggle(custom, x))}
              >
                @{x} ×
              </button>
            ))}
          </div>
          <button
            className="primary"
            onClick={() => {
              update({
                lists: Array.from(
                  new Set([
                    ...custom,
                    ...q
                      .replaceAll("@", "")
                      .split(/[\s,]+/)
                      .filter(Boolean),
                  ]),
                ),
              });
              close();
            }}
          >
            Save changes
          </button>
        </>
      ) : k === "threads" ? (
        <>
          <h2>Threads</h2>
          {!s.threads.length && <p>No conversations yet.</p>}
          {s.threads.map((t) => (
            <button
              key={t.id}
              className="truncate left"
              onClick={() => go("chat", { thread: String(t.id) })}
            >
              {t.title || t.messages[0].q}
            </button>
          ))}
        </>
      ) : k === "draft" ? (
        <>
          <h2>Outreach draft</h2>
          <p>{v} · local preview</p>
          <textarea value={q} onChange={(e) => set(e.target.value)} />
          <button
            className="primary"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(q);
                toast("Draft copied");
              } catch {
                toast("Select the text to copy it manually");
              }
            }}
          >
            Copy draft
          </button>
          <small>No message will be sent.</small>
        </>
      ) : k === "connect" ? (
        <>
          <h2>{v}</h2>
          <p>
            Preview a connection locally. This does not grant access or send
            messages.
          </p>
          <button
            className="primary"
            onClick={() => {
              update({ channels: toggle(s.channels, v) });
              close();
            }}
          >
            {on ? "Disconnect preview" : "Simulate connection"}
          </button>
        </>
      ) : k === "rename-chat" ? (
        <>
          <h2>Rename chat</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!q.trim()) return;
              update({
                threads: s.threads.map((t) =>
                  String(t.id) === v ? { ...t, title: q.trim() } : t,
                ),
              });
              close();
            }}
          >
            <input
              autoFocus
              maxLength={80}
              value={q}
              placeholder="Conversation title"
              onChange={(e) => set(e.target.value)}
            />
            <button className="primary" disabled={!q.trim()}>
              Save
            </button>
          </form>
        </>
      ) : k === "delete-preview" ? (
        <>
          <h2>Delete account?</h2>
          <p>
            This is a preview. Your account and local data will stay intact.
          </p>
          <input
            placeholder="Type DELETE to confirm"
            value={q}
            onChange={(e) => set(e.target.value)}
          />
          <div className="between">
            <button onClick={close}>Cancel</button>
            <button
              className="secondary red"
              disabled={q !== "DELETE"}
              onClick={() => {
                close();
                toast("Preview complete. No data was deleted.");
              }}
            >
              Simulate deletion
            </button>
          </div>
        </>
      ) : k === "reset" || k === "delete-thread" ? (
        <>
          <h2>
            {k === "reset"
              ? "Reset this local demo?"
              : "Delete this local conversation?"}
          </h2>
          <p>This only changes the browser’s mock workspace.</p>
          <button
            className="primary"
            onClick={() => {
              if (k === "reset") {
                update(initialState);
                go("home");
              } else {
                update({
                  threads: s.threads.filter((x) => String(x.id) !== v),
                });
                if (v === p.thread) go("chat");
                else close();
              }
            }}
          >
            Confirm
          </button>
        </>
      ) : (
        <>
          <h2>Local preview</h2>
          <p>{v}</p>
          <button className="primary" onClick={close}>
            Done
          </button>
        </>
      )}
    </Sheet>
  );
}
export function Tour({
  step,
  set,
}: {
  step: number;
  set: (n: number) => void;
}) {
  const { go, modal } = useApp();
  const steps = [
    [
      "home",
      "Welcome to Frontrun",
      "We find startups months before they announce a round. Here’s how.",
    ],
    [
      "tracking",
      "How We Find Them",
      "We track what 10,000+ handpicked accounts follow on X.",
      "Your list turns their follows into a feed. It tracks who they follow, not who you follow.",
    ],
    [
      "reports",
      "Your Daily Report",
      "New startups in your sectors, every morning.",
      "Your first three are free. After that, you get a weekly top five.",
      "Pro adds the daily full network report.",
    ],
    [
      "home",
      "Your Feed",
      "The same startups, as the network follows them.",
      "Open a company to see who followed it.",
      "Free runs a day behind. Pro is live.",
    ],
    [
      "database",
      "Your Database",
      "Review startups in your sectors from the last seven days.",
      "Sort by who followed them or filter by sector.",
      "Pro opens every sector for 30 days.",
    ],
    [
      "chat",
      "Ask Anything",
      "Type what you want and get a list in seconds.",
      "Try “AI startups three or more investors followed this week.”",
    ],
    [
      "home",
      "You’re Set",
      "Your first startups are in your inbox now.",
      "Your next three daily reports are free.",
      "Preview Pro for the full network, exports and API access.",
    ],
  ];
  const [spot, setSpot] = useState<React.CSSProperties>({});
  useLayoutEffect(() => {
    const selector = [
      "",
      ".explore",
      ".reportRow",
      ".feed",
      ".dbMain",
      "textarea",
      "",
    ][step];
    const target = selector ? document.querySelector(selector) : null;
    if (!target) {
      setSpot({});
      return;
    }
    function measure() {
      const r = target!.getBoundingClientRect();
      const top = Math.max(1, r.top - (step === 1 ? -48 : 5)),
        left = Math.max(1, r.left - 5);
      setSpot({
        left,
        top,
        width: Math.min(innerWidth - left - 2, r.width + 10),
        height: Math.max(
          0,
          Math.min(innerHeight - top - 2, r.bottom + 5 - top),
        ),
      });
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(target);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [step]);
  function jump(n: number) {
    set(n === 7 ? -1 : n);
    go(steps[n]?.[0] || "reports");
  }
  const skip = () => set(-1);
  return (
    <>
      {spot.width !== undefined && (
        <div className="spot" aria-hidden="true" style={spot} />
      )}
      <Sheet title="Guided tour" cls={"walkthrough step" + step} close={skip}>
        <div className="between">
          <small>{step + 1} of 7</small>
          {step < 6 && <button onClick={skip}>Skip</button>}
        </div>
        <div aria-live="polite">
          <h3>{steps[step][1]}</h3>
          <ul>
            {steps[step].slice(2).map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
        <div className="row">
          <div className="row flex">
            {steps.map((x, i) => (
              <button
                key={x[1]}
                title={x[1]}
                aria-label={x[1]}
                aria-current={i === step ? "step" : undefined}
                className={i === step ? "dot active" : "dot"}
                onClick={() => jump(i)}
              />
            ))}
          </div>
          {step > 0 && step < 6 && (
            <button onClick={() => jump(step - 1)}>Back</button>
          )}
          {step === 6 && (
            <button
              className="primary small"
              onClick={() => {
                skip();
                modal("plans");
              }}
            >
              Start free trial
            </button>
          )}
          <button
            className={step === 6 ? "" : "primary small"}
            onClick={() => jump(step + 1)}
          >
            {step === 6 ? "Done" : "Next"}
          </button>
        </div>
      </Sheet>
    </>
  );
}
