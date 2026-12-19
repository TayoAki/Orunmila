import Study from "../../study";
import { routes } from "../../data";
export function generateStaticParams() {
  return routes.map((section) => ({ section }));
}
export default async function Page({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  return <Study initial={(await params).section} />;
}
