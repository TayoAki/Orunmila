"use client";
import React, { useContext, useEffect, useRef, useState } from "react";
import {
  X,
  Search,
  Check,
  ChevronDown,
  Bookmark,
  LockKeyhole,
  Users,
  Globe,
  ArrowUpRight,
  AudioLines,
  Orbit,
  Triangle,
  Command,
  Hexagon,
  Layers,
  Star,
  Asterisk,
  Wind,
  Sun,
  Feather,
  Blocks,
  Atom,
  Shell,
  GalleryVerticalEnd,
} from "lucide-react";
import { Store, Company, people, faces, palette, handles, short } from "./data";
export type Params = Record<string, string>;
export type Overlay = { kind: string; value?: string; ids?: number[] };
export type Context = {
  s: Store;
  update: (p: Partial<Store>) => void;
  page: string;
  p: Params;
  go: (page: string, p?: Params, replace?: boolean) => void;
  query: (q: Params, replace?: boolean) => void;
  modal: (kind: string, value?: string, ids?: number[]) => void;
  close: () => void;
  toast: (m: string) => void;
  allowed: (tier?: string) => boolean;
  company: (c: Company) => void;
  bookmark: (ids: number[]) => void;
  exportRows: (ids: number[]) => void;
  startTour: () => void;
};
export const App = React.createContext<Context>(null!);
export const useApp = () => useContext(App);
export const asset = (path: string) =>
  typeof window !== "undefined" && (window as any).__images
    ? (window as any).__images[path]
    : "/" + path;
