/**
 * 人工审核页的服务端逻辑。
 *
 * 审核页只做两件事：
 *   1. 把当天候选按来源列出来，连同「已在库里」的判断一起展示；
 *   2. 接收人工的【上架】/【驳回】。上架 = 追加进 lib/prompts.ts，驳回 = 记进 data/reviewed.json。
 *
 * 关键约束：**审核页上只有人点了按钮才会写文件**。采集器永远不会自己上架。
 * 唯一的自动化入口是 scripts/auto-approve.mjs（手动执行），它只处理 AI 打分 ≥3.8 的候选，
 * 且上架的卡一律带 needsReview 标记，AI 代填的 before / pitfalls 必须人工复核。
 */
import fs from "node:fs";
import path from "node:path";
import type { Candidate, ReviewedEntry } from "./review";
import {
  adoptedFingerprints,
  dateLabel,
  fingerprint,
  listCandidateDates,
  PROMPTS_FILE,
  readCandidates,
  readReviewed,
  REVIEWED_FILE,
} from "./review";
import type { Goal, Layer, ModelKey, PromptCard } from "./types";
import { findCloseCards, similarity } from "./similarity";
import { promptCardsForSimilarity } from "./prompts";

const SCORES_DIR = path.join(process.cwd(), "data", "scores");

/** scripts/score.mjs 写入的单条预评结果 */
export interface ScoreEntry {
  fingerprint: string;
  score: number;
  layer: number;
  goal: string;
  reason: string;
  tags: string[];
  dims?: { usefulness: number; clarity: number; domestic: number; novelty: number };
}

export function readScores(): Map<string, ScoreEntry> {
  const map = new Map<string, ScoreEntry>();
  if (!fs.existsSync(SCORES_DIR)) return map;
  for (const f of fs.readdirSync(SCORES_DIR).filter((n) => /^\d{4}-\d{2}-\d{2}\.json$/.test(n))) {
    try {
      const arr = JSON.parse(fs.readFileSync(path.join(SCORES_DIR, f), "utf8"));
      if (Array.isArray(arr)) for (const s of arr) map.set(s.fingerprint, s);
    } catch {
      // 某个评分文件坏了不影响其它文件
    }
  }
  return map;
}

export const REVIEW_HEADER = "x-review-token";

/** 审核页只在开发模式（npm run review）下存在，生产构建里一律当作不存在 */
export function reviewEnabled(): boolean {
  return process.env.NODE_ENV !== "production";
}

/** 极简的本地口令：只防误触和局域网乱入，不作为真正的鉴权 */
export function expectedToken(): string {
  return process.env.REVIEW_TOKEN || "local";
}

export function tokenOk(headers: Headers): boolean {
  return headers.get(REVIEW_HEADER) === expectedToken();
}

/** 候选正文是否含中文：决定卡片按「中文来源」还是「英文来源」分组、排序 */
export function hasChineseText(text: string): boolean {
  return /[\u4e00-\u9fff]/.test(text);
}

export interface QueueItem extends Candidate {
  /** 正文是否含中文（中文来源排前，方便中文审核员先看懂） */
  zh: boolean;
  /**
   * 中文源里已有同一提示词的中文版（据 slug 对应上）。
   * 中文库 chatgpt-prompts-chinese 是 f/prompts.chat 的翻译版：同一提示词会以
   * 「英文原版 + 中文译文」两条候选出现。审过中文版就不必再审英文那条，
   * 审核页默认把它们折叠起来，只是标出来、不删数据。
   */
  zhVersionOf?: string;
  /** AI 预评（scripts/score.mjs 生成） */
  score?: number;
  layer?: number;
  goalGuess?: string;
  reason?: string;
  scoreTags?: string[];
  /** 与已入库卡片的近似提示（跨上下文查重，仅供人判断） */
  closeTo?: { id: string; title: string; similarity: number }[];
  /** 与本批其它候选的近似提示（模板化撞脸，如同句式换个名词） */
  dupInBatch?: { title: string; similarity: number }[];
  /** 已在库里（同一指纹），不可再上架 */
  adopted: boolean;
  /** 已被人驳回，默认折叠但不删除 */
  rejected: boolean;
  /** 驳回时的备注 */
  note?: string;
}

