import type { PluginInfo } from "./wp-api.ts";

export function phpRequirement(plugin: PluginInfo): string {
    return plugin.requires_php === false ? "not specified" : plugin.requires_php;
}

export function printError(error: unknown): void {
    const message = error instanceof Error ? error.message : "An unknown error occurred.";
    console.error(`Error: ${message}`);
    process.exitCode = 1;
}
