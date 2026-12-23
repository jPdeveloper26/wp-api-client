import { getPlugin } from "./wp-api.ts";
import { phpRequirement, printError } from "./format.ts";

async function main(): Promise<void> {
    const slug = process.argv[2];

    if (!slug) {
        throw new Error("Usage: npm run plugin-info -- <plugin-slug>");
    }

    const plugin = await getPlugin(slug);

    console.log(`${plugin.name} ${plugin.version}`);
    console.log(`Requires PHP: ${phpRequirement(plugin)}`);
}

main().catch(printError);
