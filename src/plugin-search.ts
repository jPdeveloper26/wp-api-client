import { searchPlugins } from "./wp-api.ts";
import { phpRequirement, printError } from "./format.ts";

async function main(): Promise<void> {
    const query = process.argv.slice(2).join(" ").trim();

    if (!query) {
        throw new Error("Usage: npm run search -- <search terms>");
    }

    const { info, plugins } = await searchPlugins(query);

    console.log(`${info.results} results for "${query}" (showing ${plugins.length})\n`);

    for (const plugin of plugins) {
        console.log(`${plugin.name} (${plugin.slug})`);
        console.log(`  version ${plugin.version}, PHP ${phpRequirement(plugin)}`);
    }
}

main().catch(printError);
