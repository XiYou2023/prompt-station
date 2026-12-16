import { NextResponse } from "next/server";
import { approve, reviewEnabled, tokenOk } from "@/lib/review-server";
import type { ApproveInput } from "@/lib/review-server";

/** 上架一条候选：追加进 lib/prompts.ts 并留痕。只在 npm run review 下可用。 */
export async function POST(request: Request) {
  if (!reviewEnabled()) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (!tokenOk(request.headers)) return NextResponse.json({ error: "口令不对" }, { status: 401 });

  let body: ApproveInput;
  try {
    body = (await request.json()) as ApproveInput;
  } catch {
    return NextResponse.json({ error: "请求体不是合法 JSON" }, { status: 400 });
  }

  const result = approve(body);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ ok: true, id: result.card.id, card: result.card });
}