/** 把标题/ slug 归一成可比较的键：小写、非字母数字转下划线、压掉重复与首尾下划线 */
function slugKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");
}

/** 中文库的 slug 是「英文标题 slug + _zh」，去掉后缀就能和英文标题对上 */
function zhSlugBase(c: Candidate): string {
  return slugKey(c.slug.replace(/_zh$/, ""));
}

export interface QueueDay {
  date: string;
  label: string;
  missing: boolean;
  items: QueueItem[];
  counts: { total: number; fresh: number; adopted: number; rejected: number };
}

export function buildQueue(date?: string): QueueDay[] {
  const dates = date ? [date] : listCandidateDates().slice(0, 7);
  const adopted = adoptedFingerprints();
  const reviewed = new Map<string, ReviewedEntry>();
  for (const entry of readReviewed().items) reviewed.set(entry.fingerprint, entry);
  const scores = readScores();
  const closeTargets = promptCardsForSimilarity();

  // 先扫一遍所有候选：中文库是英文库的翻译版，同一条会以「英文原版 + 中文译文」出现。
  // 把中文版的 slug 底名收进集合，后面英文条目能对上就标成「已有中文版」。
  const zhBases = new Set<string>();
  const rawByDate = new Map<string, Candidate[] | null>();
  for (const d of dates) {
    const raw = readCandidates(d);
    rawByDate.set(d, raw);
    for (const c of raw ?? []) {
      if (hasChineseText(c.rawText)) zhBases.add(zhSlugBase(c));
    }
  }

  return dates.map((d) => {
    const raw = rawByDate.get(d) ?? null;
    const items: QueueItem[] = (raw ?? []).map((c) => {
      const entry = reviewed.get(c.fingerprint);
      const sc = scores.get(c.fingerprint);
      const closeTo = closeTargets.length ? findCloseCards(`${c.rawText}\n${c.title}`, closeTargets, 0.45, 2) : [];
      const zh = hasChineseText(c.rawText);
      // 只标英文条目：中文条目的 slug 以 _zh 结尾，是「有翻译」的那一侧
      const zhVersionOf = !zh && zhBases.has(slugKey(c.title)) ? "chatgpt-prompts-chinese" : undefined;
      return {
        ...c,
        zh,
        adopted: adopted.has(c.fingerprint) || entry?.action === "approved",
        rejected: entry?.action === "rejected",
        note: entry?.action === "rejected" ? entry.reviewedBy : undefined,
        ...(zhVersionOf ? { zhVersionOf } : {}),
        ...(sc
          ? {
              score: sc.score,
              layer: sc.layer,
              goalGuess: sc.goal,
              reason: sc.reason,
              scoreTags: sc.tags,
            }
          : {}),
        ...(closeTo.length ? { closeTo } : {}),
      };
    });
    // 排序：先按 AI 评分从高到低（没评分的垫底）；同分时中文来源优先，再保持源站顺序
    items.sort((a, b) => {
      const sa = a.score ?? -1;
      const sb = b.score ?? -1;
      if (sb !== sa) return sb - sa;
      return Number(b.zh) - Number(a.zh);
    });

    // 同批候选里的撞脸提示：两两比对，只留 >= 0.55 且不是自己的最近几条。
    // 先筛掉过短正文，避免短模板互相刷高分。
    const pool = items.filter((i) => i.rawText.length >= 60).slice(0, 400);
    const sigs = pool.map((i) => `${i.rawText}\n${i.title}`);
    for (let i = 0; i < pool.length; i++) {
      const near: { title: string; similarity: number }[] = [];
      for (let j = 0; j < pool.length; j++) {
        if (i === j) continue;
        const sim = similarity(sigs[i], sigs[j]);
        if (sim >= 0.55) near.push({ title: pool[j].title, similarity: Math.round(sim * 100) / 100 });
      }
      if (near.length) {
        near.sort((a, b) => b.similarity - a.similarity);
        pool[i].dupInBatch = near.slice(0, 2);
      }
    }

    return {
      date: d,
      label: dateLabel(d),
      missing: raw === null,
      items,
      counts: {
        total: items.length,
        fresh: items.filter((i) => !i.adopted && !i.rejected).length,
        adopted: items.filter((i) => i.adopted).length,
        rejected: items.filter((i) => i.rejected).length,
      },
    };
  });
}

