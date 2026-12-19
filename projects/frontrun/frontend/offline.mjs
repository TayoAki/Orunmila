import { build } from "esbuild";
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const result = await build({
  stdin: {
    contents:
      "import {createRoot} from 'react-dom/client';import Study from './src/study';createRoot(document.getElementById('root')).render(<Study initial='home'/>);",
    loader: "tsx",
    resolveDir: process.cwd(),
  },
  bundle: true,
  platform: "browser",
  minify: true,
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  write: false,
});
const uri = (p, mime) =>
  "data:" + mime + ";base64," + readFileSync("public/" + p).toString("base64");
const images = {};
for (const path of readdirSync("public", { recursive: true })) {
  const p = path.replaceAll("\\", "/");
  if (
    /^(runner-white\.png|net\/.*\.jpg|funds\/.*\.(png|jpg)|agents\/grok-bot\.jpg)$/.test(
      p,
    )
  )
    images[p] = uri(p, p.endsWith("jpg") ? "image/jpeg" : "image/png");
}
const css = [
  ...readFileSync("src/app/layout.tsx", "utf8").matchAll(
    /['"]\.\/([\w-]+\.css)['"]/g,
  ),
]
  .map((m) => readFileSync("src/app/" + m[1], "utf8"))
  .join("\n")
  .replace(
    /url\(["']?\/(fonts\/[\w.-]+)["']?\)/g,
    (_, path) => "url(" + uri(path, "font/woff2") + ")",
  );
if (!css.includes("base64") || !images["runner-white.png"])
  throw Error("Incomplete local assets");
const notices = [
  "react",
  "react-dom",
  "lucide-react",
  "@fontsource-variable/google-sans",
  "@fontsource-variable/inter",
  "@fontsource-variable/inter-tight",
  "@fontsource/dm-serif-display",
]
  .map((n) => n + "\n" + readFileSync("node_modules/" + n + "/LICENSE", "utf8"))
  .join("\n\n");
const html =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>frontrun · Local study</title><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="' +
  images["runner-white.png"] +
  '"><style>' +
  css +
  '</style></head><body><div id="root"></div><script>window.__images=' +
  JSON.stringify(images) +
  ";</script><script>" +
  result.outputFiles[0].text.replaceAll("</script", "<\\/script") +
  "</script><!-- " +
  notices.replaceAll("--", "- -") +
  " --></body></html>";
writeFileSync(process.argv[2] || "Frontrun-demo.html", html);
console.log(
  "Offline HTML generated",
  Object.keys(images).length,
  "images, bytes",
  html.length,
);
