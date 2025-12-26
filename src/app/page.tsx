"use client";

import { useMemo, useState } from "react";
import { getBestMove } from "@/lib/api";

function clampInt(v: string) {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.floor(n);
}

export default function Page() {
  const [curPits, setCurPits] = useState<number[]>([4, 4, 4, 4, 4, 4]);
  const [oppPits, setOppPits] = useState<number[]>([4, 4, 4, 4, 4, 4]);
  const [curStore, setCurStore] = useState(0);
  const [oppStore, setOppStore] = useState(0);

  const [bestMove, setBestMove] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const apiBase = useMemo(() => process.env.NEXT_PUBLIC_API_BASE_URL, []);

  async function onSolve() {
    setLoading(true);
    setErr(null);
    try {
      const res = await getBestMove({
        cur_pits: curPits,
        cur_store: curStore,
        opp_pits: oppPits,
        opp_store: oppStore,
        max_depth: 10,
        time_limit_sec: 0.4,
      });
      setBestMove(res.best_move_index);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Unknown error");
      setBestMove(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ padding: 24, fontFamily: "system-ui" }}>
      <h1 style={{ fontSize: 24, fontWeight: 700 }}>Mancala AI (Next.js)</h1>
      <p style={{ opacity: 0.75 }}>
        Backend: <code>{apiBase ?? "(not set)"}</code>
      </p>

      <section style={{ marginTop: 18 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600 }}>You (cur)</h2>
        <div style={{ display: "flex", gap: 10, marginTop: 8, flexWrap: "wrap" }}>
          {curPits.map((v, i) => (
            <label key={i} style={{ display: "grid", gap: 4 }}>
              <span style={{ fontSize: 12, opacity: 0.7 }}>pit {i}</span>
              <input
                value={v}
                onChange={(e) => {
                  const nv = clampInt(e.target.value);
                  setCurPits((prev) => prev.map((x, idx) => (idx === i ? nv : x)));
                }}
                inputMode="numeric"
                style={{
                  width: 72,
                  padding: "8px 10px",
                  border: "1px solid #ccc",
                  borderRadius: 10,
                  outline: bestMove === i ? "2px solid #2563eb" : "none",
                }}
              />
            </label>
          ))}
          <label style={{ display: "grid", gap: 4 }}>
            <span style={{ fontSize: 12, opacity: 0.7 }}>store</span>
            <input
              value={curStore}
              onChange={(e) => setCurStore(clampInt(e.target.value))}
              inputMode="numeric"
              style={{
                width: 72,
                padding: "8px 10px",
                border: "1px solid #ccc",
                borderRadius: 10,
              }}
            />
          </label>
        </div>
      </section>

      <section style={{ marginTop: 18 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600 }}>Opponent (opp)</h2>
        <div style={{ display: "flex", gap: 10, marginTop: 8, flexWrap: "wrap" }}>
          {oppPits.map((v, i) => (
            <label key={i} style={{ display: "grid", gap: 4 }}>
              <span style={{ fontSize: 12, opacity: 0.7 }}>pit {i}</span>
              <input
                value={v}
                onChange={(e) => {
                  const nv = clampInt(e.target.value);
                  setOppPits((prev) => prev.map((x, idx) => (idx === i ? nv : x)));
                }}
                inputMode="numeric"
                style={{
                  width: 72,
                  padding: "8px 10px",
                  border: "1px solid #ccc",
                  borderRadius: 10,
                }}
              />
            </label>
          ))}
          <label style={{ display: "grid", gap: 4 }}>
            <span style={{ fontSize: 12, opacity: 0.7 }}>store</span>
            <input
              value={oppStore}
              onChange={(e) => setOppStore(clampInt(e.target.value))}
              inputMode="numeric"
              style={{
                width: 72,
                padding: "8px 10px",
                border: "1px solid #ccc",
                borderRadius: 10,
              }}
            />
          </label>
        </div>
      </section>

      <div style={{ marginTop: 18, display: "flex", gap: 10, alignItems: "center" }}>
        <button
          onClick={onSolve}
          disabled={loading}
          style={{
            padding: "10px 14px",
            borderRadius: 12,
            border: "1px solid #111",
            background: loading ? "#eee" : "#fff",
            cursor: loading ? "not-allowed" : "pointer",
            fontWeight: 600,
          }}
        >
          {loading ? "Thinking..." : "Get Best Move"}
        </button>

        {bestMove !== null && (
          <div>
            👉 Best move: <b>pit {bestMove}</b>
          </div>
        )}
      </div>

      {err && (
        <p style={{ marginTop: 10, color: "crimson" }}>
          Error: {err}
        </p>
      )}
    </main>
  );
}
