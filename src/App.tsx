import { useEffect, useState } from "react";
import type { Category } from "../worker/index";

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; categories: Category[] };

export function App() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    fetch("/api/categories")
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const body = (await res.json()) as { categories: Category[] };
        setState({ status: "ready", categories: body.categories });
      })
      .catch(() => setState({ status: "error" }));
  }, []);

  return (
    <main>
      <h1>家計ノート</h1>
      <h2>支出のカテゴリ</h2>
      {state.status === "loading" && <p>読み込み中…</p>}
      {state.status === "error" && (
        <p role="alert">
          カテゴリを読み込めませんでした。時間をおいて再読み込みしてください。
        </p>
      )}
      {state.status === "ready" && (
        <ul>
          {state.categories.map((c) => (
            <li key={c.id}>{c.name}</li>
          ))}
        </ul>
      )}
    </main>
  );
}
