"use server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { Story } from "./types";

export async function unlockWrapped(
    slug: string,
    password: string,
): Promise<Story | null> {
    if (
        typeof slug !== "string" ||
        !/^\w{1,64}$/.test(slug) ||
        typeof password !== "string" ||
        !/^[a-zA-Z0-9_-]{22}$/.test(password)
    )
        return null;
    // Each password is a D1-generated 128-bit random token, never a user-chosen word.
    const digest = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(password),
    );
    const hash = Array.from(new Uint8Array(digest), (n) =>
        n.toString(16).padStart(2, "0"),
    ).join("");
    const { env } = await getCloudflareContext({ async: true });
    const row = await env.DB.prepare(
        "SELECT story FROM wrapped_access WHERE season=4 AND slug=? AND passwordHash=? AND deletedAt IS NULL",
    )
        .bind(slug, hash)
        .first<{ story: string }>();
    if (!row) return null;
    const story: Story = JSON.parse(row.story);
    return story.name.toLowerCase() === slug ? story : null;
}
