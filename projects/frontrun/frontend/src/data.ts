export const routes = [
  "home",
  "tracking",
  "reports",
  "chat",
  "watchlist",
  "database",
  "developer",
  "settings",
  "team",
  "welcome",
  "onboarding",
  "fundraises",
  "trending",
  "sectors",
  "guides",
  "docs",
  "blog",
  "compare",
  "platform",
  "solutions",
  "company",
  "privacy",
  "terms",
];
export const sectors = [
  "AI",
  "DevTools",
  "Infra",
  "Robotics",
  "Hardware",
  "Space & Defense",
  "Fintech",
  "Consumer",
  "Crypto",
  "Health",
  "Bio",
  "Energy",
];
export const palette: Record<string, string> = {
  AI: "#60a5fa",
  DevTools: "#36d8bb",
  Infra: "#22d3ee",
  Robotics: "#fb7185",
  Hardware: "#fb923c",
  Space: "#818cf8",
  Software: "#b9a5ff",
  Consumer: "#38bdf8",
  Fintech: "#4ade80",
  Crypto: "#facc15",
  Security: "#c084fc",
  Bio: "#2dd4bf",
  Health: "#f472b6",
  Energy: "#fbbf24",
};
export const lanes = [
  "VC Funds",
  "Startup Teams",
  "Labs",
  "Research",
  "Accelerators",
  "Operators & Experts",
  "Angels",
  "Scouts & Hunters",
];
export const codes = [
  "vc",
  "team",
  "lab",
  "research",
  "accelerator",
  "operator",
  "angel",
  "scout",
];
export const laneCounts = [3230, 3362, 3403, 193, 371, 249, 111, 90];
export const laneDescs = [
  "Partners and investors at funds",
  "Cognition, ElevenLabs, Ramp, Vercel…",
  "OpenAI, Anthropic, DeepMind, Mistral…",
  "University and industry research groups",
  "Partners and operators backing new founders",
  "Engineers, builders and domain specialists",
  "People investing on their own",
  "Early spotters, curators and scouts",
];
export const firms = [
  "Andreessen Horowitz|General Catalyst|Lightspeed Venture Partners|Insight Partners|Accel|a16z Crypto|Bessemer Venture Partners|Sequoia Capital|Khosla Ventures|Menlo Ventures|Electric Capital|Redpoint Ventures|BCV|Antler|Andreessen Games|Bain Capital Ventures|Benchmark|Dragonfly|Foundation Capital|Polychain",
  "Cognition|ElevenLabs|Ramp|Vercel|Linear|Cursor|Figma|Stripe|Clay|Notion|Replit|Perplexity",
  "OpenAI|Anthropic|DeepMind|Mistral|xAI|Meta AI|Runway|Hugging Face|Physical Intelligence|World Labs",
  "Stanford AI Lab|MIT CSAIL|Berkeley AI|CMU Robotics|ETH Zürich|Oxford ML|Paradigm Research|Allen Institute",
  "Y Combinator|Speedrun|South Park Commons|Techstars|Antler|Neo|HF0|PearX",
  "AI Engineers|Operators Collective|Crypto founders|Robotics builders|Media operators|Design engineers|Data teams|Infrastructure builders",
  "Riley Chen|Rae Lewis|Uma Park|Max Yuan|Ellis Klein|Lee Stone|Ari Starr|Eli West",
  "Hunters|Scouts|Crypto scouts|Demo day|Product watchers|Early teams|Tool scouts|New launches",
].map((s) => s.split("|"));
export const faces =
  "andrewchen brian_lovin chaaai damianplayer ellenchisa em_nomadic evan_j_chu helen_min ksimback maxwong rajivpoc seema_amble veer_ukrani yunchi_ai inperspicuous 0xltr afrectz".split(
    " ",
  );
