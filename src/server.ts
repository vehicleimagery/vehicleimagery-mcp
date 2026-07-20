import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { VehicleImagery, VehicleImageryError } from "vehicleimagery";
import { VERSION } from "./version.js";

type ToolResult = {
  content: Array<{ type: "text"; text: string }>;
  isError?: boolean;
};

function ok(data: unknown): ToolResult {
  return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
}

function fail(err: unknown): ToolResult {
  let message: string;
  if (err instanceof VehicleImageryError) {
    message = err.status ? `API error ${err.status}: ${err.message}` : err.message;
  } else if (err instanceof Error) {
    message = err.message;
  } else {
    message = "Unknown error";
  }
  return { content: [{ type: "text", text: message }], isError: true };
}

async function run(fn: () => Promise<unknown>): Promise<ToolResult> {
  try {
    return ok(await fn());
  } catch (err) {
    return fail(err);
  }
}

const brandParam = z
  .string()
  .describe("Brand name exactly as returned by list_brands or search_vehicles, for example BMW");
const modelParam = z
  .string()
  .describe("Model name exactly as returned by list_models or search_vehicles, for example X5");
const yearParam = z
  .union([z.number(), z.string()])
  .describe("Model year as returned by list_years, for example 2023");
const variantParam = z
  .string()
  .describe("Variant name exactly as returned by list_variants, for example Basis");
const trimParam = z
  .string()
  .describe("Trim name exactly as returned by list_trims, for example base");

/**
 * Build the Vehicle Imagery MCP server on top of a configured SDK client.
 * The caller owns the transport. Used by the CLI and by tests.
 */
export function createServer(vi: VehicleImagery): McpServer {
  const server = new McpServer({ name: "vehicleimagery", version: VERSION });

  server.registerTool(
    "search_vehicles",
    {
      title: "Search vehicles",
      description:
        "Fuzzy search across all vehicle brands and models by free text. Start here when the user names a car. Returns matches with the exact brand and model spelling to use with the other tools.",
      inputSchema: {
        query: z.string().describe("Free text to search for, for example bmw x5 or tesla"),
        limit: z.number().int().min(1).max(50).optional().describe("Maximum number of matches to return, default 10"),
      },
    },
    async ({ query, limit }) => run(() => vi.search(query, limit ?? 10)),
  );

  server.registerTool(
    "list_brands",
    {
      title: "List brands",
      description: "List every vehicle brand available in the catalog.",
      inputSchema: {},
    },
    async () => run(async () => ({ brands: await vi.brands() })),
  );

  server.registerTool(
    "list_models",
    {
      title: "List models",
      description: "List the models available for a brand.",
      inputSchema: { brand: brandParam },
    },
    async ({ brand }) => run(async () => ({ brand, models: await vi.models(brand) })),
  );

  server.registerTool(
    "list_years",
    {
      title: "List years",
      description:
        "List the model years available for a brand and model. If the exact requested year is missing, the image endpoints automatically fall back to the nearest available year.",
      inputSchema: { brand: brandParam, model: modelParam },
    },
    async ({ brand, model }) => run(async () => ({ brand, model, years: await vi.years(brand, model) })),
  );

  server.registerTool(
    "list_variants",
    {
      title: "List variants",
      description: "List the body or trim line variants available for a brand, model and year.",
      inputSchema: { brand: brandParam, model: modelParam, year: yearParam },
    },
    async ({ brand, model, year }) =>
      run(async () => ({ brand, model, year, variants: await vi.variants(brand, model, year) })),
  );

  server.registerTool(
    "list_trims",
    {
      title: "List trims",
      description: "List the trims available for a brand, model, year and variant.",
      inputSchema: { brand: brandParam, model: modelParam, year: yearParam, variant: variantParam },
    },
    async ({ brand, model, year, variant }) =>
      run(async () => ({ brand, model, year, variant, trims: await vi.trims(brand, model, year, variant) })),
  );

  server.registerTool(
    "get_vehicle_config",
    {
      title: "Get vehicle configuration",
      description:
        "Get everything about one full vehicle configuration in a single call: which camera views exist, which paint colors are available, and which delivery features (shadow, transparency, mirroring) are supported. Call this before get_vehicle_image to know the valid view and color values.",
      inputSchema: {
        brand: brandParam,
        model: modelParam,
        year: yearParam,
        variant: variantParam,
        trim: trimParam,
      },
    },
    async (ref) => run(() => vi.config(ref)),
  );

  server.registerTool(
    "get_vehicle_image",
    {
      title: "Get vehicle image",
      description:
        "Resolve a signed CDN image URL for one vehicle configuration and camera view, with optional transforms (format, size, aspect ratio, paint color, shadow, transparent background, grounding, floor mirroring). The returned image_url can be embedded directly in an img tag or markdown image and stays valid for about 7 days. Use the catalog tools first to obtain valid brand, model, year, variant, trim and view values.",
      inputSchema: {
        brand: brandParam,
        model: modelParam,
        year: yearParam,
        variant: variantParam,
        trim: trimParam,
        view: z
          .string()
          .describe(
            "Camera view as returned by get_vehicle_config, for example front, front_left, rear, left, right",
          ),
        format: z
          .enum(["png", "webp", "jpeg", "avif", "auto"])
          .optional()
          .describe("Delivery format, auto picks WebP"),
        resolution: z
          .enum(["default", "thumb", "small", "medium", "large", "full"])
          .optional()
          .describe("Size and quality preset"),
        ratio: z
          .enum(["1:1", "4:3", "3:2", "16:9", "16:10", "2:1", "21:9", "5:4", "3:4", "4:5", "2:3", "9:16", "default"])
          .optional()
          .describe("Pad the image to an aspect ratio, default keeps the native ratio"),
        width: z.number().int().optional().describe("Explicit width in px, snapped to 200 400 800 1200 1600 2000"),
        height: z.number().int().optional().describe("Explicit height in px"),
        quality: z.number().int().min(40).max(100).optional().describe("Encoder quality from 40 to 100"),
        color: z
          .string()
          .optional()
          .describe("Paint color by name as returned by get_vehicle_config, for example Alpine White"),
        shadow: z.boolean().optional().describe("Render a studio ground shadow"),
        transparency: z.boolean().optional().describe("Transparent cut out background"),
        ground: z.boolean().optional().describe("Sit the car on the ground, needs a transparent variant"),
        mirroring: z
          .union([z.boolean(), z.literal("clean")])
          .optional()
          .describe("Reflective floor, true includes an underbody shadow, clean omits it"),
      },
    },
    async (args) => run(() => vi.image(args)),
  );

  server.registerTool(
    "list_reference_views",
    {
      title: "List all view names",
      description:
        "List every camera view name that exists in the catalog with its geometric type. Note that a given vehicle usually supports only a subset, check get_vehicle_config for the vehicle specific list.",
      inputSchema: {},
    },
    async () => run(async () => ({ views: await vi.allViews() })),
  );

  server.registerTool(
    "list_reference_colors",
    {
      title: "List all paint colors",
      description:
        "List every paint color name known to the service with the make that defines it. House colors are available on all vehicles, brand colors only on that brand. Check get_vehicle_config for the vehicle specific list.",
      inputSchema: {},
    },
    async () => run(async () => ({ colors: await vi.allColors() })),
  );

  server.registerTool(
    "get_account_info",
    {
      title: "Get account info",
      description:
        "Show what the configured API key is allowed to do: permitted formats, resolutions, ratios, views, colors and brands, plus plan restrictions and CDN delivery details.",
      inputSchema: {},
    },
    async () => run(() => vi.me()),
  );

  return server;
}
