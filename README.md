# wp-api-client

[![Tests](https://github.com/jPdeveloper26/wp-api-client/actions/workflows/tests.yml/badge.svg)](https://github.com/jPdeveloper26/wp-api-client/actions/workflows/tests.yml)

A small, typed TypeScript client and command-line tool for the WordPress.org plugins API.

It looks up a plugin by slug or searches the plugin directory, and checks every response at runtime before the rest of the code trusts it.

> **How this was built:** Juan Mojica wrote the first versions of the client (the types, type guards, `getPlugin()` and the generic `request<T>()`) while learning TypeScript. Claude (Anthropic's AI model) reviewed them, then wrote the cleanup, the search CLI, the tests and this README.

## Why I built it

I've spent 13 years working on WordPress and WooCommerce sites, mostly in PHP. This is my first TypeScript project, and the start of a portfolio aimed at AI integration work. The same client will feed a WordPress MCP server later on.

The main thing it taught me: TypeScript types only describe what you *expect* an API to return. They don't check what it actually returns. If WordPress.org renamed `version` to `ver` tomorrow, the compiler would never notice, and the script would print `undefined`. So every response goes through a type guard first, and anything unexpected becomes a clear error.

## How it works

```
src/
  http.ts           request<T>(url, guard): fetch, parse JSON, handle errors, validate the shape
  wp-api.ts         PluginInfo types, type guards, getPlugin() and searchPlugins()
  format.ts         shared output helpers for the CLIs
  plugin-info.ts    CLI: look up one plugin
  plugin-search.ts  CLI: search the plugin directory
test/
  wp-api.test.ts    tests with a mocked fetch (no network needed)
```

`request<T>()` is generic. Each endpoint passes in its own type guard, and TypeScript infers `T` from it, so adding an endpoint takes a few lines:

```ts
export async function getPlugin(slug: string): Promise<PluginInfo> {
    const url = new URL(API_URL);
    url.searchParams.set("action", "plugin_information");
    url.searchParams.set("slug", slug);

    return request(url, isPluginInfo);
}
```

Errors are handled in one place:

| Situation | What you see |
|---|---|
| Network failure | `Failed to reach api.wordpress.org: ...` |
| HTML or other non-JSON response | `api.wordpress.org returned invalid JSON (HTTP 500).` |
| API error, such as an unknown slug | The API's own message |
| Response with a missing or renamed field | `Unexpected response shape from api.wordpress.org.` |

Plugins that don't declare a minimum PHP version return `requires_php: false`, so the type is `string | false` and the CLI prints "not specified".

## Running it

Requires Node.js 22.18 or newer, which runs TypeScript files directly. There is no build step.

```bash
npm install
npm run plugin-info -- woocommerce
npm run search -- contact form
npm test
npm run typecheck
```

## What's next

- A WordPress / WooCommerce MCP server that reuses this client, so Claude can look up plugins, orders and site health.
