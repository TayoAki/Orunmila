import Studio from "../studio";
export default async function Page({ params }) {
  return <Studio fresh={(await params).slug?.includes("new")} />;
}
