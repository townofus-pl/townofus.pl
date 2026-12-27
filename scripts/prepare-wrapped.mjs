// Local D1 only. Save the private CSV before inserting hashes. Never log passwords.
import { getPlatformProxy } from "wrangler";
import { readFile, mkdir, writeFile, realpath } from "node:fs/promises";
import { resolve, join } from "node:path";
import { createHash } from "node:crypto";

const [input, output] = process.argv.slice(2);
if (!input || !output)
    throw Error(
        "Usage: node scripts/prepare-wrapped.mjs stories.json /private/new-directory",
    );
const stories = JSON.parse(await readFile(input, "utf8"));
const slugs = stories.map((s) => s.name.toLowerCase());
if (
    stories.length !== 33 ||
    new Set(slugs).size !== 33 ||
    stories.some((s) => !/^\w+$/.test(s.name) || !s.slides?.length)
)
    throw Error("Invalid season 4 roster");
const dir = resolve(output);
await mkdir(dir, { mode: 0o700 });
if ((await realpath(dir)).startsWith(process.cwd() + "/"))
    throw Error("Choose a directory outside the repository");
const {
    env: { DB },
    dispose,
} = await getPlatformProxy({ remoteBindings: false });
try {
    if (
        await DB.prepare(
            "SELECT 1 FROM wrapped_access WHERE season=4 LIMIT 1",
        ).first()
    )
        throw Error("Already provisioned. No passwords were changed.");
    const quote = (value) => "'" + value.replaceAll("'", "''") + "'";
    const csv = ["nick,url,haslo"];
    const sql = [];
    const statements = [];
    for (const [i, story] of stories.entries()) {
        const slug = slugs[i];
        const { secret } = await DB.prepare(
            "SELECT lower(hex(randomblob(16))) AS secret",
        ).first();
        if (!/^[a-f0-9]{32}$/.test(secret)) throw Error("Invalid D1 result");
        const password = Buffer.from(secret, "hex").toString("base64url");
        const hash = createHash("sha256").update(password).digest("hex");
        const fields = [slug, hash, JSON.stringify(story)];
        const insert =
            "INSERT INTO wrapped_access (season,updatedAt,slug,passwordHash,story) VALUES (4,CURRENT_TIMESTAMP,";
        statements.push(DB.prepare(insert + "?,?,?)").bind(...fields));
        sql.push(insert + fields.map(quote).join(",") + ");");
        csv.push(
            [
                story.name,
                "https://townofus.pl/dramaafera/user/" + slug + "/wrapped",
                password,
            ].join(","),
        );
    }
    await writeFile(join(dir, "wrapped-4.csv"), csv.join("\r\n") + "\r\n", {
        mode: 0o600,
        flag: "wx",
    });
    await writeFile(join(dir, "wrapped-4.sql"), sql.join("\n"), {
        mode: 0o600,
        flag: "wx",
    });
    await DB.batch(statements);
    console.log("Local D1 provisioned:", stories.length);
} finally {
    await dispose();
}
