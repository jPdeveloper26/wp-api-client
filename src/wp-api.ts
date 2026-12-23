import { isRecord, request } from "./http.ts";

const API_URL = "https://api.wordpress.org/plugins/info/1.2/";

export interface PluginInfo {
    name: string;
    slug: string;
    version: string;
    requires_php: string | false;
}

export interface PluginSearchResults {
    info: {
        page: number;
        pages: number;
        results: number;
    };
    plugins: PluginInfo[];
}

export function isPluginInfo(value: unknown): value is PluginInfo {
    if (!isRecord(value)) {
        return false;
    }

    return typeof value.name === "string"
        && typeof value.slug === "string"
        && typeof value.version === "string"
        && (typeof value.requires_php === "string" || value.requires_php === false);
}

export function isPluginSearchResults(value: unknown): value is PluginSearchResults {
    if (!isRecord(value) || !isRecord(value.info) || !Array.isArray(value.plugins)) {
        return false;
    }

    return typeof value.info.page === "number"
        && typeof value.info.pages === "number"
        && typeof value.info.results === "number"
        && value.plugins.every(isPluginInfo);
}

export async function getPlugin(slug: string): Promise<PluginInfo> {
    const url = new URL(API_URL);
    url.searchParams.set("action", "plugin_information");
    url.searchParams.set("slug", slug);

    return request(url, isPluginInfo);
}

export async function searchPlugins(query: string, perPage = 10): Promise<PluginSearchResults> {
    const url = new URL(API_URL);
    url.searchParams.set("action", "query_plugins");
    url.searchParams.set("search", query);
    url.searchParams.set("per_page", String(perPage));

    return request(url, isPluginSearchResults);
}