export const people =
  "Noah Archer|Talia Bird|Neha Patel|Aisha Kim|Ben Crane|Greg Mo|Ava Mei|Raj Patel|Cora Hill|Dev Carter|Adam Ross|Rae Lewis|Zoe Lin|Eli West|Daniel Rose|Kelly Lu|Joe Reed".split(
    "|",
  );
// Stable mock directory shared by account search, tracking and attribution.
export const rosters: Record<string, number[]> = {};
export const employer: string[] = [];
const given =
  "Mia Oliver Jack Iris Alexis Brooke Devika Quinn Ines Alia Jonas Ella Gus Kai Rose Alexis Joy Leo Erin Sid Anika Cleo Eva Nico Avery Noor Arun Jay Iris Lily Max Daniel Chloe Ian Leo Ada James Fern Val Hayley Lila Dylan Sophie Luis Jenna Scott Nia Hugo".split(
    " ",
  );
const family =
  "Stone Rao Quinn Moon Gordon Royce Li Rogers Ellis Han Olsen Wood Nash Silva Davis Taylor Clarke Moore Price Trent Yu Xiao Reed Yun Green Yin Lowe Newman Dell Gates Owen Flynn Brooks Ray Hall Park Bowman Ellis Lin Noble Wang Bishop Lake Hussain Gomez Diaz".split(
    " ",
  );
let cursor = 0;
for (const [lane, names] of firms.entries())
  for (const [k, name] of names.entries()) {
    if (rosters[name]) continue;
    const size =
      lane === 6
        ? 1
        : name === "Hunters"
          ? 56
          : name === "Andreessen Horowitz"
            ? 107
            : name === "Sequoia Capital"
              ? 32
              : 6 + ((k * 11 + lane * 7) % 19);
    rosters[name] = Array.from({ length: size }, (_, j) => {
      let id =
        lane === 6
          ? people.indexOf(name)
          : lane === 0 && !k && j < 17 && ![11, 13].includes(j)
            ? j
            : -1;
      if (id < 0) {
        let label = name;
        if (lane !== 6)
          do {
            label =
              given[cursor % given.length] +
              " " +
              family[
                (cursor * 7 + Math.floor(cursor / given.length)) % family.length
              ];
            cursor++;
          } while (people.includes(label));
        id = people.push(label) - 1;
      }
      employer[id] = name;
      return id;
    });
  }
export const handles = people.map((x) => x.toLowerCase().replace(" ", ""));
export const funds =
  "a16z.png generalcatalyst.jpg radical.png archetype.jpg arete.jpg collab-currency.jpg bcv.jpg sequoia.png dcvc.jpg lattice.png dragonfly.jpg redbeard.png benchmark.jpg gsr.jpg foundationcap.jpg polychain.jpg tioga.jpg".split(
    " ",
  );
