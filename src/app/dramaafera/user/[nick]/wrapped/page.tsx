import { notFound } from "next/navigation";
import { hasWrapped } from "./access";
import Wrapped from "./Wrapped";

export const metadata = {
    title: "Wrapped • Dramaafera",
    robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default async function WrappedPage({
    params,
}: {
    params: Promise<{ nick: string }>;
}) {
    const slug = (await params).nick.toLowerCase();
    if (!(await hasWrapped(slug))) notFound();
    return <Wrapped slug={slug} key={slug} />;
}
