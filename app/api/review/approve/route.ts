import { NextResponse } from "next/server";
import { approve, parseApproveInput, reviewEnabled, tokenOk } from "@/lib/review-server";

/** 上架一条候选：追加进 lib/prompts.ts 并留痕。只在 npm run review 下可用。 */
export async function POST(request: Request) {
  if (!reviewEnabled()) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (!tokenOk(request.headers)) return NextResponse.json({ error: "口令不对" }, { status: 401 });

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "请求体不是合法 JSON" }, { status: 400 });
  }
  const parsed = parseApproveInput(raw);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  try {
    const result = approve(parsed.value);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json({ ok: true, id: result.card.id, card: result.card });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}
