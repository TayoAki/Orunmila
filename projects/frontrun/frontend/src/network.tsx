import React, { useState, useEffect } from "react";
import {
  Check,
  ChevronRight,
  Plus,
  LockKeyhole,
  Users,
  UserCheck,
  CalendarDays,
  ArrowLeft,
  X,
  Search,
} from "lucide-react";
import {
  useApp,
  Pop,
  Pick,
  Close,
  Logo,
  Tag,
  Face,
  Stack,
  Field,
  Save,
  Volume,
  Source,
  Arrow,
  Empty,
  Icon,
  Seg,
  Identity,
  Links,
  Sheet,
  Gate,
  asset,
} from "./shared";
import {
  companies,
  people,
  handles,
  short,
  ago,
  palette,
  toggle,
  includes,
  lanes,
  codes,
  laneCounts,
  laneDescs,
  firms,
  funds,
  rosters,
  employer,
} from "./data";
export function Home() {
  let { s, update, go, p, query, modal, allowed, company } = useApp(),
    [more, expand] = useState(false),
    [search, show] = useState(false);
  let selected = p.sectors?.split(",") || [],
    aud = Number(p.aud || 0),
    src = p.source || "",
    date = p.date || "Today",
    q = p.q || "";
  const [loading, spin] = useState(true);
  useEffect(() => {
    spin(true);
    const timer = setTimeout(() => spin(false), 260);
    return () => clearTimeout(timer);
  }, [q, date, src, aud, p.sectors]);
  const follows = (c: (typeof companies)[number], v: string) => {
    const id = handles.indexOf(v.slice(1));
    return id >= c.source && id < c.source + c.count;
  };
  let list = companies.filter(
    (c) =>
      c.hours <
        ({ Today: 24, "Last 7 days": 168, "Last 30 days": 720 }[date] || 720) &&
      (!selected.length || selected.includes(c.sector)) &&
      (!aud || c.followers < aud) &&
      (!src ||
        (src.startsWith("@") ? follows(c, src) : c.count >= parseInt(src))) &&
      includes(q, c.name, c.bio, c.handle, c.sector),
  );
  let active = !!(p.sectors || aud || src || p.date || q);
  const field = (
    <Field
      placeholder="Search the feed"
      value={q}
      set={(q) => query({ q }, true)}
    />
  );
  function filter(
    title: string,
    key: string,
    items: string[],
    icon: React.ReactNode,
  ) {
    return (
      <Pop title={title} trigger={icon} cls={"icon " + (p[key] ? "blue" : "")}>
        <small className="cap">{title}</small>
        {items.map((v, i) => (
          <Pick
            key={v}
            label={
              v.startsWith("@") ? (
                <>
                  {v}
                  <small className="push">
                    {
                      companies.filter((c) => c.hours < 24 && follows(c, v))
                        .length
                    }
                  </small>
                </>
              ) : (
                v
              )
            }
            on={
              (p[key] || "") ===
              (i
                ? key === "aud"
                  ? String([0, 100, 500, 1000, 5000, 10000][i])
                  : v
                : "")
            }
            click={() =>
              query({
                [key]: i
                  ? key === "aud"
                    ? String([0, 100, 500, 1000, 5000, 10000][i])
                    : v
                  : "",
              })
            }
          />
        ))}
      </Pop>
    );
  }
  return (
    <div className="feedWrap">
      <div className="feed">
        <div className="feednav">
          <Pop
            title="For You"
            cls="foryou"
            align="center"
            keep
            trigger={
              <>
                For You <small>{active ? list.length : 758}</small> <Arrow />
              </>
            }
          >
            <small className="cap">Sectors</small>
            <Pick
              box
              on={!selected.length}
              label="All sectors"
              click={() => query({ sectors: "" })}
            />
            {Object.keys(palette).map((x) => (
              <Pick
                key={x}
                box
                on={selected.includes(x)}
                label={
                  <>
                    {x}
                    <small className="push">
                      {companies.filter((c) => c.sector === x).length}
                    </small>
                  </>
                }
                click={() => query({ sectors: toggle(selected, x).join(",") })}
              />
            ))}
          </Pop>
          <Icon
            title="Lists"
            cls="listPlus"
            click={() => modal(allowed() ? "lists" : "plans")}
          >
            <Plus size={21} />
          </Icon>
        </div>
        {!!selected.length && (
          <div className="row tokens">
            {selected.map((x) => (
              <button
                className="chip"
                key={x}
                onClick={() =>
                  query({ sectors: toggle(selected, x).join(",") })
                }
              >
                {x} <X size={13} />
              </button>
            ))}
          </div>
        )}
        {!allowed() && (
          <div className="promo row">
            <span className="bubble">
              <LockKeyhole size={19} />
            </span>
            <div className="flex">
              <b>758 followed today</b>
              <div>
                Pro sees them live, as the network follows them. 7 days free.
              </div>
            </div>
            <button className="primary small" onClick={() => modal("plans")}>
              Start free trial
            </button>
          </div>
        )}
        <div className="filters row">
          <span className="flex">{date}</span>
          {active && (
            <button className="blue" onClick={() => go("home")}>
              Clear filters
            </button>
          )}
          <Icon title="Search" cls="tinysearch" click={() => show(!search)}>
            <Search size={18} />
          </Icon>
          {filter(
            "Followers",
            "aud",
            [
              "Any followers",
              "Under 100",
              "Under 500",
              "Under 1K",
              "Under 5K",
              "Under 10K",
            ],
            <Users size={18} />,
          )}
          {filter(
            "Followed by",
            "source",
            [
              "Any convergence",
              "2+ tracked accounts",
              "3+ tracked accounts",
              "5+ tracked accounts",
              ...people.slice(0, 17).map((_, i) => "@" + handles[i]),
            ],
            <UserCheck size={18} />,
          )}
          {filter(
            "Date: " + date,
            "date",
            ["Today", "Last 7 days", "Last 30 days"],
            <CalendarDays size={17} />,
          )}
        </div>
        {search && <div className="searchline">{field}</div>}
        {loading && <Skeleton />}
        {!loading && !list.length && (
          <Empty>Nothing matches these filters.</Empty>
        )}
        {!loading &&
          list.map((c, i) => (
            <article
              key={c.id}
              className="post"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" && e.currentTarget === e.target)
                  company(c);
              }}
              onClick={() => company(c)}
            >
              <Logo i={c.id} size={44} />
              <div className="min flex">
                <div className="row postTitle">
                  <span className="truncate">
                    <b>{c.name}</b> <small>@{c.handle}</small>
                  </span>
                  <Source c={c} />
                  <small>· {ago(c.hours)} ·</small>
                  <Tag name={c.sector} />
                </div>
                <p>
                  {i >= 7 && !allowed()
                    ? "Unlock the full description with Pro."
                    : c.bio}
                </p>
                <div className="row bottom">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      go("tracking", { person: String(c.source) });
                    }}
                  >
                    <Stack i={c.source} n={Math.min(c.count, 4)} size={22} />
                  </button>
                  <span className="flex" />
                  <Volume c={c} />
                  <Save c={c} />
                </div>
              </div>
            </article>
          ))}
        {!loading &&
          !allowed() &&
          list.length > 0 &&
          companies.slice(28, 41).map((c) => (
            <button
              className="post tailPost full left"
              key={"tail" + c.id}
              aria-label="Locked startup"
              onClick={() => modal("plans")}
            >
              <Logo i={c.id} size={44} />
              <div className="flex">
                <div className="between">
                  <b>{c.name}</b>
                  <Tag name={c.sector} />
                </div>
                <p>{c.bio}</p>
                <Face i={c.source} size={22} />
              </div>
              <LockKeyhole size={16} />
            </button>
          ))}
      </div>
      {!p.company && (
        <aside className="highlights">
          <div>
            {field}
            {s.hiddenTrend ? (
              <button
                className="blue spaced"
                onClick={() => update({ hiddenTrend: false })}
              >
                Show Trending 24h
              </button>
            ) : (
              <div className="trends">
                <div className="row">
                  <h3 className="flex">Trending 24h</h3>
                  <Close click={() => update({ hiddenTrend: true })} />
                </div>
                {companies.slice(5, more ? 15 : 10).map((c, i) => (
                  <button
                    className="trend row"
                    key={i}
                    onClick={() => company(c)}
                  >
                    <small>{String(i + 1).padStart(2, "0")}</small>
                    <Logo i={c.id} size={34} />
                    <span>
                      <b>{c.name}</b>
                      <small>
                        {c.sector} · {c.count} follows
                      </small>
                    </span>
                  </button>
                ))}
                <button className="blue" onClick={() => expand(!more)}>
                  {more ? "Show less" : "Show more"}
                </button>
              </div>
            )}
            <footer>
              {["Terms", "Privacy", "Docs", "API"].map((x) => (
                <React.Fragment key={x}>
                  <button
                    onClick={() =>
                      go(x === "API" ? "developer" : x.toLowerCase())
                    }
                  >
                    {x}
                  </button>{" "}
                  ·{" "}
                </React.Fragment>
              ))}
              © 2026 Frontrun
            </footer>
          </div>
        </aside>
      )}
    </div>
  );
}
function Track({ ids, detail = false }: { ids: number[]; detail?: boolean }) {
  let { s, update, toast } = useApp(),
    on = ids.every((i) => s.tracked.includes(i));
  return (
    <button
      className="secondary small"
      onClick={(e) => {
        e.stopPropagation();
        update({
          tracked: on
            ? s.tracked.filter((x) => !ids.includes(x))
            : Array.from(new Set([...s.tracked, ...ids])),
        });
        toast(on ? "Removed from tracking" : "Tracking updated");
      }}
    >
      {on ? (
        <>
          <Check size={14} />
          Tracking{ids.length > 1 ? " all" : ""}
        </>
      ) : detail ? (
        "Add to your tracking list"
      ) : (
        "Track" +
        (ids.length > 1
          ? " " + ids.filter((i) => !s.tracked.includes(i)).length
          : "")
      )}
    </button>
  );
}
const groups = [
  [
    "Generalist",
    "Crypto",
    "Deep Tech",
    "AI",
    "Software",
    "Consumer",
    "Fintech",
    "Data & Infra",
    "Dev Tools",
    "Robotics",
    "Bio & Health",
  ],
  [
    "AI",
    "Data & Infra",
    "Dev Tools",
    "Fintech",
    "Robotics",
    "Software",
    "Crypto",
    "Consumer",
    "Space / Defense",
  ],
  [
    "Frontier",
    "Neolabs",
    "Media and voice",
    "Open source",
    "Robotics",
    "Bio and science",
    "China",
  ],
  ["Crypto Research", "AI Research"],
  ["Generalist", "Crypto"],
  ["Crypto", "AI", "Robotics", "Media"],
  ["Generalist", "AI"],
  ["Generalist", "AI", "Crypto"],
];
const memberIds = (name: string) => rosters[name] || [];
const laneOf = (name: string) => firms.findIndex((a) => a.includes(name));
const topicOf = (name: string) => {
  const l = laneOf(name),
    items = groups[l] || groups[0];
  if (/Crypto|Dragonfly|Polychain|Electric Capital/.test(name))
    return items.find((t) => t.includes("Crypto")) || items[0];
  if (/Sequoia|General Catalyst|Accel|Benchmark/.test(name))
    return "Generalist";
  if (l === 0)
    return items[
      [0, 0, 2, 3, 0, 1, 4, 0, 2, 5, 1, 6, 7, 0, 5, 6, 0, 1, 8, 1][
        firms[0].indexOf(name)
      ] ?? 0
    ];
  if (l === 1)
    return items[
      [0, 0, 3, 2, 5, 2, 7, 3, 1, 5, 2, 0][firms[1].indexOf(name)] ?? 0
    ];
  if (l === 2)
    return items[[0, 0, 0, 1, 0, 3, 2, 3, 4, 5][firms[l].indexOf(name)]];
  if (l === 3) return items[name.includes("Paradigm") ? 0 : 1];
  return (
    items.find((t) => name.toLowerCase().includes(t.toLowerCase())) ||
    items[(firms[l]?.indexOf(name) || 0) % items.length]
  );
};
function weekly(name: string) {
  const ids = memberIds(name),
    seed = Math.max(0, firms.flat().indexOf(name)),
    total =
      name === "Hunters"
        ? 160
        : name === "Andreessen Horowitz"
          ? 181
          : Math.min(179, ids.length * 5 + 17 + (seed % 11));
  const audit =
    name === "Hunters"
      ? [
          [39, 30, 24, 16, 24, 16, 11],
          [12, 8, 2, 1, 1, 3, 3],
          [0, 1, 11, 0, 15, 1, 0],
        ]
      : name === "Andreessen Horowitz"
        ? [
            [53, 23, 27, 28, 22, 16, 12],
            [2, 0, 1, 4, 0, 0, 0],
            [3, 3, 8, 6, 2, 4, 0],
          ]
        : null;
  const today = audit?.[0][0] ?? Math.ceil(total / 4);
  const days = (counts: number[]) =>
    counts.flatMap((n, d) => Array<number>(n).fill(d));
  const timeline = audit ? days(audit[0]) : [];
  const rows = Array.from({ length: total }, (_, j) => ({
    c: companies[(j + seed * 7 + 18) % companies.length],
    day:
      timeline[j] ??
      (j < today ? 0 : 1 + Math.floor(((j - today) * 6) / (total - today))),
    by: [] as number[],
  }));
  const entries = new Map<number, typeof rows>();
  ids.forEach((id) => entries.set(id, []));
  function add(row: (typeof rows)[number], id: number, day: number) {
    if (row.by.includes(id)) return;
    row.by.push(id);
    entries.get(id)!.push({ ...row, day });
  }
  // Use recorded day totals while keeping the people and companies fictional.
  if (audit)
    for (let member = 0; member < 2; member++) {
      const id = ids[member];
      const picked = new Set<number>();
      for (const [i, day] of days(audit[member + 1]).entries()) {
        const options = rows.filter((r) => !picked.has(r.c.id) && r.day <= day);
        const exact = options.filter((r) => r.day === day);
        const choices = i % 4 && exact.length ? exact : options;
        const row = choices[(i * 17 + seed + member) % choices.length];
        picked.add(row.c.id);
        add(row, id, day);
      }
    }
  const pool = audit ? ids.slice(2) : ids;
  rows.forEach((row, k) => {
    if (!pool.length) return;
    const goal =
      1 +
      ((k * 7 + seed) % 3) +
      (k % 19 === 0 ? Math.min(pool.length - 1, 7) : 0);
    const from = (k * 17 + Math.floor(k / pool.length)) % pool.length;
    for (let m = 0; m < pool.length && row.by.length < goal; m++)
      add(row, pool[(from + m) % pool.length], row.day);
  });
  for (const list of entries.values()) list.sort((a, b) => a.day - b.day);
  return { rows, entries, today };
}
const histories = new Map<string, ReturnType<typeof weekly>>();
function historyOf(name: string) {
  if (!histories.has(name)) histories.set(name, weekly(name));
  return histories.get(name)!;
}
const volumeOf = (id: number) =>
  historyOf(employer[id]).entries.get(id)?.length || 0;
