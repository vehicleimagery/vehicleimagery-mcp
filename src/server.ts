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

/** Every tool only reads from the Vehicle Imagery API and can be repeated safely. */
const READ_ONLY = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
} as const;

const brandParam = z
  .string()
  .describe("Brand name exactly as returned by list_brands or search_vehicles, for example BMW");
const modelParam = z
  .string()
  .describe("Model name exactly as returned by list_models or search_vehicles, for example X5");
const yearParam = z
  .union([z.number(), z.string()])
  .describe("Model year with four digits as returned by list_years, for example 2023");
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
        "Fuzzy search across all vehicle brands and models by free text. Start here when the user names a car, because spelling mistakes and partial names are fine. Returns ranked matches, each with the exact brand and model spelling the other tools expect. It matches brand and model only, so leave out year, trim and color. To browse without a search term, use list_brands instead.",
      annotations: READ_ONLY,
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
      description:
        "List every vehicle brand the API key can access, in alphabetical order. Use it to browse the catalog or to answer which brands are covered. When the user already names a car, search_vehicles is faster. Continue with list_models.",
      annotations: READ_ONLY,
      inputSchema: {},
    },
    async () => run(async () => ({ brands: await vi.brands() })),
  );

  server.registerTool(
    "list_models",
    {
      title: "List models",
      description:
        "List every model available for one brand. Use it after list_brands, or to answer which models of a brand are covered. Returns the exact model names that list_years and the following tools expect.",
      annotations: READ_ONLY,
      inputSchema: { brand: brandParam },
    },
    async ({ brand }) => run(async () => ({ brand, models: await vi.models(brand) })),
  );

  server.registerTool(
    "list_years",
    {
      title: "List years",
      description:
        "List the model years available for one brand and model. Use it before list_variants to pick a valid year. If the requested year is missing, choose the closest one from the list. get_vehicle_image also falls back to the nearest available year on its own.",
      annotations: READ_ONLY,
      inputSchema: { brand: brandParam, model: modelParam },
    },
    async ({ brand, model }) => run(async () => ({ brand, model, years: await vi.years(brand, model) })),
  );

  server.registerTool(
    "list_variants",
    {
      title: "List variants",
      description:
        "List the variants (body styles or trim lines) available for one brand, model and year. Use it after list_years. Every configuration needs a variant, so call this even when only one exists. Continue with list_trims.",
      annotations: READ_ONLY,
      inputSchema: { brand: brandParam, model: modelParam, year: yearParam },
    },
    async ({ brand, model, year }) =>
      run(async () => ({ brand, model, year, variants: await vi.variants(brand, model, year) })),
  );

  server.registerTool(
    "list_trims",
    {
      title: "List trims",
      description:
        "List the trims available for one brand, model, year and variant. This is the last step down the catalog. With a trim the configuration is complete and can be passed to get_vehicle_config and get_vehicle_image.",
      annotations: READ_ONLY,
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
        "Get everything about one full vehicle configuration in a single call: which camera views exist, which paint colors are available, and which features (shadow, transparency, mirroring) the car and the API key support. Call it before get_vehicle_image to pick a valid view and color. It returns no image. If names are unknown, find them with search_vehicles and the list tools first.",
      annotations: READ_ONLY,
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
        "Get a signed image URL for one vehicle configuration and camera view, optionally with a paint color, size, format, aspect ratio, shadow, transparent background or floor reflection. Use it once brand, model, year, variant, trim and view are known; get_vehicle_config lists the valid views and colors. Returns JSON with image_url, the settings that were applied, and errornotes when an option was not available and a fallback was used. Embed image_url directly in an img tag or markdown image. It stays valid for about 7 days, so request a new one afterwards instead of changing the URL. One call returns one view.",
      annotations: READ_ONLY,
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
          .describe("Size and quality preset. An explicit width or quality overrides it"),
        ratio: z
          .enum(["1:1", "4:3", "3:2", "16:9", "16:10", "2:1", "21:9", "5:4", "3:4", "4:5", "2:3", "9:16", "default"])
          .optional()
          .describe("Pad the image to an aspect ratio, default keeps the native ratio"),
        width: z.number().int().optional().describe("Width in px, snapped to 200, 400, 800, 1200, 1600 or 2000. Overrides the width of resolution"),
        height: z.number().int().optional().describe("Height in px"),
        quality: z.number().int().min(40).max(100).optional().describe("Encoder quality from 40 to 100. Overrides the quality of resolution"),
        color: z
          .string()
          .optional()
          .describe("Paint color by name as returned by get_vehicle_config, not case sensitive, for example Alpine White. Omit it for the original paint"),
        shadow: z.boolean().optional().describe("Add a studio ground shadow"),
        transparency: z.boolean().optional().describe("Transparent cut out background"),
        ground: z.boolean().optional().describe("Place the car on the ground. Only works when the car has a transparent image"),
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
        "List every camera view name in the whole catalog with its type: flat, three_quarter or other. Use it to explain which angles exist in general. A single car usually supports only some of them, so use get_vehicle_config to see the views of a specific car.",
      annotations: READ_ONLY,
      inputSchema: {},
    },
    async () => run(async () => ({ views: await vi.allViews() })),
  );

  server.registerTool(
    "list_reference_colors",
    {
      title: "List all paint colors",
      description:
        "List every paint color name in the whole catalog with the make that defines it. Use it to look up a color by name or to compare brands. The list is long, so for the colors of one car use get_vehicle_config instead. House colors are available on all vehicles.",
      annotations: READ_ONLY,
      inputSchema: {},
    },
    async () => run(async () => ({ colors: await vi.allColors() })),
  );

  server.registerTool(
    "get_account_info",
    {
      title: "Get account info",
      description:
        "Show what the configured API key may do: allowed formats, resolutions, ratios, views, colors and brands, plan restrictions, and how long signed image URLs stay valid. Use it when a request is refused or an option is ignored, to check whether the plan covers it. It takes no input and never returns the key itself.",
      annotations: READ_ONLY,
      inputSchema: {},
    },
    async () => run(() => vi.me()),
  );

  return server;
}