/** 渲染成 TypeScript 源码字面量：统一用 JSON 的双引号，字符串里的反引号不会破坏模板 */
function toSource(card: PromptCard): string {
  const ordered: Record<string, unknown> = {
    id: card.id,
    ...(card.slug ? { slug: card.slug } : {}),
    title: card.title,
    oneLiner: card.oneLiner,
    layer: card.layer,
    goal: card.goal,
    tags: card.tags,
    before: card.before,
    after: card.after,
    variables: card.variables,
    whyItWorks: card.whyItWorks,
    pitfalls: card.pitfalls,
    models: card.models,
    source: card.source,
    publishedAt: card.publishedAt,
    score: card.score,
    ...(card.featured ? { featured: true } : {}),
    reviewStatus: "approved",
    reviewedBy: card.reviewedBy,
    reviewedAt: card.reviewedAt,
    ...(card.needsReview && card.needsReview.length ? { needsReview: card.needsReview } : {}),
    ...(card.provenance ? { provenance: card.provenance } : {}),
  };
  return JSON.stringify(ordered, null, 2)
    .split("\n")
    .map((line, i) => (i === 0 ? line : `    ${line}`))
    .join("\n");
}

export interface ApproveInput {
  fingerprint: string;
  /** 审核人，必填，写进 reviewedBy 留痕 */
  reviewedBy: string;
  /** 人工确认后的字段，缺省用候选原文 */
  title?: string;
  oneLiner?: string;
  layer?: Layer;
  goal?: Goal;
  tags?: string[];
  before?: string;
  after?: string;
  whyItWorks?: string[];
  pitfalls?: string[];
  models?: ModelKey[];
  score?: number;
  /**
   * 这些字段是机器预填、还没经过人工确认的：写进卡片的 needsReview，
   * 页面上会标「待人工确认」。人工在审核页补齐后重新上架即可清掉。
   */
  needsReview?: PromptCard["needsReview"];
}

const GOALS: Goal[] = ["写作文案", "做PPT", "做海报", "数据分析", "办公自动化", "学习顾问", "生活助手"];
const MODELS: ModelKey[] = ["deepseek", "doubao", "gpt", "claude", "kimi", "tongyi"];

function findCandidate(fp: string): Candidate | null {
  for (const d of listCandidateDates()) {
    const hit = readCandidates(d)?.find((c) => c.fingerprint === fp);
    if (hit) return hit;
  }
  return null;
}

function nextId(date: string): string {
  const src = fs.existsSync(PROMPTS_FILE) ? fs.readFileSync(PROMPTS_FILE, "utf8") : "";
  const prefix = `p-${date.replace(/-/g, "")}-`;
  let max = 0;
  for (const m of src.matchAll(new RegExp(`"${prefix}(\\d+)"`, "g"))) {
    max = Math.max(max, Number(m[1]));
  }
  return `${prefix}${String(max + 1).padStart(2, "0")}`;
}

function appendCard(card: PromptCard): void {
  const src = fs.readFileSync(PROMPTS_FILE, "utf8");
  // 注意：文件后面还有 sortedPrompts 等函数，「最后一个 }」不一定是数组收尾，必须找「行首的 ];」
  const anchor = src.search(/^\];/m);
  if (anchor < 0) throw new Error("lib/prompts.ts 里找不到 all 数组的结束标记 `];`");
  const before = src.slice(0, anchor);
  const after = src.slice(anchor);
  fs.writeFileSync(PROMPTS_FILE, `${before.trimEnd()}\n  ${toSource(card)},\n${after}`, "utf8");
}

function writeReviewed(entry: ReviewedEntry): void {
  const current = readReviewed().items.filter((e) => e.fingerprint !== entry.fingerprint);
  current.push(entry);
  fs.mkdirSync(path.dirname(REVIEWED_FILE), { recursive: true });
  fs.writeFileSync(REVIEWED_FILE, `${JSON.stringify({ items: current }, null, 2)}\n`, "utf8");
}