const seed = [
  [
    "Lumen",
    "AI",
    "We are bringing AI to the services economy, working directly with teams to automate the parts of their day that slow them down.",
    "lumenlab",
  ],
  [
    "astrobase_space",
    "Space",
    "Building a reusable launch system for small satellites.",
    "astrobase_space",
  ],
  [
    "Ethereal Machines",
    "Hardware",
    "Precision machines for faster, more affordable manufacturing across aerospace, healthcare and electronics.",
    "etherealmachines",
  ],
  [
    "Hex Analytics",
    "Software",
    "A shared place for teams to ask questions, explore live data and publish their findings.",
    "hexanalytics",
  ],
  [
    "Gleam",
    "Consumer",
    "An intelligent photo organizer for every trip, project and shared album.",
    "try_gleam",
  ],
  [
    "Vertical",
    "AI",
    "Building autonomous engineers for the world’s toughest hardware companies.",
    "verticalai",
  ],
  [
    "Flow",
    "Consumer",
    "A beautifully simple workspace for independent creators.",
    "flowspace",
  ],
  [
    "Permanent",
    "Software",
    "Archive everything that matters to your team in one searchable place.",
    "getpermanent",
  ],
  [
    "Torque (YC W27)",
    "Software",
    "Real-time debugging for engineering teams shipping production AI.",
    "torquehq",
  ],
  [
    "Bionic",
    "AI",
    "Robots that learn to handle new warehouse tasks by watching a single demonstration.",
    "bionic",
  ],
  [
    "Scrunch",
    "AI",
    "See how AI assistants describe your company and track what customers discover.",
    "scrunchai",
  ],
  [
    "Gridstamp",
    "Infra",
    "A European marketplace for GPU compute with verified providers and clear pricing.",
    "gridstampeu",
  ],
  ["Falkara", "DevTools", "Build software verified by math.", "falkara"],
  ["Effective AI", "AI", "Applied AI for regulated industries.", "effectiveai"],
  [
    "Clannos",
    "Software",
    "A collaborative mapping platform for the next generation of cities.",
    "clannoshq",
  ],
  [
    "TraceOpt",
    "DevTools",
    "Runtime observability for AI training workloads.",
    "traceopt",
  ],
  [
    "Bedrock",
    "Infra",
    "A cloud for data-intensive applications.",
    "bedrock_org",
  ],
  [
    "Tara Research",
    "Security",
    "Advancing AI safety through rigorous research.",
    "tararesearch",
  ],
  [
    "Persim Labs",
    "Robotics",
    "Dexterous intelligence for precision assembly lines.",
    "persimlabs",
  ],
  [
    "Gambit Robotics",
    "Robotics",
    "Resilient machines for hazardous jobs.",
    "gambitrobotics",
  ],
  [
    "Instinct Robotics",
    "Robotics",
    "Manufacturing robots that adapt to new workspaces.",
    "instinctrobot",
  ],
  [
    "Gravity",
    "AI",
    "An operating system for practical machine learning.",
    "trygravityai",
  ],
  [
    "Sterling Labs",
    "DevTools",
    "Reliable test environments for distributed services.",
    "sterlinglabs",
  ],
  [
    "Osmosis",
    "AI",
    "Turn product decisions into evaluation datasets.",
    "osmosis_ai",
  ],
  ["Peano AI", "AI", "A math copilot for science and engineering.", "peanoai"],
];
const stems =
  "Tidal|Sora|Meridian|Relay|Opal|Nimbus|Kite|Aurora|Forge|Quartz|Willow|Circuit|Oriel|Prism|Orbit|Helix|Delta|Basin|Verse|Atlas".split(
    "|",
  );
const tails = [
  "Labs",
  "Systems",
  "Works",
  "Research",
  "Space",
  "Studio",
  "Dynamics",
  "AI",
];
const extra = [
  "AI",
  "Software",
  "DevTools",
  "Robotics",
  "Infra",
  "Health",
  "Fintech",
  "Bio",
  "Crypto",
  "Consumer",
  "Energy",
  "Security",
  "Space",
  "Hardware",
];
export const companies = Array.from({ length: 183 }, (_, id) => {
  const j = id - seed.length,
    s = extra[id % extra.length];
  const [name, sector, bio, handle] = seed[id] || [
    stems[j % 20] + " " + tails[Math.floor(j / 20)],
    s,
    [
      "Building tools for",
      "Simplifying infrastructure for",
      "Research and design for",
      "An operations platform for",
    ][j % 4] +
      " " +
      s.toLowerCase() +
      " teams working across " +
      [
        "logistics",
        "finance",
        "industrial design",
        "engineering",
        "life sciences",
      ][j % 5] +
      ".",
    stems[j % 20].toLowerCase() + tails[Math.floor(j / 20)].toLowerCase(),
  ];
  return {
    id,
    name,
    sector,
    bio,
    handle,
    age: 4 + ((id * 31) % 890),
    followers:
      [
        2921, 10526, 7837, 7620, 352, 1226, 602, 508, 540, 551, 261, 2, 80, 22,
        1, 3, 334, 75,
      ][id] ?? ((id * 113) % 1360) + 8,
    count: [2, 1, 1, 1, 2, 75, 14, 7, 6, 5][id] ?? 1 + ((id * 7) % 6),
    hours:
      id < 10
        ? 1 + Math.floor(id / 5)
        : id < 15
          ? [15, 19, 21, 22, 22][id - 10]
          : 24 + Math.floor((id - 15) * 3.9),
    source: (id * 2) % 17,
    lane: id % 8,
  };
});
export type Company = (typeof companies)[number];
export const short = (n: number) =>
  n >= 1000 ? +(n / 1000).toFixed(1) + "k" : String(n);
