const list = (a) => (Array.isArray(a) ? a : []);
const percent = (n) => (Number.isFinite(n) ? Math.round(n * 100) : 0);
const safeLink = (value) => {
  try {
    const u = new URL(value);
    return u.protocol === "https:" && /(^|\.)reddit\.com$/.test(u.hostname)
      ? u.href
      : "";
  } catch {
    return "";
  }
};
const types = {
  ToolRequest: 0,
  ProblemDescription: 1,
  ToolDissatisfaction: 2,
  ComparisonRequest: 3,
  Advice: 4,
  ProductMention: 5,
  CompetitorMention: 6,
};
export function translate(data, leads, autopilot) {
  const paused = new Set(
    list(autopilot?.threads?.notRepliedTo)
      .filter((group) =>
        /commenting is paused|removes all new comments/i.test(group.reason),
      )
      .flatMap((group) =>
        list(group.subreddits).map((x) => x.subreddit?.toLowerCase()),
      ),
  );
  const posts = list(data.data).map((x) => {
    const post = x.post || {},
      sub = x.subreddit ?? post.subreddit ?? "",
      source = x.type ?? x.source;
    return {
      title: x.postTitle ?? post.title,
      body: x.postBody ?? post.body,
      subreddit: sub,
      author: x.postAuthor ?? post.author,
      url: safeLink(x.postUrl ?? post.url),
      kind: paused.has(sub.toLowerCase())
        ? "Own account"
        : source === "recent"
          ? "Recent"
          : "Top-Ranked",
      score: x.matchPercent ?? percent(x.fitScore),
      created:
        (x.postCreatedUtc ?? post.createdUtc) * 1000 ||
        Date.parse(x.discoveredAt) ||
        0,
      ups: x.postScore ?? post.score,
      comments: x.postNumComments ?? post.numComments,
      reason: x.matchReason ?? x.fitReason,
      rank: x.serpPosition,
      traffic: x.estimatedTraffic,
      query: x.serpQuery,
      category: types[x.llmClassification],
      reply: x.proposedReply || undefined,
    };
  });
  const prospects = list(leads?.data)
    .map((l) => {
      const reasons = list(l.lead_reasons ?? l.reasons);
      const thread = reasons[0]?.social_posts;
      return {
        user: l.reddit_username ?? l.redditUsername,
        score: percent(l.best_fit_score ?? l.bestFitScore),
        notes: reasons
          .map((r) => r.fit_reason || r.fitReason)
          .filter(Boolean)
          .join("\n")
          .slice(0, 1500),
        evidence: reasons.filter(r=>r.social_posts).map(r=>{
          const post=r.social_posts;
          return {created:Number(post.created_utc)*1000||0,title:post.title,sub:post.subreddit||"Reddit",votes:post.post_score??0,
            body:String(post.body||"").slice(0,1500),url:safeLink(post.platform_post_url),
            score:percent(r.fit_score??l.best_fit_score),reason:r.fit_reason};
        }),
        title: thread?.title,
        url: safeLink(thread?.platform_post_url),
        sub: thread?.subreddit,
        created: Date.parse(l.created_at) || 0,
        dm: l.proposed_dm || l.proposedDm || undefined,
      };
    })
    .filter((l) => l.user);
  return { posts, prospects };
}
export function profile(details, auto) {
  const brief = details.product_brief || {};
  return {
    name: details.product_name,
    url: details.product_url,
    description: details.product_description,
    audience: details.icp,
    competitors: list(details.competitors).join(", "),
    subs: list(details.watched_subreddits).join(", "),
    exclude: list(details.excluded_subreddits).join(", "),
    terms: list(details.serp_queries).join(", "),
    minimum: details.discover_score_threshold ?? 80,
    template: details.dm_template,
    instructions: details.reply_custom_instructions || "",
    scoring: details.scoring_custom_instructions || "",
    Benefits: list(details.key_benefits).join("\n"),
    "Key features": list(details.key_features).join("\n"),
    "Problems it solves": list(details.pain_points).join("\n"),
    "What it does": brief.summary,
    "What people use it for": list(brief.use_cases).join("\n"),
    "Not a fit": list(brief.not_for).join("\n"),
    Pricing: brief.pricing,
    threshold: percent(auto?.relevanceThreshold) || 85,
    target:
      {
        recent: "Recent",
        "top-ranked": "Top-Ranked",
        top_ranked: "Top-Ranked",
      }[auto?.target] || "All posts",
  };
}

export function mentioned(p, row) {
  const name = p.name?.trim().toLowerCase();
  if (row.category === 5 || row.classification === "Your product is mentioned directly") return true;
  if (!name) return false;
  const text = [row.title,row.body].join(" ").toLowerCase();
  for (let i=text.indexOf(name); i!==-1; i=text.indexOf(name,i+1)) {
    if (!/[\p{L}\p{N}]/u.test((text[i-1]||" ")+(text[i+name.length]||" "))) return true;
  }
  return false;
}
export function eligible(p,row,now=Date.now()) {
  return p.auto && !row.skipped && row.kind !== "Own account" &&
    !mentioned(p,row) && row.score >= Math.max(p.threshold ?? 85,p.minimum || 0) &&
    (!p.target || p.target==="All posts" || p.target===row.kind) &&
    (row.kind!=="Recent" || now-row.created<=604800000) &&
    !p.excludedTypes?.includes(row.classification) &&
    !(p.exclude||"").split(",").some(s=>s.trim().toLowerCase().replace(/^r\//,"")===row.sub?.toLowerCase());
}