export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className="brand">
      <img src={asset("runner-white.png")} alt="" />
      {!compact && <span>frontrun</span>}
    </span>
  );
}
export function Face({ i = 0, size = 25 }: { i?: number; size?: number }) {
  return (
    <img
      title={people[i % people.length]}
      alt={people[i % people.length]}
      className="face"
      width={size}
      height={size}
      src={asset("net/" + faces[i % faces.length] + ".jpg")}
    />
  );
}
export function Stack({
  i,
  n,
  size = 24,
  max = 4,
}: {
  i: number;
  n: number;
  size?: number;
  max?: number;
}) {
  return (
    <span className="stack">
      {Array.from({ length: Math.min(n, max) }, (_, k) => (
        <Face key={k} i={i + k} size={size} />
      ))}
      {n > max && <small>+{n - max}</small>}
    </span>
  );
}
const marks = [
  GalleryVerticalEnd,
  Orbit,
  Feather,
  Hexagon,
  Sun,
  Triangle,
  Wind,
  Layers,
  AudioLines,
  Command,
  Star,
  Blocks,
  Shell,
  Asterisk,
  Layers,
  Atom,
];
const colors = [
  "#fff",
  "#111",
  "#0b1013",
  "#271f2a",
  "#bd5421",
  "#070707",
  "#181818",
  "#2717cb",
  "#bf0933",
  "#fff",
  "#e1efff",
  "#111",
  "#f4f4f4",
  "#fafafa",
  "#fff",
  "#ffefd3",
  "#fafafa",
  "#12322d",
  "#f6a030",
  "#354148",
  "#212199",
];
export function Logo({ i, size = 38 }: { i: number; size?: number }) {
  const Mark = marks[i % marks.length],
    idx = i % colors.length;
  return (
    <span
      className="logo"
      style={{
        width: size,
        height: size,
        background: colors[idx],
        color: [0, 9, 10, 12, 13, 14, 15, 16].includes(idx) ? "#111" : "white",
        borderRadius: size * 0.26,
      }}
    >
      {i === 3 ? (
        <b style={{ fontWeight: 900, color: "#fec3c0", fontSize: size * 0.34 }}>
          HEX
        </b>
      ) : (
        <Mark
          size={size * 0.64}
          strokeWidth={i === 0 ? 1.4 : 2.25}
          fill={idx === 5 ? "currentColor" : "none"}
        />
      )}
    </span>
  );
}
export function Tag({ name }: { name: string }) {
  return (
    <span
      className="tag"
      style={
        {
          "--tag": palette[name.split("  ")[0]] || "#c3adff",
        } as React.CSSProperties
      }
    >
      {name}
    </span>
  );
}
export function Icon({
  title,
  children,
  click,
  cls = "",
}: {
  title: string;
  children: React.ReactNode;
  click: () => void;
  cls?: string;
}) {
  return (
    <button
      className={"icon " + cls}
      title={title}
      aria-label={title}
      onClick={(e) => {
        e.stopPropagation();
        click();
      }}
    >
      {children}
    </button>
  );
}
export function Field({
  value,
  set,
  placeholder,
  cls = "",
}: {
  value: string;
  set: (s: string) => void;
  placeholder: string;
  cls?: string;
}) {
  const [draft, write] = useState(value),
    wait = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const delayed = /feed|accounts|handle|startups/i.test(placeholder);
  const latest = useRef(set);
  useEffect(() => {
    latest.current = set;
  });
  useEffect(() => {
    write(value);
    return () => clearTimeout(wait.current);
  }, [value]);
  function commit(v: string, immediate = false) {
    write(v);
    clearTimeout(wait.current);
    if (!delayed || immediate || !v) set(v);
    else wait.current = setTimeout(() => latest.current(v), 240);
  }
  return (
    <label className={"field " + cls}>
      <Search size={17} />
      <input
        value={delayed ? draft : value}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(e) => commit(e.target.value)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === "Enter") commit(e.currentTarget.value, true);
          if (e.key === "Escape" && e.currentTarget.value) {
            e.stopPropagation();
            commit("", true);
          }
        }}
      />
      {(delayed ? draft : value) && (
        <Icon title="Clear search" click={() => commit("", true)}>
          <X size={15} />
        </Icon>
      )}
    </label>
  );
}
export function Seg({
  values,
  active,
  choose,
  cls = "",
}: {
  values: string[];
  active: string;
  choose: (v: string) => void;
  cls?: string;
}) {
  return (
    <div className={"seg " + cls} role="tablist">
      {values.map((v) => (
        <button
          role="tab"
          aria-label={v}
          tabIndex={
            v === active || (!values.includes(active) && v === values[0])
              ? 0
              : -1
          }
          onKeyDown={(e) => {
            const i = values.indexOf(v);
            const next = (
              {
                ArrowRight: (i + 1) % values.length,
                ArrowLeft: (i + values.length - 1) % values.length,
                Home: 0,
                End: values.length - 1,
              } as Record<string, number>
            )[e.key];
            if (next === undefined) return;
            e.preventDefault();
            const button =
              e.currentTarget.parentElement?.querySelectorAll("button")[next];
            button?.focus();
            button?.click();
          }}
          aria-selected={v === active}
          key={v}
          className={v === active ? "chosen" : ""}
          onClick={() => choose(v)}
        >
          {v}
        </button>
      ))}
    </div>
  );
}
export function Pop({
  trigger,
  title,
  children,
  cls = "",
  keep = false,
  align = "right",
}: {
  trigger: React.ReactNode;
  title: string;
  children: React.ReactNode;
  cls?: string;
  keep?: boolean;
  align?: string;
}) {
  const [show, set] = useState(false),
    ref = useRef<HTMLDivElement>(null),
    [pos, position] = useState<React.CSSProperties>({});
  useEffect(() => {
    if (!show) return;
    function away(e: Event) {
      if (e.type === "resize" || !ref.current?.contains(e.target as Node))
        set(false);
    }
    function esc(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopImmediatePropagation();
        set(false);
        ref.current?.querySelector("button")?.focus();
      }
    }
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc, true);
    window.addEventListener("resize", away);
    document.addEventListener("scroll", away, true);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc, true);
      window.removeEventListener("resize", away);
      document.removeEventListener("scroll", away, true);
    };
  }, [show]);
  return (
    <div ref={ref} className="pop">
      <button
        title={title}
        aria-label={title}
        aria-expanded={show}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            if (!show) e.currentTarget.click();
            requestAnimationFrame(() =>
              ref.current
                ?.querySelector<HTMLElement>(".menu button:not(:disabled)")
                ?.focus(),
            );
          }
        }}
        className={cls || "icon"}
        onClick={(e) => {
          e.stopPropagation();
          let r = e.currentTarget.getBoundingClientRect(),
            w =
              title === "For You"
                ? 260
                : title === "Calendar"
                  ? 292
                  : ["Account", "Followers", "Followed by"].includes(title)
                    ? 200
                    : 228;
          let x =
            align === "left"
              ? r.left
              : align === "center"
                ? (r.left + r.right - w) / 2
                : r.right - w;
          position({
            width: Math.min(w, innerWidth - 20),
            left: Math.max(10, Math.min(innerWidth - w - 10, x)),
            ...(r.bottom > innerHeight * 0.6
              ? {
                  bottom: innerHeight - r.top + 5,
                  maxHeight: Math.min(420, r.top - 12),
                }
              : {
                  top: r.bottom + 4,
                  maxHeight: Math.min(420, innerHeight - r.bottom - 12),
                }),
          });
          set(!show);
        }}
      >
        {trigger}
      </button>
      {show && (
        <div
          className="menu"
          style={pos}
          onKeyDown={(e) => {
            if (
              !["ArrowDown", "ArrowUp"].includes(e.key) ||
              title === "Calendar" ||
              e.target instanceof HTMLInputElement
            )
              return;
            const rows = Array.from(
              e.currentTarget.querySelectorAll<HTMLElement>(
                "button:not(:disabled)",
              ),
            );
            if (!rows.length) return;
            e.preventDefault();
            rows[
              (rows.indexOf(e.target as HTMLElement) +
                (e.key === "ArrowDown" ? 1 : -1) +
                rows.length) %
                rows.length
            ].focus();
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (!keep || (e.target as HTMLElement).closest("[data-done]"))
              set(false);
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
}
export function Pick({
  label,
  on,
  click,
  box = false,
}: {
  label: React.ReactNode;
  on: boolean;
  click: () => void;
  box?: boolean;
}) {
  return (
    <button className="pick" aria-pressed={on} onClick={click}>
      <span className={box ? "check " + (on ? "on" : "") : ""}>
        {on && <Check size={15} />}
      </span>
      {label}
    </button>
  );
}
export function Save({ c }: { c: Company }) {
  const { s, bookmark, modal } = useApp();
  let saved = s.folders["All saved"].includes(c.id);
  return s.plan === "Free" ? (
    <Pop
      title={"Save " + c.name}
      trigger={<Bookmark size={18} fill={saved ? "currentColor" : "none"} />}
    >
      <small className="cap">Save to</small>
      <button className="row" onClick={() => modal("plans")}>
        <LockKeyhole size={14} />
        Save to a folder <small className="blue">Free trial</small>
      </button>
    </Pop>
  ) : (
    <Icon
      title={saved ? "Edit folders" : "Save " + c.name}
      click={() => bookmark([c.id])}
    >
      <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
    </Icon>
  );
}
export function Links({ c }: { c: Company }) {
  let { modal } = useApp();
  return (
    <div className="row links">
      {["X", "Website"].map((n, i) => (
        <Icon
          key={n}
          title={n}
          click={() =>
            modal("resource", i ? c.handle + ".example.test" : "@" + c.handle)
          }
        >
          {i ? <Globe size={15} /> : <span>𝕏</span>}
        </Icon>
      ))}
    </div>
  );
}
export function Identity({ c, size = 36 }: { c: Company; size?: number }) {
  return (
    <span className="row identity">
      <Logo i={c.id} size={size} />
      <span className="min">
        <b className="truncate">{c.name}</b>
        <small className="truncate">@{c.handle}</small>
      </span>
    </span>
  );
}
export function Gate({
  tier = "Pro",
  title,
  body,
}: {
  tier?: string;
  title: string;
  body?: string;
}) {
  let { modal } = useApp();
  return (
    <div className="gate">
      <span className="bubble">
        <LockKeyhole size={19} />
      </span>
      <strong>{title}</strong>
      <p>{body || "Full access is included with " + tier + "."}</p>
      <button className="primary" onClick={() => modal("plans", tier)}>
        Upgrade to {tier}
      </button>
    </div>
  );
}
export function Volume({ c }: { c: Company }) {
  return (
    <small className="row">
      <Users size={16} />
      {short(c.followers)}
    </small>
  );
}
export function Source({ c }: { c: Company }) {
  let { go } = useApp();
  return (
    <button
      className="source"
      onClick={(e) => {
        e.stopPropagation();
        go("tracking", { person: String(c.source) });
      }}
    >
      <Face i={c.source} size={20} />
      <span className="truncate">@{handles[c.source]} followed</span>
    </button>
  );
}
export function Arrow() {
  return <ChevronDown size={15} />;
}
export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="empty">{children}</div>;
}
export function Sheet({
  children,
  close,
  cls = "",
  title,
}: {
  children: React.ReactNode;
  close: () => void;
  cls?: string;
  title: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const old = document.activeElement as HTMLElement;
    const box = ref.current!;
    box.focus({ preventScroll: true });
    return () => old?.focus?.({ preventScroll: true });
  }, []);
  return (
    <div
      className={"veil " + cls}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        tabIndex={-1}
        ref={ref}
        className="sheet"
        role="dialog"
        aria-label={title}
        aria-modal
        onKeyDown={(e) => {
          if (e.key !== "Tab") return;
          let els = Array.from(
            ref.current!.querySelectorAll<HTMLElement>(
              "button:not(:disabled),input,select,textarea,a[href]",
            ),
          ).filter((x) => x.offsetWidth);
          if (!els.length) return;
          let i = els.indexOf(document.activeElement as HTMLElement);
          if ((e.shiftKey && i <= 0) || (!e.shiftKey && i === els.length - 1)) {
            e.preventDefault();
            els[e.shiftKey ? els.length - 1 : 0].focus();
          }
        }}
      >
        {children}
      </div>
    </div>
  );
}
export function Close({ click }: { click: () => void }) {
  return (
    <Icon title="Close" click={click}>
      <X size={18} />
    </Icon>
  );
}
export function CSV({ list }: { list: Company[] }) {
  const { exportRows } = useApp();
  return (
    <button
      className="secondary"
      disabled={!list.length}
      onClick={() => exportRows(list.map((c) => c.id))}
    >
      Export <ArrowUpRight size={14} />
    </button>
  );
}
