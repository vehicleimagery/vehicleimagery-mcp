#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { VehicleImagery } from "vehicleimagery";
import { createServer } from "./server.js";
import { VERSION } from "./version.js";

function readFlag(argv: string[], name: string): string | undefined {
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === name) return argv[i + 1];
    if (arg?.startsWith(name + "=")) return arg.slice(name.length + 1);
  }
  return undefined;
}

const argv = process.argv.slice(2);

if (argv.includes("--version") || argv.includes("-v")) {
  console.log(VERSION);
  process.exit(0);
}

if (argv.includes("--help")) {
  console.log(
    [
      "vehicleimagery-mcp: Model Context Protocol server for the Vehicle Imagery API",
      "",
      "Usage: vehicleimagery-mcp [options]",
      "",
      "Options:",
      "  --api-key KEY    API key (or set the VI_API_KEY environment variable)",
      "  --base-url URL   Override the API base URL (or set VI_BASE_URL)",
      "  --version        Print the version and exit",
      "  --help           Show this help",
      "",
      "The server communicates over stdio and is meant to be launched by an MCP client",
      "such as Claude Desktop or Claude Code.",
    ].join("\n"),
  );
  process.exit(0);
}

const apiKey = readFlag(argv, "--api-key") ?? process.env.VI_API_KEY;
if (!apiKey) {
  console.error(
    "vehicleimagery-mcp: missing API key. Set the VI_API_KEY environment variable or pass --api-key YOUR_KEY.",
  );
  process.exit(1);
}

const baseUrl = readFlag(argv, "--base-url") ?? process.env.VI_BASE_URL;

const vi = new VehicleImagery(baseUrl ? { apiKey, baseUrl } : { apiKey });
const server = createServer(vi);
const transport = new StdioServerTransport();

// No top-level await here: the CommonJS build does not support it.
server
  .connect(transport)
  .then(() => console.error(`vehicleimagery-mcp ${VERSION} running on stdio`))
  .catch((err: unknown) => {
    console.error("vehicleimagery-mcp: could not start.", err);
    process.exit(1);
  });
