import { afterEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { getPlugin, isPluginInfo, searchPlugins } from "../src/wp-api.ts";

const realFetch = globalThis.fetch;

function mockFetch(body: string, status = 200): void {
    globalThis.fetch = async () => new Response(body, { status });
}

afterEach(() => {
    globalThis.fetch = realFetch;
});

const plugin = {
    name: "Example Plugin",
    slug: "example-plugin",
    version: "1.2.3",
    requires_php: "7.4",
};

describe("isPluginInfo", () => {
    it("accepts requires_php as a string or false", () => {
        assert.equal(isPluginInfo(plugin), true);
        assert.equal(isPluginInfo({ ...plugin, requires_php: false }), true);
    });

    it("rejects a renamed or missing field", () => {
        const { version, ...rest } = plugin;
        assert.equal(isPluginInfo({ ...rest, ver: version }), false);
        assert.equal(isPluginInfo(null), false);
        assert.equal(isPluginInfo("text"), false);
    });
});

describe("getPlugin", () => {
    it("returns the plugin when the response is valid", async () => {
        mockFetch(JSON.stringify(plugin));
        assert.deepEqual(await getPlugin("example-plugin"), plugin);
    });

    it("throws the API's own error message", async () => {
        mockFetch(JSON.stringify({ error: "Plugin not found." }), 404);
        await assert.rejects(getPlugin("missing"), { message: "Plugin not found." });
    });

    it("throws a clear error for a non-JSON page", async () => {
        mockFetch("<html>Server error</html>", 500);
        await assert.rejects(getPlugin("example-plugin"), {
            message: "api.wordpress.org returned invalid JSON (HTTP 500).",
        });
    });

    it("throws when the shape does not match", async () => {
        mockFetch(JSON.stringify({ name: "Example Plugin" }));
        await assert.rejects(getPlugin("example-plugin"), /Unexpected response shape/);
    });

    it("throws when the network fails", async () => {
        globalThis.fetch = async () => {
            throw new Error("fetch failed");
        };
        await assert.rejects(getPlugin("example-plugin"), {
            message: "Failed to reach api.wordpress.org: fetch failed",
        });
    });
});

describe("searchPlugins", () => {
    it("sends the query and returns typed results", async () => {
        let requested = "";
        globalThis.fetch = async (input: string | URL | Request) => {
            requested = String(input);
            return new Response(JSON.stringify({
                info: { page: 1, pages: 3, results: 25 },
                plugins: [plugin, { ...plugin, slug: "other", requires_php: false }],
            }));
        };

        const results = await searchPlugins("seo tools", 2);

        assert.match(requested, /action=query_plugins/);
        assert.match(requested, /search=seo\+tools/);
        assert.match(requested, /per_page=2/);
        assert.equal(results.plugins.length, 2);
        assert.equal(results.info.results, 25);
    });

    it("rejects results that contain an invalid plugin", async () => {
        mockFetch(JSON.stringify({
            info: { page: 1, pages: 1, results: 1 },
            plugins: [{ slug: "broken" }],
        }));
        await assert.rejects(searchPlugins("broken"), /Unexpected response shape/);
    });
});
