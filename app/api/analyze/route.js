import https from "node:https";
import dns from "node:dns/promises";
import ip from "ipaddr.js";
import { load } from "cheerio";
async function page(url, depth = 0) {
  if (
    depth > 4 ||
    url.protocol !== "https:" ||
    url.port ||
    url.username ||
    url.password ||
    !url.hostname.includes(".") ||
    url.hostname.startsWith("[")
  )
    throw Error();
  const { address } = await dns.lookup(url.hostname, { family: 4 });
  if (ip.process(address).range() !== "unicast") throw Error();
  const r = await new Promise((resolve, reject) =>
    https
      .get(
        url,
        {
          agent: false,
          family: 4,
          lookup: (h, o, cb) => cb(null, address, 4),
          signal: AbortSignal.timeout(9000),
          headers: { "user-agent": "BazzlyLocal/1.0", accept: "text/html" },
        },
        resolve,
      )
      .on("error", reject),
  );
  if (r.headers.location) {
    r.destroy();
    return page(new URL(r.headers.location, url), depth + 1);
  }
  if (r.statusCode !== 200 || !r.headers["content-type"]?.includes("html")) {
    r.destroy();
    throw Error();
  }
  let data = "";
  r.setEncoding("utf8");
  for await (const chunk of r) {
    data += chunk;
    if (data.length > 2500000) break;
  }
  const $ = load(data);
  return {
    name: (
      $('meta[property="og:site_name"]').attr("content") ||
      $("title")
        .text()
        .split(/ [|–—-] /)[0] ||
      url.hostname
    )
      .trim()
      .slice(0, 90),
    description: (
      $('meta[name="description"]').attr("content") ||
      $('meta[property="og:description"]').attr("content") ||
      $("p").first().text()
    ).slice(0, 500),
  };
}
export async function POST(req) {
  if (
    !["localhost", "127.0.0.1"].includes(new URL(req.url).hostname) ||
    req.headers.get("origin") !== "http://" + req.headers.get("host") ||
    req.headers.get("x-local") !== "1"
  )
    return new Response(null, { status: 403 });
  try {
    return Response.json(await page(new URL((await req.json()).url)));
  } catch {
    return Response.json({ error: true }, { status: 422 });
  }
}
