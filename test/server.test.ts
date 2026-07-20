import { describe, expect, it } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { VehicleImagery, type FetchLike } from "vehicleimagery";
import { createServer } from "../src/server";

type Route = (url: string) => { status: number; body: unknown } | undefined;

function makeFetch(route: Route, calls: string[]): FetchLike {
  return async (url) => {
    calls.push(url);
    const match = route(url) ?? { status: 404, body: { error: "not found" } };
    return {
      ok: match.status >= 200 && match.status < 300,
      status: match.status,
      headers: {
        get: (name: string) => (name.toLowerCase() === "content-type" ? "application/json" : null),
      },
      json: async () => match.body,
      text: async () => JSON.stringify(match.body),
    };
  };
}

async function connect(route: Route) {
  const calls: string[] = [];
  const vi = new VehicleImagery({ apiKey: "test-key", fetch: makeFetch(route, calls), maxRetries: 0 });
  const server = createServer(vi);
  const client = new Client({ name: "test-client", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  return { client, calls };
}

function textOf(result: unknown): string {
  const content = (result as { content: Array<{ type: string; text: string }> }).content;
  expect(content[0]?.type).toBe("text");
  return content[0]!.text;
}

describe("tool registry", () => {
  it("exposes the full tool set", async () => {
    const { client } = await connect(() => undefined);
    const { tools } = await client.listTools();
    const names = tools.map((t) => t.name).sort();
    expect(names).toEqual(
      [
        "get_account_info",
        "get_vehicle_config",
        "get_vehicle_image",
        "list_brands",
        "list_models",
        "list_reference_colors",
        "list_reference_views",
        "list_trims",
        "list_variants",
        "list_years",
        "search_vehicles",
      ].sort(),
    );
  });
});

describe("catalog tools", () => {
  it("list_brands returns the brand list as JSON", async () => {
    const { client } = await connect((url) =>
      url.endsWith("/api/brands") ? { status: 200, body: { brands: ["BMW", "Audi"] } } : undefined,
    );
    const result = await client.callTool({ name: "list_brands", arguments: {} });
    expect(JSON.parse(textOf(result))).toEqual({ brands: ["BMW", "Audi"] });
  });

  it("list_years unwraps the array wrapped API response", async () => {
    const { client } = await connect((url) =>
      url.endsWith("/api/BMW/X5")
        ? { status: 200, body: [{ brand: "BMW", model: "X5", years: [2018, 2023] }] }
        : undefined,
    );
    const result = await client.callTool({ name: "list_years", arguments: { brand: "BMW", model: "X5" } });
    expect(JSON.parse(textOf(result))).toEqual({ brand: "BMW", model: "X5", years: [2018, 2023] });
  });
});

describe("get_vehicle_image", () => {
  it("passes transforms through and returns the resolved image", async () => {
    const { client, calls } = await connect((url) =>
      url.includes("/api/BMW/X5/2023/Basis/base/front")
        ? {
            status: 200,
            body: [{ id: 1, image_url: "https://cdn.vehicleimagery.com/x", settings: { width: 1200 } }],
          }
        : undefined,
    );
    const result = await client.callTool({
      name: "get_vehicle_image",
      arguments: {
        brand: "BMW",
        model: "X5",
        year: 2023,
        variant: "Basis",
        trim: "base",
        view: "front",
        width: 1200,
        shadow: true,
        color: "Alpine White",
        mirroring: "clean",
      },
    });
    const parsed = JSON.parse(textOf(result));
    expect(parsed.image_url).toBe("https://cdn.vehicleimagery.com/x");
    const url = calls[0]!;
    expect(url).toContain("width=1200");
    expect(url).toContain("shadow=true");
    expect(url).toContain("mirroring=clean");
    expect(url).toContain("color=Alpine%20White");
  });

  it("accepts the year as a string", async () => {
    const { client, calls } = await connect((url) =>
      url.includes("/api/BMW/X5/2023/Basis/base/front")
        ? { status: 200, body: [{ image_url: "https://cdn.vehicleimagery.com/y" }] }
        : undefined,
    );
    const result = await client.callTool({
      name: "get_vehicle_image",
      arguments: { brand: "BMW", model: "X5", year: "2023", variant: "Basis", trim: "base", view: "front" },
    });
    expect(JSON.parse(textOf(result)).image_url).toBe("https://cdn.vehicleimagery.com/y");
    expect(calls[0]).toContain("/api/BMW/X5/2023/Basis/base/front");
  });
});

describe("error handling", () => {
  it("maps API errors to isError results with the API message", async () => {
    const { client } = await connect(() => ({
      status: 404,
      body: { error: "No such configuration, check the catalog endpoints." },
    }));
    const result = await client.callTool({ name: "list_models", arguments: { brand: "Nope" } });
    expect((result as { isError?: boolean }).isError).toBe(true);
    expect(textOf(result)).toContain("API error 404");
    expect(textOf(result)).toContain("No such configuration");
  });

  it("rejects invalid arguments before hitting the API", async () => {
    const { client, calls } = await connect(() => undefined);
    const result = await client.callTool({
      name: "get_vehicle_image",
      arguments: { brand: "BMW" },
    });
    expect((result as { isError?: boolean }).isError).toBe(true);
    expect(calls.length).toBe(0);
  });
});
