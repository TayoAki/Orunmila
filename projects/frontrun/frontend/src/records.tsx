import React, { useState, useEffect } from "react";
import {
  Plus,
  Download,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Check,
  SlidersHorizontal,
  Rocket,
  LockKeyhole,
  Sun,
  CalendarDays,
  Building2,
  FileText,
  ArrowDown,
  ArrowUp,
  HatGlasses,
  X,
  Trash2,
} from "lucide-react";
import {
  useApp,
  Icon,
  Pop,
  Field,
  Save,
  Stack,
  Face,
  Close,
  Empty,
  Identity,
  Links,
  Tag,
  Sheet,
  Gate,
  Seg,
  Brand,
} from "./shared";
import {
  companies,
  Company,
  Store,
  historyCounts,
  fmt,
  dayKey,
  dateAt,
  lanes,
  short,
  ago,
  palette,
  toggle,
  includes,
  people,
} from "./data";
import { Skeleton } from "./network";
const colors = [
    "#9D7BF5",
    "#5B8DEF",
    "#9AB8DB",
    "#F2C46D",
    "#74DCAE",
    "#E57BB8",
  ],
  labels = ["AI", "Software", "DevTools", "Robotics", "Security", "Other"];
function counts(rows: Company[]) {
  const values = labels.map(() => 0);
  for (const c of rows) {
    const k = labels.indexOf(c.sector);
    values[k < 0 ? 5 : k]++;
  }
  return values;
}
const rank = (nums: number[]) =>
  nums
    .map((count, i) => ({ count, label: labels[i], color: colors[i] }))
    .filter((v) => v.count)
    .sort((a, b) => b.count - a.count);
function newEntry(c: Company, d: number) {
  return !d || (c.id * 17 + d) % 5 !== 0;
}

