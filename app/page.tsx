import Link from "next/link";
import PromptCardView from "@/components/PromptCardView";
import { GOALS, LAYERS, LAYER_SHORT } from "@/lib/layers";
import { getByDate, getToday, prompts, sortedPrompts } from "@/lib/prompts";

export default function HomePage() {
  const today = getToday();
  const todayCards = getByDate(today);
  const featured = sortedPrompts(prompts.filter((p) => p.featured)).filter(
    (p) => !todayCards.some((t) => t.id === p.id),
  );
  const shown =
    featured.length > 0
      ? featured
      : sortedPrompts(prompts.filter((p) => !todayCards.some((t) => t.id === p.id))).slice(0, 4);

  return (
    <main className="wrap">
      <section className="hero">
        <h1>
          别再对 AI 说<em>「帮我做个PPT」</em>了
        </h1>
        <p className="sub">
          每天精选 5–8 条真正能用的提示词。每条都配「原话 → 改写」对照、为什么这样写有效、以及最容易踩的坑。
          不用懂提示词工程，照着抄、把变量换成你的材料就行。
        </p>
        <div className="hero-badges">
          <span className="badge-pill">📅 {today} 已上架 {todayCards.length} 条</span>
          <span className="badge-pill">🖐 每条都人工过审</span>
          <span className="badge-pill">🔗 保留一手来源</span>
          <span className="badge-pill">⚡ 支持 DeepSeek / 豆包 / ChatGPT</span>
        </div>

        <div className="layer-strip">
          {LAYERS.map((l) => (
            <Link key={l.level} href={`/layers#L${l.level}`} className="layer-chip">
              <div className="layer-chip-top">
                <span className="layer-tag">{LAYER_SHORT[l.level]}</span>
                <span className="layer-chip-name">{l.name}</span>
              </div>
              <div className="layer-chip-say">「{l.typical}」</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>今日精选</h2>
          <span className="hint">宁缺毋滥 · 每天 5–8 条 · 人工复核后才上架</span>
        </div>
        <div className="masonry">
          {todayCards.map((card) => (
            <PromptCardView key={card.id} card={card} />
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>{featured.length > 0 ? "本周主推" : "高分补看"}</h2>
          <Link href="/library" className="more-link">
            看全部提示词 →
          </Link>
        </div>
        <div className="masonry">
          {shown.map((card) => (
            <PromptCardView key={card.id} card={card} />
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>不知道自己在第几层？</h2>
          <Link href="/quiz" className="more-link">
            3 分钟测一测 →
          </Link>
        </div>
        <div className="filters">
          <div className="filter-row">
            {GOALS.map((g) => (
              <Link key={g.key} href={`/library?goal=${encodeURIComponent(g.key)}`} className="chip">
                {g.emoji} {g.key}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
