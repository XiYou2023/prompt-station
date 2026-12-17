import { NextResponse } from "next/server";
import { reviewEnabled, tokenOk, upgrade } from "@/lib/review-server";
import type { UpgradeInput } from "@/lib/review-server";

/** 把候选更新到旧卡（保留链接）或替换旧卡（旧卡下架并重定向）。只在 npm run review 下可用。 */
export async function POST(request: Request) {
  if (!reviewEnabled()) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (!tokenOk(request.headers)) return NextResponse.json({ error: "口令不对" }, { status: 401 });

  let body: UpgradeInput;
  try {
    body = (await request.json()) as UpgradeInput;
  } catch {
    return NextResponse.json({ error: "请求体不是合法 JSON" }, { status: 400 });
  }

  const result = upgrade(body);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({
    ok: true,
    id: result.card.id,
    card: result.card,
    backupFiles: result.backupFiles,
  });
}
