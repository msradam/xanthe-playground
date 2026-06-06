import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Generate a ready-to-use MCP config that mounts every machine as a Xanthe server.
 * Writes <root>/.mcp.json (auto-discovered by Claude Code) and prints the same
 * config for Claude Desktop plus the MCP Inspector command. Uses absolute paths so
 * it works regardless of the client's working directory.
 */

const root = dirname(fileURLToPath(import.meta.url));
const machines = JSON.parse(readFileSync(join(root, "machines.json"), "utf8"));
const home = join(root, ".xanthe-playground");

const cli = join(root, "node_modules", "xanthe", "dist", "cli.js");
if (!existsSync(cli)) {
  console.error("xanthe is not installed. Run: npm install");
  process.exit(1);
}

const servers = {};
for (const [name, spec] of Object.entries(machines)) {
  const hash = spec.lastIndexOf("#");
  const file = join(root, spec.slice(0, hash));
  const exportName = spec.slice(hash + 1);
  servers[`xanthe-${name}`] = {
    command: "node",
    args: [cli, "serve", `${file}#${exportName}`],
    env: { XANTHE_HOME: home },
  };
}

const config = { mcpServers: servers };
const target = join(root, ".mcp.json");
writeFileSync(target, JSON.stringify(config, null, 2) + "\n");

console.log(`Wrote ${target} with ${Object.keys(servers).length} servers:`);
for (const name of Object.keys(servers)) console.log(`  - ${name}`);
console.log("\nClaude Code: re-open this folder (you'll be asked to approve these servers).");
console.log("\n--- Claude Desktop: merge into claude_desktop_config.json ---");
console.log(JSON.stringify(config, null, 2));
console.log("\n--- Or the interactive GUI, no client setup: ---");
console.log(`  ./xanthe-playground.sh inspect ${Object.keys(machines)[0]}`);