/**
 * 上架一条候选。
 *
 * 硬规则（对应 ℹ️ 收录标准）：
 *   - 必须有一手来源链接：source.url 直接取候选的 repoUrl，不接受空值；
 *   - 必须写清踩坑：pitfalls 至少一条，缺了就拒；
 *   - 必须有审核留痕：reviewedBy 必填，reviewedAt 自动写当前日期；
 *   - 人工没填的字段保持空数组并进 needsReview，页面上标「待人工确认」。
 */
export function approve(input: ApproveInput): { ok: true; card: PromptCard } | { ok: false; error: string } {
  if (!input.reviewedBy?.trim()) return { ok: false, error: "缺少审核人：reviewedBy 必填" };
  const cand = findCandidate(input.fingerprint);
  if (!cand) return { ok: false, error: "找不到这条候选，可能候选文件已更新" };
  if (adoptedFingerprints().has(cand.fingerprint)) return { ok: false, error: "这条已经在库里了" };

  if (!cand.url || !cand.repo) return { ok: false, error: "缺少一手来源链接，不能上架" };
  const before = (input.before ?? "").trim();
  if (!before) return { ok: false, error: "新手原话（before）必填才能上架" };
  const pitfalls = (input.pitfalls ?? []).map((s) => s.trim()).filter(Boolean);
  if (pitfalls.length === 0) return { ok: false, error: "踩坑（pitfalls）至少写一条才能上架" };

  const whyItWorks = (input.whyItWorks ?? []).map((s) => s.trim()).filter(Boolean);
  const needsReview: PromptCard["needsReview"] = [];
  if (whyItWorks.length === 0) needsReview.push("pitfalls");
  // 调用方（自动审核脚本）声明「这几项是机器填的」，一并并进 needsReview 去重
  for (const f of input.needsReview ?? []) if (!needsReview.includes(f)) needsReview.push(f);

  const goal = input.goal && GOALS.includes(input.goal) ? input.goal : "写作文案";
  const models = (input.models ?? []).filter((m) => MODELS.includes(m));

  const today = new Date().toISOString().slice(0, 10);
  const card: PromptCard = {
    id: nextId(today),
    slug: cand.fingerprint,
    title: (input.title || cand.title).trim(),
    oneLiner: (input.oneLiner || cand.title).trim(),
    layer: (input.layer ?? 1) as Layer,
    goal,
    tags: (input.tags ?? []).map((t) => t.trim()).filter(Boolean).slice(0, 4),
    before,
    after: (input.after || cand.rawText).trim(),
    variables: [],
    whyItWorks,
    pitfalls,
    models: models.length ? models : ["deepseek"],
    source: { title: `${cand.sourceName}`, url: cand.repo },
    publishedAt: today,
    score: typeof input.score === "number" ? Math.round(input.score * 10) / 10 : 4.0,
    reviewStatus: "approved",
    reviewedBy: input.reviewedBy.trim(),
    reviewedAt: today,
    ...(needsReview.length ? { needsReview } : {}),
    provenance: {
      repo: cand.repo,
      url: cand.url,
      fetchedAt: cand.fetchedAt,
      rawText: cand.rawText,
    },
  };

  appendCard(card);
  writeReviewed({
    fingerprint: cand.fingerprint,
    slug: cand.slug,
    title: card.title,
    action: "approved",
    reviewedBy: card.reviewedBy!,
    reviewedAt: new Date().toISOString(),
    adoptedId: card.id,
  });
  return { ok: true, card };
}

export function reject(input: { fingerprint: string; reviewedBy: string }): { ok: boolean; error?: string } {
  if (!input.reviewedBy?.trim()) return { ok: false, error: "缺少审核人：reviewedBy 必填" };
  const cand = findCandidate(input.fingerprint);
  if (!cand) return { ok: false, error: "找不到这条候选" };
  if (adoptedFingerprints().has(cand.fingerprint)) return { ok: false, error: "这条已经上架，不能驳回" };
  writeReviewed({
    fingerprint: cand.fingerprint,
    slug: cand.slug,
    title: cand.title,
    action: "rejected",
    reviewedBy: input.reviewedBy.trim(),
    reviewedAt: new Date().toISOString(),
  });
  return { ok: true };
}

/** 供前端判断「这条是不是已经在库里」，包括人工手写但带 provenance 的卡 */
export function isAdopted(rawText: string): boolean {
  return adoptedFingerprints().has(fingerprint(rawText));
}
