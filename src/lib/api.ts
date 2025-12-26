export type BestMoveResponse = { best_move_index: number };

export async function getBestMove(payload: {
  cur_pits: number[];
  cur_store: number;
  opp_pits: number[];
  opp_store: number;
  max_depth?: number;
  time_limit_sec?: number;
}): Promise<BestMoveResponse> {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!base) throw new Error("NEXT_PUBLIC_API_BASE_URL is not set");

  const res = await fetch(`${base}/best-move`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    // Next.js のfetchキャッシュ無効化（常に最新計算）
    cache: "no-store",
  });

  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`Backend error: ${res.status} ${txt}`);
  }

  return (await res.json()) as BestMoveResponse;
}