export const ago = (n: number) => (n < 24 ? n + "h" : Math.floor(n / 24) + "d");
export const dateAt = (n: number) => new Date(2026, 11, 18 - n, 12);
export const fmt = (n: number, long = false) =>
  dateAt(n).toLocaleDateString(
    "en-US",
    long
      ? { weekday: "long", month: "long", day: "numeric" }
      : { month: "short", day: "numeric" },
  );
export const dayKey = (n: number) => dateAt(n).toLocaleDateString("sv-SE");
export function includes(q: string, ...s: string[]) {
  return s
    .join(" ")
    .toLowerCase()
    .includes(q.trim().toLowerCase().replace(/^@/, ""));
}
export function toggle<T>(a: T[], i: T) {
  return a.includes(i) ? a.filter((x) => x !== i) : [...a, i];
}
export const prompts = [
  [
    "What did investors follow this week?",
    "List every robotics startup that 3+ tracked accounts followed in the last 7 days, with who followed and the first follow date.",
    "Companies",
  ],
  [
    "Small companies, big signal",
    "Find me 10 AI startups under 1K followers discovered this month.",
    "Companies",
  ],
  [
    "Who is picking up speed?",
    "Show me the fastest growing companies in developer tools this week.",
    "Companies",
  ],
  [
    "Accelerator cohorts",
    "Find infrastructure startups from the latest accelerator batch.",
    "Companies",
  ],
  [
    "Founders building in stealth",
    "Who left a frontier lab to start something new in the last month?",
    "People",
  ],
  [
    "Find the founders",
    "Show me the founders behind recently discovered robotics companies.",
    "People",
  ],
  [
    "What is a fund watching?",
    "Show me Sequoia partners’ latest follows, grouped by sector.",
    "Funds",
  ],
  [
    "Where two funds overlap",
    "Which startups did both a16z and Sequoia partners follow in the last 90 days?",
    "Funds",
  ],
];
export const historyCounts = [23, 25, 30, 29, 14, 5, 57];
export const looksSeed = [
  "Andreessen Horowitz",
  "Hunters",
  "Noah Archer",
  "Neha Patel",
  "Aisha Kim",
];
export type Thread = {
  id: number;
  title?: string;
  queue?: Thread["messages"];
  messages: {
    q: string;
    ids: number[];
    founders: boolean;
    stopped?: boolean;
    image?: string;
    started?: number;
    elapsed?: number;
    preview?: string;
  }[];
};
export const initialState = {
  plan: "Free",
  theme: "dark",
  name: "Alex Morgan",
  handle: "alexmorgan",
  email: "alex@example.test",
  sectors: sectors.slice(0, 4),
  stages: ["Pre-seed", "Seed", "Series A+"],
  tracked: [0, 2, 5, 7],
  unlocks: [] as string[],
  folders: { "All saved": [] } as Record<string, number[]>,
  stars: [] as number[],
  threads: [] as Thread[],
  searches: [] as { name: string; filters: Record<string, string> }[],
  channels: ["Email"],
  auto: [] as string[],
  reports: [] as {
    name: string;
    sector: string;
    cadence: string;
    source: string;
    ceiling: number;
    minimum: number;
  }[],
  seen: false,
  lists: [] as string[],
  brief: "",
  delivery: "alex@example.test",
  hiddenTrend: false,
};
export type Store = typeof initialState;
