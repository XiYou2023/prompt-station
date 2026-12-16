import { notFound } from "next/navigation";
import ReviewClient from "./ReviewClient";
import { buildQueue, reviewEnabled } from "@/lib/review-server";

export const dynamic = "force-dynamic";

export default async function ReviewPage() {
  // 生产环境里这个页面不存在，避免上游被误开成公开入口
  if (!reviewEnabled()) notFound();
  const days = buildQueue();
  return <ReviewClient days={days} />;
}
