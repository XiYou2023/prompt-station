import { NextResponse } from "next/server";
import { findCandidate, readScores, reviewEnabled, tokenOk } from "@/lib/review-server";
import { prefillCandidate } from "@/lib/prefill";

/**
 * 审核页 AI 预填：给一条候选生成可编辑的字段草稿（before / pitfalls / oneLiner / tags ...）。
 * 只读候选、只写 data/prefill 缓存，不写 lib/prompts.ts、不写 data/reviewed.json；
 * 上不上架仍由人在审核页点「确认上架」。只在 npm run review（非生产构建）下可用。
 */
export async function POST(request: Request) {
  if (!reviewEnabled()) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (!tokenOk(request.headers)) return NextResponse.json({ error: "口令不对" }, { status: 401 });

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "请求体不是合法 JSON" }, { status: 400 });
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return NextResponse.json({ error: "请求体必须是 JSON 对象" }, { status: 400 });
  }
  const fpRaw = (raw as { fingerprint?: unknown }).fingerprint;
  if (fpRaw !== undefined && typeof fpRaw !== "string") {
    return NextResponse.json({ error: "fingerprint 必须是字符串" }, { status: 400 });
  }
  const fingerprint = (typeof fpRaw === "string" ? fpRaw : "").trim();
  if (!fingerprint) return NextResponse.json({ error: "缺少 fingerprint" }, { status: 400 });

  const cand = findCandidate(fingerprint);
  if (!cand) return NextResponse.json({ error: "找不到这条候选，可能候选文件已更新" }, { status: 404 });

  const score = readScores().get(fingerprint);
  try {
    const { record, cached } = await prefillCandidate(cand, score);
    return NextResponse.json({
      ok: true,
      cached,
      fields: record.fields,
      model: record.model,
      generatedAt: record.generatedAt,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    if (/\b429\b|限流|额度|usage limit|rate limit/i.test(message)) {
      return NextResponse.json(
        { error: "AI 预填失败：模型接口限流或额度用尽（HTTP 429），请稍后点「重新预填」，或直接手动填写。" },
        { status: 502 },
      );
    }
    return NextResponse.json({ error: `AI 预填失败：${message}` }, { status: 502 });
  }
}
