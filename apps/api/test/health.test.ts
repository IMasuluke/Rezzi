import { describe, expect, it } from "vitest";
import { createApp } from "../src/app";

function envWithDb(first: () => Promise<unknown>) {
  return { DB: { prepare: () => ({ first }) } } as unknown as CloudflareBindings;
}

describe("health", () => {
  it("reports ok when the database answers", async () => {
    const res = await createApp().request("/api/v1/health", {}, envWithDb(async () => ({ value: "1" })));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok", service: "rezzi", db: "ok" });
  });

  it("reports degraded with 503 when the database fails", async () => {
    const res = await createApp().request(
      "/api/v1/health",
      {},
      envWithDb(async () => {
        throw new Error("boom");
      }),
    );
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ status: "degraded", service: "rezzi", db: "down" });
  });

  it("returns a JSON 404 for unknown api routes", async () => {
    const res = await createApp().request("/api/v1/nope", {}, envWithDb(async () => null));
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: { code: "not_found", message: "Not found" } });
  });
});
