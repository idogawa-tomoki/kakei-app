import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";

describe("GET /api/categories", () => {
  it("カテゴリを表示順で返す", async () => {
    const res = await exports.default.fetch("http://example.com/api/categories");

    expect(res.status).toBe(200);
    const body = (await res.json()) as { categories: { name: string }[] };
    expect(body.categories.map((c) => c.name)).toEqual([
      "食費",
      "日用品",
      "住居",
      "水道・光熱",
      "通信",
      "交通",
      "医療",
      "娯楽",
      "その他",
    ]);
  });
});

describe("存在しないAPI", () => {
  it("画面のHTMLではなくJSONの404を返す", async () => {
    const res = await exports.default.fetch("http://example.com/api/unknown");

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "not_found" });
  });
});
