"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PromptCard } from "@/lib/types";
import type { QueueDay, QueueItem } from "@/lib/review-server";
import { GOALS, MODEL_LABEL } from "@/lib/layers";

const TOKEN_KEY = "prompt-station-review-token";
/** 草稿本地备份：审 200 多条要跨好几个小时，刷新/关标签页不能把填了一半的卡丢掉 */
const DRAFTS_KEY = "dsh-review-drafts";
/** 审核人名字也记一下，省得每次刷新都重填 */
const REVIEWER_KEY = "dsh-review-reviewer";

interface Draft {
  title: string;
  oneLiner: string;
  layer: PromptCard["layer"];
  goal: PromptCard["goal"];
  tags: string;
  before: string;
  after: string;
  whyItWorks: string;
  pitfalls: string;
  score: string;
  /** 这份草稿是否已经由 AI 预填过（旧版本地缓存没这个字段，展开时会尝试补一次预填） */
  aiPrefill?: boolean;
}

/** POST /api/review/prefill 返回的字段（lib/prefill.ts 的 PrefillFields） */
interface PrefillFields {
  title: string;
  oneLiner: string;
  layer: number;
  goal: string;
  tags: string[];
  before: string;
  whyItWorks: string[];
  pitfalls: string[];
}

function draftOf(item: QueueItem): Draft {
  const goalKnown = GOALS.some((g) => g.key === item.goalGuess);
  return {
    // 标题先用源站原文，人看一眼就知道要不要改名；未改动的字段随后会被 AI 预填替换
    title: item.title,
    oneLiner: "",
    layer: (item.layer ?? 1) as PromptCard["layer"],
    goal: goalKnown ? (item.goalGuess as PromptCard["goal"]) : "学习顾问",
    tags: item.scoreTags?.join("，") ?? "",
    before: "",
    after: item.rawText,
    whyItWorks: "",
    pitfalls: "",
    score: typeof item.score === "number" ? item.score.toFixed(1) : "4.0",
  };
}

function draftFromCard(card: PromptCard): Draft {
  return {
    title: card.title,
    oneLiner: card.oneLiner,
    layer: card.layer,
    goal: card.goal,
    tags: card.tags.join("，"),
    before: card.before,
    after: card.after,
    whyItWorks: card.whyItWorks.join("\n"),
    pitfalls: card.pitfalls.join("\n"),
    score: card.score.toFixed(1),
  };
}

