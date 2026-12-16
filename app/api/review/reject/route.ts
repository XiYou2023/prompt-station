import { NextResponse } from "next/server";
import { reject, reviewEnabled, tokenOk } from "@/lib/review-server";

/** 驳回一条候选：只记进 data/reviewed.json，不动 lib/prompts.ts。 */
export async function POST(request: Request) {
  if (!reviewEnabled()) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (!tokenOk(request.headers)) return NextResponse.json({ error: "口令不对" }, { status: 401 });

  let body: { fingerprint?: string; reviewedBy?: string };
  try {
    body = (await request.json()) as { fingerprint?: string; reviewedBy?: string };
  } catch {
    return NextResponse.json({ error: "请求体不是合法 JSON" }, { status: 400 });
  }
  if (!body.fingerprint) return NextResponse.json({ error: "缺少 fingerprint" }, { status: 400 });

  const result = reject({ fingerprint: body.fingerprint, reviewedBy: body.reviewedBy ?? "" });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ ok: true });
}
