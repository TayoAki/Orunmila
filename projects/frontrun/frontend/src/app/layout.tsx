import "./style.css";
import "./records.css";
import "./workspace.css";
import "./public.css";
import "./responsive.css";
import "./details.css";
import "./catalog.css";
import "./alignment.css";
import "./finish.css";
export const metadata = {
  icons: { icon: "/runner-white.png" },
  title: "frontrun · Local research demo",
  description: "An offline-capable research prototype with mock startup data.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
