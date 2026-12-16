import Link from "next/link";
import { GOALS, LAYERS, LAYER_SHORT, MODEL_LABEL } from "@/lib/layers";
import type { PromptCard } from "@/lib/types";

const COVER_GRADIENTS = [
  "linear-gradient(120deg, #ffe1e8, #fff2e0)",
  "linear-gradient(120deg, #e6f0ff, #f0e8ff)",
  "linear-gradient(120deg, #fff1d6, #ffe9e9)",
  "linear-gradient(120deg, #e3f6ee, #e8f1ff)",
  "linear-gradient(120deg, #f3e8ff, #ffe6f2)",
];

function goalEmoji(card: PromptCard): string {
  return GOALS.find((g) => g.key === card.goal)?.emoji ?? "💡";
}

export default function PromptCardView({ card }: { card: PromptCard }) {
  const gradient = COVER_GRADIENTS[card.tags.length % COVER_GRADIENTS.length];

  return (
    <Link href={`/prompt/${card.id}`} className="card" data-testid="prompt-card">
      <div className="card-cover" style={{ background: gradient }}>
        <span className="card-cover-emoji" aria-hidden="true">
          {goalEmoji(card)}
        </span>
        <span className="card-cover-layer">{LAYER_SHORT[card.layer]}</span>
      </div>
      <div className="card-body">
        <h3 className="card-title">
          {card.title}
          {card.featured ? <span className="featured-flag">主推</span> : null}
          {card.needsReview?.length ? (
            <span
              className="pending-flag"
              title={`以下字段由 AI 预填，尚未人工确认：${card.needsReview.join("、")}`}
            >
              待人工确认
            </span>
          ) : null}
        </h3>
        <p className="card-oneliner">{card.oneLiner}</p>
        <div className="card-tags">
          {card.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="tag-chip">
              #{tag}
            </span>
          ))}
        </div>
        <div className="card-foot">
          <span className="score">★ {card.score.toFixed(1)}</span>
          <span>
            {LAYERS[card.layer].name} · {MODEL_LABEL[card.models[0]]} 等
          </span>
        </div>
      </div>
    </Link>
  );
}
