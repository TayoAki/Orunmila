import { useState, useEffect } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Mail,
  Search,
  Menu,
  X,
  Brain,
  Cpu,
  Globe,
  Network,
  ChartColumn,
  Gamepad2,
  Server,
  Bot,
  HeartPulse,
  Code,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Hash,
  Send,
  Check,
} from "lucide-react";
import { sectors, companies, fmt, toggle, includes, funds } from "./data";
import {
  useApp,
  Brand,
  Stack,
  Icon,
  Close,
  Logo,
  Tag,
  Field,
  Sheet,
  Identity,
  Face,
  Seg,
  asset,
  Pop,
} from "./shared";
import { Plans } from "./overlays";
const steps = ["you", "focus", "deliver", "list", "plans"];
export function Onboarding() {
  const { s, update, go, p, modal } = useApp(),
    [referral, choose] = useState(""),
    [name, set] = useState(s.name),
    [mail, email] = useState(s.email),
    n = Math.max(steps.indexOf(p.step), 0),
    [chosen, pick] = useState<string[]>([]),
    [stages, stage] = useState<string[]>([]);
  function jump(i: number) {
    go("onboarding", { step: steps[i] });
  }
  let next = () => {
    if (!n) update({ name, email: mail, delivery: mail });
    if (n === 1) update({ sectors: chosen, stages });
    jump(n + 1);
  };
  return (
    <div className={"onboard dark " + (n > 2 ? "sky" : "")}>
      <header className="between">
        <button onClick={() => go("welcome")}>
          <Brand />
        </button>
        <div>
          <small>Step {n + 1} of 5</small>
          <progress max={5} value={n + 1} />
        </div>
      </header>
      {n === 4 ? (
        <div className="panel setupPlan">
          <Plans onboarding />
          <button onClick={() => jump(3)}>← Back</button>
        </div>
      ) : (
        <section key={n} className="setupStep">
          <h1>
            {
              [
                "Tell us about yourself",
                "What are you looking for?",
                "Where should we send your reports?",
                "200+ startups in " + s.sectors.join(", "),
              ][n]
            }
          </h1>
          <p>
            {
              [
                "A few details to personalize your experience.",
                "Choose up to four sectors. Stages are optional.",
                "Get new startups from your network every day.",
                "Spotted by your network over the last 30 days.",
              ][n]
            }
          </p>
          {!n ? (
            <>
              <div className="row">
                {["First name", "Last name"].map((x, i) => (
                  <label className="flex" key={x}>
                    {x}
                    <input
                      value={
                        i
                          ? name.split(" ").slice(1).join(" ")
                          : name.split(" ")[0]
                      }
                      onChange={(e) =>
                        set(
                          i
                            ? name.split(" ")[0] + " " + e.target.value
                            : e.target.value +
                                " " +
                                name.split(" ").slice(1).join(" "),
                        )
                      }
                    />
                  </label>
                ))}
              </div>
              <label>
                Work email
                <input
                  type="email"
                  value={mail}
                  onChange={(e) => email(e.target.value)}
                />
              </label>
              <div className="refer">
                <small>How did you hear about us?</small>
                <Pop
                  title="How did you hear about us?"
                  align="left"
                  cls="between full referral"
                  trigger={
                    <>
                      {referral || "Select an option"}
                      <ChevronDown size={16} />
                    </>
                  }
                >
                  {[
                    "X",
                    "LinkedIn",
                    "Instagram",
                    "TikTok",
                    "Claude",
                    "ChatGPT",
                    "Google",
                    "A friend or colleague",
                    "Other",
                  ].map((x, i) => (
                    <button
                      className="row full"
                      key={x}
                      onClick={() => choose(x)}
                    >
                      <b
                        style={{
                          color: [
                            "",
                            "dodgerblue",
                            "hotpink",
                            "",
                            "coral",
                            "mediumseagreen",
                            "cornflowerblue",
                          ][i],
                        }}
                      >
                        {["𝕏", "in", "◎", "♪", "✳", "❋", "G", "☺", "…"][i]}
                      </b>
                      {x}
                      {referral === x && <Check size={15} />}
                    </button>
                  ))}
                </Pop>
              </div>
            </>
          ) : n === 1 ? (
            <>
              <h4>Sectors · {chosen.length}/4</h4>
              <div className="choices">
                {sectors.map((x, i) => (
                  <button
                    className={chosen.includes(x) ? "selected" : ""}
                    key={x}
                    disabled={!chosen.includes(x) && chosen.length === 4}
                    onClick={() => pick(toggle(chosen, x))}
                  >
                    {
                      [
                        "✨",
                        "💻",
                        "🏗️",
                        "🤖",
                        "🔌",
                        "🚀",
                        "💳",
                        "🛍️",
                        "🪙",
                        "🩺",
                        "🧬",
                        "⚡",
                      ][i]
                    }{" "}
                    {x}
                  </button>
                ))}
              </div>
              <h4>Stage</h4>
              <div className="choices">
                {["Pre-seed", "Seed", "Series A+"].map((x) => (
                  <button
                    key={x}
                    className={stages.includes(x) ? "selected" : ""}
                    onClick={() => stage(toggle(stages, x))}
                  >
                    {x}
                  </button>
                ))}
              </div>
            </>
          ) : n === 2 ? (
            <>
              {["Email", "Slack", "Telegram"].map((x) => (
                <div className="row channel" key={x}>
                  {x === "Email" ? (
                    <Mail />
                  ) : x === "Slack" ? (
                    <Hash />
                  ) : (
                    <Send />
                  )}
                  <b className="flex">
                    {x}
                    <small>{x === "Email" ? s.email : "Daily report"}</small>
                  </b>
                  <button
                    className="secondary"
                    onClick={() => modal("connect", x)}
                  >
                    {s.channels.includes(x) ? "On" : "Connect"}
                  </button>
                </div>
              ))}
              <small>You can change delivery later in Settings.</small>
            </>
          ) : (
            <div className="preview light">
              <h3>🟢 Your startup list</h3>
              {companies
                .filter((c) => s.sectors.includes(c.sector))
                .slice(0, 25)
                .map((c) => (
                  <div className="row" key={c.id}>
                    <Identity c={c} size={32} />
                    <Tag name={c.sector} />
                    <small className="push">
                      {c.count} follows · {fmt(Math.floor(c.hours / 24))}
                    </small>
                  </div>
                ))}
            </div>
          )}
          <button
            className="primary accent full"
            onClick={next}
            disabled={
              n === 0
                ? !referral ||
                  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail) ||
                  name.trim().split(" ").length < 2
                : n === 1 && !chosen.length
            }
          >
            {n === 2
              ? "Show Me Startups"
              : n === 3
                ? "Get new ones every day"
                : "Next"}
            <ArrowRight />
          </button>
          <button onClick={() => (n ? jump(n - 1) : go("welcome"))}>
            Back
          </button>
        </section>
      )}
    </div>
  );
}
const links = [
  "trending",
  "fundraises",
  "sectors",
  "platform",
  "solutions",
  "blog",
  "compare",
  "docs",
  "guides",
];
function JumpLinks() {
  let { go } = useApp();
  return (
    <>
      {links.map((x, i) => (
        <button key={x} onClick={() => go(x)}>
          {i === 1 ? "receipts" : i === 2 ? "startups" : x}
        </button>
      ))}
    </>
  );
}
export function Welcome() {
  let { go, p, query, modal, toast } = useApp(),
    [email, set] = useState(""),
    [ask, choose] = useState("Startups"),
    [week, time] = useState(0),
    [slide, next] = useState(0),
    [signal, rotate] = useState(0),
    [chosen, day] = useState(-1),
    [slot, hour] = useState(""),
    [zone, zoneTo] = useState("ET"),
    [verify, code] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => rotate((n) => (n + 1) % 5), 3600);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!p.signin && !p.signup) code(false);
  }, [p.signin, p.signup]);
  const demo = [
    "Which AI startups did funds follow this week?",
    "Find founders building in stealth",
    "Show recent accelerator cohorts",
    "Who followed robotics teams this week?",
  ][["Startups", "Stealth", "Accelerators", "Follows"].indexOf(ask)];

  const join = () => go("onboarding", { step: "you" }),
    open = () => query({ signin: "1" });
  return (
    <div className="public light">
      <section className="sky hero">
        <header className="between">
          <button onClick={() => go("home")}>
            <Brand compact />
          </button>
          <span className="row">
            <a
              href="#how"
              onClick={(e) => {
                e.preventDefault();
                document
                  .getElementById("how")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              How It Works
            </a>
            <button
              onClick={() =>
                document
                  .getElementById("pricing")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Pricing
            </button>
          </span>
          <button className="primary" onClick={open}>
            Sign In <ArrowUpRight />
          </button>
        </header>
        <h1>Find Startups First.</h1>
        <p>
          Other databases list startups after they raise.
          <br />
          Frontrun finds them <b>months before.</b>
        </p>
        <div className="constellation">
          <svg
            className="orbitPaths"
            viewBox="0 0 1000 220"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {Array.from({ length: 10 }, (_, i) => (
              <path
                key={i}
                d={
                  "M" +
                  ((i % 5) * 190 + 93) +
                  " " +
                  (i < 5 ? 35 : 185) +
                  " C " +
                  ((i % 5) * 190 + 93) +
                  " 110 450 110 500 110"
                }
                style={{ animationDelay: (i % 4) * -0.9 + "s" }}
              />
            ))}
          </svg>
          {Array.from({ length: 22 }, (_, i) => (
            <span
              key={i}
              style={{
                left: (i % 11) * 9 + "%",
                top: (i < 11 ? 0 : 68) + ((i * 13) % 19) + "%",
                animationDelay: -i * 0.54 + "s",
              }}
            >
              <Face i={i} size={35} />
            </span>
          ))}
          <div key={signal} className="row signalPulse">
            <Identity c={companies[5 + signal]} />
            <Stack i={4 + signal} n={4} />
          </div>
        </div>
        <div className="row">
          <button className="primary" onClick={() => query({ signup: "1" })}>
            Find Startups <ArrowRight />
          </button>
          <button className="secondary" onClick={() => go("home")}>
            Try the demo
          </button>
        </div>
        <small>
          ✓ 200 startups free at sign-in　 ✓ No card required　 ✓ Cancel anytime
        </small>
      </section>
      <section>
        <h2>Found before they raised</h2>
        <div className="between">
          <Icon title="Previous" click={() => next((slide + 7) % 8)}>
            <ChevronLeft />
          </Icon>
          {[0, 1, 2].map((i) => (
            <button
              key={i}
              className="receipt"
              onClick={() => go("company", { id: String(i + slide) })}
            >
              <Identity c={companies[i + slide]} />
              <p>Flagged {108 - i * 7 - slide} days before the round</p>
              <b>${(i + 1) * 4}M seed</b>
            </button>
          ))}
          <Icon title="Next" click={() => next((slide + 1) % 8)}>
            <ChevronRight />
          </Icon>
        </div>
        <div className="row fundmarks">
          {funds.slice(0, 9).map((x) => (
            <img alt="" key={x} src={asset("funds/" + x)} />
          ))}
        </div>
      </section>
      {["Latest funding rounds", "Trending this week"].map((x, i) => (
        <section key={x}>
          <h2>{x}</h2>
          {companies.slice(i * 5, i * 5 + 4).map((c, j) => (
            <button
              key={c.id}
              className="publicRow"
              onClick={() => go("company", { id: String(c.id) })}
            >
              <Identity c={c} />
              <Tag name={c.sector} />
              <span>
                {i ? c.count + " follows" : "$" + (3 + j * 5) + "M raised"}
              </span>
              <ArrowRight />
            </button>
          ))}
          <button
            className="blue"
            onClick={() => go(i ? "trending" : "fundraises")}
          >
            View all →
          </button>
        </section>
      ))}
      <section id="how">
        <h2>How it works</h2>
        <div className="grid network">
          {[
            "Sign in",
            "Pick your sectors",
            "See your first report",
            "Discover early signals",
            "Find the founders",
            "Plan your outreach",
          ].map((x, i) => (
            <button
              className="card"
              onClick={() =>
                go(
                  [
                    "onboarding",
                    "onboarding",
                    "reports",
                    "tracking",
                    "database",
                    "chat",
                  ][i],
                )
              }
              key={x}
            >
              <Logo i={i} />
              <h3>{x}</h3>
              <p>
                {
                  [
                    "Start a personal workspace.",
                    "Choose who and what to watch.",
                    "Review companies by discovery date.",
                    "See who followed each company.",
                    "Connect people with the companies they build.",
                    "Draft a note using a recent signal.",
                  ][i]
                }
              </p>
            </button>
          ))}
        </div>
      </section>
      <section className="agentBand">
        <h2>Ask Frontrun</h2>
        <Seg
          active={ask}
          choose={choose}
          values={["Startups", "Stealth", "Accelerators", "Follows"]}
        />
        <p className="demoAsk" key={ask}>
          {demo}
        </p>
        <button
          className="primary"
          onClick={() => go("chat", { prompt: demo })}
        >
          Search {ask.toLowerCase()} with Chat <ArrowRight />
        </button>
        <div className="row wrap">
          {["MCP", "REST API", "Webhooks", "Reports"].map((x) => (
            <button
              className="secondary"
              key={x}
              onClick={() => go(x === "Reports" ? "reports" : "developer")}
            >
              {x}
            </button>
          ))}
        </div>
      </section>
      <section id="pricing">
        <Plans landing />
      </section>
      <section>
        <h2>Frequently asked questions</h2>
        {[
          "What does Frontrun track?",
          "Can I start for free?",
          "Can I export discoveries?",
          "How do reports work?",
        ].map((x, i) => (
          <details key={x}>
            <summary>{x}</summary>
            <p>
              {
                [
                  "New accounts followed by investors, founders and research teams.",
                  "Yes. Preview the feed and explore recent reports on Free.",
                  "Pro and Max include exports. This demo exports mock records only.",
                  "Open Notifications to review your sectors by date.",
                ][i]
              }
            </p>
          </details>
        ))}
      </section>
      <section>
        <h2>Book a demo</h2>
        <div className="meeting">
          <div className="between">
            <b>30 min · Product walkthrough</b>
            <select
              aria-label="Time zone"
              value={zone}
              onChange={(e) => zoneTo(e.target.value)}
            >
              {["ET", "PT", "UTC"].map((z) => (
                <option key={z}>{z}</option>
              ))}
            </select>
          </div>
          <div className="between booking">
            <Icon
              title="Earlier"
              click={() => {
                time(Math.max(0, week - 1));
                day(-1);
                hour("");
              }}
            >
              <ChevronLeft />
            </Icon>
            {[0, 1, 2, 3, 4].map((i) => (
              <button
                className="chip"
                aria-pressed={chosen === i}
                key={i}
                onClick={() => {
                  day(i);
                  hour("");
                }}
              >
                {["Mon", "Tue", "Wed", "Thu", "Fri"][i]}
                <br />
                {fmt(-3 - i - week * 7)}
              </button>
            ))}
            <Icon
              title="Later"
              click={() => {
                time(week + 1);
                day(-1);
                hour("");
              }}
            >
              <ChevronRight />
            </Icon>
          </div>
          {chosen >= 0 && (
            <div className="row wrap">
              {[9, 11, 13, 15].map((t, i) => (
                <button
                  key={t}
                  className="chip"
                  aria-pressed={slot === String(t)}
                  onClick={() => hour(String(t))}
                >
                  {t + (zone === "PT" ? -3 : zone === "UTC" ? 5 : 0)}
                  {i % 2 ? ":30" : ":00"} {zone}
                </button>
              ))}
              <button
                className="primary small"
                disabled={!slot}
                onClick={() =>
                  modal(
                    "resource",
                    "Walkthrough preview · " +
                      fmt(-3 - chosen - week * 7) +
                      " at " +
                      slot +
                      ([11, 15].includes(+slot) ? ":30" : ":00") +
                      " ET. No meeting was scheduled.",
                  )
                }
              >
                Preview
              </button>
            </div>
          )}
        </div>
      </section>
      <section className="agentBand">
        <h2>Find Startups First.</h2>
        <button className="primary" onClick={open}>
          Get started →
        </button>
      </section>
      <section>
        <div className="row wrap">
          <JumpLinks />
        </div>
        <div className="row spaced">
          <input placeholder="Newsletter · demo email" />
          <button
            className="secondary"
            onClick={() => toast("Newsletter preview only")}
          >
            Subscribe
          </button>
        </div>
        <div className="word">frontrun</div>
      </section>
      {(p.signin || p.signup) && (
        <Sheet
          title={p.signup ? "Sign up" : "Sign in"}
          cls="signin"
          close={() => query({ signin: "", signup: "" }, true)}
        >
          <div className="dialogClose">
            <Close click={() => query({ signin: "", signup: "" }, true)} />
          </div>
          <Brand compact />
          <h2>Welcome to frontrun</h2>
          <p>{p.signup ? "Sign up" : "Sign in"} to continue to frontrun.</p>
          {verify ? (
            <div className="verifyLocal">
              <p>Preview sign-in for {email}. No email was sent.</p>
              <button className="primary" onClick={join}>
                Continue in demo
              </button>
              <button className="blue" onClick={() => code(false)}>
                Change email
              </button>
            </div>
          ) : (
            <>
              <div className="row">
                <button className="primary" onClick={join}>
                  𝕏　Continue with X
                </button>
                <button className="secondary" onClick={join}>
                  <b className="googleMark">G</b> Google
                </button>
              </div>
              <small>or continue with a demo email</small>
              <div className="row">
                <input
                  type="email"
                  aria-label="Demo email"
                  placeholder="you@fund.vc"
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" &&
                      e.currentTarget.validity.valid &&
                      email.includes(".")
                    )
                      code(true);
                  }}
                  value={email}
                  onChange={(e) => set(e.target.value)}
                />
                <button
                  className="primary"
                  disabled={!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)}
                  aria-label="Continue with email"
                  onClick={() => code(true)}
                >
                  <ArrowRight />
                </button>
              </div>
            </>
          )}
          <button className="blue" onClick={() => go("home")}>
            Local demo · No authentication. Return to workspace
          </button>
        </Sheet>
      )}
    </div>
  );
}
const sections: Record<string, [string, string, string]> = {
  platform: [
    "The platform",
    "The platform",
    "Frontrun is one product with a few names, depending on the job you’re hiring it for. Follow the investors and operators who find companies early.",
  ],
  solutions: [
    "Solutions",
    "Solutions",
    "The same pre-round signal, framed for how you invest. Pick what fits.",
  ],
  sectors: [
    "Startups by sector",
    "trending startups, by sector",
    "Each page ranks the companies gaining the most tracked venture-investor follows in the last 90 days. Open a sector to see the top companies.",
  ],
  trending: [
    "Trending · updated Dec 14, 2026",
    "startups top investors just started following",
    "Frontrun watches the follow graphs of investors and operators on X. When several start following the same small company in the same week, it can be an early indicator of a funding round.",
  ],
  fundraises: [
    "The receipts · updated Dec 18, 2026",
    "startups we flagged before they raised",
    "We flagged 283 companies before their funding rounds were announced, an average of 96 days early and up to 301 days early. Together these companies raised $13.2B.",
  ],
  compare: [
    "Comparisons",
    "Comparisons",
    "Most startup-data tools show information after a round. Here’s how they compare with tracking the first signs of investor interest.",
  ],
  blog: [
    "The Frontrun blog",
    "What investors did before the round.",
    "Deal flow research built on our data. Which investors started following which companies, months before a funding announcement?",
  ],
  terms: [
    "Research demo",
    "Terms",
    "This local demo has no billing, subscriptions or external services. The examples are illustrative.",
  ],
  privacy: [
    "Research demo",
    "Privacy",
    "The prototype saves preferences and sample records in your browser. Reset demo in Settings clears these records.",
  ],
};
const catalogCards: Record<string, string[][]> = {
  platform: [
    [
      "Deal sourcing software",
      "Evaluate new opportunities before a round appears in a company database.",
    ],
    [
      "Deal flow tools",
      "See how to keep up with new founders and manage the flow of new ideas.",
    ],
    [
      "AI deal sourcing",
      "Ask a question about emerging companies and filter for your thesis.",
    ],
    [
      "Startup discovery platform",
      "Find companies through the people who follow their progress.",
    ],
    [
      "Venture capital software",
      "Compare signals from partners and leading funds.",
    ],
    [
      "VC tech stack",
      "Combine a tracking list with your existing sourcing workflow.",
    ],
    [
      "Agentic deal flow",
      "Build recurring company research into your daily routine.",
    ],
    [
      "Track who investors follow on X",
      "Compare the accounts investors started following this week.",
    ],
    [
      "Twitter following API",
      "Explore changes in the social graph across a network of investors.",
    ],
    ["A MCP server", "Browse investment signals in your preferred client."],
    [
      "AI tools for investors",
      "Review startup lists and ask questions about early activity.",
    ],
    [
      "Private market intelligence",
      "Track new companies before a public announcement.",
    ],
  ],
  solutions: [
    ["For crypto VCs", "The pre-round signal for crypto and web3 investing."],
    [
      "For solo GPs and angels",
      "Enterprise-grade sourcing signal, without the enterprise contract.",
    ],
    [
      "For accelerators and platforms",
      "Find the companies worth recruiting before everyone else is chasing them.",
    ],
    [
      "For AI and deep-tech investors",
      "Catch new AI, robotics and frontier tech companies outside the news cycle.",
    ],
    [
      "For platforms & agents",
      "Bring the first investor signals into your product or agent.",
    ],
  ],
  compare: [
    "Twitter follower trackers",
    "Frontrun vs Harmonic",
    "Frontrun vs PitchBook",
    "Frontrun vs Crunchbase",
    "Frontrun vs CB Insights",
    "Frontrun vs Tracxn",
    "Frontrun vs Dealroom",
  ].map((x, i) => [
    x,
    i
      ? "Compare coverage, timing and data sources for early investment research."
      : "Social tools track changes in followers. See how investor tracking adds context.",
  ]),
  sectors: [
    "AI",
    "Infra",
    "Crypto",
    "Trading",
    "Prediction markets",
    "Gaming",
    "Software",
    "Robotics",
    "Health",
    "DevTools",
    "Fintech",
    "Consumer",
  ].map((s, i) => [
    s,
    [7542, 4334, 4324, 3394, 427, 2232, 852, 547, 354, 734, 1643, 1233][
      i
    ].toLocaleString("en-US") + " companies tracked",
  ]),
};
const articles = [
  "10 early AI × bio startups",
  "Which funds are finding AI teams first?",
  "How to read a follow signal",
  "Tracking investors without the noise",
  "New robotics teams to watch",
  "When three investors follow the same founder",
];
const categories = ["All", "Data", "Guides", "Comparisons", "Watchlists"];
function Cover({ index }: { index: number }) {
  return (
    <div className="cover">
      <b>frontrun.vc</b>
      <small>{categories[1 + (index % 4)]}</small>
      <strong>{articles[index]}</strong>
    </div>
  );
}
function Journal() {
  const { p, query, go } = useApp(),
    [tag, filter] = useState("All"),
    idx = articles.indexOf(p.topic);
  return idx >= 0 ? (
    <>
      <Cover index={idx} />
      <p className="fine">
        December {17 - idx}, 2026　·　{categories[1 + (idx % 4)]}　·　
        <button className="blue" onClick={() => go("blog")}>
          All articles
        </button>
      </p>
      <div className="articleGrid">
        <aside>
          <b>Table of contents</b>
          <p>Companies</p>
          <p>Methodology</p>
        </aside>
        <article>
          <p>
            These companies drew attention from multiple tracked investors. Open
            any company to inspect the follow activity in the sample network.
          </p>
          <Rankings />
          <h2>Methodology</h2>
          <p>
            We group follows by company and count distinct investors in each
            window.
          </p>
        </article>
      </div>
    </>
  ) : (
    <>
      <button
        className="featureStory"
        onClick={() => query({ topic: articles[0] })}
      >
        <Cover index={0} />
        <span>
          <small>Latest / Data</small>10 early AI × bio startups, all in Y
          Combinator. Accounts from 34 to 956 followers.
          <small>Dec 17, 2026 / 2 min read　→</small>
        </span>
      </button>
      <div className="between wrap">
        <h3>Archive</h3>
        <div className="row wrap">
          {categories.map((t) => (
            <button
              key={t}
              className="archiveTag"
              aria-pressed={tag === t}
              onClick={() => filter(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      <div className="directory stories">
        {articles.map(
          (t, i) =>
            (tag === "All" || tag === categories[1 + (i % 4)]) && (
              <button key={t} onClick={() => query({ topic: t })}>
                <Cover index={i} />
                <small>
                  Dec {17 - i}, 2026 · {categories[1 + (i % 4)]}
                </small>
              </button>
            ),
        )}
      </div>
    </>
  );
}
const months = [
  "December",
  "November",
  "October",
  "September",
  "August",
  "July",
  "June",
  "May",
  "April",
  "March",
];
function Rankings() {
  const { p, page, go, query } = useApp(),
    money = page === "fundraises",
    m = Math.max(0, months.indexOf(p.month));
  const list = companies.filter((x) => !p.sector || x.sector === p.sector);
  const rows = list
    .slice()
    .sort((a, b) => (money ? a.id - b.id : b.count - a.count))
    .slice(m * 8, m * 8 + (p.month ? 8 : p.sector ? 50 : 20));
  if (!rows.length)
    return (
      <div className="noteCard">
        There are no {p.sector} companies in the sample.{" "}
        <button className="blue" onClick={() => go("sectors")}>
          Choose another sector
        </button>
      </div>
    );
  return (
    <>
      {money && (
        <>
          <div className="statGrid">
            {[
              "Rounds called early",
              "Average lead time",
              "Longest lead",
              "Raised after",
            ].map((x, i) => (
              <div key={x}>
                <small>{x}</small>
                <b>
                  {
                    (p.month
                      ? ["8", "174 days", "301 days", "$394M"]
                      : ["283", "96 days", "301 days", "$13.2B"])[i]
                  }
                </b>
              </div>
            ))}
          </div>
          {p.month ? (
            <button className="blue" onClick={() => go("fundraises")}>
              ← All receipts
            </button>
          ) : (
            <>
              <p className="months">
                Month by month　
                {months.map((t) => (
                  <button
                    className="blue"
                    key={t}
                    onClick={() => query({ month: t })}
                  >
                    {t.toLowerCase()} 2026
                  </button>
                ))}
              </p>
              <h3>just announced</h3>
              <small>
                Rounds announced in the last week that Frontrun already flagged.
              </small>
            </>
          )}
        </>
      )}
      <div className="scrollRank">
        <table>
          <thead>
            <tr>
              {(money
                ? [
                    "Company",
                    "X",
                    "Website",
                    "Raised",
                    "Announced",
                    "Flagged",
                    "Days early",
                  ]
                : [
                    "#",
                    "Company",
                    p.sector ? "What they do" : "Sector",
                    "Followers",
                    "First flagged",
                    "New tracked follows (7d)",
                  ]
              ).map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((x, i) => {
              const open = () =>
                go("company", {
                  id: String(x.id),
                  ...(money
                    ? {
                        receipt: "1",
                        month: p.month || "December",
                        day: String(m * 30 + i),
                      }
                    : {}),
                });
              return (
                <tr key={x.id} onClick={open}>
                  {!money && <td>{i + 1}</td>}
                  <td>
                    <button
                      className="row"
                      onClick={(e) => {
                        e.stopPropagation();
                        open();
                      }}
                    >
                      <Logo size={24} i={x.id} />
                      {x.name}{" "}
                      {!money && <span className="blue">@{x.handle}</span>}
                    </button>
                  </td>
                  {money ? (
                    <>
                      <td>@{x.handle}</td>
                      <td>{x.handle}.example</td>
                      <td>${(x.id % 21) + 2}M</td>
                      <td>{fmt(m * 30 + i)}</td>
                      <td>{fmt(m * 30 + i + 96 + x.id)}</td>
                      <td>{96 + x.id}</td>
                    </>
                  ) : (
                    <>
                      <td>{p.sector ? x.bio : x.sector}</td>
                      <td>{x.followers.toLocaleString("en-US")}</td>
                      <td>{fmt(x.id + 15)}</td>
                      <td>+{x.count}</td>
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
function Signal() {
  const { p, go } = useApp(),
    c = companies[Number(p.id)] || companies[0],
    m = Number(p.day ?? Math.max(0, months.indexOf(p.month)) * 30 + (c.id % 8));
  const facts = [
    ["Company", c.name],
    ["X handle", "@" + c.handle],
    ["First flagged", fmt(p.receipt ? m + 96 + c.id : c.id + 15)],
    ["Followers", c.followers.toLocaleString("en-US")],
    ["Tracked accounts following", c.count],
    ["As of", fmt(0)],
    ["Sector", c.sector],
  ];
  return (
    <div className={p.receipt ? "receiptGrid" : ""}>
      <article>
        <div className="kicker">
          {p.receipt
            ? "Fundraise receipt · " + fmt(m)
            : c.sector + " · Company signal"}
        </div>
        <h1>
          {p.receipt
            ? c.name + " raises $" + ((c.id % 21) + 2) + "M seed"
            : c.name +
              " (@" +
              c.handle +
              ") · first flagged " +
              fmt(c.id + 15) +
              ", " +
              c.count +
              " tracked accounts following"}
        </h1>
        <p>
          Frontrun flagged {c.name} on {facts[2][1]}
          {p.receipt
            ? ", " + (96 + c.id) + " days before the announcement."
            : ". " +
              c.count +
              " tracked investors and operators follow the company."}
        </p>
        {p.receipt && (
          <div className="cover receiptCover">
            <Logo i={c.id} size={90} />
            <strong>${(c.id % 21) + 2}M</strong>
            {c.name}
          </div>
        )}
        {p.receipt ? (
          <>
            <div className="statGrid">
              {[
                ["Flagged", facts[2][1]],
                ["Announced", fmt(m)],
                ["Days early", 96 + c.id],
                ["Accounts", c.count],
              ].map(([x, y]) => (
                <div key={x}>
                  <small>{x}</small>
                  <b>{y}</b>
                </div>
              ))}
            </div>
            <small>The round</small>
            <h3>
              {c.name} announced a ${(c.id % 21) + 2}M seed round on {fmt(m)}.
            </h3>
            <button
              className="blue"
              onClick={() => go("fundraises", { month: p.month })}
            >
              ← Back to {p.month} receipts
            </button>
          </>
        ) : (
          <table>
            <tbody>
              {facts.map(([k, v]) => (
                <tr key={k}>
                  <td>{k}</td>
                  <th>{v}</th>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p>{c.bio}</p>
        <button
          className="primary"
          onClick={() => go("home", { company: c.handle })}
        >
          Open company
        </button>
      </article>
      {p.receipt && (
        <aside>
          <small>In the story</small>
          <Identity c={c} />
          <small>Related rounds</small>
          {companies
            .slice(0, 7)
            .filter((x) => x.id !== c.id)
            .map((x) => (
              <button
                key={x.id}
                onClick={() =>
                  go("company", {
                    id: String(x.id),
                    receipt: "1",
                    month: p.month,
                  })
                }
              >
                {x.name}　${(x.id % 21) + 2}M
              </button>
            ))}
        </aside>
      )}
    </div>
  );
}
function Directory() {
  const { page, p, go, query } = useApp(),
    items = catalogCards[page],
    open = (x: string) =>
      page === "sectors" ? query({ sector: x }) : query({ topic: x });
  const cards = (list: string[][]) => (
    <div className="directory">
      {list.map(([x, body], i) => {
        const I = [
          Brain,
          Cpu,
          Globe,
          Network,
          ChartColumn,
          Gamepad2,
          Server,
          Bot,
          HeartPulse,
          Code,
        ][i % 10];
        return (
          <button key={x} onClick={() => open(x)}>
            {!["platform", "compare"].includes(page) && <I />}
            <h3>{page === "sectors" ? x.toLowerCase() : x}</h3>
            <p>{body}</p>
            <span className="blue">
              {page === "sectors"
                ? "Top 50 this quarter"
                : page === "compare"
                  ? "Compare"
                  : "Learn more"}{" "}
              →
            </span>
          </button>
        );
      })}
    </div>
  );
  if (p.topic)
    return (
      <>
        <button className="blue" onClick={() => go(page)}>
          ← {sections[page][1]}
        </button>
        {page === "platform" ? (
          <>
            <h2>Which signals matter for early-stage investors?</h2>
            <p>
              Start with the accounts closest to a market. A single new follow
              is a lead. When partners at different firms find the same company,
              open the company card and check the timing of those follows.
            </p>
            <h2>One example</h2>
            <p>
              In this mock network, {companies[5].name} picked up{" "}
              {companies[5].count} new follows. Open the feed to compare its
              audience with other companies, then save it for a second look.
            </p>
            <table>
              <thead>
                <tr>
                  <th>Tool</th>
                  <th>Best at</th>
                  <th>When to use it</th>
                </tr>
              </thead>
              <tbody>
                {["Feed", "Explore", "Database"].map((x, i) => (
                  <tr key={x}>
                    <th>{x}</th>
                    <td>
                      {
                        [
                          "New discoveries",
                          "Source history",
                          "Company filters",
                        ][i]
                      }
                    </td>
                    <td>
                      <button
                        className="blue"
                        onClick={() => go(["home", "tracking", "database"][i])}
                      >
                        {
                          [
                            "Scan new leads",
                            "Review a fund",
                            "Build a shortlist",
                          ][i]
                        }{" "}
                        →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : page === "compare" ? (
          <table>
            <thead>
              <tr>
                <th>Signal</th>
                <th>{p.topic.split("vs ").pop()}</th>
                <th>Frontrun</th>
              </tr>
            </thead>
            <tbody>
              {[
                [
                  "Source",
                  "Company data and announcements",
                  "Investor follow activity",
                ],
                [
                  "Timing",
                  "After a public milestone",
                  "When tracked accounts follow",
                ],
                ["Best for", "Company research", "Discovering new teams"],
                ["Access", "Search", "Feed, reports and API"],
              ].map((row) => (
                <tr key={row[0]}>
                  {row.map((x) => (
                    <td key={x}>{x}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <>
            {[
              "See new teams early",
              "Choose a network",
              "Review your daily report",
            ].map((x, i) => (
              <article className="noteCard" key={x}>
                <h3>{x}</h3>
                <p>
                  {
                    [
                      items.find((a) => a[0] === p.topic)?.[1],
                      "Track partners and operators in your sector and inspect the companies they follow.",
                      "Compare the most active companies in your daily list and save the ones you want to revisit.",
                    ][i]
                  }
                </p>
              </article>
            ))}
            <button className="primary" onClick={() => go("tracking")}>
              Explore the network
            </button>
          </>
        )}
      </>
    );
  return page === "compare" ? (
    <>
      <h2>X follow trackers</h2>
      {cards(items.slice(0, 1))}
      <h2>startup databases</h2>
      {cards(items.slice(1))}
    </>
  ) : (
    cards(items)
  );
}
export function PublicPage() {
  const { go, page, p } = useApp();
  if (["docs", "guides"].includes(page)) return <Manual key={page} />;
  const [label, title, desc] = sections[page] || ["", "", ""];
  const target = p.sector
    ? "trending " +
      p.sector.toLowerCase() +
      " startups, ranked by investor follow signal"
    : p.month
      ? title + " in " + p.month.toLowerCase() + " 2026, so far"
      : page === "solutions" && p.topic
        ? "Frontrun " + p.topic.toLowerCase()
        : page === "platform" && p.topic === "Deal sourcing software"
          ? "best deal sourcing tools for early-stage VCs"
          : p.topic || title;
  return (
    <div className="public light catalog" key={page + target}>
      <header className="row">
        <button onClick={() => go("welcome")}>
          frontrun<span className="blue">.vc</span>
        </button>
        <span className="flex" />
        <JumpLinks />
        <button
          className="primary small"
          onClick={() => go("welcome", { signin: "1" })}
        >
          Get started
        </button>
      </header>
      <section className={"indexPage " + page + (p.topic ? " reading" : "")}>
        {page === "company" ? (
          <Signal />
        ) : (
          <>
            {!(page === "blog" && p.topic) && (
              <>
                <div className="kicker">
                  {p.sector || label}
                  {p.month && " · " + p.month + " 2026"}
                </div>
                <h1>{target}</h1>
                <p className="intro">
                  {p.month
                    ? "Eight companies announced rounds this month after appearing in the feed. The earliest signal came 301 days before the announcement."
                    : p.topic
                      ? catalogCards[page]?.find((x) => x[0] === p.topic)?.[1]
                      : desc}
                </p>
              </>
            )}
            {p.sector && (
              <button className="blue" onClick={() => go("sectors")}>
                ← All sectors
              </button>
            )}
            {page === "blog" ? (
              <Journal />
            ) : p.sector || page === "fundraises" || page === "trending" ? (
              <Rankings />
            ) : catalogCards[page] ? (
              <Directory />
            ) : null}
          </>
        )}
      </section>
      <footer>
        <button onClick={() => go("welcome")}>frontrun.vc</button>
        <JumpLinks />
      </footer>
    </div>
  );
}

const docs = [
  "Introduction",
  "Authentication",
  "Cookbook",
  "Use Cases",
  "API Reference",
  "Integrations",
  "Reference",
  "Using Frontrun",
];
const guides = [
  "What is Frontrun?",
  "Getting started",
  "Who should I track?",
  "The Feed",
  "Daily Reports",
  "Watchlist",
  "Alerts & Delivery",
  "Connections",
  "Database & Search",
  "API, MCP & Agents",
  "Teams & Billing",
];
const endpoints = [
  "List discoveries",
  "Search startups",
  "Get company",
  "List reports",
  "Tracked accounts",
];
function Manual() {
  const { page, p, go, toast } = useApp(),
    guide = page === "guides",
    items = guide ? guides : docs,
    topic = p.topic || items[0],
    endpoint = endpoints.includes(topic);
  const [navOpen, toggleNav] = useState(false),
    [show, open] = useState(false),
    [q, set] = useState(""),
    [expanded, expand] = useState(endpoint),
    [dark, theme] = useState(false);
  useEffect(() => {
    if (show)
      document.querySelector<HTMLInputElement>(".docSearch input")?.focus();
  }, [show]);
  const title = topic === "Introduction" ? "Frontrun API" : topic;
  const headings = guide
    ? ["How it works", "Try it"]
    : endpoint
      ? ["Parameters", "Example response"]
      : [
          "For LLMs and agents",
          "What you get",
          "Quickstart",
          "Remote MCP endpoint",
        ];
  const matches = [...docs, ...endpoints, ...guides].filter((t) =>
    includes(q, t),
  );
  const select = (x: string) => {
    toggleNav(false);
    open(false);
    set("");
    if (x === "Using Frontrun") return go("guides");
    if (x === "API Reference") expand(!expanded);
    if (endpoints.includes(x)) expand(true);
    go(guides.includes(x) ? "guides" : "docs", { topic: x });
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        open(false);
        toggleNav(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open(true);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const target = guide
    ? [
        "tracking",
        "home",
        "tracking",
        "home",
        "reports",
        "watchlist",
        "settings",
        "settings",
        "database",
        "developer",
        "team",
      ][guides.indexOf(topic)]
    : "developer";
  return (
    <div className={"public manual " + (dark ? "dark" : "light")}>
      <div className="manualTop row">
        <button className="row" onClick={() => go("welcome")}>
          <Brand /> <small>/VC</small>
        </button>
        <span className="flex" />
        <button
          onClick={() => {
            toggleNav(false);
            open(true);
          }}
          className="row searchDocs"
        >
          <Search size={16} /> Search documentation… <kbd>⌘ K</kbd>
        </button>
        <button
          aria-label="Documentation navigation"
          className="manualToggle"
          aria-expanded={navOpen}
          onClick={() => toggleNav(!navOpen)}
        >
          {navOpen ? <X /> : <Menu />}
        </button>
      </div>
      <div className={"manualGrid" + (navOpen ? " openNav" : "")}>
        <aside>
          <button onClick={() => go(guide ? "docs" : "guides")}>
            {guide ? "Docs" : "Using Frontrun"}　›
          </button>
          <b>{guide ? "Using Frontrun" : "Docs"}　⌄</b>
          {items.map((x) => (
            <div key={x}>
              <button
                aria-current={topic === x ? "page" : undefined}
                onClick={() => select(x)}
              >
                {x}
                {[
                  "API Reference",
                  "Integrations",
                  "Reference",
                  "Using Frontrun",
                ].includes(x) && "　›"}
              </button>
              {x === "API Reference" &&
                expanded &&
                endpoints.map((t) => (
                  <button
                    className="nestedTopic"
                    aria-current={topic === t ? "page" : undefined}
                    key={t}
                    onClick={() => select(t)}
                  >
                    {t}
                  </button>
                ))}
            </div>
          ))}
          <button className="themeToggle" onClick={() => theme(!dark)}>
            {dark ? "☀ Light" : "◐ System"}
          </button>
        </aside>
        <article key={topic} className="manualBody">
          <div className="between">
            <small>
              {guide ? "Using Frontrun" : "Docs"}　›　{topic}
            </small>
            <Pop title="Copy page" trigger={<>▣　Copy page　⌄</>} cls="copyDoc">
              {["Copy page", "Copy page link", "Copy as Markdown"].map(
                (label, i) => (
                  <button
                    className="row full"
                    key={label}
                    onClick={async (e) => {
                      const body =
                        e.currentTarget.closest("article")?.innerText || "";
                      try {
                        await navigator.clipboard.writeText(
                          i === 1
                            ? location.href
                            : i === 2
                              ? "# " +
                                title +
                                "\n\n" +
                                body.slice(body.indexOf(title) + title.length)
                              : body.slice(body.indexOf(title)),
                        );
                        toast(i === 1 ? "Link copied" : "Page copied");
                      } catch {
                        toast("Copy unavailable");
                      }
                    }}
                  >
                    {label}
                  </button>
                ),
              )}
            </Pop>
          </div>
          <h1>
            {!guide && topic === "Introduction" && <Brand compact />} {title}
          </h1>
          <p>
            {guide
              ? "Frontrun is a startup discovery platform. It surfaces early companies through the investors and operators who follow them on X."
              : "Programmatic access to follow-graph intelligence on X. Track accounts, detect new follows, surface convergence signals and identify early-stage startups through discovery feeds and automation."}
          </p>
          {guide ? (
            <p>
              When several investors start following a new team, the activity
              can point to a company worth researching. Start with a list of
              accounts, then look at what changed in the feed.
            </p>
          ) : (
            <p>
              <b>Base URL</b>　<code>https://api.frontrun.vc</code>
            </p>
          )}
          {headings.map((h, i) => (
            <section id={"doc" + i} key={h}>
              <h2>{h}</h2>
              {guide ? (
                i === 0 ? (
                  <ol>
                    {[
                      "Tracking — choose funds, founders and operators.",
                      "The Feed — review companies followed by the accounts you track.",
                      "Daily Reports — see the top companies from the last 24 hours.",
                      "Watchlist — save companies for another look.",
                      "API + MCP — explore agent connections.",
                    ].map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ol>
                ) : (
                  <button
                    className="primary"
                    onClick={() => go(target || "home")}
                  >
                    Open {topic} →
                  </button>
                )
              ) : i === 0 ? (
                <>
                  <p>
                    {endpoint
                      ? "Use the filters below to narrow the sample response."
                      : "Every page is available as Markdown. Use Copy page to take a page into your agent or editor."}
                  </p>
                  <table>
                    <thead>
                      <tr>
                        <th>{endpoint ? "Parameter" : "File"}</th>
                        <th>What it is</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(endpoint
                        ? [
                            ["limit", "Maximum results"],
                            ["sector", "Filter by company sector"],
                            ["cursor", "Next page of results"],
                          ]
                        : [
                            ["llms.txt", "Index of documentation pages"],
                            [
                              "llms-full.txt",
                              "All reference pages in one document",
                            ],
                            [
                              "openapi.json",
                              "API description for compatible tools",
                            ],
                          ]
                      ).map(([a, b]) => (
                        <tr key={a}>
                          <td>
                            <code>{a}</code>
                          </td>
                          <td>{b}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              ) : i === 1 ? (
                <>
                  <p>
                    Track the companies and investors behind each discovery. The
                    following is a local example.
                  </p>
                  <pre>
                    {JSON.stringify(
                      {
                        topic,
                        company: companies[0].name,
                        sector: "AI",
                        followed_by: 3,
                      },
                      null,
                      2,
                    )}
                  </pre>
                </>
              ) : (
                <button className="blue" onClick={() => go("developer")}>
                  View connection options →
                </button>
              )}
            </section>
          ))}
        </article>
        <aside>
          {!guide && <b>On This Page</b>}
          {headings.map((h, i) => (
            <button
              key={h}
              onClick={() =>
                document
                  .getElementById("doc" + i)
                  ?.scrollIntoView({ behavior: "smooth", block: "start" })
              }
            >
              {h}
            </button>
          ))}
        </aside>
      </div>
      {show && (
        <Sheet
          title="Search documentation"
          cls="simple docSearch"
          close={() => open(false)}
        >
          <div
            className="row"
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.nativeEvent.isComposing &&
                matches.length &&
                e.target instanceof HTMLInputElement
              ) {
                e.preventDefault();
                e.stopPropagation();
                select(matches[0]);
              }
              if (e.key === "ArrowDown") {
                e.preventDefault();
                e.currentTarget.parentElement
                  ?.querySelector<HTMLElement>(".docHit")
                  ?.focus();
              }
            }}
          >
            <Field placeholder="Search documentation" value={q} set={set} />
            <Close click={() => open(false)} />
          </div>
          {matches.map((t) => (
            <button
              className="docHit"
              key={t}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                  e.preventDefault();
                  const el =
                    e.key === "ArrowDown"
                      ? e.currentTarget.nextElementSibling
                      : e.currentTarget.previousElementSibling;
                  if (el?.matches("button")) (el as HTMLElement).focus();
                  else
                    document
                      .querySelector<HTMLInputElement>(".docSearch input")
                      ?.focus();
                }
              }}
              onClick={() => select(t)}
            >
              {t}
            </button>
          ))}
          {!matches.length && <p>No results found</p>}
        </Sheet>
      )}
    </div>
  );
}
