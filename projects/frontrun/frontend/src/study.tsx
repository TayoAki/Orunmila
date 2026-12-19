"use client";
import React, { useEffect, useState, useRef } from "react";
import {
  House,
  Search,
  Bell,
  MessageCircle,
  Bookmark,
  Database,
  Code,
  Users,
  Settings,
  LogOut,
  Compass,
  ChevronsUpDown,
  Plus,
  Trash2,
  CreditCard,
  ExternalLink,
} from "lucide-react";
import {
  Store,
  initialState,
  companies,
  Company,
  routes,
  people,
  handles,
} from "./data";
import {
  App,
  Context,
  Overlay,
  Params,
  Icon,
  Brand,
  Face,
  Pop,
  useApp,
} from "./shared";
import { Home, Explore, Member } from "./network";
import { Reports, Daily, DatabasePage } from "./records";
import { Chat, Saved, SettingsPage, Team, Developer } from "./workspace";
import { Dialog, CompanyCard, Tour } from "./overlays";
import { Welcome, Onboarding, PublicPage } from "./public";
const nav = [House, Search, Bell, MessageCircle, Bookmark, Database, Code];
const names = [
  "Home",
  "Explore",
  "Notifications",
  "Chat",
  "Saved",
  "Database",
  "API / MCP",
];
const key = "frontrun-study-v1";
function readURL() {
  let a = (window as any).__images
    ? new URL(location.hash.slice(1) || "/home", "https://example.test")
    : new URL(location.href);
  let path = a.pathname.split("/")[1] || "home";
  return {
    page: routes.includes(path) ? path : "home",
    p: Object.fromEntries(a.searchParams),
  };
}
function Sidebar() {
  let { page, p, s, go, modal, startTour } = useApp();
  return (
    <aside className="sidebar">
      <button
        className="brandBtn"
        aria-label="Public homepage"
        onClick={() => go("welcome")}
      >
        <Brand />
      </button>
      <nav>
        {nav.map((I, i) => (
          <button
            key={i}
            title={names[i]}
            aria-label={names[i]}
            aria-current={page === routes[i] ? "page" : undefined}
            onClick={() => go(routes[i])}
          >
            <I size={23} strokeWidth={page === routes[i] ? 2 : 1.6} />
            <span>{names[i]}</span>
            {i === 2 && !s.seen && <sup>1</sup>}
          </button>
        ))}
      </nav>
      {page === "chat" && (
        <div className="threads">
          <button className="row" onClick={() => go("chat")}>
            <Plus size={16} />
            New chat
          </button>
          <small>Threads</small>
          {s.threads.map((t) => (
            <div
              className={"row " + (p.thread === String(t.id) ? "active" : "")}
              key={t.id}
            >
              <button
                className="flex truncate"
                onClick={() => go("chat", { thread: String(t.id) })}
              >
                {t.title || t.messages[0].q}
              </button>
              <Icon
                title="Delete local chat"
                click={() => modal("delete-thread", String(t.id))}
              >
                <Trash2 size={13} />
              </Icon>
            </div>
          ))}
        </div>
      )}
      <div className="account">
        <button
          title="Switch mock plan"
          className="usage"
          aria-label="Preview plans and usage"
          onClick={() => modal("plans")}
        >
          <span>
            <span className="blue">◴</span>{" "}
            {Math.min(
              100,
              24 + s.threads.reduce((n, t) => n + t.messages.length, 0) * 3,
            )}
            % used
          </span>
          <b>{s.plan}</b>
        </button>
        <Pop
          cls="person"
          title="Account"
          align="left"
          trigger={
            <>
              <Face i={11} size={35} />
              <div className="flex min">
                <b className="truncate">{s.name}</b>
                <small className="truncate">@{s.handle}</small>
              </div>
              <ChevronsUpDown size={16} />
            </>
          }
        >
          {[
            [Users, "Team", () => go("team")],
            [Settings, "Settings", () => go("settings")],
            [Compass, "Take the tour", startTour],
            [CreditCard, "Preview plans", () => modal("plans")],
            [ExternalLink, "Public website", () => go("welcome")],
            [LogOut, "Sign out", () => go("welcome")],
          ].map(([I, t, fn]: any) => (
            <button className="row" key={t} onClick={fn}>
              <I size={16} />
              {t}
            </button>
          ))}
        </Pop>
      </div>
    </aside>
  );
}
export default function Study({ initial }: { initial: string }) {
  const [s, set] = useState<Store>(initialState),
    [ready, init] = useState(false),
    [{ page, p }, route] = useState({ page: initial, p: {} as Params }),
    [layers, layer] = useState<Overlay[]>([]),
    [tour, step] = useState(-1),
    [notice, msg] = useState(""),
    timer = useRef<ReturnType<typeof setTimeout> | null>(null),
    main = useRef<HTMLElement>(null),
    restoring = useRef(false),
    offsets = useRef(new Map<string, number>());
  const viewId = JSON.stringify([
    page,
    p.lane,
    p.firm,
    p.rep,
    p.thread,
    p.folder,
    p.topic,
    p.month,
    p.sector,
    p.id,
    p.view,
  ]);
  React.useLayoutEffect(() => {
    const el = main.current || document.querySelector<HTMLElement>(".public");
    if (!el) return;
    const y = restoring.current ? offsets.current.get(viewId) || 0 : 0;
    restoring.current = false;
    el.scrollTo(0, y);
    const record = () => offsets.current.set(viewId, el.scrollTop);
    el.addEventListener("scroll", record);
    const observer = new ResizeObserver(() => {
      if (y && el.scrollTop === 0 && el.scrollHeight > y + el.clientHeight)
        el.scrollTop = y;
    });
    if (y && el.firstElementChild) observer.observe(el.firstElementChild);
    const cleanup = setTimeout(() => observer.disconnect(), 900);
    return () => {
      clearTimeout(cleanup);
      observer.disconnect();
      el.removeEventListener("scroll", record);
    };
  }, [viewId, ready]);
  useEffect(() => {
    const pending = s.threads.flatMap((t) => t.messages.at(-1)?.started || []);
    if (!pending.length) return;
    const timer = setTimeout(
      () =>
        set((old) => ({
          ...old,
          threads: old.threads.map((t) => {
            const active = t.messages.at(-1);
            if (!active?.started || Date.now() - active.started < 12000)
              return t;
            const [next, ...queue] = t.queue || [];
            return {
              ...t,
              queue,
              messages: [
                ...t.messages.slice(0, -1),
                { ...active, started: undefined, elapsed: 12 },
                ...(next ? [{ ...next, started: Date.now() }] : []),
              ],
            };
          }),
        })),
      Math.max(10, Math.min(...pending) + 12000 - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [s.threads]);
  const update = (a: Partial<Store>) => set((o) => ({ ...o, ...a })),
    toast = (m: string) => {
      msg(m);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => msg(""), 2900);
    };
  const modal = (kind: string, value?: string, ids?: number[]) =>
      layer((a) => [...a, { kind, value, ids }]),
    close = () => layer((a) => a.slice(0, -1));
  function go(page: string, q: Params = {}, replace = false) {
    restoring.current = false;
    let p = Object.fromEntries(
        Object.entries(q).filter(([k, v]) => v !== "" && v != null),
      ),
      str = new URLSearchParams(p).toString(),
      url =
        ((window as any).__images ? "#" : "") +
        "/" +
        page +
        (str ? "?" + str : "");
    if (
      (window as any).__images
        ? location.hash !== url
        : location.pathname + location.search !== url
    )
      history[replace ? "replaceState" : "pushState"]({}, "", url);
    route({ page, p });
    layer([]);
  }
  const query = (v: Params, r = false) => go(page, { ...p, ...v }, r);
  useEffect(() => {
    try {
      set({
        ...initialState,
        ...JSON.parse(localStorage.getItem(key) || "{}"),
      });
    } catch {}
    function back() {
      restoring.current = true;
      route(readURL());
      layer([]);
      step(-1);
    }
    back();
    init(true);
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(
          key,
          JSON.stringify(s, (k, v) => (k === "preview" ? undefined : v)),
        );
      } catch {
        toast("Local storage is full. Changes will last until refresh.");
      }
  }, [s, ready]);
  useEffect(() => {
    if (page === "reports") update({ seen: true });
    document.title =
      (names[routes.indexOf(page)] || page) + " · frontrun research demo";
  }, [
    page,
    p.lane,
    p.firm,
    p.rep,
    p.thread,
    p.folder,
    p.topic,
    p.month,
    p.sector,
    p.id,
    p.view,
  ]);
  useEffect(() => {
    function keydown(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      if (layers.length) close();
      else if (tour >= 0) step(-1);
      else if (p.company) query({ company: "" }, true);
      else if (p.person) query({ person: "" }, true);
      else if (p.day) query({ day: "", section: "", report: "" }, true);
      else if (p.signin || p.signup) query({ signin: "", signup: "" }, true);
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  });
  const allowed = (tier = "Pro") =>
    s.plan === "Max" || (tier === "Pro" && s.plan === "Pro");
  const company = (c: Company) => query({ company: c.handle });
  function bookmark(ids: number[]) {
    if (!allowed()) modal("plans");
    else modal("bookmark", "", ids);
  }
  function exportRows(ids: number[]) {
    if (!allowed()) return modal("plans");
    const founders = (page === "reports" ? p.rep : p.tab) === "stealth";
    let lines = ids
      .map((i) => companies[i])
      .filter(Boolean)
      .map((c) =>
        [
          founders ? people[c.source] : c.name,
          founders ? handles[c.source] : c.handle,
          c.sector,
          c.followers,
          c.count,
        ]
          .map((v) => '"' + String(v).replaceAll('"', '""') + '"')
          .join(","),
      );
    let a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          [
            (founders ? "Founder" : "Company") +
              ",Handle,Sector,Followers,Tracked follows",
            ...lines,
          ].join("\r\n"),
        ],
        { type: "text/csv" },
      ),
    );
    a.download = founders ? "demo-founders.csv" : "demo-companies.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast("Mock CSV exported");
  }
  let ctx: Context = {
    s,
    update,
    page,
    p,
    go,
    query,
    modal,
    close,
    toast,
    allowed,
    company,
    bookmark,
    exportRows,
    startTour: () => {
      go("home");
      step(0);
    },
  };
  let View = [
    Home,
    Explore,
    Reports,
    Chat,
    Saved,
    DatabasePage,
    Developer,
    SettingsPage,
    Team,
  ][routes.indexOf(page)];
  let c = companies.find((x) => x.handle === p.company);
  return (
    <App.Provider value={ctx}>
      <div className={"study " + s.theme}>
        {View ? (
          <div className="shell">
            <Sidebar />
            <main ref={main}>
              <View key={page} />
            </main>
          </div>
        ) : page === "welcome" ? (
          <Welcome />
        ) : page === "onboarding" ? (
          <Onboarding />
        ) : (
          <PublicPage />
        )}
        {page === "reports" && p.day && <Daily />}
        {page === "tracking" && p.person && <Member />}
        {c && page !== "company" && <CompanyCard c={c} />}
        {tour >= 0 && <Tour step={tour} set={step} />}
        {layers.map((o, i) => (
          <Dialog key={i + o.kind} o={o} />
        ))}
        {notice && (
          <div role="status" className="toast">
            {notice}
          </div>
        )}
      </div>
    </App.Provider>
  );
}