const bioOf = (id: number) =>
  [
    ["Partner", "Investor", "Principal"],
    ["Founder", "Product", "Engineering"],
    ["Research scientist", "Engineer"],
    ["Researcher", "PhD candidate"],
    ["Mentor", "Partner"],
    ["Operator", "Engineer"],
    ["Angel investor"],
    ["Scout", "Early-stage investor", "Curator"],
  ][laneOf(employer[id])]?.[id % 2] || "Investor";

const baseline = [22, 38, 14, 1, 6, 1, 1, 4];
export function Explore() {
  let { p, s, go, query, allowed, modal } = useApp(),
    lane = codes.indexOf(p.lane),
    lead = p.view === "leaderboard",
    q = p.q || "",
    firm = p.firm,
    person = (i: number) => query({ person: String(i) }),
    [scope, filter] = useState("All"),
    [cat, category] = useState("All"),
    [period, time] = useState("30d");
  const topics = groups[lane] || (q && !lead ? groups[0] : []),
    selectedCat = topics.includes(cat) ? cat : "All";
  const trackCount = (i: number) =>
    Math.max(
      0,
      baseline[i] +
        firms[i]
          .flatMap(memberIds)
          .reduce(
            (sum, id) =>
              sum +
              Number(s.tracked.includes(id)) -
              Number([0, 2, 5, 7].includes(id)),
            0,
          ),
    );
  useEffect(() => {
    category("All");
    filter("All");
    check([]);
  }, [lane, lead]);
  useEffect(() => {
    check([]);
  }, [q, scope, cat]);
  let names = lane < 0 ? [...new Set(firms.flat())] : firms[lane],
    visible = names.filter(
      (n, i) =>
        includes(q, n) &&
        (selectedCat === "All" || topicOf(n) === selectedCat) &&
        (scope === "All" ||
          (scope === "Crypto" && topicOf(n).includes("Crypto")) ||
          (scope === "VC" && firms[0].includes(n)) ||
          (scope === "Tracked by you" &&
            memberIds(n).some((id) => s.tracked.includes(id)))),
    );
  let ppl = people
    .map((x, i) => i)
    .filter(
      (i) =>
        names.includes(employer[i]) &&
        includes(q, people[i], handles[i], employer[i]) &&
        (selectedCat === "All" || topicOf(employer[i]) === selectedCat) &&
        (scope === "All" ||
          (scope === "Tracked by you" && s.tracked.includes(i)) ||
          (scope === "Custom" && s.lists.includes(handles[i])) ||
          (scope === "Crypto" && topicOf(employer[i]).includes("Crypto")) ||
          (scope === "VC" && laneOf(employer[i]) === 0) ||
          (lead && lanes[laneOf(employer[i])] === scope)),
    );
  const openFirm = (n: string) => {
    let k = firms.findIndex((a) => a.includes(n));
    if (k === 6) return person(memberIds(n)[0]);
    go("tracking", { lane: codes[k], firm: n });
    category("All");
  };
  const cards = (items: string[]) => (
    <div className="grid firms">
      {items.map((n) => {
        let ids = memberIds(n),
          tracked = ids.filter((k) => s.tracked.includes(k)).length;
        return (
          <div className="firm" key={n}>
            <button className="full left" onClick={() => openFirm(n)}>
              <span className="row">
                <img
                  className="firmLogo"
                  src={asset(
                    "funds/" +
                      funds[firms[laneOf(n)].indexOf(n) % funds.length],
                  )}
                />
                <span className="min">
                  <b className="truncate">{n}</b>
                  <small>
                    {ids.length} people · {tracked} tracked
                  </small>
                </span>
              </span>
              <span className="stack">
                {ids.slice(0, 4).map((id) => (
                  <Face key={id} i={id} size={21} />
                ))}
              </span>
            </button>
            <div className="row">
              <button className="secondary small" onClick={() => openFirm(n)}>
                Preview <Arrow />
              </button>
              <Track ids={ids} />
            </div>
          </div>
        );
      })}
    </div>
  );
  const [chosen, check] = useState<number[]>([]);
  const catalog = (
    <div className="catalogTable">
      <div className="row peopleHead">
        <button
          className="tick"
          title="Select everyone"
          role="checkbox"
          aria-checked={
            chosen.length === ppl.length
              ? true
              : chosen.length
                ? "mixed"
                : false
          }
          onClick={() => check(chosen.length === ppl.length ? [] : ppl)}
        >
          {chosen.length > 0 && <Check />}
        </button>
        <span>Account</span>
        <span>Firm</span>
        <span>Category</span>
        <span>7d</span>
        <span>30d</span>
        {!!chosen.length && <Track ids={chosen} />}
      </div>
      {ppl.map((i) => (
        <div className="row" key={i}>
          <button
            className="tick"
            aria-label={"Select " + people[i]}
            role="checkbox"
            aria-checked={chosen.includes(i)}
            onClick={() => check(toggle(chosen, i))}
          >
            {chosen.includes(i) && <Check />}
          </button>
          <button className="row left" onClick={() => person(i)}>
            <Face i={i} size={30} />
            <b>
              {people[i]}
              <small>@{handles[i]}</small>
            </b>
          </button>
          <span>
            <button onClick={() => openFirm(employer[i])}>{employer[i]}</button>
          </span>
          <span>{topicOf(employer[i])}</span>
          <span>{volumeOf(i)}</span>
          <span>{volumeOf(i) * 4}</span>
          <Track ids={[i]} />
        </div>
      ))}
    </div>
  );
  const members = (ids: number[]) => (
    <div className="grid firms">
      {ids.map((i) => (
        <div key={i} className="firm">
          <button className="row left" onClick={() => person(i)}>
            <Face i={i} size={36} />
            <span>
              <b>{people[i]}</b>
              <small>@{handles[i]}</small>
            </span>
          </button>
          <p>
            {bioOf(i)} · {firm || topicOf(employer[i])}
            <br />
            {volumeOf(i)} discoveries
          </p>
          <Track ids={[i]} />
        </div>
      ))}
    </div>
  );
  return (
    <section className={"pad explore " + (lane >= 0 || lead ? "drill" : "")}>
      <div className="row">
        {lane >= 0 && (
          <Icon
            title="Back"
            click={() => {
              category("All");
              go("tracking", firm ? { lane: p.lane } : {});
            }}
          >
            <ArrowLeft size={18} />
          </Icon>
        )}
        <h1>{lead ? "Leaderboard" : firm || lanes[lane] || "Tracking"}</h1>
      </div>
      <div className="between sub">
        {lane >= 0 ? (
          <span>
            <button onClick={() => go("tracking")}>Tracking</button> ›{" "}
            <button onClick={() => go("tracking", { lane: p.lane })}>
              {lanes[lane]}
            </button>{" "}
            {firm ? " › " + firm : ""}
          </span>
        ) : (
          <span>
            {lead
              ? "Who followed startups first, before two or more tracked accounts joined."
              : "Every account available to track. Their follows become your signal."}
          </span>
        )}
        <small style={{ display: lead ? "none" : undefined }}>
          {lane < 0
            ? "12,070 accounts · the whole network, tracked for you"
            : laneCounts[lane].toLocaleString("en-US") +
              " accounts · you track " +
              trackCount(lane)}
        </small>
      </div>
      <div className="row exploreBar">
        <Seg
          values={["Explore Accounts", "Leaderboard"]}
          active={lead ? "Leaderboard" : "Explore Accounts"}
          choose={(v) => {
            category("All");
            filter("All");
            go("tracking", v === "Leaderboard" ? { view: "leaderboard" } : {});
          }}
        />
        <Field
          value={q}
          set={(q) => query({ q, firm: "" }, true)}
          placeholder={
            lane < 0
              ? "Search by name, handle, or firm"
              : "Search " + lanes[lane] + " accounts"
          }
        />
      </div>
      {lead ? (
        <>
          <div className="between leaderTools">
            <Seg values={["All", ...lanes]} active={scope} choose={filter} />
            <Seg
              values={["30d", "90d", "All Time"]}
              active={period}
              choose={time}
            />
          </div>
          <div className="lockhost board">
            <div className="dataTable">
              <div>
                <span>Rank</span>
                <span>Account</span>
                <span>List</span>
                <span>Startups followed</span>
                <span>Hit rate</span>
                <span>First calls</span>
              </div>
              {allowed() ? (
                ppl
                  .filter((i) => scope === "All" || lanes[i % 8] === scope)
                  .map((i, j) => (
                    <button key={i} onClick={() => person(i)}>
                      <span>{j + 1}</span>
                      <b className="row">
                        <Face i={i} />
                        {people[i]}
                      </b>
                      <span>{lanes[i % 8]}</span>
                      <span>
                        {(32 - j) *
                          (period === "30d" ? 1 : period === "90d" ? 3 : 6)}
                      </span>
                      <span>{60 - j * 2}%</span>
                      <span>{20 - j}</span>
                    </button>
                  ))
              ) : (
                <div className="blockedRanks" aria-hidden="true">
                  {people.slice(0, 12).map((name, i) => (
                    <div key={name}>
                      <span>{i + 1}</span>
                      <b className="row">
                        <Face i={i} />
                        {name}
                      </b>
                      <span>{lanes[i % 8]}</span>
                      <span>{(33 - i) * (period === "30d" ? 1 : 3)}</span>
                      <span>{54 - i}%</span>
                      <span>{15 - i}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {!allowed() && (
              <Gate
                title="Who finds startups first"
                body="Every tracked account ranked by startups followed, hit rate and first calls."
              />
            )}
          </div>
        </>
      ) : firm ? (
        <>
          <Discover key={firm} name={firm} />
          {members(memberIds(firm))}
        </>
      ) : lane < 0 && !q ? (
        <>
          <h2>
            Your Lists <small>{1 + s.lists.length}</small>
          </h2>
          <div className="grid network">
            <button className="card personal" onClick={() => modal("focus")}>
              <div className="between">
                <h3>Your Sector List</h3>
                <span className="chip">
                  <Users size={13} />
                  12k
                </span>
              </div>
              <p>
                The full Frontrun network, filtered to the sectors you picked.
                It makes your daily report.
              </p>
              <span className="row avatarBand">
                <Stack i={2} n={6} max={6} size={30} />
                <small>+12k</small>
              </span>
              <small>12,070 accounts</small>
            </button>
            {s.lists.map((x) => (
              <button className="card" key={x} onClick={() => modal("lists")}>
                <h3>@{x}</h3>
                <small>Custom source</small>
              </button>
            ))}
            <button
              className="card tune"
              onClick={() => modal(allowed() ? "lists" : "plans")}
            >
              <span className="bubble">
                {allowed() ? <Plus /> : <LockKeyhole size={18} />}
              </span>
              <b>Tune Your List</b>
              <p>
                Add or drop any account across the network. Shows up in Home,
                Explore and Reports · 7 days free
              </p>
            </button>
          </div>
          <h2>Frontrun Network</h2>
          <div className="grid network">
            {lanes.map((x, i) => (
              <button
                className="card"
                key={x}
                onClick={() => {
                  category("All");
                  go("tracking", { lane: codes[i] });
                }}
              >
                <div className="between">
                  <h3>{x}</h3>
                  <span className="chip">
                    <Users size={13} />
                    {short(laneCounts[i])}
                  </span>
                </div>
                <p>{laneDescs[i]}</p>
                <div className="row orgs">
                  {[0, 1, 2, 3, 4].map((k) => (
                    <img
                      key={k}
                      src={asset("funds/" + funds[(i * 5 + k) % 17])}
                    />
                  ))}
                  <small>+{firms[i].length - 5} more</small>
                </div>
                <div className="row">
                  <Stack i={i} n={4} size={21} />
                  <small className="flex">
                    {trackCount(i)} of {laneCounts[i].toLocaleString("en-US")}{" "}
                    tracked
                  </small>
                  <span className="bubble">
                    <ChevronRight size={15} />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          {q && (
            <Seg
              cls="searchScope"
              values={["All", "Crypto", "VC", "Custom", "Tracked by you"]}
              active={scope}
              choose={filter}
            />
          )}
          {(lane >= 0 || q) && (
            <div className={"lanePills " + (lane < 0 ? "searchPills" : "")}>
              {lane >= 0 && (
                <small className="cap">Sectors in {lanes[lane]}</small>
              )}
              <div className="seg pills" role="tablist">
                {["All", ...topics].map((x) => (
                  <button
                    key={x}
                    role="tab"
                    className={x === selectedCat ? "chosen" : ""}
                    aria-selected={x === selectedCat}
                    onClick={() => category(x)}
                  >
                    {lane < 0 && x === "All" ? "All categories" : x}{" "}
                    <small>
                      {x === "All"
                        ? lane >= 0
                          ? laneCounts[lane].toLocaleString("en-US")
                          : ""
                        : names
                            .filter((n) => topicOf(n) === x)
                            .reduce((n, x) => n + memberIds(x).length, 0)}
                    </small>
                  </button>
                ))}
              </div>
            </div>
          )}
          {lane !== 6 && (!q || !!visible.length) && (
            <>
              <small className="cap">
                {lane === 0 || lane < 0 ? "Firms" : lanes[lane]} ·{" "}
                {visible.length}
              </small>
              {cards(visible)}
            </>
          )}
          {(q || lane === 6) && (
            <>
              <div className="cap peopleCount">People · {ppl.length}</div>
              {ppl.length ? (
                q ? (
                  catalog
                ) : (
                  members(ppl)
                )
              ) : (
                <Empty>No accounts match.</Empty>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
export function Skeleton() {
  return (
    <div className="skeleton">
      {Array.from({ length: 9 }, (_, i) => (
        <div key={i} style={{ animationDelay: i * 0.07 + "s" }} />
      ))}
    </div>
  );
}
function Discover({ name, person }: { name: string; person?: number }) {
  let { s, allowed, modal, company, update, query } = useApp(),
    [span, change] = useState("7d"),
    [pending, load] = useState(false),
    tracked = person !== undefined && s.tracked.includes(person),
    left = Math.max(0, 5 - s.unlocks.length),
    unlocked = allowed() || tracked || s.unlocks.includes(name),
    group = person === undefined ? name : employer[person],
    history = historyOf(group),
    rows =
      person === undefined ? history.rows : history.entries.get(person) || [],
    n = name === "Andreessen Horowitz" && !unlocked ? 183 : rows.length;
  useEffect(() => {
    if (!pending) return;
    const handle = setTimeout(() => load(false), 430);
    return () => clearTimeout(handle);
  }, [pending]);

  return (
    <section className="discover">
      {person === undefined && (
        <div className="row spread">
          <img
            alt=""
            className="firmLogo"
            src={asset(
              "funds/" +
                funds[
                  Math.max(
                    0,
                    firms.find((a) => a.includes(name))?.indexOf(name) ?? 0,
                  ) % funds.length
                ],
            )}
          />
          <h3 className="flex">
            {name}
            <small>
              {memberIds(name).length} members · {n} discoveries
            </small>
          </h3>
          {["Today", "7 days", "30 days", "All time"].map((x, i) => (
            <b key={x}>
              {pending
                ? "—"
                : [
                    history.today,
                    n,
                    name === "Hunters" ? 712 : Math.round(n * 3.49),
                    name === "Hunters" ? 5393 : Math.round(n * 8.28),
                  ][i]}
              <small>{x}</small>
            </b>
          ))}
        </div>
      )}
      <div className="between">
        <b>
          {pending ? "—" : n} startups followed　
          <small style={{ display: "inline" }}>
            {
              (
                {
                  "7d": "Last 7 days",
                  "30d": "Last 30 days",
                  "6mo": "Last 6 months",
                  All: "All time",
                } as Record<string, string>
              )[span]
            }
          </small>
        </b>
        <Seg
          values={["7d", "30d", "6mo", "All"]}
          active={span}
          choose={(v) => (v === "7d" || allowed() ? change(v) : modal("plans"))}
        />
      </div>
      <div className="history">
        <div className="hist header">
          <span>Startup</span>
          <span>Sector</span>
          <span>Followers</span>
          {person === undefined && <span>Followed by</span>}
          <span>Links</span>
          <span>Followed</span>
        </div>
        {pending ? (
          <Skeleton />
        ) : unlocked ? (
          rows.map(({ c, day, by }) => (
            <div className="hist" key={c.id}>
              <button onClick={() => company(c)}>
                <Identity c={c} size={30} />
              </button>
              <Tag name={c.sector} />
              <span>{short(c.followers)}</span>
              {person === undefined && (
                <span className="stack">
                  {by.slice(0, 3).map((id) => (
                    <button
                      key={id}
                      title={people[id]}
                      onClick={() => query({ person: String(id) })}
                    >
                      <Face i={id} size={19} />
                    </button>
                  ))}
                  {by.length > 3 && (
                    <button
                      className="extraBy"
                      title={by.map((x) => people[x]).join(", ")}
                      onClick={() =>
                        modal("resource", by.map((x) => people[x]).join(", "))
                      }
                    >
                      +{by.length - 3}
                    </button>
                  )}
                </span>
              )}
              <div className="row">
                <Links c={c} />
                <Save c={c} />
              </div>
              <span>{!day ? "Today" : day + "d ago"}</span>
            </div>
          ))
        ) : (
          <div className="empty lookGate">
            <Skeleton />
            <h3>
              {left
                ? "Preview seven days of discoveries"
                : "You’ve used your 5 free looks"}
            </h3>
            {!left && (
              <small>
                Upgrade to Pro to open every account, every startup.
              </small>
            )}
            <button
              className="primary accent"
              onClick={() =>
                left
                  ? (load(true), update({ unlocks: [...s.unlocks, name] }))
                  : modal("plans")
              }
            >
              {left ? "Use 1 free look" : "Upgrade to Pro"}
            </button>
          </div>
        )}
      </div>
      <div className="between">
        <small>
          {tracked ? "On your list · last 7 days free · " : ""}
          {allowed() ? "Full history" : left + " of 5 free looks left"}
        </small>
        {person !== undefined && (
          <div className="between memberAction">
            <small>
              {tracked
                ? "On your tracking list"
                : "Get everything @" +
                  handles[person] +
                  " follows in your reports."}
            </small>
            <Track detail ids={[person]} />
          </div>
        )}
      </div>
    </section>
  );
}
export function Member() {
  let { query, p, modal } = useApp(),
    i = Math.abs(Math.floor(Number(p.person))) % people.length || 0,
    exit = () => query({ person: "" }, true);
  return (
    <Sheet title="Discoveries" close={exit} cls="member">
      <div className="row">
        <Face i={i} size={38} />
        <b className="flex">
          {people[i]}{" "}
          <button
            aria-label="Preview X profile"
            onClick={() => modal("resource", "x.com/" + handles[i])}
          >
            𝕏
          </button>
          <small>
            @{handles[i]} · {employer[i]}
          </small>
        </b>
        <Close click={exit} />
      </div>
      <Discover key={i} name={people[i]} person={i} />
    </Sheet>
  );
}
