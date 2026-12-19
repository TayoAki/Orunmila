"use client";
import {
  Sparkles,
  LoaderCircle,
  Check,
  Plus,
  X,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { useState } from "react";
const stages = [
  "Reading your site",
  "Understanding your offer",
  "Identifying competitors",
  "Finding the best subreddits",
  "Building your Bazzly profile",
];
export function Studying({ url, stage }) {
  return (
    <div className="study" role="status">
      <div className="stars">
        <Sparkles />
      </div>
      <h1>Studying your product</h1>
      <center>{url}</center>
      <ol>
        {stages.map((text, i) => (
          <li key={text} className={stage < i ? "pending" : ""}>
            <span>
              {i === stage ? <LoaderCircle /> : i < stage ? <Check /> : "•"}
            </span>
            {text}
          </li>
        ))}
      </ol>
      <center>This usually takes about half a minute.</center>
    </div>
  );
}
export const communities = {
  CRMSoftware: "18.5K",
  CRM: "64K",
  automation: "246.1K",
  microsaas: "228.6K",
  GrowthHacking: "164.5K",
  SaaS: "863.2K",
  sales: "618.8K",
  startups: "2.2M",
  productivity: "4.3M",
  techsales: "70K",
  marketing: "",
  Entrepreneur: "",
  webdev: "",
  smallbusiness: "",
  freelance: "",
  consulting: "",
  business: "",
  software: "",
  programming: "",
};
const profiles = [
  [
    /scheduling|booking|calendar/i,
    "Scheduling software",
    [
      "Calendly",
      "SavvyCal",
      "Chili Piper",
      "Acuity Scheduling",
      "Doodle",
      "YouCanBookMe",
      "SimplyBook.me",
      "Setmore",
      "TidyCal",
    ],
    Object.keys(communities).slice(0, 10),
    [
      "best scheduling tool for startups reddit",
      "best meeting booking software for sales reddit",
      "best round robin meeting scheduler reddit",
      "best embeddable booking calendar for website reddit",
      "best meeting scheduler for teams",
      "booking software for consultants",
      "appointment scheduling apps",
      "open source scheduling tools",
      "meeting automation tools",
      "calendar booking links",
      "best free scheduler",
      "booking page for business",
    ],
  ],
  [
    /project management|task management/i,
    "Project management",
    ["Asana", "Trello", "ClickUp", "Monday.com", "Notion"],
    ["projectmanagement", "productivity", "smallbusiness"],
    ["project management software", "team task management"],
  ],
  [
    /marketing|reddit|leads/i,
    "Marketing",
    ["GummySearch", "RedditGrowth", "Snoopreport"],
    ["marketing", "GrowthHacking", "SaaS"],
    ["best social listening tools", "finding leads on Reddit"],
  ],
  [
    /developer|code|programming/i,
    "Developer tools",
    ["GitHub", "GitLab", "Bitbucket"],
    ["webdev", "programming", "SaaS"],
    ["developer productivity tools", "software tools for startups"],
  ],
];
export function discover(p) {
  const profile = profiles.find(([match]) =>
    match.test(p.description + " " + p.name),
  );
  if (!profile) return p;
  const [, category, brands, subs, terms] = profile;
  const competitors = brands.filter(
    (b) => b.toLowerCase() !== p.name.toLowerCase(),
  );
  return {
    ...p,
    category,
    competitors: "",
    suggestions: competitors.slice(0, 5),
    subs: subs.join(", "),
    terms: [
      ...terms,
      ...competitors.slice(0, 3).map((c) => c + " alternatives"),
    ].join(", "),
  };
}
import {
  Globe,
  Flame,
  Swords,
  Mail,
  Mic,
  LayoutGrid,
  Users,
  Ellipsis,
  Search,
  MessagesSquare,
} from "lucide-react";
const list = (s) =>
  (s || "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
export function ProductReview({ draft, set }) {
  const [value, V] = useState("");
  const selected = list(draft.competitors);
  const options = (draft.suggestions || []).filter(
    (x) => !selected.includes(x),
  );
  const hostname = new URL(draft.url).hostname.replace(/^www\./, "");
  function change(values) {
    set({ ...draft, competitors: values.join(", ") });
  }
  function add(val) {
    let v = val.trim();
    if (v && !selected.some((x) => x.toLowerCase() === v.toLowerCase()))
      change([...selected, v]);
    V("");
  }
  return (
    <>
      <h1>Did we get this right?</h1>
      <p>Here's what we learned about your product. Fix anything that's off.</p>
      <article className="identityCard">
        <header>
          <span>
            {hostname === "cal.com" ? (
              <img src="/cal.ico" width="20" />
            ) : (
              <Globe />
            )}
          </span>
          <div>
            {hostname}
            <small>Analyzed just now</small>
          </div>
        </header>
        <label>
          Product Name
          <input
            required
            placeholder="Your product name"
            value={draft.name}
            onChange={(e) => set({ ...draft, name: e.target.value })}
          />
        </label>
        <small>We use this name when mentioning your product on Reddit.</small>
        <label>
          What it does
          <textarea
            required
            maxLength={500}
            value={draft.description}
            onChange={(e) => set({ ...draft, description: e.target.value })}
          />
        </label>
        <small>
          We use this to find relevant posts where your product fits.
        </small>
      </article>
      <article>
        <header>
          <span>
            <Swords />
          </span>
          <div>
            <h4>Who are your competitors?</h4>We'll track these and compare you
            as an alternative.
          </div>
        </header>
        {!!selected.length && (
          <div className="tags">
            {selected.map((x) => (
              <button
                key={x}
                type="button"
                onClick={() => change(selected.filter((y) => x !== y))}
              >
                {x}
                <X />
              </button>
            ))}
          </div>
        )}
        {!!options.length && (
          <div className="recommend">
            <small>
              From your site, these look like competitors. Tap to confirm:
            </small>
            <div className="tags">
              {options.map((x) => (
                <button type="button" onClick={() => add(x)} key={x}>
                  <Plus />
                  {x}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="addBrand">
          <input
            value={value}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add(value);
              }
            }}
            onChange={(e) => V(e.target.value)}
            placeholder="Add a competitor (e.g. Buffer)"
          />
          <button
            type="button"
            aria-label="Add competitor"
            disabled={!value.trim()}
            onClick={() => add(value)}
          >
            <Plus />
          </button>
        </div>
      </article>
    </>
  );
}
export function Channels({ draft, set }) {
  const [q, Q] = useState(""),
    [index, I] = useState(0);
  const subs = list(draft.subs),
    terms = list(draft.terms),
    needle = q.trim().replace(/^r\//i, "");
  const options = Object.keys(communities).filter(
    (x) => !subs.includes(x) && x.toLowerCase().includes(needle.toLowerCase()),
  );
  if (
    /^[a-z0-9_]{2,21}$/i.test(needle) &&
    ![...subs, ...options].some((x) => x.toLowerCase() === needle.toLowerCase())
  )
    options.push(needle);
  function apply(values) {
    set({ ...draft, subs: values.join(", ") });
    Q("");
    I(0);
  }
  return (
    <>
      <h1>Where we'll find your customers</h1>
      <p>Two discovery channels work for you from day one.</p>
      <article>
        <h4>
          <Globe color="#059669" />
          Top-ranking Reddit posts on Google
        </h4>
        Comments here grow your SEO &amp; GEO, bringing you buyers from Google
        and AI like ChatGPT for months.
        <small>Searches we'll cover for you:</small>
        <div className="queries">
          {terms.slice(0, 4).map((x) => (
            <span key={x}>{x}</span>
          ))}
        </div>
        {terms.length > 4 && (
          <small>
            +{terms.length - 4} more, tweak them anytime in settings
          </small>
        )}
      </article>
      <article>
        <h4>
          <Flame color="#f97316" />
          Real-time monitoring in Reddit communities
        </h4>
        We watch these communities live and catch new posts within minutes, so
        you reply before anyone else. We picked these for you. Adjust freely.
        <div className="subs">
          {subs.map((x) => (
            <div key={x}>
              r/{x}
              <small>{communities[x]}</small>
              <button
                type="button"
                aria-label={"Remove " + x}
                onClick={() => apply(subs.filter((y) => x !== y))}
              >
                <X />
              </button>
            </div>
          ))}
        </div>
        <input
          role="combobox"
          aria-expanded={!!needle}
          disabled={subs.length >= 10}
          placeholder="Search communities to monitor (e.g. SaaS)"
          value={q}
          onChange={(e) => {
            Q(e.target.value);
            I(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") Q("");
            if (["Enter", "ArrowDown", "ArrowUp"].includes(e.key)) {
              e.preventDefault();
              if (!options.length) return;
              if (e.key === "Enter") apply([...subs, options[index]]);
              else
                I(
                  (index + (e.key === "ArrowDown" ? 1 : -1) + options.length) %
                    options.length,
                );
            }
          }}
        />
        {needle && (
          <div className="matches" role="listbox">
            {options.map((x, i) => (
              <button
                type="button"
                role="option"
                aria-selected={i === index}
                key={x}
                onClick={() => apply([...subs, x])}
              >
                r/{x}
                {x === "techsales" && <em>Strict mods</em>}
                <small>
                  {communities[x]
                    ? communities[x] + " members"
                    : "Add community"}
                </small>
              </button>
            ))}
            {!options.length && "No results"}
          </div>
        )}
      </article>
      <small>
        We automatically upgrade this list based on what subreddits perform best
        for you.
      </small>
      <small>
        Local preview · No background monitoring or posting. Member counts are
        snapshots.
      </small>
    </>
  );
}
const choices = [
  "Email",
  "AI (ChatGPT, Claude…)",
  "LinkedIn",
  "Reddit",
  "Google search",
  "X (Twitter)",
  "Podcast",
  "SaaS directories",
  "Referral",
  "Other",
];
export function Referral({ draft, set, finish }) {
  return (
    <>
      <h1>Last thing: how did you first hear about Bazzly?</h1>
      <article>
        <div className="sources">
          {choices.map((name, i) => {
            const Icon = [
                Mail,
                Sparkles,
                Users,
                MessagesSquare,
                Search,
                X,
                Mic,
                LayoutGrid,
                Users,
                Ellipsis,
              ][i],
              on = draft.source === name;
            return (
              <button
                type="button"
                aria-pressed={on}
                key={name}
                onClick={() =>
                  set({ ...draft, source: on ? "" : name, detail: "" })
                }
              >
                <Icon
                  color={
                    [
                      "#0099ff",
                      "#805aff",
                      "#0077cc",
                      "#ff5500",
                      "#4285f4",
                      "#111",
                      "#ef4574",
                      "#ff9911",
                      "#059669",
                      "#555",
                    ][i]
                  }
                />
                {name}
                {on && <Check />}
              </button>
            );
          })}
        </div>
        {draft.source && (
          <label>
            Where exactly? <span>(optional)</span>
            <input
              placeholder="Tell us where"
              value={draft.detail || ""}
              onChange={(e) => set({ ...draft, detail: e.target.value })}
            />
          </label>
        )}
      </article>
      <button className="primary" disabled={!draft.source}>
        Finish and open local project <ArrowRight />
      </button>
      <button
        type="button"
        className="quiet"
        onClick={() => finish({ ...draft, source: "", detail: "" })}
      >
        Skip
      </button>
    </>
  );
}
