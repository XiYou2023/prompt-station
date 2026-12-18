import Link from "next/link";
import { redirect } from "next/navigation";
import CopyButton from "@/components/CopyButton";
import { GOALS, LAYERS, LAYER_SHORT, MODEL_LABEL } from "@/lib/layers";
import { getPrompt, prompts, sortedPrompts } from "@/lib/prompts";

// 详情页按需渲染，不做预生成：
// 1. 卡片是每天新增的，静态预生成会让新卡在构建产物里缺席；
// 2. 本机沙箱禁 fork/spawn，generateStaticParams 会触发 Next 的 worker pool
//    并抛 spawn EPERM，导致所有详情页 500。改为 force-dynamic 后由请求直接渲染。
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const card = getPrompt(id);
  if (!card || (card.reviewStatus ?? "approved") !== "approved") return { title: "提示词不存在" };
  return {
    title: `${card.title} · 提示词加油站`,
    description: card.oneLiner,
  };
}

export default async function PromptDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const card = getPrompt(id);
  if (!card || card.reviewStatus === "draft" || card.reviewStatus === "rejected") {
    return (
      <main className="wrap">
        <div className="empty">
          没找到这条提示词，可能已经下线了。{" "}
          <Link href="/library" style={{ color: "var(--brand-ink)" }}>
            回提示词库看看 →
          </Link>
        </div>
      </main>
    );
  }
  if (card.reviewStatus === "superseded" && card.supersededBy) {
    // 旧卡保留下架状态，详情页跳到最终替换它的那张（防链循环）
    let cur = getPrompt(card.supersededBy);
    const seen = new Set<string>([card.id]);
    while (cur?.supersededBy && !seen.has(cur.id)) {
      seen.add(cur.id);
      cur = getPrompt(cur.supersededBy);
    }
    if (cur && cur.reviewStatus === "approved" && cur.id !== card.id) redirect(`/prompt/${cur.id}`);
  }
  if ((card.reviewStatus ?? "approved") !== "approved") {
    return (
      <main className="wrap">
        <div className="empty">
          没找到这条提示词，可能已经下线了。{" "}
          <Link href="/library" style={{ color: "var(--brand-ink)" }}>
            回提示词库看看 →
          </Link>
        </div>
      </main>
    );
  }

  const layer = LAYERS[card.layer];
  const goal = GOALS.find((g) => g.key === card.goal);
  const related = sortedPrompts(
    prompts.filter((p) => p.id !== card.id && (p.goal === card.goal || p.layer === card.layer)),
  ).slice(0, 4);

  return (
    <main className="wrap">
      <div className="detail">
        <article className="detail-main">
          <div className="crumbs">
            <Link href="/">首页</Link> / <Link href="/library">提示词库</Link> /{" "}
            <span>{goal?.emoji} {card.goal}</span>
          </div>

          <h1>{card.title}</h1>
          <p className="detail-oneliner">{card.oneLiner}</p>

          <div className="detail-meta">
            <span className="meta-pill brand">
              {LAYER_SHORT[card.layer]} {layer.name}
            </span>
            <span className="meta-pill">★ {card.score.toFixed(1)}</span>
            <span className="meta-pill">上架 {card.publishedAt}</span>
            {card.version ? <span className="meta-pill">v{card.version}</span> : null}
            {card.updatedAt ? <span className="meta-pill">更新 {card.updatedAt}</span> : null}
            {card.models.map((m) => (
              <span key={m} className="meta-pill">
                {MODEL_LABEL[m]}
              </span>
            ))}
              {card.needsReview?.length ? (
                <>
                  <span className="meta-pill" style={{ background: "#fff3d6", color: "#8a5a00", borderColor: "#f0d79a" }}>
                    待人工确认：{card.needsReview.join("、")}
                  </span>
                  {process.env.NODE_ENV !== "production" ? (
                    <Link href="/review" className="source-link">
                      去审核页复核 →
                    </Link>
                  ) : null}
                </>
              ) : null}
          </div>
          {card.changeNote ? (
            <p className="kv" style={{ marginTop: 8 }}>
              更新说明：{card.changeNote}
            </p>
          ) : null}

          <h2 className="block-title">原话 vs 改写后</h2>
          {card.needsReview?.includes("before") ? (
            <p className="kv" style={{ color: "#8a5a00", marginBottom: 8 }}>
              ⚠️ 下面的「新手原话」由 AI 代填，尚未经人工确认，仅供参考。
            </p>
          ) : null}
          <div className="compare">
            <div className="compare-col before">
              <div className="compare-label">新手原话（L0）</div>
              {card.before}
            </div>
            <div className="compare-col after">
              <div className="compare-label">改写后（L{card.layer}）</div>
              补上了角色、受众、素材、输出格式和边界约束，AI 才有依据可用。
            </div>
          </div>

          <h2 className="block-title">可复制的提示词</h2>
          <pre className="prompt-box">{card.after}</pre>
          <div className="copy-bar">
            <CopyButton text={card.after} />
          </div>

          {card.variables.length > 0 ? (
            <>
              <h2 className="block-title">需要你替换的变量</h2>
              <ul className="var-list">
                {card.variables.map((v) => (
                  <li key={v.name} className="var-item">
                    <span className="var-name">{`{{${v.name}}}`}</span>
                    <span>{v.hint}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          <h2 className="block-title">为什么这样写有效</h2>
          {card.needsReview?.includes("whyItWorks") ? (
            <p className="kv" style={{ color: "#8a5a00", marginBottom: 8 }}>
              ⚠️ 下面这些「为什么有效」由 AI 预填，尚未经人工确认。
            </p>
          ) : null}
          <ul className="bullet-list">
            {card.whyItWorks.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>

          <h2 className="block-title">最容易踩的坑</h2>
          {card.needsReview?.includes("pitfalls") ? (
            <p className="kv" style={{ color: "#8a5a00", marginBottom: 8 }}>
              ⚠️ 下面这些坑由 AI 预填，尚未经人工确认。
            </p>
          ) : null}
          <ul className="bullet-list warn">
            {card.pitfalls.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>

          <h2 className="block-title">一手来源</h2>
          <a className="source-link" href={card.source.url} target="_blank" rel="noreferrer">
            {card.source.title} ↗
          </a>
          {card.source.date ? (
            <div className="kv" style={{ marginTop: 6 }}>
              发布：{card.source.date}
            </div>
          ) : null}
        </article>

        <aside className="detail-side">
          <div className="side-card">
            <h3>这条提示词适合谁</h3>
            <div className="kv">
              处于 <b>L{card.layer} {layer.name}</b> 及以下的人
            </div>
            <div className="kv" style={{ marginBottom: 0 }}>
              目标场景：<b>{goal?.emoji} {card.goal}</b>
            </div>
          </div>

          {related.length > 0 ? (
            <div className="side-card">
              <h3>相关的几条</h3>
              {related.map((r) => (
                <Link key={r.id} href={`/prompt/${r.id}`} className="side-link">
                  {r.title}
                </Link>
              ))}
            </div>
          ) : null}

          <div className="side-card">
            <h3>复制之后做什么</h3>
            <div className="kv" style={{ marginBottom: 0 }}>
              打开你常用的 AI（DeepSeek / 豆包 / ChatGPT），粘贴后先把所有 {"{{变量}}"}
              换成你自己的真实材料，再发送。
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
