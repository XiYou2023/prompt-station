import { notFound } from "next/navigation";
import ReviewClient from "./ReviewClient";
import { buildQueue, reviewEnabled } from "@/lib/review-server";
import { warmPrefill } from "@/lib/prefill";

export const dynamic = "force-dynamic";

export default async function ReviewPage() {
  // 生产环境里这个页面不存在，避免上游被误开成公开入口
  if (!reviewEnabled()) notFound();
  const days = buildQueue();
  // 后台预热 AI 预填：按默认视图顺序（跨天去重、隐藏「已有中文版」的英文卡）
  // 把还没缓存的候选交给模型生成草稿，用户点开卡片时字段能直接出现。
  // 只生成缓存，不写 prompts.ts / reviewed.json，上不上架仍由人点按钮决定。
  const seen = new Set<string>();
  for (const day of days) {
    for (const item of day.items) {
      if (item.adopted || item.rejected || item.zhVersionOf) continue;
      if (seen.has(item.fingerprint)) continue;
      seen.add(item.fingerprint);
      warmPrefill(item, item.score !== undefined ? { score: item.score, reason: item.reason } : undefined);
    }
  }
  return <ReviewClient days={days} />;
}
