import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function hasWrapped(slug: string) {
    const { env } = await getCloudflareContext({ async: true });
    return !!(await env.DB.prepare(
        "SELECT 1 FROM wrapped_access WHERE season=4 AND slug=? AND deletedAt IS NULL",
    )
        .bind(slug)
        .first());
}
