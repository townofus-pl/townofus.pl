/** @jest-environment node */
import { randomBytes, createHash } from "node:crypto";
import { unlockWrapped } from "./actions";

const mockFirst = jest.fn();
const mockBind = jest.fn(() => ({ first: mockFirst }));
const mockPrepare = jest.fn(() => ({ bind: mockBind }));
jest.mock("@opennextjs/cloudflare", () => ({
    getCloudflareContext: async () => ({
        env: { DB: { prepare: mockPrepare } },
    }),
}));

const password = randomBytes(16).toString("base64url");

beforeEach(() => jest.clearAllMocks());

test("malformed input never queries D1", async () => {
    expect(await unlockWrapped("player", "")).toBeNull();
    expect(await unlockWrapped("../player", password)).toBeNull();
    expect(mockPrepare).not.toHaveBeenCalled();
});

test("binds the profile and a digest, and only returns the matching story", async () => {
    const story = { name: "Player", slides: [] };
    mockFirst.mockResolvedValueOnce({ story: JSON.stringify(story) });
    expect(await unlockWrapped("player", password)).toEqual(story);
    expect(mockBind).toHaveBeenCalledWith(
        "player",
        createHash("sha256").update(password).digest("hex"),
    );
    expect(mockPrepare).toHaveBeenCalledWith(
        expect.stringContaining(
            "season=4 AND slug=? AND passwordHash=? AND deletedAt IS NULL",
        ),
    );
});

test("fails closed on a missing or misassigned story", async () => {
    mockFirst
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ story: JSON.stringify({ name: "Other" }) });
    expect(await unlockWrapped("player", password)).toBeNull();
    expect(await unlockWrapped("player", password)).toBeNull();
});
