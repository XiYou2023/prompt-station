import Link from "next/link";
import PromptLibrary from "@/components/PromptLibrary";
import { prompts, sortedPrompts } from "@/lib/prompts";

export const metadata = {
  title: "提示词库 · 提示词加油站",
  description: "按目标场景与提示词层级筛选，每条都带改写对照与踩坑提示。",
};

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sp = await searchParams;
  const pick = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const list = sortedPrompts(prompts);

  return (
    <main className="wrap">
      <section className="hero" style={{ paddingBottom: 8 }}>
        <h1 style={{ fontSize: 28 }}>提示词库</h1>
        <p className="sub">
          按目标找、按层级找，或者直接搜关键词。搜不到就去{" "}
          <Link href="/layers" style={{ color: "var(--brand-ink)", fontWeight: 600 }}>
            五层地图
          </Link>{" "}
          看看缺的是哪一步的要素。
        </p>
      </section>

      <section style={{ paddingBottom: 40 }}>
        <PromptLibrary
          cards={list}
          initialGoal={pick(sp.goal)}
          initialLayer={pick(sp.layer)}
          initialSort={pick(sp.sort)}
          initialQuery={pick(sp.q)}
        />
      </section>
    </main>
  );
}
