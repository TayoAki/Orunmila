import fs from "node:fs";
import Site from "./site";
export default function Home({ agency = false }) {
  const f = agency ? "agencies" : "home";
  return (
    <Site
      html={fs.readFileSync(f + ".html", "utf8")}
      answers={JSON.parse(fs.readFileSync(f + ".json", "utf8"))}
    />
  );
}
