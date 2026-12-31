import { Hono } from "hono";

export type Category = { id: number; name: string };

const app = new Hono<{ Bindings: Env }>();

app.get("/api/categories", async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT id, name FROM categories ORDER BY sort_order DESC",
  ).all<Category>();
  return c.json({ categories: results });
});

app.notFound((c) => c.json({ error: "not_found" }, 404));

export default app;