function splitLines(text: string): string[] {
  return text
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

function PendingCardEditor({
  card,
  draft,
  open,
  busy,
  onChange,
  onToggle,
  onConfirm,
}: {
  card: PromptCard;
  draft: Draft | undefined;
  open: boolean;
  busy: boolean;
  onChange: (patch: Partial<Draft>) => void;
  onToggle: () => void;
  onConfirm: () => void;
}) {
  const d = draft ?? draftFromCard(card);
  return (
    <article className="card" style={{ marginTop: 16 }}>
      <div className="card-body">
        <div className="card-tags">
          <span className="tag-chip" style={{ background: "var(--brand)", color: "#fff" }}>
            待人工确认
          </span>
          <span className="tag-chip">待确认：{card.needsReview?.join("、")}</span>
          <span className="tag-chip">L{card.layer}</span>
          <span className="tag-chip">{card.goal}</span>
          <span className="tag-chip">AI 评分 {card.score.toFixed(1)}</span>
        </div>
        <h3 className="card-title">{card.title}</h3>
        <div className="kv">
          <code>{card.id}</code> · 指纹 <code>{card.slug ?? "（无）"}</code>
        </div>
        {open ? (
          <div style={{ marginTop: 14 }}>
            <div className="kv" style={{ marginBottom: 10 }}>
              核对并修改以下字段（当前标记待确认的是：{card.needsReview?.join("、")}），确认后清除「待人工确认」标记。
            </div>
            <div className="filter-row">
              <label className="filter-label" htmlFor={`pending-title-${card.id}`}>
                标题
              </label>
              <input
                id={`pending-title-${card.id}`}
                className="search-box"
                value={d.title}
                onChange={(e) => onChange({ title: e.target.value })}
              />
            </div>
            <div className="filter-row">
              <label className="filter-label" htmlFor={`pending-oneliner-${card.id}`}>
                一句话说清能帮你干什么
              </label>
              <input
                id={`pending-oneliner-${card.id}`}
                className="search-box"
                value={d.oneLiner}
                onChange={(e) => onChange({ oneLiner: e.target.value })}
              />
            </div>
            <div className="filter-row">
              <label className="filter-label" htmlFor={`pending-goal-${card.id}`}>
                目标分类
              </label>
              <select
                id={`pending-goal-${card.id}`}
                className="search-box"
                value={d.goal}
                onChange={(e) => onChange({ goal: e.target.value as PromptCard["goal"] })}
              >
                {GOALS.map((g) => (
                  <option key={g.key} value={g.key}>
                    {g.emoji} {g.key}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-row">
              <label className="filter-label" htmlFor={`pending-layer-${card.id}`}>
                层级
              </label>
              <select
                id={`pending-layer-${card.id}`}
                className="search-box"
                value={String(d.layer)}
                onChange={(e) => onChange({ layer: Number(e.target.value) as PromptCard["layer"] })}
              >
                {[0, 1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    L{n}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-row">
              <label className="filter-label" htmlFor={`pending-before-${card.id}`}>
                新手原话（before，必填）
              </label>
              <input
                id={`pending-before-${card.id}`}
                className="search-box"
                value={d.before}
                onChange={(e) => onChange({ before: e.target.value })}
              />
            </div>
            <div className="filter-row">
              <label className="filter-label" htmlFor={`pending-pitfalls-${card.id}`}>
                踩坑（pitfalls，一行一条，必填）
              </label>
              <textarea
                id={`pending-pitfalls-${card.id}`}
                className="search-box"
                rows={3}
                value={d.pitfalls}
                onChange={(e) => onChange({ pitfalls: e.target.value })}
              />
            </div>
            <div className="filter-row">
              <label className="filter-label" htmlFor={`pending-after-${card.id}`}>
                改写后的提示词（after）
              </label>
              <textarea
                id={`pending-after-${card.id}`}
                className="search-box"
                rows={10}
                value={d.after}
                onChange={(e) => onChange({ after: e.target.value })}
              />
            </div>
            <div className="filter-row">
              <label className="filter-label" htmlFor={`pending-why-${card.id}`}>
                为什么有效（whyItWorks，一行一条）
              </label>
              <textarea
                id={`pending-why-${card.id}`}
                className="search-box"
                rows={3}
                value={d.whyItWorks}
                onChange={(e) => onChange({ whyItWorks: e.target.value })}
              />
            </div>
            <div className="filter-row">
              <label className="filter-label" htmlFor={`pending-tags-${card.id}`}>
                标签（逗号分隔，最多 4 个）
              </label>
              <input
                id={`pending-tags-${card.id}`}
                className="search-box"
                value={d.tags}
                onChange={(e) => onChange({ tags: e.target.value })}
              />
            </div>
            <div className="filter-row">
              <label className="filter-label" htmlFor={`pending-score-${card.id}`}>
                评分（0-5）
              </label>
              <input
                id={`pending-score-${card.id}`}
                className="search-box"
                type="number"
                min={0}
                max={5}
                step={0.1}
                value={d.score}
                onChange={(e) => onChange({ score: e.target.value })}
              />
            </div>
            <div className="kv" style={{ marginTop: 6 }}>
              待确认字段：{card.needsReview?.join("、")}；修改完成后点「确认无误」。
            </div>
          </div>
        ) : (
          <pre className="prompt-box" style={{ marginTop: 10 }}>
            {card.after}
          </pre>
        )}
        <div className="copy-bar" style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn" type="button" onClick={onToggle}>
            {open ? "收起" : "复核并确认"}
          </button>
          {open ? (
            <button className="btn" type="button" disabled={busy} onClick={onConfirm}>
              确认无误
            </button>
          ) : null}
          <a className="source-link" href={`/prompt/${card.id}`} target="_blank" rel="noreferrer">
            查看线上详情页 ↗
          </a>
        </div>
      </div>
    </article>
  );
}

export default function ReviewClient({
  days,
  compareCards,
  pendingCards,
}: {
  days: QueueDay[];
  compareCards: PromptCard[];
  pendingCards: PromptCard[];
}) {
  const [reviewer, setReviewer] = useState("");
  const [token, setToken] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [done, setDone] = useState<Record<string, "approved" | "rejected" | "updated" | "replaced">>({});
  const [pendingConfirmed, setPendingConfirmed] = useState<Record<string, boolean>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [confirmNew, setConfirmNew] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");
  /** 筛选：all=中英都列，zh=只看中文来源，en=只看英文来源；排序恒定中文在前 */
  const [lang, setLang] = useState<"all" | "zh" | "en">("all");
  /** 只看 AI 评分 ≥ minScore 的（默认全部；用滑杆/快捷档切换） */
  const [minScore, setMinScore] = useState(0);
  /**
   * 是否隐藏「中文源里已有中文版」的英文卡。
   * 中文库 chatgpt-prompts-chinese 是 f/prompts.chat 的翻译版，同一条提示词会以
   * 「英文原版 + 中文译文」两条候选出现；审过中文版就不必再审英文那条。
   * 默认隐藏，但数据没删，关掉开关就能看回来。
   */
  const [hideTranslated, setHideTranslated] = useState(true);
  /**
   * 本地草稿是否已载入。
   * 必须用 state 而不是 ref 门控写回：恢复时 setState 要到下一轮渲染才生效，
   * 若用 ref，写回的 effect 会在同一轮 commit 里用空值把刚恢复的 localStorage 覆盖掉。
   */
  const [restored, setRestored] = useState(false);
  /** AI 预填状态：loading 请求中 / done 已填 / error 失败（可在表单里重试） */
  const [prefillState, setPrefillState] = useState<Record<string, "loading" | "done" | "error">>({});
  const [prefillError, setPrefillError] = useState<Record<string, string>>({});

  // 挂载后从 localStorage 恢复：审核人、口令、以及填了一半的草稿。
  // 必须放在 effect 里而不是 useState 初值，否则 SSR 渲染的和浏览器里存的会不一致（hydration 报错）。
  useEffect(() => {
    try {
      const r = localStorage.getItem(REVIEWER_KEY) ?? "";
      const t = localStorage.getItem(TOKEN_KEY) ?? "";
      const raw = localStorage.getItem(DRAFTS_KEY);
      setReviewer(r);
      setToken(t);
      if (raw) {
        const saved = JSON.parse(raw) as {
          drafts?: Record<string, Draft>;
          open?: string | null;
          notes?: Record<string, string>;
        };
        if (saved.drafts && Object.keys(saved.drafts).length > 0) setDrafts(saved.drafts);
        if (saved.open) setOpen(saved.open);
        if (saved.notes && typeof saved.notes === "object" && !Array.isArray(saved.notes)) {
          const cleanNotes: Record<string, string> = {};
          for (const [k, v] of Object.entries(saved.notes)) {
            if (typeof v === "string") cleanNotes[k] = v;
          }
          if (Object.keys(cleanNotes).length > 0) setNotes(cleanNotes);
        }
      }
    } catch {
      // localStorage 被禁用或数据损坏：当作没有草稿，不影响正常审核
    }
    setRestored(true);
  }, []);

  // 草稿变动就落盘（防抖 400ms，边打字边写 localStorage 会卡）
  useEffect(() => {
    if (!restored) return;
    const t = setTimeout(() => {
      try {
        localStorage.setItem(DRAFTS_KEY, JSON.stringify({ drafts, open, notes }));
      } catch {
        // 配额满了就算了，不影响当前会话
      }
    }, 400);
    return () => clearTimeout(t);
  }, [drafts, open, notes, restored]);

  // 最新草稿状态镜像：页面隐藏/卸载时同步 flush，避免最后 400ms 的输入丢掉
  const latestDraftRef = useRef({ drafts, open, notes });
  useEffect(() => {
    latestDraftRef.current = { drafts, open, notes };
  });
  useEffect(() => {
    if (!restored) return;
    const save = () => {
      try {
        localStorage.setItem(DRAFTS_KEY, JSON.stringify(latestDraftRef.current));
      } catch {
        // 配额满了就算了
      }
    };
    const onPageHide = () => save();
    const onVisibility = () => {
      if (document.visibilityState === "hidden") save();
    };
    window.addEventListener("pagehide", onPageHide);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      document.removeEventListener("visibilitychange", onVisibility);
      save();
    };
  }, [restored]);

  useEffect(() => {
    if (!restored) return;
    try {
      localStorage.setItem(REVIEWER_KEY, reviewer);
    } catch {}
  }, [reviewer, restored]);

  useEffect(() => {
    if (!restored) return;
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {}
  }, [token, restored]);

  const ready = reviewer.trim().length > 0 && token.trim().length > 0;
  /** 去重 + 剔除已处理的，但不做语言/分数筛选：语言档的计数要用它，才能恒定显示全量 */
  const allQueue = useMemo(() => {
    // 同一份候选可能连着几天都被采集到（指纹相同），跨天去重只留最新一天那条。
    // 不去重会有两个后果：① 列表里同一条重复出现两次；
    // ② 下面 queue.map 用 item.fingerprint 当 React key，重复 key 会让 React
    //    渲染错位（控制台报 "Encountered two children with the same key"）。
    const seen = new Set<string>();
    return days
      .flatMap((d) =>
        d.items.filter((i) => !i.adopted && !i.rejected && !done[i.fingerprint]).map((i) => ({ day: d, item: i })),
      )
      .filter(({ item }) => {
        if (seen.has(item.fingerprint)) return false;
        seen.add(item.fingerprint);
        return true;
      });
  }, [days, done]);
  /** 可审的条目：隐藏开关打开时，滤掉「已有中文版」的英文卡 */
  const visibleQueue = useMemo(
    () => allQueue.filter(({ item }) => !(hideTranslated && item.zhVersionOf)),
    [allQueue, hideTranslated],
  );
  const translatedCount = allQueue.length - visibleQueue.length;
  const zhCount = visibleQueue.filter(({ item }) => item.zh).length;
  const enCount = visibleQueue.length - zhCount;
  /** 语言筛选后的结果：分数档的计数基于它，这样标签上的数字就是点下去真能看到的条数 */
  const baseQueue = useMemo(
    () => visibleQueue.filter(({ item }) => (lang === "all" ? true : lang === "zh" ? item.zh : !item.zh)),
    [visibleQueue, lang],
  );
  const queue = useMemo(
    () => baseQueue.filter(({ item }) => minScore <= 0 || (item.score ?? 0) >= minScore),
    [baseQueue, minScore],
  );
  const scores = useMemo(() => baseQueue.map(({ item }) => item.score ?? -1), [baseQueue]);
  const scoredCount = scores.filter((s) => s >= 0).length;
  const highCount = scores.filter((s) => s >= 4).length;
  const midCount = scores.filter((s) => s >= 3 && s < 4).length;
  const lowCount = scores.filter((s) => s >= 0 && s < 3).length;
  const unscoredCount = scores.filter((s) => s < 0).length;

  // toast 只是瞬时提示：几秒后自动消失，避免旧提示一直停在页面上让人以为上架还被拦着
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => {
      setToast("");
      // 警告消失后不再保留「再次点击即可上架」的确认态，避免旧确认在无提示时生效
      setConfirmNew({});
    }, 5000);
    return () => clearTimeout(t);
  }, [toast]);

  function clearConfirm(fp: string) {
    setConfirmNew((prev) => {
      if (!prev[fp]) return prev;
      const next = { ...prev };
      delete next[fp];
      return next;
    });
  }

  function setDraft(fp: string, patch: Partial<Draft>) {
    setToast("");
    clearConfirm(fp);
    setDrafts((prev) => {
      const base = prev[fp];
      if (!base) return prev; // 只有展开过的条目才会有草稿
      return { ...prev, [fp]: { ...base, ...patch } };
    });
  }

  async function runPrefill(item: QueueItem, base: Draft) {
    const fp = item.fingerprint;
    setPrefillState((prev) => ({ ...prev, [fp]: "loading" }));
    setPrefillError((prev) => {
      if (!(fp in prev)) return prev;
      const next = { ...prev };
      delete next[fp];
      return next;
    });
    try {
      const res = await fetch("/api/review/prefill", {
        method: "POST",
        headers: { "content-type": "application/json", "x-review-token": token.trim() },
        body: JSON.stringify({ fingerprint: fp }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; fields?: PrefillFields };
      if (!res.ok || !data.ok || !data.fields) throw new Error(data.error || `HTTP ${res.status}`);
      const f = data.fields;
      setDrafts((prev) => {
        const cur = prev[fp];
        if (!cur) return prev;
        const next = { ...cur, aiPrefill: true };
        // 只填用户还没动过的字段：已经手打/改过的内容绝不被 AI 覆盖
        if ((cur.title === base.title || !cur.title.trim()) && f.title) next.title = f.title;
        if (cur.oneLiner === base.oneLiner && f.oneLiner) next.oneLiner = f.oneLiner;
        if (cur.goal === base.goal && GOALS.some((g) => g.key === f.goal)) next.goal = f.goal as PromptCard["goal"];
        if (cur.layer === base.layer && Number.isInteger(f.layer)) next.layer = f.layer as PromptCard["layer"];
        if (cur.tags === base.tags && f.tags.length) next.tags = f.tags.join("，");
        if (cur.before === base.before && f.before) next.before = f.before;
        if (cur.pitfalls === base.pitfalls && f.pitfalls.length) next.pitfalls = f.pitfalls.join("\n");
        if (cur.whyItWorks === base.whyItWorks && f.whyItWorks.length) next.whyItWorks = f.whyItWorks.join("\n");
        return { ...prev, [fp]: next };
      });
      setPrefillState((prev) => ({ ...prev, [fp]: "done" }));
    } catch (e) {
      setPrefillError((prev) => ({ ...prev, [fp]: e instanceof Error ? e.message : String(e) }));
      setPrefillState((prev) => ({ ...prev, [fp]: "error" }));
    }
  }

  function openItem(item: QueueItem) {
    setToast("");
    clearConfirm(item.fingerprint);
    setOpen(item.fingerprint);
    const fp = item.fingerprint;
    const base = draftOf(item);
    const existing = drafts[fp];
    if (!existing) {
      setDrafts((prev) => (prev[fp] ? prev : { ...prev, [fp]: base }));
      void runPrefill(item, base);
      return;
    }
    // 旧版本地草稿或上次预填失败：before / pitfalls 都还空着时补一次预填；人已填过的字段不会被覆盖
    const untouched = !existing.aiPrefill && !existing.before.trim() && splitLines(existing.pitfalls).length === 0;
    if (untouched && prefillState[fp] !== "loading") void runPrefill(item, base);
  }

  function draftProblem(d: Draft | undefined): string | null {
    if (!d) return "先点「填写并上架」展开这条，填好「新手原话」和「踩坑」后再点确认上架";
    if (!d.before.trim()) return "「新手原话（before）」还没填，填好后才能上架";
    if (splitLines(d.pitfalls).length === 0) return "「踩坑（pitfalls）」至少填一条才能上架";
    return null;
  }

  function approvePayload(item: QueueItem, d: Draft | undefined) {
    return {
      fingerprint: item.fingerprint,
      reviewedBy: reviewer.trim(),
      title: d?.title,
      oneLiner: d?.oneLiner || undefined,
      layer: d?.layer,
      goal: d?.goal,
      tags: d?.tags ? d.tags.split(/[,，、\s]+/).filter(Boolean) : [],
      before: d?.before || undefined,
      after: d?.after || undefined,
      whyItWorks: d?.whyItWorks ? splitLines(d.whyItWorks) : [],
      pitfalls: d?.pitfalls ? splitLines(d.pitfalls) : [],
      score: d?.score ? Number(d.score) : undefined,
    };
  }

  async function submit(item: QueueItem, action: "approved" | "rejected") {
    if (!ready) {
      setToast("先填审核人和口令");
      return;
    }
    if (action === "approved") {
      const d = drafts[item.fingerprint];
      const problem = draftProblem(d);
      if (problem) {
        setToast(problem);
        return;
      }
      if (
        (item.closeTo?.some((c) => c.similarity >= 0.9) || item.closeTo?.some((c) => c.reason)) &&
        !confirmNew[item.fingerprint]
      ) {
        setConfirmNew((prev) => ({ ...prev, [item.fingerprint]: true }));
        setToast(
          "这条疑似是已入库旧卡的新版或高度近似。确认要当新卡重复上架，再点一次「确认上架」；也可以在上面「更新旧卡 / 替换旧卡」里处理。",
        );
        return;
      }
    }
    setBusy(true);
    try {
      const d = drafts[item.fingerprint];
      const payload =
        action === "approved"
          ? approvePayload(item, d)
          : { fingerprint: item.fingerprint, reviewedBy: reviewer.trim() };

      const res = await fetch(`/api/review/${action === "approved" ? "approve" : "reject"}`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-review-token": token.trim() },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; id?: string };
      if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);

      setDone((prev) => ({ ...prev, [item.fingerprint]: action }));
      if (action === "approved") setConfirmNew((prev) => ({ ...prev, [item.fingerprint]: false }));
      setToast(action === "approved" ? `已上架 ${data.id}` : "已驳回");
    } catch (e) {
      setToast(`失败：${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  }

  async function upgradeItem(item: QueueItem, action: "update" | "replace", oldId: string) {
    if (!ready) {
      setToast("先填审核人和口令");
      return;
    }
    const d = drafts[item.fingerprint];
    const problem = draftProblem(d);
    if (problem) {
      setToast(problem);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/review/upgrade", {
        method: "POST",
        headers: { "content-type": "application/json", "x-review-token": token.trim() },
        body: JSON.stringify({
          ...approvePayload(item, d),
          oldId,
          action,
          changeNote: notes[item.fingerprint]?.trim() || undefined,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; id?: string; card?: PromptCard };
      if (!res.ok || !data.ok || !data.id) throw new Error(data.error || `HTTP ${res.status}`);
      setDone((prev) => ({ ...prev, [item.fingerprint]: action === "update" ? "updated" : "replaced" }));
      setToast(
        action === "update"
          ? `已更新旧卡 ${oldId}（v${data.card?.version ?? "?"}，链接不变）`
          : `已替换旧卡 ${oldId} → ${data.id}（旧卡已下架，旧链接会跳转）`,
      );
    } catch (e) {
      setToast(`失败：${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  }

  function togglePending(card: PromptCard) {
    const key = `card:${card.id}`;
    setToast("");
    const willOpen = open !== key;
    setOpen(willOpen ? key : null);
    if (willOpen && !drafts[key]) {
      setDrafts((prev) => (prev[key] ? prev : { ...prev, [key]: draftFromCard(card) }));
    }
  }

  async function confirmPending(card: PromptCard) {
    if (!ready) {
      setToast("先填审核人和口令");
      return;
    }
    const key = `card:${card.id}`;
    const d = drafts[key] ?? draftFromCard(card);
    const problem = draftProblem(d);
    if (problem) {
      setToast(problem);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/review/confirm", {
        method: "POST",
        headers: { "content-type": "application/json", "x-review-token": token.trim() },
        body: JSON.stringify({
          id: card.id,
          reviewedBy: reviewer.trim(),
          title: d.title,
          oneLiner: d.oneLiner,
          layer: d.layer,
          goal: d.goal,
          tags: d.tags.split(/[,，、\s]+/).filter(Boolean),
          before: d.before,
          after: d.after,
          whyItWorks: splitLines(d.whyItWorks),
          pitfalls: splitLines(d.pitfalls),
          score: d.score ? Number(d.score) : undefined,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setPendingConfirmed((prev) => ({ ...prev, [card.id]: true }));
      setToast(`已人工确认 ${card.id}，待人工确认标记已清除`);
    } catch (e) {
      setToast(`失败：${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="wrap">
      <section className="section">
        <div className="section-head">
          <div>
            <h2 style={{ margin: 0 }}>候选审核</h2>
            <p style={{ margin: "6px 0 0", color: "var(--ink-2)" }}>
              这里是采集器抓回来、还没上架的提示词。只有你点「上架」，它才会出现在本站页面上；
              驳回的只记一笔，不会删除候选文件，方便以后回看。
            </p>
          </div>
          <div className="result-count">{queue.length} 条待审</div>
        </div>

        {pendingCards.filter((card) => !pendingConfirmed[card.id]).length > 0 ? (
          <div style={{ marginTop: 16 }}>
            <div className="side-card">
              <h3>待人工确认（{pendingCards.filter((card) => !pendingConfirmed[card.id]).length} 条）</h3>
              <p className="kv" style={{ margin: "4px 0 0" }}>
                这些卡片已由 auto-approve 自动上架，但 AI 代填的字段还需要人工复核。
                点开卡片核对或修改内容，点「确认无误」后就会清除「待人工确认」标记。
              </p>
            </div>
            {pendingCards
              .filter((card) => !pendingConfirmed[card.id])
              .map((card) => (
                <PendingCardEditor
                  key={card.id}
                  card={card}
                  draft={drafts[`card:${card.id}`]}
                  open={open === `card:${card.id}`}
                  busy={busy}
                  onChange={(patch) => setDraft(`card:${card.id}`, patch)}
                  onToggle={() => togglePending(card)}
                  onConfirm={() => void confirmPending(card)}
                />
              ))}
          </div>
        ) : null}

        <div className="side-card" style={{ marginTop: 16 }}>
          <h3>先选语言，再逐条过</h3>
          <p className="kv" style={{ margin: "4px 0 10px" }}>
            中文来源（chatgpt-prompts-chinese）能直接读懂，英文来源（f/prompts.chat）只需认主题、改写中文由你来填。
            列表已按 AI 预评分从高到低排，先看分高的。
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {(
              [
                ["all", `全部 ${zhCount + enCount}`],
                ["zh", `只看中文 ${zhCount}`],
                ["en", `只看英文 ${enCount}`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`chip${lang === key ? " on" : ""}`}
                aria-pressed={lang === key}
                onClick={() => setLang(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="side-card" style={{ marginTop: 16 }}>
          <h3>按 AI 预评分快速过</h3>
          <p className="kv" style={{ margin: "4px 0 10px" }}>
            评分来自 <code>node scripts/score.mjs</code> 的预评（0–5 分，越靠上优先看）。
            分数 ≥3.8 的会由 <code>node scripts/auto-approve.mjs</code> 自动上架，卡片带「待人工确认」标记，
            其中 before 与 pitfalls 是 AI 代填的，仍需人工复核。
            当前待审里：已评 {scoredCount} 条（4 分以上 {highCount} · 3–4 分 {midCount} · 3 分以下 {lowCount}），未评 {unscoredCount} 条。
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {(
              [
                [0, `全部 ${baseQueue.length}`],
                [3.8, `≥ 3.8 分 ${baseQueue.filter(({ item }) => (item.score ?? 0) >= 3.8).length}`],
                [3.5, `≥ 3.5 分 ${baseQueue.filter(({ item }) => (item.score ?? 0) >= 3.5).length}`],
                [3, `≥ 3.0 分 ${baseQueue.filter(({ item }) => (item.score ?? 0) >= 3).length}`],
              ] as const
            ).map(([v, label]) => (
              <button
                key={v}
                type="button"
                className={`chip${minScore === v ? " on" : ""}`}
                aria-pressed={minScore === v}
                onClick={() => setMinScore(v)}
              >
                {label}
              </button>
            ))}
          </div>
          {unscoredCount > 0 ? (
            <div className="kv" style={{ marginTop: 8, marginBottom: 0 }}>
              还有 {unscoredCount} 条没评分，运行 <code>node scripts/score.mjs</code> 生成。
            </div>
          ) : null}
        </div>

        {translatedCount > 0 || !hideTranslated ? (
          <div className="side-card" style={{ marginTop: 16 }}>
            <h3>已翻译的英文卡</h3>
            <p className="kv" style={{ margin: "4px 0 10px" }}>
              中文库（chatgpt-prompts-chinese）是英文主库的翻译版，同一条提示词会以「英文原版 + 中文译文」两条候选进来。
              审过中文版就不用再审英文那条，所以默认隐藏了 <b>{allQueue.filter(({ item }) => item.zhVersionOf).length}</b> 条。
              数据没删，想看回来随时关掉。
            </p>
            <label className="filter-row" style={{ marginTop: 0, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={hideTranslated}
                onChange={(e) => setHideTranslated(e.target.checked)}
                style={{ marginRight: 8 }}
              />
              <span className="filter-label" style={{ minWidth: 0 }}>
                隐藏已有中文版的英文卡（当前已隐藏 {translatedCount} 条）
              </span>
            </label>
          </div>
        ) : null}

        <div className="side-card" style={{ marginTop: 16 }}>
          <h3>先填两样东西</h3>
          <div className="filter-row" style={{ marginTop: 8 }}>
            <label className="filter-label" htmlFor="reviewer">
              审核人（会写进每张卡的 reviewedBy）
            </label>
            <input
              id="reviewer"
              className="search-box"
              value={reviewer}
              onChange={(e) => setReviewer(e.target.value)}
              placeholder="比如 张三"
            />
          </div>
          <div className="filter-row">
            <label className="filter-label" htmlFor="review-token">
              口令（启动时 REVIEW_TOKEN 环境变量的值，默认 local）
            </label>
            <input
              id="review-token"
              className="search-box"
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="local"
            />
          </div>
          <div className="kv" style={{ marginBottom: 0 }}>
            不点按钮就什么都不会写盘。展开卡片后 AI 会先预填各字段（都可修改）；「踩坑」和「新手原话」缺失时后端会拒绝上架，这是收录标准里的硬要求。
          </div>
        </div>

        {queue.length === 0 && allQueue.length === 0 ? (
          <div className="empty" style={{ marginTop: 20 }}>
            队列空了。今天没有待审候选，去跑一次 <code>node scripts/collect.mjs</code> 再回来刷新。
          </div>
        ) : null}
        {queue.length === 0 && allQueue.length > 0 && visibleQueue.length === 0 ? (
          <div className="empty" style={{ marginTop: 20 }}>
            当前隐藏了「已有中文版」的英文条目，关掉上方「隐藏已有中文版的英文卡」开关看看。
          </div>
        ) : null}
        {queue.length === 0 && visibleQueue.length > 0 ? (
          <div className="empty" style={{ marginTop: 20 }}>
            这个筛选下没有待审条目了，点上面的「全部」或换一个筛选看看。
          </div>
        ) : null}

        {queue.map(({ day, item }) => {
          const d = drafts[item.fingerprint];
          const isOpen = open === item.fingerprint;
          const compared = (item.closeTo ?? [])
            .map((close) => ({ close, old: compareCards.find((p) => p.id === close.id) }))
            .filter(
              (x): x is {
                close: { id: string; title: string; similarity: number; reason?: "anchor" | "text" };
                old: PromptCard;
              } => Boolean(x.old),
            );
          const suspected = item.closeTo?.some((c) => c.reason) ?? false;
          return (
            <article className="card" key={item.fingerprint} style={{ marginTop: 16 }}>
              <div className="card-body">
                <div className="card-tags">
                  <span className="tag-chip">{item.sourceName}</span>
                  <span className="tag-chip">{item.zh ? "中文来源" : "英文来源"}</span>
                  <span className="tag-chip">{day.label}</span>
                  <span className="tag-chip">{item.license}</span>
                  {item.zhVersionOf ? (
                    <span className="tag-chip" style={{ background: "var(--brand)", color: "#fff" }}>
                      已有中文版
                    </span>
                  ) : null}
                  {suspected ? (
                    <span className="tag-chip" style={{ background: "var(--brand)", color: "#fff" }}>
                      疑似新版
                    </span>
                  ) : null}
                </div>
                <h3 className="card-title">{item.title}</h3>
                {item.score !== undefined ? (
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginTop: 6 }}>
                    <span
                      className={`tag-chip${item.score >= 4 ? " on" : ""}`}
                      style={item.score >= 4 ? { background: "var(--ink)", color: "#fff" } : undefined}
                    >
                      AI 评分 {item.score.toFixed(1)} / 5
                    </span>
                    {item.layer !== undefined ? <span className="tag-chip">L{item.layer}</span> : null}
                    {item.goalGuess ? <span className="tag-chip">{item.goalGuess}</span> : null}
                    {item.reason ? <span className="kv">AI 理由：{item.reason}</span> : null}
                  </div>
                ) : (
                  <div className="kv" style={{ marginTop: 6 }}>
                    还没评分（跑 <code>node scripts/score.mjs</code> 后刷新）
                  </div>
                )}
                {item.dupInBatch?.length ? (
                  <div className="kv" style={{ marginTop: 4 }}>
                    同批近似：{item.dupInBatch.map((c) => `《${c.title.slice(0, 18)}》${Math.round(c.similarity * 100)}%`).join("；")}
                    （模板撞脸，选一条即可）
                  </div>
                ) : null}
                {item.closeTo?.length ? (
                  <div className="kv" style={{ marginTop: 6, color: "var(--brand)" }}>
                    {suspected ? "疑似新版：" : "近似已入库："}
                    {item.closeTo
                      .map((c) => {
                        const why =
                          c.reason === "anchor"
                            ? "同来源锚点"
                            : c.reason === "text"
                              ? `旧卡原文相似 ${Math.round(c.similarity * 100)}%`
                              : `${Math.round(c.similarity * 100)}%`;
                        return `${c.id}《${c.title}》（${why}）`;
                      })
                      .join("；")}
                  </div>
                ) : null}
                <div className="kv">
                  指纹 <code>{item.fingerprint}</code> · 原文 <a className="source-link" href={item.repo} target="_blank" rel="noreferrer">仓库 ↗</a>
                </div>

                <pre className="prompt-box" style={{ marginTop: 10 }}>
                  {item.rawText}
                </pre>

                {isOpen ? (
                  <div style={{ marginTop: 14 }}>
                    {prefillState[item.fingerprint] === "loading" ? (
                      <div className="kv" style={{ marginBottom: 10 }}>
                        AI 正在预填字段（标题、一句话、分类、层级、标签、新手原话、踩坑、为什么有效）…
                      </div>
                    ) : prefillState[item.fingerprint] === "error" ? (
                      <div className="kv" style={{ marginBottom: 10, color: "var(--brand)" }}>
                        {prefillError[item.fingerprint] || "AI 预填失败"}（也可直接手动填写）
                        <button
                          type="button"
                          className="chip"
                          style={{ marginLeft: 8 }}
                          disabled={prefillState[item.fingerprint] === "loading"}
                          onClick={() => void runPrefill(item, draftOf(item))}
                        >
                          重新预填
                        </button>
                      </div>
                    ) : prefillState[item.fingerprint] === "done" ? (
                      <div className="kv" style={{ marginBottom: 10 }}>
                        AI 已预填以下字段，可直接修改；核对无误后点「确认上架」。
                      </div>
                    ) : null}
                    <div className="filter-row">
                      <label className="filter-label" htmlFor={`title-${item.fingerprint}`}>
                        标题
                      </label>
                      <input
                        id={`title-${item.fingerprint}`}
                        className="search-box"
                        value={d?.title ?? item.title}
                        onChange={(e) => setDraft(item.fingerprint, { title: e.target.value })}
                      />
                    </div>
                    <div className="filter-row">
                      <label className="filter-label" htmlFor={`oneliner-${item.fingerprint}`}>
                        一句话说清能帮你干什么
                      </label>
                      <input
                        id={`oneliner-${item.fingerprint}`}
                        className="search-box"
                        value={d?.oneLiner ?? ""}
                        onChange={(e) => setDraft(item.fingerprint, { oneLiner: e.target.value })}
                        placeholder="不填就用标题兜底"
                      />
                    </div>
                    <div className="filter-row">
                      <label className="filter-label" htmlFor={`goal-${item.fingerprint}`}>
                        目标分类
                      </label>
                      <select
                        id={`goal-${item.fingerprint}`}
                        className="search-box"
                        value={d?.goal ?? "学习顾问"}
                        onChange={(e) => setDraft(item.fingerprint, { goal: e.target.value as PromptCard["goal"] })}
                      >
                        {GOALS.map((g) => (
                          <option key={g.key} value={g.key}>
                            {g.emoji} {g.key}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="filter-row">
                      <label className="filter-label" htmlFor={`layer-${item.fingerprint}`}>
                        层级
                      </label>
                      <select
                        id={`layer-${item.fingerprint}`}
                        className="search-box"
                        value={String(d?.layer ?? 1)}
                        onChange={(e) =>
                          setDraft(item.fingerprint, { layer: Number(e.target.value) as PromptCard["layer"] })
                        }
                      >
                        {[0, 1, 2, 3, 4].map((n) => (
                          <option key={n} value={n}>
                            L{n}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="filter-row">
                      <label className="filter-label" htmlFor={`before-${item.fingerprint}`}>
                        新手原话（before，必填）
                      </label>
                      <input
                        id={`before-${item.fingerprint}`}
                        className="search-box"
                        value={d?.before ?? ""}
                        onChange={(e) => setDraft(item.fingerprint, { before: e.target.value })}
                        placeholder="新手会怎么说这句话？"
                      />
                    </div>
                    <div className="filter-row">
                      <label className="filter-label" htmlFor={`pitfalls-${item.fingerprint}`}>
                        踩坑（pitfalls，一行一条，必填）
                      </label>
                      <textarea
                        id={`pitfalls-${item.fingerprint}`}
                        className="search-box"
                        rows={4}
                        value={d?.pitfalls ?? ""}
                        onChange={(e) => setDraft(item.fingerprint, { pitfalls: e.target.value })}
                        placeholder="这条提示词在豆包/DeepSeek 上实际跑的时候，最容易出什么问题？"
                      />
                    </div>
                    <div className="filter-row">
                      <label className="filter-label" htmlFor={`why-${item.fingerprint}`}>
                        为什么这样写有效（一行一条，可留空）
                      </label>
                      <textarea
                        id={`why-${item.fingerprint}`}
                        className="search-box"
                        rows={3}
                        value={d?.whyItWorks ?? ""}
                        onChange={(e) => setDraft(item.fingerprint, { whyItWorks: e.target.value })}
                      />
                    </div>
                    <div className="filter-row">
                      <label className="filter-label" htmlFor={`tags-${item.fingerprint}`}>
                        标签（逗号分隔，最多 4 个）
                      </label>
                      <input
                        id={`tags-${item.fingerprint}`}
                        className="search-box"
                        value={d?.tags ?? ""}
                        onChange={(e) => setDraft(item.fingerprint, { tags: e.target.value })}
                      />
                    </div>
                    <div className="kv">上架后模型默认标 DeepSeek，可在 lib/prompts.ts 里补。</div>
                    {compared.length > 0 ? (
                      <div className="side-card" style={{ marginTop: 14 }}>
                        <h3>和已入库旧卡对比</h3>
                        <p className="kv" style={{ margin: "4px 0 10px" }}>
                          {compared.some((c) => c.close.reason)
                            ? "这条被识别为已入库旧卡的疑似新版（同来源或旧卡原文高度近似）。"
                            : "这条和库里已有卡相似。"}
                          可以原地更新旧卡（保留 id 和链接），或替换旧卡（旧卡下架，旧详情链接跳转到新卡）。
                        </p>
                        {compared.map(({ close, old }) => (
                          <div key={old.id} style={{ marginTop: 12 }}>
                            <div className="kv" style={{ marginBottom: 6 }}>
                              旧卡 {old.id}《{old.title}》·{" "}
                              {close.reason === "anchor"
                                ? "同来源，疑似新版"
                                : close.reason === "text"
                                  ? `旧卡原文相似 ${Math.round(close.similarity * 100)}%`
                                  : `相似度 ${Math.round(close.similarity * 100)}%`}
                              {old.version ? ` · v${old.version}` : ""}
                              {old.updatedAt ? ` · 更新于 ${old.updatedAt}` : ""}
                            </div>
                            <div className="compare">
                              <div className="compare-col before">
                                <div className="compare-label">旧卡（已上架）</div>
                                <div className="kv">标题：{old.title}</div>
                                <div className="kv">一句话：{old.oneLiner}</div>
                                <div className="kv">
                                  分类：{old.goal} · L{old.layer} · 评分 {old.score.toFixed(1)}
                                </div>
                                <div className="kv">
                                  来源：{old.source.title}{" "}
                                  <a className="source-link" href={old.source.url} target="_blank" rel="noreferrer">
                                    仓库 ↗
                                  </a>
                                </div>
                                {old.provenance?.rawText ? (
                                  <>
                                    <div className="compare-label" style={{ marginTop: 8 }}>
                                      旧卡原文
                                    </div>
                                    <pre className="prompt-box compare-pre">{old.provenance.rawText}</pre>
                                  </>
                                ) : null}
                                <div className="compare-label" style={{ marginTop: 8 }}>
                                  旧卡当前提示词
                                </div>
                                <pre className="prompt-box compare-pre">{old.after}</pre>
                                {old.whyItWorks.length ? (
                                  <>
                                    <div className="compare-label" style={{ marginTop: 8 }}>
                                      为什么有效
                                    </div>
                                    <ul className="bullet-list">
                                      {old.whyItWorks.map((w) => (
                                        <li key={w}>{w}</li>
                                      ))}
                                    </ul>
                                  </>
                                ) : null}
                                {old.pitfalls.length ? (
                                  <>
                                    <div className="compare-label" style={{ marginTop: 8 }}>
                                      踩坑
                                    </div>
                                    <ul className="bullet-list">
                                      {old.pitfalls.map((w) => (
                                        <li key={w}>{w}</li>
                                      ))}
                                    </ul>
                                  </>
                                ) : null}
                              </div>
                              <div className="compare-col after">
                                <div className="compare-label">当前候选（将写入）</div>
                                <div className="kv">标题：{d?.title ?? item.title}</div>
                                <div className="kv">一句话：{d?.oneLiner || "（未填）"}</div>
                                <div className="kv">
                                  分类：{d?.goal ?? ""} · L{d?.layer ?? ""} · 评分 {d?.score ?? ""}
                                </div>
                                <div className="kv">标签：{d?.tags || "（未填）"}</div>
                                <div className="compare-label" style={{ marginTop: 8 }}>
                                  新手原话
                                </div>
                                <pre className="prompt-box compare-pre">{d?.before || "（未填）"}</pre>
                                <div className="compare-label" style={{ marginTop: 8 }}>
                                  新候选原文
                                </div>
                                <pre className="prompt-box compare-pre">{item.rawText}</pre>
                                <div className="compare-label" style={{ marginTop: 8 }}>
                                  将写入的改写后
                                </div>
                                <pre className="prompt-box compare-pre">{d?.after ?? item.rawText}</pre>
                                <div className="compare-label" style={{ marginTop: 8 }}>
                                  为什么有效
                                </div>
                                <pre className="prompt-box compare-pre">{d?.whyItWorks || "（未填）"}</pre>
                                <div className="compare-label" style={{ marginTop: 8 }}>
                                  踩坑
                                </div>
                                <pre className="prompt-box compare-pre">{d?.pitfalls || "（未填）"}</pre>
                              </div>
                            </div>
                            <div className="filter-row">
                              <label className="filter-label" htmlFor={`note-${item.fingerprint}-${old.id}`}>
                                更新说明（选填，写入 changeNote）
                              </label>
                              <input
                                id={`note-${item.fingerprint}-${old.id}`}
                                className="search-box"
                                value={notes[item.fingerprint] ?? ""}
                                onChange={(e) => setNotes((prev) => ({ ...prev, [item.fingerprint]: e.target.value }))}
                                placeholder="比如：新版本补齐了输出格式与边界约束"
                              />
                            </div>
                            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                              <button
                                className="btn"
                                type="button"
                                disabled={busy}
                                onClick={() => void upgradeItem(item, "update", old.id)}
                              >
                                更新旧卡（保留链接与 id）
                              </button>
                              <button
                                className="btn"
                                type="button"
                                disabled={busy}
                                onClick={() => void upgradeItem(item, "replace", old.id)}
                              >
                                替换旧卡（旧卡下架并重定向）
                              </button>
                            </div>
                            <div className="kv" style={{ marginTop: 6 }}>
                              想把新版当成一条全新卡上架：直接用下方「确认上架」；不想更新也不想上架：点「驳回」。
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ) : null}

                <div className="copy-bar" style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button
                    className="btn"
                    type="button"
                    onClick={() => {
                      setToast("");
                      clearConfirm(item.fingerprint);
                      if (isOpen) setOpen(null);
                      else openItem(item);
                    }}
                  >
                    {isOpen ? "收起" : "填写并上架"}
                  </button>
                  <button
                    className="btn"
                    type="button"
                    disabled={busy}
                    onClick={() => submit(item, "rejected")}
                  >
                    驳回
                  </button>
                  {isOpen ? (
                    <button className="btn" type="button" disabled={busy} onClick={() => submit(item, "approved")}>
                      确认上架
                    </button>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {toast ? (
        <div className="toast" role="status" style={{ position: "fixed", bottom: 24, left: "50%" }}>
          {toast}
        </div>
      ) : null}

      <p className="kv" style={{ marginTop: 24 }}>
        可用的模型标识：{Object.entries(MODEL_LABEL).map(([k, v]) => `${k}=${v}`).join("、")}
      </p>
    </main>
  );
}