const vol = (d: number) => historyCounts[d] || 12 + ((d * 19) % 36);
const specialist = [
  ["Stealth Founders", "Founder signals from the network", "stealth"],
  [
    "Accelerator Cohorts",
    "Companies in new accelerator batches",
    "accelerator",
  ],
];
function reportRows(d: number, rep: string | undefined, s: Store) {
  const custom = rep?.startsWith("custom")
    ? s.reports[Number(rep.slice(6))]
    : undefined;
  const size =
    rep === "network-all"
      ? vol(d) + [38, 24, 39, 23, 20, 25, 27][d % 7]
      : rep === "stealth"
        ? 5 + ((d * 3) % 9)
        : rep === "accelerator"
          ? 11 + ((d * 5) % 12)
          : vol(d);
  const rows = Array.from(
    { length: size },
    (_, i) => companies[(5 + i + dayOffset(d)) % companies.length],
  );
  if (!custom) return rows;
  return rows.filter(
    (c) =>
      (custom.sector === "Any" || custom.sector === c.sector) &&
      (!lanes.includes(custom.source) || lanes[c.lane] === custom.source) &&
      c.count >= custom.minimum &&
      c.followers <= custom.ceiling,
  );
}
export function Reports() {
  const { s, modal, allowed, query, p, go, exportRows } = useApp(),
    exclusive = specialist.find((x) => x[2] === p.rep),
    rep = exclusive && !allowed("Max") ? "" : p.rep,
    net = rep === "network-all" || Boolean(exclusive),
    noun = rep === "stealth" ? "founders" : "companies",
    [unit, period] = useState("Day"),
    [open, set] = useState(["This week"]),
    [hover, tip] = useState(-1);
  const library = [
    [
      "Your Sector Report",
      s.sectors.join(", ") +
        " · your first 3 reports open, then the top 3 each day",
      "network",
    ],
    [
      "Frontrun Network Report",
      "Every new startup across the network · every day · last 90 days",
      "network-all",
    ],
    ...s.reports.map((r, i) => [
      r.name,
      r.cadence + " · " + r.sector,
      "custom" + i,
    ]),
  ];
  let report = exclusive || library.find((x) => x[2] === rep) || library[0];
  const days = React.useMemo(
    () =>
      Array.from({ length: 90 }, (_, d) =>
        !net && d >= 7 && !rep?.startsWith("custom")
          ? []
          : reportRows(d, rep, s),
      ),
    [rep, net, s],
  );
  const totals = (d: number) => days[d]?.length || 0;
  const weekly = (key: string) =>
    Array.from({ length: 7 }, (_, i) => reportRows(i, key, s).length).reduce(
      (a, b) => a + b,
      0,
    );
  const series =
    unit === "Day"
      ? days.slice().reverse()
      : Array.from({ length: 13 }, (_, i) =>
          days.slice(7 * i, 7 * i + 7).flat(),
        ).reverse();
  const bars = series.map((rows) => rows.length);
  useEffect(() => {
    tip(-1);
    set(["This week"]);
    period("Day");
  }, [rep]);

  function archive(label: string, start: number, n: number) {
    return (
      <div className="week" key={label}>
        <button
          className="row full"
          aria-expanded={open.includes(label)}
          onClick={() => set(toggle(open, label))}
        >
          {open.includes(label) ? <ChevronDown /> : <ChevronRight />}
          <strong>{label}</strong>
          <small className="push">
            {n} reports ·{" "}
            {Array.from({ length: n }, (_, i) => totals(i + start)).reduce(
              (a, b) => a + b,
            )}{" "}
            {noun}
          </small>
        </button>
        {open.includes(label) && (
          <>
            <div className="dateRow cap">
              <span>Date</span>
              <span>Volume</span>
              <span>Top sectors</span>
            </div>
            {Array.from({ length: n }, (_, i) => start + i).map((day) => (
              <button
                key={day}
                className="dateRow"
                disabled={!totals(day)}
                onClick={() => query({ day: dayKey(day), report: rep })}
              >
                <b>
                  {dateAt(day).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    weekday: "short",
                    year: "numeric",
                  })}
                </b>
                <span className="volume">
                  {totals(day)} {rep === "stealth" ? "Founders" : "Companies"}
                </span>
                <div className="row">
                  {rank(counts(days[day]))
                    .slice(0, 3)
                    .map(({ count, label }) => (
                      <Tag key={label} name={label + "  " + count} />
                    ))}
                  {rank(counts(days[day])).length > 3 && (
                    <small>+{rank(counts(days[day])).length - 3} more</small>
                  )}
                  {!totals(day) && <small>No activity</small>}
                </div>
              </button>
            ))}
          </>
        )}
      </div>
    );
  }
  return (
    <section className="reportPage">
      <div className="between">
        <h1>Notifications</h1>
        <button
          className="primary"
          onClick={() => modal(allowed() ? "report" : "plans")}
        >
          <Plus />
          Create report
        </button>
      </div>
      <div className="between repTab">
        <button className="chip" onClick={() => go("reports")}>
          <span className="disc">
            <FileText />
          </span>
          Reports <b className="blue">+84</b>
        </button>
        <button
          className="secondary"
          onClick={() => exportRows(reportRows(0, rep, s).map((c) => c.id))}
        >
          <Download />
          Export
        </button>
      </div>
      {!rep ? (
        <>
          <div className="reportLabel">Startup Reports · {library.length}</div>
          {library.map(([name, body, key], i) => (
            <button
              className="reportRow"
              key={key}
              onClick={() => query({ rep: key })}
            >
              <span className={"disc " + (i === 1 ? "black" : "")}>
                {i === 1 ? <Brand compact /> : <SlidersHorizontal />}
              </span>
              <b>{name}</b>
              {i === 1 && <small className="badge">Pro</small>}
              <span className="new">+{reportRows(0, key, s).length} today</span>
              <small className="flex truncate">{body}</small>
              <small>{weekly(key)} this week</small>
              <ChevronRight />
            </button>
          ))}
          {specialist.map(([x, desc, key], i) => (
            <React.Fragment key={x}>
              <div className="reportLabel">
                {i ? "Accelerator" : "Stealth"} Reports
              </div>
              <button
                className="reportRow"
                onClick={() =>
                  allowed("Max") ? query({ rep: key }) : modal("plans", "Max")
                }
              >
                <span className="disc">{i ? <Rocket /> : <HatGlasses />}</span>
                <b>{x}</b>
                {!allowed("Max") ? (
                  <>
                    <span className="blurred flex">
                      +28 today · Recently discovered accounts in your focus
                    </span>
                    <small className="row">
                      <LockKeyhole />
                      Upgrade to Max
                    </small>
                  </>
                ) : (
                  <>
                    <small className="badge">Max</small>
                    <span className="new">
                      +{reportRows(0, key, s).length} today
                    </span>
                    <small className="flex truncate">{desc}</small>
                    <small>{weekly(key)} this week</small>
                    <ChevronRight />
                  </>
                )}
              </button>
            </React.Fragment>
          ))}
        </>
      ) : (
        <>
          <button className="row muted" onClick={() => go("reports")}>
            <ChevronLeft /> All reports
          </button>
          <div className="row spaced">
            <span className="disc">
              <SlidersHorizontal />
            </span>
            <div>
              <h3>{report[0]}</h3>
              <small>{report[1]}</small>
            </div>
          </div>
          <div className="chart">
            <div className="between">
              <b>
                {report[0]}
                <small>Last 90 days</small>
              </b>
              <Seg values={["Day", "Week"]} active={unit} choose={period} />
            </div>
            <div className="between wrap">
              <span>
                <strong>{weekly(rep)}</strong> {noun}
              </span>
              <div className="row wrap">
                {labels.map((x, i) => (
                  <small key={x}>
                    <i style={{ background: colors[i] }} />
                    {x}
                  </small>
                ))}
              </div>
            </div>
            <div className="plot" onMouseLeave={() => tip(-1)}>
              {bars.map((n, i) => (
                <button
                  key={i + unit}
                  aria-label={
                    (unit === "Day"
                      ? fmt(89 - i)
                      : "Week ending " + fmt((12 - i) * 7)) +
                    " · " +
                    n +
                    " " +
                    noun
                  }
                  disabled={!n}
                  onFocus={() => tip(i)}
                  onBlur={() => tip(-1)}
                  onMouseEnter={() => tip(i)}
                  onClick={() => {
                    if (unit === "Day")
                      query({ day: dayKey(89 - i), report: rep });
                    else tip(i);
                  }}
                  style={{
                    height: (n / Math.max(1, ...bars)) * 100 + "%",
                    animationDelay: i * 14 + "ms",
                  }}
                >
                  {!!n &&
                    counts(series[i]).map((k, j) =>
                      k ? (
                        <span
                          key={j}
                          style={{ background: colors[j], flex: k }}
                        />
                      ) : null,
                    )}
                  {hover === i && n > 0 && (
                    <span
                      className={
                        "tip " + (i < bars.length * 0.35 ? "tipStart" : "")
                      }
                    >
                      <b>
                        {unit === "Day"
                          ? fmt(89 - i)
                          : fmt(Math.min(89, (12 - i) * 7 + 6)) +
                            " – " +
                            fmt((12 - i) * 7)}{" "}
                        · {n}
                      </b>
                      {rank(counts(series[i])).map(
                        ({ label, count, color }) => (
                          <small key={label}>
                            <i style={{ background: color }} />
                            {label}
                            <strong>{count}</strong>
                          </small>
                        ),
                      )}
                    </span>
                  )}
                </button>
              ))}
            </div>
            <div className="between">
              <small>{fmt(89)}</small>
              <small>{fmt(0)}</small>
            </div>
          </div>
          {archive("This week", 0, 7)}
          <button
            className="row spaced"
            aria-expanded={open.includes("archive")}
            onClick={() => set(toggle(open, "archive"))}
          >
            <ChevronDown />
            Archive
          </button>
          {open.includes("archive") && (
            <>
              {!net && !rep?.startsWith("custom") ? (
                <Empty>No earlier reports yet.</Empty>
              ) : (
                <>
                  {archive("December 2026", 7, 11)}
                  {archive("November 2026", 18, 30)}
                  {archive("October 2026", 48, 31)}
                  {archive("September 2026", 79, 11)}
                </>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
function useSelection(list: Company[]) {
  let [mode, start] = useState(false),
    [ids, mark] = useState<number[]>([]),
    { exportRows, bookmark } = useApp();
  const all = list.map((x) => x.id),
    selected = all.filter((x) => ids.includes(x));
  return {
    mode,
    ids: selected,
    cancel: () => {
      mark([]);
      start(false);
    },
    change: (i: number) => mark(toggle(ids, i)),
    all: () => mark(selected.length === all.length ? [] : all),
    button: (
      <button
        className="secondary"
        disabled={!mode && !list.length}
        onClick={() => {
          mark([]);
          start(!mode);
        }}
      >
        {mode ? (
          "Cancel"
        ) : (
          <>
            <Check />
            Select
          </>
        )}
      </button>
    ),
    bar: mode && !!selected.length && (
      <div className="bulk">
        <button onClick={() => exportRows(selected)}>
          <Download />
          CSV
        </button>
        <button className="primary" onClick={() => bookmark(selected)}>
          Save {selected.length}{" "}
          {selected.length === 1 ? "startup" : "startups"} <ChevronDown />
        </button>
      </div>
    ),
  };
}
function Table({
  list,
  sel,
  day = false,
  sort,
  change,
  masked = false,
}: {
  list: Company[];
  sel: ReturnType<typeof useSelection>;
  day?: boolean;
  sort?: string;
  change?: (v: string) => void;
  masked?: boolean;
}) {
  const { company, modal } = useApp(),
    [loading, set] = useState(true);
  const { p } = useApp(),
    scope = day
      ? p.day + String(p.section)
      : [p.tab, p.a, p.b, p.batch].join("/");
  useEffect(() => {
    set(true);
    let t = setTimeout(() => set(false), 350);
    return () => clearTimeout(t);
  }, [scope]);
  let d = day
      ? Math.max(
          0,
          Array.from({ length: 90 }, (_, i) => dayKey(i)).indexOf(p.day),
        )
      : 0,
    stealth = (day ? p.rep : p.tab) === "stealth",
    accelerator = (day ? p.rep : p.tab) === "accelerator";
  let headers = [
    stealth ? "Founder" : day ? "Company" : "Startup",
    stealth ? "Background" : accelerator ? "Program" : "About",
    "Sector",
    "Followers",
    day ? "Followed by" : "Flagged",
    "Links",
    "Save",
  ];
  return (
    <div
      className={
        "tabular " + (day ? "daytable " : "") + (sel.mode ? "selecting" : "")
      }
    >
      <div className="gridrow thead">
        {sel.mode && (
          <button
            aria-label="Select all on this page"
            role="checkbox"
            aria-checked={
              sel.ids.length === list.length
                ? true
                : sel.ids.length
                  ? "mixed"
                  : false
            }
            className="tick"
            onClick={sel.all}
          >
            {sel.ids.length ? (
              sel.ids.length === list.length ? (
                <Check />
              ) : (
                "−"
              )
            ) : null}
          </button>
        )}
        {headers.map((x, i) => (
          <button
            className={"col" + i}
            aria-label={x}
            key={x}
            disabled={!change || ![0, 3, 4].includes(i)}
            onClick={() => change?.(x)}
          >
            {x}
            {sort?.replace("-", "") === x &&
              (sort.startsWith("-") ? (
                <ArrowUp size={12} />
              ) : (
                <ArrowDown size={12} />
              ))}
          </button>
        ))}
      </div>
      {loading ? (
        <Skeleton />
      ) : masked ? (
        <div className="lockhost">
          <Skeleton />
          <Gate title="See all the startups in this report" />
        </div>
      ) : !list.length ? (
        <Empty>Nothing matches these filters.</Empty>
      ) : (
        list.map((c) => (
          <div
            className={"gridrow " + (sel.ids.includes(c.id) ? "marked" : "")}
            key={c.id}
            onClick={() =>
              sel.mode
                ? sel.change(c.id)
                : stealth
                  ? modal("founder", String(c.id))
                  : company(c)
            }
          >
            {sel.mode && (
              <button
                className="tick"
                aria-label={"Select " + c.name}
                role="checkbox"
                aria-checked={sel.ids.includes(c.id)}
              >
                {sel.ids.includes(c.id) && <Check />}
              </button>
            )}
            <button className="col0 left">
              {stealth ? (
                <span className="row identity">
                  <Face i={c.source} size={32} />
                  <span className="min truncate">
                    {people[c.source]}
                    <small>{c.id % 2 ? "Repeat founder" : "Technical"}</small>
                  </span>
                </span>
              ) : (
                <Identity c={c} />
              )}
              {(!day || newEntry(c, d)) && <small className="new">New</small>}
            </button>
            <span className="col1">
              {stealth
                ? "Previously at " + c.name + " · " + c.sector
                : accelerator
                  ? ["YC", "Speedrun", "SPC"][c.id % 3] +
                    " · Winter 2027 · " +
                    c.bio
                  : c.bio}
            </span>
            <div className="col2">
              <Tag name={c.sector} />
            </div>
            <span className="col3">{c.followers.toLocaleString("en-US")}</span>
            <span className="col4">
              {day ? (
                <Stack n={c.count} i={c.source} size={22} />
              ) : (
                ago(c.hours)
              )}
            </span>
            <div className="col5">
              <Links c={c} />
            </div>
            <div className="col6">
              <Save c={c} />
            </div>
          </div>
        ))
      )}
    </div>
  );
}
export function Daily() {
  let { p, query, allowed, s, exportRows } = useApp(),
    exit = () => query({ day: "", section: "", report: "" }, true),
    d =
      Array.from({ length: 90 }, (_, i) => i).find(
        (i) => dayKey(i) === p.day,
      ) || 0,
    [q, set] = useState(""),
    [sector, choose] = useState("All sectors"),
    [sort, order] = useState("Most followed"),
    network = p.rep === "network-all",
    custom = p.rep?.startsWith("custom")
      ? s.reports[Number(p.rep.slice(6))]
      : undefined,
    special = specialist.find((x) => x[2] === p.rep);
  let all = reportRows(d, p.rep, s),
    fresh = all.filter((c) => newEntry(c, d)),
    base = p.section ? fresh : all,
    list = base
      .filter(
        (c) =>
          (sector === "All sectors" || c.sector === sector) &&
          includes(
            q,
            c.name,
            c.bio,
            c.handle,
            p.rep === "stealth" ? people[c.source] : "",
          ),
      )
      .sort((a, b) =>
        sort === "Name"
          ? a.name.localeCompare(b.name)
          : sort === "Most followers"
            ? b.followers - a.followers
            : sort === "Earliest"
              ? b.hours - a.hours
              : b.count - a.count,
      );
  let masked = special
      ? !allowed("Max")
      : !allowed() && (network || d > 2 || !!custom),
    sel = useSelection(masked ? [] : list);
  return (
    <Sheet title="Daily report" close={exit} cls="daily">
      <div className="row wrap">
        <div className="flex">
          <h1>{fmt(d, true)}</h1>
          <small>
            {special?.[0] ||
              custom?.name ||
              (network ? "Frontrun Network Report" : "Your Sector Report")}{" "}
            · {all.length} {p.rep === "stealth" ? "founders" : "companies"}
          </small>
        </div>
        {sel.button}
        {!sel.mode && (
          <button
            className="secondary"
            disabled={!list.length}
            onClick={() => exportRows(list.map((c) => c.id))}
          >
            <Download />
            Export {p.section ? "new" : "all"}
          </button>
        )}
        <Close click={exit} />
      </div>
      <div className="row wrap dayFilters">
        <Seg
          values={["All " + all.length, "New " + fresh.length]}
          active={p.section ? "New " + fresh.length : "All " + all.length}
          choose={(v) =>
            query({ section: v.startsWith("New") ? "new" : "" }, true)
          }
        />
        <select
          aria-label="Sector"
          value={sector}
          onChange={(e) => choose(e.target.value)}
        >
          {["All sectors", ...new Set(all.map((c) => c.sector))].map((v) => (
            <option value={v} key={v}>
              {v} ·{" "}
              {base.filter((c) => v === "All sectors" || v === c.sector).length}
            </option>
          ))}
        </select>
        <select
          aria-label="Sort"
          value={sort}
          onChange={(e) => order(e.target.value)}
        >
          {["Most followed", "Earliest", "Most followers", "Name"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <Field value={q} set={set} placeholder="Search" />
      </div>
      <div className="scroll">
        <Table list={list} day sel={sel} masked={masked} />
      </div>
      {sel.bar}
    </Sheet>
  );
}
function dayOffset(d: number) {
  return d * 23;
}
function Calendar({
  start,
  end,
  apply,
}: {
  start: number;
  end: number;
  apply: (a: number, b: number) => void;
}) {
  let [m, month] = useState(
      dateAt(start).getMonth() - 11 + 12 * (dateAt(start).getFullYear() - 2026),
    ),
    [a, from] = useState(start),
    [b, to] = useState(end),
    [first, pick] = useState(true),
    [hover, highlight] = useState<number | null>(null),
    endDay = !first && hover !== null ? hover : b,
    base = new Date(2026, 11 + m, 1, 12);
  return (
    <div className="calendar">
      <div className="between">
        {[7, 14, 30, 90].map((n) => (
          <button
            key={n}
            aria-pressed={start === n - 1 && end === 0}
            data-done
            onClick={() => apply(n - 1, 0)}
          >
            {n === 90 ? "All time" : n + " days"}
          </button>
        ))}
      </div>
      <div className="between">
        <Icon title="Previous month" click={() => month(m - 1)}>
          <ChevronLeft />
        </Icon>
        <b>
          {base.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
        </b>
        <Icon title="Next month" click={() => month(Math.min(0, m + 1))}>
          <ChevronRight />
        </Icon>
      </div>
      <div className="dates" onMouseLeave={() => highlight(null)}>
        {"SMTWTFS".split("").map((x, i) => (
          <small key={i}>{x}</small>
        ))}
        {Array.from(
          {
            length:
              7 *
              Math.ceil(
                (base.getDay() + new Date(2026, 12 + m, 0).getDate()) / 7,
              ),
          },
          (_, i) => {
            let day = new Date(2026, 11 + m, 1 - base.getDay() + i, 12),
              n = Math.round((+dateAt(0) - +day) / 86400000);

            return (
              <button
                key={i}
                aria-label={fmt(n, true)}
                disabled={n < 0}
                onMouseEnter={() => highlight(n)}
                onFocus={() => highlight(n)}
                aria-pressed={n === a || n === b}
                className={
                  n === a || n === endDay
                    ? "endpoint"
                    : n <= Math.max(a, endDay) && n >= Math.min(a, endDay)
                      ? "range"
                      : day.getMonth() !== base.getMonth()
                        ? "muted"
                        : ""
                }
                onKeyDown={(e) => {
                  let k = (
                    {
                      ArrowLeft: -1,
                      ArrowRight: 1,
                      ArrowUp: -7,
                      ArrowDown: 7,
                    } as Record<string, number>
                  )[e.key];
                  if (k) {
                    e.preventDefault();
                    e.currentTarget.parentElement
                      ?.querySelectorAll("button")
                      [i + k]?.focus();
                  }
                }}
                onClick={() => {
                  highlight(null);
                  if (first) {
                    from(n);
                    to(n);
                  } else {
                    from(Math.max(n, a));
                    to(Math.min(n, a));
                  }
                  pick(!first);
                }}
              >
                {day.getDate()}
              </button>
            );
          },
        )}
      </div>
      <div className="between">
        <small>
          {fmt(Math.max(a, endDay))} – {fmt(Math.min(a, endDay))}
        </small>
        <button className="primary small" data-done onClick={() => apply(a, b)}>
          Apply
        </button>
      </div>
    </div>
  );
}
export function DatabasePage() {
  let { p, go, query, s, update, allowed, toast, modal } = useApp(),
    tab =
      p.tab === "stealth"
        ? "Stealth"
        : p.tab === "accelerator"
          ? "Accelerator"
          : "Startups",
    premium = tab !== "Startups",
    locked = premium && !allowed("Max"),
    [drawer, show] = useState(false),
    [sort, reorder] = useState("Flagged"),
    [save, saving] = useState(false),
    [name, rename] = useState(""),
    [editing, edit] = useState(-1),
    [closed, fold] = useState(["Followers", "Age"]),
    [limit, more] = useState(25);
  let q = p.q || "",
    sectors = p.sector?.split(",") || [],
    a = Number(p.a ?? (premium ? 13 : 29)),
    b = Number(p.b ?? 0),
    filters = Object.entries(p).filter(
      ([k, v]) => !["tab", "company", "batch", "a", "b"].includes(k) && v,
    ),
    active = filters.length > 0 || !!p.a || !!p.b;
  const matches = (ignore = "", override = "") =>
    companies.filter(
      (c) =>
        (!p.batch ||
          p.batch === "All" ||
          (tab === "Stealth"
            ? ["Technical", "Repeat founders"][c.id % 2]
            : ["YC", "Speedrun", "SPC"][c.id % 3]) === p.batch) &&
        includes(q, c.name, c.bio, c.handle, premium ? people[c.source] : "") &&
        (ignore === "lane"
          ? !override || lanes[c.lane] === override
          : !p.lane || lanes[c.lane] === p.lane) &&
        (ignore === "presence"
          ? hasPresence(c, override)
          : hasPresence(c, p.presence)) &&
        (ignore === "sector"
          ? c.sector === override
          : !sectors.length || sectors.includes(c.sector)) &&
        c.followers >= Number(p.min || 0) &&
        c.followers < Number(p.max || 1e9) &&
        c.age >= Number(p.young || 0) &&
        c.age < Number(p.old || 1e9) &&
        Math.floor(c.hours / 24) <= a &&
        Math.floor(c.hours / 24) >= b,
    );
  function hasPresence(c: Company, v: string) {
    return (
      !v ||
      v === "All" ||
      v === "On X" ||
      (v === "LinkedIn" ? c.id % 3 === 0 : c.id % 5 === 0)
    );
  }
  let data = matches();
  const dup = s.searches.some(
    (x, i) =>
      i !== editing && name.trim().toLowerCase() === x.name.toLowerCase(),
  );
  let sorted = [...data].sort(
    (x, y) =>
      (sort.includes("Founder")
        ? people[x.source].localeCompare(people[y.source])
        : sort.includes("Startup")
          ? x.name.localeCompare(y.name)
          : sort.includes("Followers")
            ? y.followers - x.followers
            : x.hours - y.hours) * (sort.startsWith("-") ? -1 : 1),
  );
  let list = sorted.slice(0, limit),
    sel = useSelection(locked ? [] : list);
  useEffect(() => {
    sel.cancel();
    show(false);
    reorder("Flagged");
    more(25);
    saving(false);
  }, [tab]);
  const criteria = JSON.stringify([filters, a, b, p.batch]);
  useEffect(() => {
    sel.cancel();
    more(25);
  }, [criteria]);
  useEffect(() => {
    function esc(e: KeyboardEvent) {
      if (e.key === "Escape" && drawer) show(false);
    }
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [drawer]);
  function group(x: string, body: React.ReactNode) {
    return (
      <section>
        <button
          className="between cap full"
          aria-expanded={!closed.includes(x)}
          onClick={() => fold(toggle(closed, x))}
        >
          {x}
          <ChevronDown
            size={14}
            style={{ rotate: closed.includes(x) ? "0deg" : "180deg" }}
          />
        </button>
        {!closed.includes(x) && body}
      </section>
    );
  }
  function opts(key: string, values: string[]) {
    return values.map((x) => (
      <button
        key={x}
        aria-pressed={(p[key] || values[0]) === x}
        className="row radio"
        onClick={() => query({ [key]: x === values[0] ? "" : x })}
      >
        <i />
        {x}
        <small className="push">{matches(key, x).length}</small>
      </button>
    ));
  }
  function numeric(one: string, two: string, arr: number[]) {
    return (
      <>
        <div className="wrap row">
          {arr.map((x) => (
            <button
              className={"chip " + (p[two] === String(x) ? "selected" : "")}
              key={x}
              onClick={() =>
                query({
                  [one]: "",
                  [two]: p[two] === String(x) ? "" : String(x),
                })
              }
            >
              Under {short(x)}
              {two === "old" ? "d" : ""}
            </button>
          ))}
        </div>
        <div className="row spaced">
          {[one, two].map((x, i) => (
            <input
              key={x}
              type="number"
              min="0"
              value={p[x] || ""}
              placeholder={i ? "Max" : "Min"}
              onChange={(e) => query({ [x]: e.target.value }, true)}
            />
          ))}
        </div>
      </>
    );
  }
  const rail = (
    <aside className={"dbRail " + (drawer ? "opened" : "")}>
      <div className="row railHead">
        <SlidersHorizontal /> Filters{" "}
        {!!filters.length && <span className="new">{filters.length}</span>}
        <span className="flex" />
        {drawer && <Close click={() => show(false)} />}
      </div>
      <div className="scroll">
        {!!s.searches.length &&
          group(
            "Saved searches",
            s.searches.map((x, i) => (
              <div className="row" key={i}>
                <button
                  className="flex truncate left"
                  onClick={() => {
                    go("database", x.filters);
                    show(false);
                    saving(false);
                  }}
                >
                  {x.name}
                </button>
                <Icon
                  title="Rename saved search"
                  click={() => {
                    edit(i);
                    rename(x.name);
                    saving(true);
                  }}
                >
                  <span>✎</span>
                </Icon>
                <Icon
                  title="Delete search"
                  click={() => (
                    saving(false),
                    update({ searches: s.searches.filter((_, j) => j !== i) })
                  )}
                >
                  <Trash2 size={14} />
                </Icon>
              </div>
            )),
          )}
        {group(
          "Lists",
          <button
            className={"row radio own " + (!p.lane ? "chosen" : "")}
            aria-pressed={!p.lane}
            onClick={() => query({ lane: "" })}
          >
            <i />
            <b className="min">
              Your sectors
              <small className="truncate">{s.sectors.join(", ")}</small>
            </b>
            <small className="push">{matches("lane").length}</small>
          </button>,
        )}
        {group(
          "Network lists",
          lanes.map((x) => (
            <button
              className="row radio"
              aria-pressed={p.lane === x}
              key={x}
              onClick={() => query({ lane: p.lane === x ? "" : x })}
            >
              <i />
              {x}
            </button>
          )),
        )}
        {group(
          "Presence",
          opts("presence", ["All", "On X", "LinkedIn", "Website only"]),
        )}
        {group(
          "Sector",
          Object.keys(palette).map((x) => (
            <button
              className="row radio box"
              aria-pressed={sectors.includes(x)}
              key={x}
              onClick={() => query({ sector: toggle(sectors, x).join(",") })}
            >
              <i />
              {x}
              <small className="push">{matches("sector", x).length}</small>
            </button>
          )),
        )}
        {group(
          "Followers",
          numeric("min", "max", [100, 500, 1000, 5000, 10000]),
        )}
        {group("Age", numeric("young", "old", [30, 90, 180, 365]))}
      </div>
      {save ? (
        <form
          className="row saveSearch"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim() || dup) return;
            update({
              searches:
                editing === -1
                  ? [
                      ...s.searches,
                      {
                        name: name.trim(),
                        filters: Object.fromEntries(
                          Object.entries(p).filter(([k]) => k !== "company"),
                        ),
                      },
                    ]
                  : s.searches.map((x, i) =>
                      i === editing ? { ...x, name: name.trim() } : x,
                    ),
            });
            saving(false);
            rename("");
            toast(editing === -1 ? "Search saved" : "Search renamed");
            edit(-1);
          }}
        >
          <input
            autoFocus
            maxLength={60}
            placeholder={editing === -1 ? "Name this search" : "Rename search"}
            aria-invalid={dup}
            title={dup ? "Name already in use" : ""}
            value={name}
            onKeyDown={(e) => {
              if (e.key === "Escape") saving(false);
            }}
            onChange={(e) => rename(e.target.value)}
          />
          <button className="primary small" disabled={!name.trim() || dup}>
            {dup ? "Name taken" : "Save"}
          </button>
          <button
            type="button"
            aria-label="Cancel"
            onClick={() => saving(false)}
          >
            ×
          </button>
        </form>
      ) : (
        <div className="row railFoot">
          <button
            disabled={!active}
            onClick={() => go("database", { tab: p.tab })}
          >
            Clear all
          </button>
          <button
            disabled={!active}
            onClick={() => {
              edit(-1);
              rename("");
              saving(true);
            }}
          >
            Save search
          </button>
        </div>
      )}
    </aside>
  );
  return (
    <div className="db">
      <div className="dbHead">
        <div className="between">
          <div>
            <h1>Database</h1>
            <small>
              {locked ? 0 : data.length}{" "}
              {tab === "Stealth" ? "people building" : "startups"} · {fmt(a)} –{" "}
              {fmt(b)}
            </small>
          </div>
          {!locked && sel.button}
        </div>
        <div className="seg dbTabs">
          {["Startups", "Stealth", "Accelerator"].map((x, i) => {
            let I = [Building2, HatGlasses, Rocket][i];
            return (
              <button
                key={x}
                className={x === tab ? "chosen" : ""}
                onClick={() =>
                  go("database", {
                    tab: i ? x.toLowerCase() : "",
                    a: p.a,
                    b: p.b,
                  })
                }
              >
                <span className="disc">
                  <I />
                </span>
                {x}
                {!i && (
                  <small>{premium ? companies.length : data.length}</small>
                )}
              </button>
            );
          })}
        </div>
      </div>
      <div className="dbBody">
        {drawer && (
          <button
            className="screenCover"
            aria-label="Close filters"
            onClick={() => show(false)}
          />
        )}
        {locked ? (
          <aside className="dbRail lockedRail">
            <div className="row railHead">
              <SlidersHorizontal /> Filters
            </div>
          </aside>
        ) : (
          rail
        )}
        <div className="dbMain">
          <div className="row dbBar">
            {!locked && (
              <Icon cls="mobileOnly" title="Filters" click={() => show(true)}>
                <SlidersHorizontal />
              </Icon>
            )}
            <Field
              value={q}
              set={(q) => query({ q }, true)}
              placeholder={
                "Search " +
                (tab === "Stealth"
                  ? "people"
                  : premium
                    ? "companies"
                    : "startups")
              }
            />
            <div className="seg">
              <button
                className={a === 0 ? "chosen" : ""}
                onClick={() => query({ a: "0", b: "0" })}
              >
                <span className="disc">
                  <Sun />
                </span>
                Today
              </button>
              <Pop
                title="Calendar"
                cls={a ? "chosen" : "dateBtn"}
                keep
                trigger={
                  <>
                    <span className="disc">
                      <CalendarDays />
                    </span>
                    {fmt(a)} – {fmt(b)}
                  </>
                }
              >
                <Calendar
                  start={a}
                  end={b}
                  apply={(x, y) => query({ a: String(x), b: String(y) })}
                />
              </Pop>
            </div>
          </div>
          {!!filters.length && !locked && (
            <div className="row tokens">
              {filters.map(([k, v]) => (
                <button
                  key={k}
                  className="chip"
                  onClick={() =>
                    query(
                      k === "a" || k === "b" ? { a: "", b: "" } : { [k]: "" },
                    )
                  }
                >
                  {k === "max" || k === "old"
                    ? "Under "
                    : k === "min" || k === "young"
                      ? "From "
                      : k === "a" || k === "b"
                        ? "Days "
                        : ""}
                  {v}
                  <X size={12} />
                </button>
              ))}
            </div>
          )}
          <div className="scroll dbResults" key={tab + JSON.stringify(filters)}>
            {locked ? (
              <div className="lockhost">
                <Skeleton />
                <Gate
                  title={
                    tab === "Stealth"
                      ? "Stealth founders"
                      : "Accelerator cohorts"
                  }
                  tier="Max"
                  body={
                    tab === "Stealth"
                      ? "Founders building before the company exists. Part of Max, with full history, custom accounts and accelerator access."
                      : "Explore new companies by program and batch."
                  }
                />
              </div>
            ) : (
              <>
                {premium && (
                  <div className="row spaced">
                    <small>Simulated Max view</small>
                    <Seg
                      values={
                        tab === "Stealth"
                          ? ["All", "Technical", "Repeat founders"]
                          : ["All", "YC", "Speedrun", "SPC"]
                      }
                      active={p.batch || "All"}
                      choose={(x) => query({ batch: x })}
                    />
                  </div>
                )}
                <Table
                  list={list}
                  sel={sel}
                  sort={sort}
                  change={(v) => reorder(sort === v ? "-" + v : v)}
                />
                {data.length > limit && (
                  <div className="empty">
                    <b>{data.length - limit} more startups in your sectors</b>
                    <p>
                      {allowed()
                        ? "Show the next group of results"
                        : "Free shows the top 25 of the last 7 days."}
                    </p>
                    <button
                      className="primary"
                      onClick={() =>
                        allowed() ? more(limit + 25) : modal("plans")
                      }
                    >
                      {allowed() ? "Load more" : "Start free trial"}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
          {sel.bar}
        </div>
      </div>
    </div>
  );
}
