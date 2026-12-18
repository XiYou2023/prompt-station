import { notFound } from "next/navigation";
import ReviewClient from "./ReviewClient";
import { buildQueue, reviewEnabled } from "@/lib/review-server";
import { warmPrefill } from "@/lib/prefill";
import { getPrompt, prompts } from "@/lib/prompts";
import type { PromptCard } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ReviewPage() {
  // 生产环境里这个页面不存在，避免上游被误开成公开入口
  if (!reviewEnabled()) notFound();
  const days = buildQueue();
  // 审核页对比面板需要的旧卡（只拿仍在上架的），按 id 去重后随页面一次性传过去
  const compareCards: PromptCard[] = [];
  const compareSeen = new Set<string>();
  for (const day of days) {
    for (const item of day.items) {
      for (const close of item.closeTo ?? []) {
        if (compareSeen.has(close.id)) continue;
        compareSeen.add(close.id);
        const card = getPrompt(close.id);
        if (card && (card.reviewStatus ?? "approved") === "approved") compareCards.push(card);
      }
    }
  }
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
  // 已经由 auto-approve 上架、但字段还没人工确认的卡片单独列出来，供人工复核。
  const pendingCards = prompts.filter((p) => p.needsReview?.length);
  return <ReviewClient days={days} compareCards={compareCards} pendingCards={pendingCards} />;
}
