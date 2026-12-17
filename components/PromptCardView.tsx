import Link from "next/link";
import { GOALS, LAYERS, LAYER_SHORT, MODEL_LABEL } from "@/lib/layers";
import type { PromptCard } from "@/lib/types";

const ICON_TINTS = [
  "linear-gradient(135deg, #ffe1e8, #fff2e0)",
  "linear-gradient(135deg, #e6f0ff, #f0e8ff)",
  "linear-gradient(135deg, #fff1d6, #ffe9e9)",
  "linear-gradient(135deg, #e3f6ee, #e8f1ff)",
  "linear-gradient(135deg, #f3e8ff, #ffe6f2)",
];

function goalEmoji(card: PromptCard): string {
  return GOALS.find((g) => g.key === card.goal)?.emoji ?? "💡";
}

export default function PromptCardView({ card }: { card: PromptCard }) {
  const tint = ICON_TINTS[card.tags.length % ICON_TINTS.length];
  const modelLabel = card.models[0] ? (MODEL_LABEL[card.models[0]] ?? card.models[0]) : "通用模型";

  return (
    <Link href={`/prompt/${card.id}`} className="card prompt-card" data-testid="prompt-card">
      <div className="card-body">
        <div className="card-meta">
          <span className="card-icon" style={{ background: tint }} aria-hidden="true">
          {goalEmoji(card)}
          </span>
          <span className="card-layer-badge">{LAYER_SHORT[card.layer]}</span>
          <span className="card-goal">{card.goal}</span>
          <span className="score card-score">★ {card.score.toFixed(1)}</span>
        </div>
        <h3 className="card-title">{card.title}</h3>
        {card.featured || card.needsReview?.length ? (
          <div className="card-flags">
            {card.featured ? <span className="featured-flag">主推</span> : null}
          {card.needsReview?.length ? (
            <span
              className="pending-flag"
              title={`以下字段由 AI 预填，尚未人工确认：${card.needsReview.join("、")}`}
            >
              待人工确认
            </span>
          ) : null}
          </div>
        ) : null}
        <p className="card-oneliner">{card.oneLiner}</p>
        <div className="card-tags">
          {card.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="tag-chip">
              #{tag}
            </span>
          ))}
        </div>
        <div className="card-foot">
          <span className="card-foot-meta">
            {LAYERS[card.layer].name} · {modelLabel} 等
          </span>
          <span className="card-cta">查看 →</span>
        </div>
      </div>
    </Link>
  );
}
