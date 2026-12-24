# Vehicle Imagery MCP Server

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/vehicleimagery/vehicleimagery-mcp/main/docs/banner-dark.webp">
  <img src="https://raw.githubusercontent.com/vehicleimagery/vehicleimagery-mcp/main/docs/banner-light.webp" alt="A code change that removes &quot;I can&#39;t show it&quot; and adds the image of a Mini Cooper S" width="1000">
</picture>

[![npm version](https://img.shields.io/npm/v/vehicleimagery-mcp.svg)](https://www.npmjs.com/package/vehicleimagery-mcp)
[![license](https://img.shields.io/npm/l/vehicleimagery-mcp.svg)](./LICENSE)
[![vehicleimagery-mcp MCP server](https://glama.ai/mcp/servers/vehicleimagery/vehicleimagery-mcp/badges/score.svg)](https://glama.ai/mcp/servers/vehicleimagery/vehicleimagery-mcp)

A [Model Context Protocol](https://modelcontextprotocol.io) server for the car image API by [Vehicle Imagery](https://vehicleimagery.com/). It lets AI assistants such as Claude browse the vehicle catalog and resolve studio quality car images as signed CDN URLs, with paint colors, camera views, shadows, transparent backgrounds and more.

Built on the official [vehicleimagery](https://www.npmjs.com/package/vehicleimagery) SDK.

## What it enables

Ask your assistant things like:

- Show me a 2023 BMW X5 from the front in Alpine White
- Which colors are available for the Tesla Model 3
- Get me a transparent rear view of an Audi Q5 as WebP, 1200 px wide

The assistant walks the catalog, resolves a signed image URL and can embed it directly.

## Requirements

- Node.js 18 or newer
- A Vehicle Imagery API key, which you get by [contacting us](https://vehicleimagery.com/contact)

## Install

[![Add to Cursor](https://img.shields.io/badge/Add%20to-Cursor-000000?style=for-the-badge&logo=cursor&logoColor=white)](https://cursor.com/en/install-mcp?name=vehicleimagery&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsInZlaGljbGVpbWFnZXJ5LW1jcCJdLCJlbnYiOnsiVklfQVBJX0tFWSI6IllPVVJfQVBJX0tFWSJ9fQ%3D%3D)
[![Add to VS Code](https://img.shields.io/badge/Add%20to-VS%20Code-0098FF?style=for-the-badge&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4Ij48cGF0aCBmaWxsPSIjZmZmZmZmIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGNsaXAtcnVsZT0iZXZlbm9kZCIgZD0iTTkwLjc2NyAxMjcuMTI2YTcuOTY4IDcuOTY4IDAgMCAwIDYuMzUtLjI0NGwyNi4zNTMtMTIuNjgxYTggOCAwIDAgMCA0LjUzLTcuMjA5VjIxLjAwOWE4IDggMCAwIDAtNC41My03LjIxTDk3LjExNyAxLjEyYTcuOTcgNy45NyAwIDAgMC05LjA5MyAxLjU0OGwtNTAuNDUgNDYuMDI2TDE1LjYgMzIuMDEzYTUuMzI4IDUuMzI4IDAgMCAwLTYuODA3LjMwMmwtNy4wNDggNi40MTFhNS4zMzUgNS4zMzUgMCAwIDAtLjAwNiA3Ljg4OEwyMC43OTYgNjQgMS43NCA4MS4zODdhNS4zMzYgNS4zMzYgMCAwIDAgLjAwNiA3Ljg4N2w3LjA0OCA2LjQxMWE1LjMyNyA1LjMyNyAwIDAgMCA2LjgwNy4zMDNsMjEuOTc0LTE2LjY4IDUwLjQ1IDQ2LjAyNWE3Ljk2IDcuOTYgMCAwIDAgMi43NDMgMS43OTNabTUuMjUyLTkyLjE4M0w1Ny43NCA2NGwzOC4yOCAyOS4wNThWMzQuOTQzWiIvPjwvc3ZnPg%3D%3D)](https://insiders.vscode.dev/redirect/mcp/install?name=vehicleimagery&inputs=%5B%7B%22id%22%3A%22vi_api_key%22%2C%22type%22%3A%22promptString%22%2C%22description%22%3A%22Vehicle+Imagery+API+key%22%2C%22password%22%3Atrue%7D%5D&config=%7B%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22-y%22%2C%22vehicleimagery-mcp%22%5D%2C%22env%22%3A%7B%22VI_API_KEY%22%3A%22%24%7Binput%3Avi_api_key%7D%22%7D%7D)
[![Add to Claude Code](https://img.shields.io/badge/Add%20to-Claude%20Code-D97757?style=for-the-badge&logo=claude&logoColor=white)](#claude-code)
[![Add to Claude Desktop](https://img.shields.io/badge/Add%20to-Claude%20Desktop-D97757?style=for-the-badge&logo=claude&logoColor=white)](#claude-desktop)
[![Add to Codex](https://img.shields.io/badge/Add%20to-Codex-000000?style=for-the-badge&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zOnhsaW5rPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hsaW5rIiB2aWV3Qm94PSIwIDAgMjQwNiAyNDA2Ij48cGF0aCBpZD0iYSIgZD0iTTExMDcuMyAyOTkuMWMtMTk3Ljk5OSAwLTM3My45IDEyNy4zLTQzNS4yIDMxNS4zTDY1MCA3NDMuNXY0MjcuOWMwIDIxLjQgMTEgNDAuNCAyOS40IDUxLjRsMzQ0LjUgMTk4LjUxNVY4MzMuM2guMXYtMjcuOUwxMzcyLjcgNjA0YzMzLjcxNS0xOS41MiA3MC40NC0zMi44NTcgMTA4LjQ3LTM5LjgyOEwxNDQ3LjYgNDUwLjNDMTM2MSAzNTMuNSAxMjM3LjEgMjk4LjUgMTEwNy4zIDI5OS4xem0wIDExNy41LS42LjZjNzkuNjk5IDAgMTU2LjMgMjcuNSAyMTcuNiA3OC40LTIuNSAxLjItNy40IDQuMy0xMSA2LjFMOTUyLjggNzA5LjNjLTE4LjQgMTAuNC0yOS40IDMwLTI5LjQgNTEuNFYxMjQ4bC0xNTUuMS04OS40Vjc1NS44Yy0uMS0xODcuMDk5IDE1MS42MDEtMzM4LjkgMzM5LTMzOS4yeiIgZmlsbD0iI2ZmZiIvPjx1c2UgeGxpbms6aHJlZj0iI2EiIHRyYW5zZm9ybT0icm90YXRlKDYwIDEyMDMgMTIwMykiLz48dXNlIHhsaW5rOmhyZWY9IiNhIiB0cmFuc2Zvcm09InJvdGF0ZSgxMjAgMTIwMyAxMjAzKSIvPjx1c2UgeGxpbms6aHJlZj0iI2EiIHRyYW5zZm9ybT0icm90YXRlKDE4MCAxMjAzIDEyMDMpIi8%2BPHVzZSB4bGluazpocmVmPSIjYSIgdHJhbnNmb3JtPSJyb3RhdGUoMjQwIDEyMDMgMTIwMykiLz48dXNlIHhsaW5rOmhyZWY9IiNhIiB0cmFuc2Zvcm09InJvdGF0ZSgzMDAgMTIwMyAxMjAzKSIvPjwvc3ZnPg%3D%3D)](#openai-codex)
[![Add to Antigravity](https://img.shields.io/badge/Add%20to-Antigravity-4285F4?style=for-the-badge&logo=google&logoColor=white)](#google-antigravity)
[![Add to Windsurf](https://img.shields.io/badge/Add%20to-Windsurf-0B100F?style=for-the-badge&logo=windsurf&logoColor=white)](#windsurf)
[![Add to Gemini CLI](https://img.shields.io/badge/Add%20to-Gemini%20CLI-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)](#gemini-cli)

The Cursor and VS Code buttons install directly. The other tools have no install link standard, so their buttons jump to the matching setup section below. Replace `YOUR_API_KEY` with your key after installing.

## Setup

### Claude Desktop

Add this to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "vehicleimagery": {
      "command": "npx",
      "args": ["-y", "vehicleimagery-mcp"],
      "env": {
        "VI_API_KEY": "your_api_key"
      }
    }
  }
}
```

### Claude Code

```bash
claude mcp add vehicleimagery --env VI_API_KEY=your_api_key -- npx -y vehicleimagery-mcp
```

### Cursor

Use the install button above, or add this to `.cursor/mcp.json` in your project (or `~/.cursor/mcp.json` globally):

```json
{
  "mcpServers": {
    "vehicleimagery": {
      "command": "npx",
      "args": ["-y", "vehicleimagery-mcp"],
      "env": {
        "VI_API_KEY": "your_api_key"
      }
    }
  }
}
```

### VS Code

Use the install button above, or add this to `.vscode/mcp.json` in your workspace:

```json
{
  "servers": {
    "vehicleimagery": {
      "command": "npx",
      "args": ["-y", "vehicleimagery-mcp"],
      "env": {
        "VI_API_KEY": "your_api_key"
      }
    }
  }
}
```

### OpenAI Codex

```bash
codex mcp add vehicleimagery --env VI_API_KEY=your_api_key -- npx -y vehicleimagery-mcp
```

Or add this to `~/.codex/config.toml`:

```toml
[mcp_servers.vehicleimagery]
command = "npx"
args = ["-y", "vehicleimagery-mcp"]
env = { "VI_API_KEY" = "your_api_key" }
```

### Google Antigravity

Open the MCP server settings in the agent panel, choose to edit the raw config and add:

```json
{
  "mcpServers": {
    "vehicleimagery": {
      "command": "npx",
      "args": ["-y", "vehicleimagery-mcp"],
      "env": {
        "VI_API_KEY": "your_api_key"
      }
    }
  }
}
```

### Windsurf

Add the same `mcpServers` block as above to `~/.codeium/windsurf/mcp_config.json`.

### Gemini CLI

Install it as an extension. Gemini CLI asks for your API key during the installation:

```bash
gemini extensions install https://github.com/vehicleimagery/vehicleimagery-mcp
```

Or add the same `mcpServers` block as above to `~/.gemini/settings.json`.

### Any other MCP client

The server speaks the standard stdio transport. Launch command: `npx -y vehicleimagery-mcp` with the `VI_API_KEY` environment variable set. Alternatively pass the key as an argument: `npx -y vehicleimagery-mcp --api-key your_api_key`.

## Tools

| Tool | Purpose |
| ---- | ------- |
| `search_vehicles` | Fuzzy search brands and models by free text |
| `list_brands` | List every available brand |
| `list_models` | List the models of a brand |
| `list_years` | List the model years of a brand and model |
| `list_variants` | List the variants of a brand, model and year |
| `list_trims` | List the trims of a configuration |
| `get_vehicle_config` | Views, paint colors and features of one configuration in one call |
| `get_vehicle_image` | Resolve a signed image URL with transform options |
| `list_reference_views` | All camera view names known to the service |
| `list_reference_colors` | All paint color names known to the service |
| `get_account_info` | What the configured API key is allowed to do |

The catalog is a hierarchy: brand, model, year, variant, trim, view. The tool descriptions guide the assistant through it automatically.

## Image options

`get_vehicle_image` supports: `format` (png, webp, jpeg, avif, auto), `resolution` presets, `ratio` padding, explicit `width`, `height` and `quality`, paint `color` by name, `shadow`, `transparency`, `ground` and `mirroring`. The returned `image_url` is a signed CDN URL that stays valid for about 7 days and can be embedded directly.

## Environment variables

| Variable | Purpose |
| -------- | ------- |
| `VI_API_KEY` | Your Vehicle Imagery API key (required) |
| `VI_BASE_URL` | Override the API base URL (optional) |

## Development

```bash
git clone https://github.com/vehicleimagery/vehicleimagery-mcp.git
cd vehicleimagery-mcp
npm install
npm run typecheck
npm test
npm run build
```

Run the built server locally:

```bash
VI_API_KEY=your_key node dist/cli.js
```

You can also use the server programmatically:

```ts
import { createServer } from "vehicleimagery-mcp";
import { VehicleImagery } from "vehicleimagery";

const server = createServer(new VehicleImagery({ apiKey: "your_key" }));
```

## Listed on Glama

The [Glama listing](https://glama.ai/mcp/servers/vehicleimagery/vehicleimagery-mcp) lets you browse the tools of this server, check its quality score and test it online with the [MCP Inspector](https://glama.ai/mcp/inspector) before you install it.

## Related

- [vehicleimagery](https://github.com/vehicleimagery/vehicleimagery-sdk): the TypeScript and JavaScript SDK this server is built on
- [Plugin for Claude Code](https://github.com/vehicleimagery/vehicleimagery-plugin): the same tools with a skill, installed with two commands
- [Examples in eight languages](https://github.com/vehicleimagery/car-image-api-examples): call the API from your own code
- [API documentation](https://vehicleimagery.com/documentation)
- [OpenAPI spec](https://api.vehicleimagery.com/api/openapi.json)

## License

[MIT](./LICENSE), Vehicle Imagery.
