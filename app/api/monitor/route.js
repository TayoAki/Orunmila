import { translate, profile, eligible } from "../bazzly.mjs";
import { local, generate } from "../inference";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
const jobs = (globalThis.bazJobs ??= new Map());
const split = (s) =>
  String(s || "")
    .split(",")
    .map((x) => x.trim().toLowerCase().replace(/^r\//, ""))
    .filter(Boolean);
const clock = () => Date.now();
const identity = (x) =>
  x.url?.match(/comments\/([a-z0-9]+)/i)?.[1] || x.url || x.title;
const localKey = () =>
  readFile(join(homedir(), ".bazzly-local", "read.key"), "utf8")
    .then((s) => s.trim())
    .catch(() => "");
async function get(url, token) {
  const r = await fetch(url, {
    headers: {
      "User-Agent": "BazzlyLocalReader/1.0",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    signal: AbortSignal.timeout(18000),
    redirect: "error",
    cache: "no-store",
  });
  if (!r.ok)
    throw Error(
      "Source returned " +
        r.status +
        (r.status === 429 ? " · waiting for the next scheduled check" : ""),
    );
  return await r.json();
}
function name(url) {
  try {
    return new URL(url.includes("://") ? url : "https://" + url).hostname
      .toLowerCase()
      .replace(/^www\./, "");
  } catch {
    return "";
  }
}
async function load(p, job) {
  if (p.provider === "Bazzly") {
    const key = process.env.BAZZLY_READ_KEY || (await localKey());
    if (!key) throw Error("Read-only key not configured");
    const base = "https://api.bazzly.ai/public/v1/";
    const projects = (await get(base + "projects", key)).data.filter(
      (x) => name(x.product_url) === name(p.url) && name(p.url),
    );
    if (projects.length !== 1)
      throw Error("Use a product URL matching one Bazzly project.");
    const id = encodeURIComponent(projects[0].id),
      path = base + "projects/" + id;
    const [result, leads, auto, details] = await Promise.all([
      get(base + "opportunities?limit=100&sort=time&projectId=" + id, key),
      get(base + "leads?limit=50&projectId=" + id, key),
      get(path + "/autopilot", key),
      get(path, key),
    ]);
    const { posts, prospects } = translate(result, leads, auto);
    if (!job.stopped && job.config === p) {
      job.profile = profile(details, auto);
      for (const lead of prospects) {
        const name = lead.user.toLowerCase();
        if (job.leads.has(name)) continue;
        job.leads.add(name);
        job.events.push({ lead: { ...lead, id: crypto.randomUUID() } });
      }
    }
    return posts;
  }
  const subs = [...new Set(split(p.subs))]
    .filter((s) => /^[a-z0-9_]{2,21}$/.test(s) && !split(p.exclude).includes(s))
    .slice(0, 10);
  if (!subs.length)
    throw Error("Choose at least one valid community in Project Settings.");
  const rows = [];
  if (p.provider === "Reddit") {
    if (!process.env.REDDIT_READ_TOKEN)
      throw Error("Reddit OAuth read token not configured");
    const result = await get(
      "https://oauth.reddit.com/r/" +
        subs.join("+") +
        "/new?raw_json=1&limit=100",
      process.env.REDDIT_READ_TOKEN,
    );
    rows.push(...result.data.children.map((x) => x.data));
  } else {
    let successes = 0;
    for (const sub of subs) {
      if (job.stopped || job.config !== p) break;
      try {
        const data = await get(
          "https://arctic-shift.photon-reddit.com/api/posts/search?subreddit=" +
            sub +
            "&limit=25&sort=desc",
        );
        if (!Array.isArray(data.data)) throw Error("Archive unavailable");
        rows.push(...data.data);
        successes++;
      } catch (e) {
        job.error = [job.error, "r/" + sub + ": " + e.message]
          .filter(Boolean)
          .join(" · ");
        if (e.message.includes("429")) break;
      }
      if (sub !== subs.at(-1)) await new Promise((r) => setTimeout(r, 800));
    }
    if (!successes) throw Error(job.error || "Archive unavailable");
  }
  return rows
    .filter(
      (x) =>
        x.id &&
        x.title &&
        !x.over_18 &&
        !x.removed_by_category &&
        !["[deleted]", "[removed]"].includes(x.selftext),
    )
    .map((x) => ({
      title: x.title,
      body: x.selftext,
      subreddit: x.subreddit,
      url:
        "https://www.reddit.com/r/" + x.subreddit + "/comments/" + x.id + "/",
      created: x.created_utc * 1000,
      ups: x.score,
      comments: x.num_comments,
      kind: "Recent",
    }));
}
function score(row, p) {
  const text = (row.title + " " + row.body).toLowerCase();
  const has = (w) => w.length > 2 && text.includes(w);
  const direct = has(String(p.name).toLowerCase()),
    competitor = split(p.competitors).some(has);
  const words = [
    ...new Set(
      split(p.terms)
        .flatMap((x) => x.split(/[^a-z0-9]+/))
        .filter(
          (x) =>
            x.length >= 4 &&
            ![
              "best",
              "reddit",
              "your",
              "with",
              "software",
              "tool",
              "tools",
              "from",
              "that",
              "this",
              "what",
              "alternatives",
            ].includes(x),
        ),
    ),
  ];
  const hits = words.filter(has);
  const intent =
    /looking for|recommend|alternative|need |anyone|which |what .*use|how (can|do)/.test(
      text,
    );
  const ix = direct
    ? 5
    : competitor
      ? /hate|expensive|bad/.test(text)
        ? 2
        : 6
      : /versus| vs /.test(text)
        ? 3
        : intent
          ? 0
          : /problem|help|struggl/.test(text)
            ? 1
            : 4;
  const value =
    row.score ??
    Math.min(
      100,
      (direct ? 95 : competitor ? 80 : 45) +
        20 * hits.length +
        (intent ? 20 : 0),
    );
  return {
    ...row,
    body: String(row.body || ""),
    title: String(row.title || "").slice(0, 400),
    sub: row.subreddit,
    score: value,
    classification: p.classes[row.category ?? ix],
    reason:
      row.reason ||
      [
        ...hits,
        direct && p.name,
        competitor && "Competitor",
        intent && "Buying intent",
      ]
        .filter(Boolean)
        .join(" · ") ||
      "Community match",
    id: crypto.randomUUID(),
    provider: p.provider,
  };
}
function persist(job) {
  job.events = job.events.slice(-300);
  job.history = job.history.slice(-50);
}
function event(job, message) {
  job.history.push({ at: clock(), message });
  persist(job);
}
async function scan(job) {
  if (job.running || job.stopped) return;
  job.running = true;
  job.error = "";
  job.last = clock();
  const p = job.config;
  try {
    const raw = await load(p, job);
    if (job.stopped || p !== job.config) return;
    job.newest = Math.max(0, ...raw.map((x) => x.created || 0));
    job.checked = raw.length;
    let found = raw
      .filter((x) => x.title && x.url && !job.seen.has(identity(x)))
      .map((x) => score(x, p))
      .filter(
        (x) =>
          !split(p.exclude).includes(String(x.sub).toLowerCase()) &&
          x.score >= Number(p.minimum || 0) &&
          !p.excludedTypes?.includes(x.classification),
      )
      .sort((a, b) => b.score - a.score);
    let added = 0;
    for (const row of found) {
      if (job.seen.has(identity(row))) continue;
      job.seen.add(identity(row));
      job.events.push({ row });
      added++;
      if (eligible(p,row,clock())) job.pending.push(row);
    }
    if (job.error) event(job, job.error);
    event(job, "Checked " + raw.length + " posts · " + added + " new matches");
  } catch (e) {
    job.error = e.message;
    event(job, job.error);
  } finally {
    job.running = false;
    job.next = clock() + job.config.minutes * 60000;
  }
  await draftNext(job);
}
async function draftNext(job) {
  if (job.generating || job.stopped || !job.config.auto) return;
  job.generating = true;
  try {
    for (let i = 0; i < 3 && job.pending.length; i++) {
      const row = job.pending[0],
        p = job.config;
      if (job.stopped || !p.auto) break;
      if (!eligible(p,row,clock())) {
        job.pending.shift();
        continue;
      }
      const text = await generate({ project: p, thread: row });
      if (job.stopped || job.config !== p || !job.pending.includes(row)) break;
      job.events.push({
        task: {
          id: crypto.randomUUID(),
          source: row.id,
          title: row.title,
          type: "Comments",
          url: row.url,
          status: "Draft",
          text,
          ai: true,
        },
      });
      job.pending.shift();
      event(job, "Draft ready · " + row.title);
    }
  } catch {
    job.error = "Ollama unavailable · draft retained for retry";
    event(job, job.error);
  } finally {
    job.generating = false;
  }
}
function create(key, p) {
  const job = {
    config: p,
    events: [],
    history: [],
    seen: new Set(p.seen || []),
    pending: [],
    leads: new Set(),
    next: clock(),
    until: clock() + 86400000,
  };
  jobs.set(key, job);
  job.timer = setInterval(() => {
    if (job.until < clock()) {
      stop(job);
      jobs.delete(key);
    } else if (job.next <= clock()) void scan(job);
  }, 10000);
  job.timer.unref?.();
  return job;
}
function stop(job) {
  job.stopped = true;
  clearInterval(job.timer);
}
export async function POST(req) {
  if (!local(req)) return new Response(null, { status: 403 });
  const { key, action, config } = await req.json();
  if (!/^[a-f0-9-]{36}$/.test(key))
    return Response.json({ error: "Invalid project" }, { status: 400 });
  let j = jobs.get(key);
  if (action === "stop") {
    if (j) {
      stop(j);
      jobs.delete(key);
    }
    return Response.json({ active: false });
  }
  if (["start", "configure"].includes(action)) {
    if (
      !config ||
      !["Arctic Shift", "Reddit", "Bazzly"].includes(config.provider) ||
      !Array.isArray(config.classes)
    )
      return Response.json({ error: "Invalid settings" }, { status: 400 });
    config.minutes = [5, 15, 30, 60].includes(+config.minutes)
      ? +config.minutes
      : 15;
    if (!j) {
      j = create(key, config);
      void scan(j);
    } else {
      if (
        JSON.stringify({ ...j.config, seen: null }) !==
        JSON.stringify({ ...config, seen: null })
      )
        j.config = config;
      for (const id of config.seen || []) j.seen.add(id);
      j.next = Math.min(j.next, clock() + config.minutes * 60000);
      if (!config.auto) j.pending = [];
    }
  }
  if (!j) return Response.json({ active: false });
  j.until = clock() + 86400000;
  if (action === "check" && clock() - j.last >= 30000) void scan(j);
  return Response.json({
    active: true,
    events: j.events,
    profile: j.profile,
    history: j.history,
    error: j.error,
    checked: j.checked,
    newest: j.newest,
    last: j.last,
    next: j.next,
    running: j.running,
    generating: j.generating,
    pending: j.pending.length,
  });
}
