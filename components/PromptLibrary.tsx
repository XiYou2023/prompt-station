"use client";

import { useMemo, useState } from "react";
import PromptCardView from "./PromptCardView";
import { GOALS, LAYERS, LAYER_SHORT } from "@/lib/layers";
import type { PromptCard, Layer } from "@/lib/types";

const SORTS = [
  { key: "score", label: "按评分" },
  { key: "new", label: "按最新" },
] as const;

type SortKey = (typeof SORTS)[number]["key"];

/**
 * 冷启动阶段卡片数量少，搜索与筛选在前端做：
 * 切换条件只切卡的 is-hidden，卡片不重挂载，滚动位置与状态都能保留。
 */
export default function PromptLibrary({
  cards,
  initialGoal = "全部",
  initialLayer = "全部",
  initialSort = "score",
  initialQuery = "",
}: {
  cards: PromptCard[];
  initialGoal?: string;
  initialLayer?: string;
  initialSort?: string;
  initialQuery?: string;
}) {
  const goalRaw = initialGoal.trim();
  const validGoal = GOALS.some((g) => g.key === goalRaw) ? goalRaw : "全部";
  const layerRaw = initialLayer.trim();
  const layerNum = Number(layerRaw);
  const validLayer: "全部" | Layer =
    layerRaw !== "" && layerRaw !== "全部" && Number.isInteger(layerNum) && layerNum >= 0 && layerNum <= 4
      ? (layerNum as Layer)
      : "全部";
  const validSort: SortKey = SORTS.some((s) => s.key === initialSort) ? (initialSort as SortKey) : "score";
  const [goal, setGoal] = useState<string>(validGoal);
  const [layer, setLayer] = useState<"全部" | Layer>(validLayer);
  const [sort, setSort] = useState<SortKey>(validSort);
  const [query, setQuery] = useState(initialQuery.slice(0, 200));

  // 搜得到的字段：标题、一句话说明、标签、before、after 正文、要点与踩坑
  const searchBlob = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of cards) {
      map.set(
        c.id,
        [
          c.title,
          c.oneLiner,
          c.goal,
          ...c.tags,
          c.before,
          c.after,
          ...c.whyItWorks,
          ...c.pitfalls,
          ...c.models,
        ]
          .join(" ")
          .toLowerCase(),
      );
    }
    return map;
  }, [cards]);

  const sorted = useMemo(() => {
    const list = [...cards];
    if (sort === "new") {
      list.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || b.score - a.score);
    } else {
      list.sort((a, b) => b.score - a.score);
    }
    return list;
  }, [cards, sort]);

  const q = query.trim().toLowerCase();

  const isHidden = (card: PromptCard) =>
    (goal !== "全部" && card.goal !== goal) ||
    (layer !== "全部" && card.layer !== layer) ||
    (q !== "" && !(searchBlob.get(card.id) ?? "").includes(q));

  const visibleCount = sorted.filter((c) => !isHidden(c)).length;

  return (
    <>
      <div className="filters">
        <div className="filter-row">
          <input
            className="search-box"
            type="search"
            placeholder="搜场景、标题、正文关键词，比如「周报」「Excel」"
            aria-label="搜索提示词"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query ? (
            <button type="button" className="chip" onClick={() => setQuery("")}>
              清空搜索
            </button>
          ) : null}
        </div>

        <div className="filter-row">
          <span className="filter-label">目标</span>
          <button
            type="button"
            className={goal === "全部" ? "chip on" : "chip"}
            aria-pressed={goal === "全部"}
            onClick={() => setGoal("全部")}
          >
            全部
          </button>
          {GOALS.map((g) => (
            <button
              key={g.key}
              type="button"
              className={goal === g.key ? "chip on" : "chip"}
              aria-pressed={goal === g.key}
              onClick={() => setGoal(g.key)}
            >
              {g.emoji} {g.key}
            </button>
          ))}
        </div>

        <div className="filter-row">
          <span className="filter-label">层级</span>
          <button
            type="button"
            className={layer === "全部" ? "chip on" : "chip"}
            aria-pressed={layer === "全部"}
            onClick={() => setLayer("全部")}
          >
            全部
          </button>
          {LAYERS.map((l) => (
            <button
              key={l.level}
              type="button"
              className={layer === l.level ? "chip on" : "chip"}
              aria-pressed={layer === l.level}
              onClick={() => setLayer(l.level)}
              title={l.name}
            >
              {LAYER_SHORT[l.level]} {l.name}
            </button>
          ))}
        </div>

        <div className="filter-row">
          <span className="filter-label">排序</span>
          {SORTS.map((s) => (
            <button
              key={s.key}
              type="button"
              className={sort === s.key ? "chip on" : "chip"}
              aria-pressed={sort === s.key}
              onClick={() => setSort(s.key)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <p className="result-count">
        共 {visibleCount} 条{visibleCount === 0 ? "，换个关键词或清掉筛选再试试" : ""}
      </p>

      <div className="masonry">
        {sorted.map((card) => (
          <div key={card.id} className={isHidden(card) ? "is-hidden" : undefined}>
            <PromptCardView card={card} />
          </div>
        ))}
      </div>
    </>
  );
}
