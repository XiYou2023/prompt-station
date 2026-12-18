import { NextResponse } from "next/server";
import { confirmCard, parseConfirmInput, reviewEnabled, tokenOk } from "@/lib/review-server";

/** 人工复核自动上架的卡片：更新字段并清掉 needsReview。只在 npm run review 下可用。 */
export async function POST(request: Request) {
  if (!reviewEnabled()) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (!tokenOk(request.headers)) return NextResponse.json({ error: "口令不对" }, { status: 401 });

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "请求体不是合法 JSON" }, { status: 400 });
  }
  const parsed = parseConfirmInput(raw);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  try {
    const result = confirmCard(parsed.value);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json({ ok: true, id: result.card.id, card: result.card });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}
