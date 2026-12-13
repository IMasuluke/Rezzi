import { Hono } from "hono";

export const SERVICE_NAME = "rezzi";

export function createApp() {
  const app = new Hono<{ Bindings: CloudflareBindings }>();

  app.get("/api/v1/health", async (c) => {
    let db: "ok" | "down" = "ok";
    try {
      await c.env.DB.prepare("SELECT value FROM app_meta WHERE key = 'schema_version'").first();
    } catch {
      db = "down";
    }
    return c.json({ status: db === "ok" ? "ok" : "degraded", service: SERVICE_NAME, db }, db === "ok" ? 200 : 503);
  });

  app.notFound((c) => c.json({ error: { code: "not_found", message: "Not found" } }, 404));

  app.onError((err, c) => {
    console.error(JSON.stringify({ level: "error", message: err.message }));
    return c.json({ error: { code: "internal", message: "Internal error" } }, 500);
  });

  return app;
}
