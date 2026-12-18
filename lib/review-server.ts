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
import { findCloseCards, findPairsAbove } from "./similarity";
import { getPrompt, promptCardsForSimilarity, prompts } from "./prompts";
import { buildVersionIndex, findSuspectedUpdates } from "./version";

const SCORES_DIR = path.join(process.cwd(), "data", "scores");
const REVIEW_LOCK_FILE = path.join(process.cwd(), "data", ".review.lock");
const LOCK_STALE_MS = 30_000;
const LOCK_TIMEOUT_MS = 10_000;

function sleepSync(ms: number): void {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

/**
 * 跨进程写盘锁：审核页 API 与 scripts/auto-approve.mjs 都会读改写 prompts.ts / reviewed.json。
 * 用 O_EXCL 创建锁文件；超过 30s 的旧锁视为进程崩溃遗留并清理；等 10s 仍拿不到就报错。
 */
function withReviewLock<T>(fn: () => T): T {
  fs.mkdirSync(path.dirname(REVIEW_LOCK_FILE), { recursive: true });
  const start = Date.now();
  for (;;) {
    try {
      const fd = fs.openSync(REVIEW_LOCK_FILE, "wx");
      try {
        fs.writeSync(fd, `${process.pid} ${new Date().toISOString()}\n`);
      } finally {
        fs.closeSync(fd);
      }
      break;
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "EEXIST") throw err;
      try {
        const st = fs.statSync(REVIEW_LOCK_FILE);
        if (Date.now() - st.mtimeMs > LOCK_STALE_MS) {
          fs.rmSync(REVIEW_LOCK_FILE, { force: true });
          continue;
        }
      } catch {
        /* 锁刚好被释放：下一轮重试 */
      }
      if (Date.now() - start > LOCK_TIMEOUT_MS) {
        throw new Error("审核写盘锁被占用超过 10 秒，请稍后重试（data/.review.lock）");
      }
      sleepSync(50);
    }
  }
  try {
    return fn();
  } finally {
    try {
      fs.unlinkSync(REVIEW_LOCK_FILE);
    } catch {
      /* 已被清理 */
    }
  }
}

class WriteFailure extends Error {
  rolledBack: boolean;
  constructor(message: string, rolledBack: boolean) {
    super(message);
    this.name = "WriteFailure";
    this.rolledBack = rolledBack;
  }
}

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
  /**
   * 与已入库卡片的近似提示（跨上下文查重，仅供人判断）。
   * reason=anchor/text 时表示这条更像旧卡的新版本（同来源锚点 / 旧卡原文高度近似）。
   */
  closeTo?: { id: string; title: string; similarity: number; reason?: "anchor" | "text" }[];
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
  const versionIndex = buildVersionIndex(prompts);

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
      const closeTo: NonNullable<QueueItem["closeTo"]> = closeTargets.length
        ? findCloseCards(`${c.rawText}\n${c.title}`, closeTargets, 0.45, 2)
        : [];
      // 疑似新版（同来源锚点或旧卡原文高度近似）也并进对比列表，
      // 即使相似度低于 0.45 也能在审核页对比并直接「更新旧卡 / 替换旧卡」。
      for (const s of findSuspectedUpdates(c, versionIndex)) {
        const hit = closeTo.find((x) => x.id === s.id);
        if (hit) hit.reason = s.reason;
        else closeTo.push({ id: s.id, title: s.title, similarity: s.similarity, reason: s.reason });
      }
      if (closeTo.length > 1) closeTo.sort((a, b) => b.similarity - a.similarity);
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
    const pairs = findPairsAbove(sigs, 0.55);
    for (let i = 0; i < pool.length; i++) {
      const near = pairs[i].map((p) => ({ title: pool[p.index].title, similarity: Math.round(p.similarity * 100) / 100 }));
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
    reviewStatus: card.reviewStatus ?? "approved",
    reviewedBy: card.reviewedBy,
    reviewedAt: card.reviewedAt,
    ...(card.version ? { version: card.version } : {}),
    ...(card.updatedAt ? { updatedAt: card.updatedAt } : {}),
    ...(card.changeNote ? { changeNote: card.changeNote } : {}),
    ...(card.supersedes ? { supersedes: card.supersedes } : {}),
    ...(card.supersededBy ? { supersededBy: card.supersededBy } : {}),
    ...(card.supersededAt ? { supersededAt: card.supersededAt } : {}),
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

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === "string");
}

/** 请求体运行时校验：JSON 里字段类型不对时直接返回 400，而不是在写盘中途炸掉。 */
export function parseApproveInput(
  raw: unknown,
): { ok: true; value: ApproveInput } | { ok: false; error: string } {
  if (!isRecord(raw)) return { ok: false, error: "请求体必须是 JSON 对象" };
  if (typeof raw.fingerprint !== "string" || !raw.fingerprint.trim()) return { ok: false, error: "缺少 fingerprint" };
  if (typeof raw.reviewedBy !== "string" || !raw.reviewedBy.trim()) {
    return { ok: false, error: "缺少审核人：reviewedBy 必填" };
  }
  const value: ApproveInput = { fingerprint: raw.fingerprint.trim(), reviewedBy: raw.reviewedBy.trim() };
  if (raw.title !== undefined) {
    if (typeof raw.title !== "string") return { ok: false, error: "title 必须是字符串" };
    value.title = raw.title;
  }
  if (raw.oneLiner !== undefined) {
    if (typeof raw.oneLiner !== "string") return { ok: false, error: "oneLiner 必须是字符串" };
    value.oneLiner = raw.oneLiner;
  }
  if (raw.layer !== undefined) {
    if (typeof raw.layer !== "number" || !Number.isInteger(raw.layer) || raw.layer < 0 || raw.layer > 4) {
      return { ok: false, error: "layer 必须是 0–4 的整数" };
    }
    value.layer = raw.layer as Layer;
  }
  if (raw.goal !== undefined) {
    if (typeof raw.goal !== "string" || !GOALS.includes(raw.goal as Goal)) {
      return { ok: false, error: "goal 不在可选分类里" };
    }
    value.goal = raw.goal as Goal;
  }
  if (raw.tags !== undefined) {
    if (!isStringArray(raw.tags)) return { ok: false, error: "tags 必须是字符串数组" };
    value.tags = raw.tags;
  }
  if (raw.before !== undefined) {
    if (typeof raw.before !== "string") return { ok: false, error: "before 必须是字符串" };
    value.before = raw.before;
  }
  if (raw.after !== undefined) {
    if (typeof raw.after !== "string") return { ok: false, error: "after 必须是字符串" };
    value.after = raw.after;
  }
  if (raw.whyItWorks !== undefined) {
    if (!isStringArray(raw.whyItWorks)) return { ok: false, error: "whyItWorks 必须是字符串数组" };
    value.whyItWorks = raw.whyItWorks;
  }
  if (raw.pitfalls !== undefined) {
    if (!isStringArray(raw.pitfalls)) return { ok: false, error: "pitfalls 必须是字符串数组" };
    value.pitfalls = raw.pitfalls;
  }
  if (raw.models !== undefined) {
    if (!isStringArray(raw.models) || raw.models.some((m) => !MODELS.includes(m as ModelKey))) {
      return { ok: false, error: "models 含不支持的模型标识" };
    }
    value.models = raw.models as ModelKey[];
  }
  if (raw.score !== undefined) {
    if (typeof raw.score !== "number" || !Number.isFinite(raw.score) || raw.score < 0 || raw.score > 5) {
      return { ok: false, error: "score 必须是 0–5 的数字" };
    }
    value.score = raw.score;
  }
  if (raw.needsReview !== undefined) {
    if (
      !Array.isArray(raw.needsReview) ||
      !raw.needsReview.every((x) => x === "before" || x === "pitfalls" || x === "whyItWorks")
    ) {
      return { ok: false, error: "needsReview 只能是 before / pitfalls / whyItWorks 的数组" };
    }
    value.needsReview = raw.needsReview as PromptCard["needsReview"];
  }
  return { ok: true, value };
}

export function parseRejectInput(
  raw: unknown,
): { ok: true; value: { fingerprint: string; reviewedBy: string } } | { ok: false; error: string } {
  if (!isRecord(raw)) return { ok: false, error: "请求体必须是 JSON 对象" };
  if (typeof raw.fingerprint !== "string" || !raw.fingerprint.trim()) return { ok: false, error: "缺少 fingerprint" };
  if (typeof raw.reviewedBy !== "string" || !raw.reviewedBy.trim()) {
    return { ok: false, error: "缺少审核人：reviewedBy 必填" };
  }
  return { ok: true, value: { fingerprint: raw.fingerprint.trim(), reviewedBy: raw.reviewedBy.trim() } };
}

export function findCandidate(fp: string): Candidate | null {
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

function appendCardSource(src: string, card: PromptCard): string {
  // 注意：文件后面还有 sortedPrompts 等函数，「最后一个 }」不一定是数组收尾，必须找「行首的 ];」
  const anchor = src.search(/^\];/m);
  if (anchor < 0) throw new Error("lib/prompts.ts 里找不到 all 数组的结束标记 `];`");
  const before = src.slice(0, anchor);
  const after = src.slice(anchor);
  return `${before.trimEnd()}\n  ${toSource(card)},\n${after}`;
}

function writeReviewed(entry: ReviewedEntry): void {
  const current = readReviewed().items.filter((e) => e.fingerprint !== entry.fingerprint);
  current.push(entry);
  writeFilesWithBackup([
    { file: REVIEWED_FILE, content: `${JSON.stringify({ items: current }, null, 2)}\n` },
  ]);
}

const HISTORY_DIR = path.join(process.cwd(), "data", "card-history");

interface CardSourceRange {
  start: number;
  end: number;
  id?: string;
}

/**
 * 扫描 lib/prompts.ts 里 all 数组的每个顶层对象区间。
 * 字符串 / 模板字面量 / 注释里的括号不计，字符串按转义处理（模板里的 ${} 也整体视为字符串）。
 * 手写卡大量用模板字面量装提示词，所以不能用简单的 load 后 diff，必须精确到字符区间。
 */
function scanCardRanges(src: string): CardSourceRange[] {
  const m = /const\s+all\s*:\s*PromptCard\[\]\s*=\s*\[/.exec(src);
  if (!m) throw new Error("lib/prompts.ts 里找不到 all 数组");
  const arrStart = m.index + m[0].length - 1;
  const out: CardSourceRange[] = [];
  let i = arrStart + 1;
  let depth = 0;
  let objStart = -1;
  let quote: string | null = null;
  let esc = false;
  let lineComment = false;
  let blockComment = false;
  while (i < src.length) {
    const ch = src[i];
    if (lineComment) {
      if (ch === "\n") lineComment = false;
      i++;
      continue;
    }
    if (blockComment) {
      if (ch === "*" && src[i + 1] === "/") {
        blockComment = false;
        i += 2;
      } else i++;
      continue;
    }
    if (quote) {
      if (esc) {
        esc = false;
        i++;
        continue;
      }
      if (ch === "\\") {
        esc = true;
        i++;
        continue;
      }
      if (ch === quote) quote = null;
      i++;
      continue;
    }
    if (ch === "/" && src[i + 1] === "/") {
      lineComment = true;
      i += 2;
      continue;
    }
    if (ch === "/" && src[i + 1] === "*") {
      blockComment = true;
      i += 2;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
      i++;
      continue;
    }
    if (ch === "{") {
      if (depth === 0) objStart = i;
      depth++;
      i++;
      continue;
    }
    if (ch === "}") {
      depth--;
      if (depth === 0 && objStart >= 0) {
        const text = src.slice(objStart, i + 1);
        const idm = /(?:^|[\s,{])["']?id["']?\s*:\s*["']([^"']+)["']/.exec(text);
        out.push({ start: objStart, end: i + 1, id: idm?.[1] });
        objStart = -1;
      }
      i++;
      continue;
    }
    if (ch === "]" && depth === 0) break;
    i++;
  }
  return out;
}

function replaceCardSource(src: string, card: PromptCard): string {
  const range = scanCardRanges(src).find((r) => r.id === card.id);
  if (!range) throw new Error(`lib/prompts.ts 里找不到卡片 ${card.id}`);
  return src.slice(0, range.start) + toSource(card) + src.slice(range.end);
}

interface PlannedWrite {
  file: string;
  content: string;
}

/**
 * 多文件写入：先按内容给每个已存在的文件做带时间戳的 .bak，再逐个写入并回读校验；
 * 中途任何一步失败，把已写文件恢复成旧内容（新文件删掉），避免 prompts.ts 与 reviewed.json 半写。
 */
function writeFilesWithBackup(writes: PlannedWrite[]): string[] {
  const stamp = `${new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14)}-${Math.random().toString(36).slice(2, 6)}`;
  const originals = writes.map((w) => {
    const existed = fs.existsSync(w.file);
    return { ...w, existed, old: existed ? fs.readFileSync(w.file, "utf8") : null };
  });
  const backups: string[] = [];
  for (const w of originals) {
    if (!w.existed) continue;
    const bak = `${w.file}.${stamp}.bak`;
    fs.writeFileSync(bak, w.old!, "utf8");
    backups.push(bak);
  }
  try {
    for (const w of originals) {
      fs.mkdirSync(path.dirname(w.file), { recursive: true });
      fs.writeFileSync(w.file, w.content, "utf8");
      if (fs.readFileSync(w.file, "utf8") !== w.content) throw new Error(`写入校验失败：${w.file}`);
    }
  } catch (err) {
    const rollbackFailures: string[] = [];
    for (const w of originals) {
      try {
        if (w.existed && w.old !== null) fs.writeFileSync(w.file, w.old, "utf8");
        else if (fs.existsSync(w.file)) fs.unlinkSync(w.file);
      } catch (rbErr) {
        rollbackFailures.push(`${w.file}：${rbErr instanceof Error ? rbErr.message : String(rbErr)}`);
      }
    }
    const msg = err instanceof Error ? err.message : String(err);
    if (rollbackFailures.length > 0) {
      throw new WriteFailure(
        `写入失败，且回滚不完整：${msg}；回滚失败：${rollbackFailures.join("；")}；备份保留在：${backups.join("、")}`,
        false,
      );
    }
    throw new WriteFailure(`写入失败，已回滚原文件：${msg}`, true);
  }
  return backups;
}

interface HistoryEntry {
  archivedAt: string;
  archivedBy: string;
  reason: "update" | "replace";
  card: PromptCard;
}

function historyFile(id: string): string {
  return path.join(HISTORY_DIR, `${id}.json`);
}

function readHistory(id: string): HistoryEntry[] {
  const file = historyFile(id);
  if (!fs.existsSync(file)) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (err) {
    throw new Error(`版本历史文件 ${file} 解析失败，已停止操作以免覆盖历史：${err instanceof Error ? err.message : String(err)}`);
  }
  if (Array.isArray(parsed)) return parsed as HistoryEntry[];
  if (parsed && typeof parsed === "object" && Array.isArray((parsed as { history?: unknown }).history)) {
    return (parsed as { history: HistoryEntry[] }).history;
  }
  throw new Error(`版本历史文件 ${file} 结构损坏，已停止操作以免覆盖历史`);
}

interface PreparedFields {
  title: string;
  oneLiner: string;
  layer: Layer;
  goal: Goal;
  tags: string[];
  before: string;
  after: string;
  whyItWorks: string[];
  pitfalls: string[];
  models: ModelKey[];
  source: PromptCard["source"];
  score: number;
  needsReview: NonNullable<PromptCard["needsReview"]>;
}

/** 上架 / 更新 / 替换共用的字段校验与归一化 */
function prepareFields(
  cand: Candidate,
  input: ApproveInput,
): { ok: true; fields: PreparedFields } | { ok: false; error: string } {
  if (!cand.url || !cand.repo) return { ok: false, error: "缺少一手来源链接，不能上架" };
  if (cand.truncated) {
    return { ok: false, error: "原文在采集时被截断（超过 4000 字上限），不能上架；请等重新采集完整原文后再处理" };
  }
  const before = typeof input.before === "string" ? input.before.trim() : "";
  if (!before) return { ok: false, error: "新手原话（before）必填才能上架" };
  const pitfalls = (Array.isArray(input.pitfalls) ? input.pitfalls : [])
    .filter((s): s is string => typeof s === "string")
    .map((s) => s.trim())
    .filter(Boolean);
  if (pitfalls.length === 0) return { ok: false, error: "踩坑（pitfalls）至少写一条才能上架" };

  const whyItWorks = (Array.isArray(input.whyItWorks) ? input.whyItWorks : [])
    .filter((s): s is string => typeof s === "string")
    .map((s) => s.trim())
    .filter(Boolean);
  const needsReview: NonNullable<PromptCard["needsReview"]> = [];
  if (whyItWorks.length === 0) needsReview.push("whyItWorks");
  // 调用方（自动审核脚本）声明「这几项是机器填的」，一并并进 needsReview 去重
  const declaredNeeds = Array.isArray(input.needsReview) ? input.needsReview : [];
  for (const f of declaredNeeds) {
    if ((f === "before" || f === "pitfalls" || f === "whyItWorks") && !needsReview.includes(f)) needsReview.push(f);
  }

  const goal = input.goal && GOALS.includes(input.goal) ? input.goal : "写作文案";
  const models = (Array.isArray(input.models) ? input.models : []).filter((m): m is ModelKey =>
    MODELS.includes(m as ModelKey),
  );
  const layer: Layer =
    typeof input.layer === "number" && Number.isInteger(input.layer) && input.layer >= 0 && input.layer <= 4
      ? (input.layer as Layer)
      : 1;
  const score =
    typeof input.score === "number" && Number.isFinite(input.score)
      ? Math.round(Math.min(5, Math.max(0, input.score)) * 10) / 10
      : 4.0;
  const title = typeof input.title === "string" && input.title.trim() ? input.title.trim() : cand.title;
  const oneLiner =
    typeof input.oneLiner === "string" && input.oneLiner.trim() ? input.oneLiner.trim() : cand.title;
  const after = typeof input.after === "string" && input.after.trim() ? input.after.trim() : cand.rawText;
  const tags = (Array.isArray(input.tags) ? input.tags : [])
    .filter((t): t is string => typeof t === "string")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 4);

  return {
    ok: true,
    fields: {
      title,
      oneLiner,
      layer,
      goal,
      tags,
      before,
      after,
      whyItWorks,
      pitfalls,
      models,
      source: { title: `${cand.sourceName}`, url: cand.repo },
      score,
      needsReview,
    },
  };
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
  try {
    return withReviewLock(() => {
      if (!input.reviewedBy?.trim()) return { ok: false, error: "缺少审核人：reviewedBy 必填" };
      const cand = findCandidate(input.fingerprint);
      if (!cand) return { ok: false, error: "找不到这条候选，可能候选文件已更新" };
      if (adoptedFingerprints().has(cand.fingerprint)) return { ok: false, error: "这条已经在库里了" };

      const prepared = prepareFields(cand, input);
      if (!prepared.ok) return { ok: false, error: prepared.error };
      const f = prepared.fields;

      const today = new Date().toISOString().slice(0, 10);
      const card: PromptCard = {
        id: nextId(today),
        slug: cand.fingerprint,
        title: f.title,
        oneLiner: f.oneLiner,
        layer: f.layer,
        goal: f.goal,
        tags: f.tags,
        before: f.before,
        after: f.after,
        variables: [],
        whyItWorks: f.whyItWorks,
        pitfalls: f.pitfalls,
        models: f.models.length ? f.models : ["deepseek"],
        source: f.source,
        publishedAt: today,
        score: f.score,
        reviewStatus: "approved",
        reviewedBy: input.reviewedBy.trim(),
        reviewedAt: today,
        ...(f.needsReview.length ? { needsReview: f.needsReview } : {}),
        provenance: {
          repo: cand.repo,
          url: cand.url,
          fetchedAt: cand.fetchedAt,
          rawText: cand.rawText,
        },
      };

      try {
        const src = fs.readFileSync(PROMPTS_FILE, "utf8");
        const beforeCount = scanCardRanges(src).filter((r) => r.id).length;
        const nextSrc = appendCardSource(src, card);
        const ranges = scanCardRanges(nextSrc).filter((r) => r.id);
        if (ranges.length !== beforeCount + 1) throw new Error("源码卡片数量校验失败");
        if (ranges.filter((r) => r.id === card.id).length !== 1) throw new Error(`新卡 ${card.id} 在源码里不唯一`);
        const nextReviewed = readReviewed().items.filter((e) => e.fingerprint !== cand.fingerprint);
        nextReviewed.push({
          fingerprint: cand.fingerprint,
          slug: cand.slug,
          title: card.title,
          action: "approved",
          reviewedBy: card.reviewedBy!,
          reviewedAt: new Date().toISOString(),
          adoptedId: card.id,
        });
        writeFilesWithBackup([
          { file: PROMPTS_FILE, content: nextSrc },
          { file: REVIEWED_FILE, content: `${JSON.stringify({ items: nextReviewed }, null, 2)}\n` },
        ]);
        return { ok: true as const, card };
      } catch (err) {
        return { ok: false as const, error: err instanceof Error ? err.message : String(err) };
      }
    });
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export interface UpgradeInput extends ApproveInput {
  oldId: string;
  action: "update" | "replace";
  changeNote?: string;
}

export function parseUpgradeInput(
  raw: unknown,
): { ok: true; value: UpgradeInput } | { ok: false; error: string } {
  const base = parseApproveInput(raw);
  if (!base.ok) return base;
  if (!isRecord(raw)) return { ok: false, error: "请求体必须是 JSON 对象" };
  const oldId = typeof raw.oldId === "string" ? raw.oldId.trim() : "";
  if (!oldId) return { ok: false, error: "缺少 oldId：要更新/替换哪张旧卡？" };
  if (raw.action !== "update" && raw.action !== "replace") {
    return { ok: false, error: "action 只能是 update 或 replace" };
  }
  if (raw.changeNote !== undefined && typeof raw.changeNote !== "string") {
    return { ok: false, error: "changeNote 必须是字符串" };
  }
  return {
    ok: true,
    value: {
      ...base.value,
      oldId,
      action: raw.action,
      ...(raw.changeNote !== undefined ? { changeNote: raw.changeNote } : {}),
    },
  };
}

export interface UpgradeOk {
  ok: true;
  card: PromptCard;
  oldId: string;
  backupFiles: string[];
}

/**
 * 把候选应用到已有卡片：
 *  - update：原地更新旧卡，id / slug / 详情链接不变，version+1；
 *  - replace：新卡上架，旧卡标 superseded 并指向新卡，旧详情页重定向。
 * 两个文件（prompts.ts + reviewed.json）和版本历史一起备份、写入、失败回滚。
 */
export function upgrade(input: UpgradeInput): UpgradeOk | { ok: false; error: string } {
  try {
    return withReviewLock(() => upgradeLocked(input));
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

function upgradeLocked(input: UpgradeInput): UpgradeOk | { ok: false; error: string } {
  if (input.action !== "update" && input.action !== "replace") return { ok: false, error: "action 只能是 update 或 replace" };
  if (!input.reviewedBy?.trim()) return { ok: false, error: "缺少审核人：reviewedBy 必填" };
  const oldId = (input.oldId ?? "").trim();
  if (!oldId) return { ok: false, error: "缺少 oldId：要更新/替换哪张旧卡？" };
  const oldCard = getPrompt(oldId);
  if (!oldCard) return { ok: false, error: `找不到旧卡 ${oldId}` };
  if ((oldCard.reviewStatus ?? "approved") !== "approved") {
    return { ok: false, error: `旧卡 ${oldId} 当前不是上架状态，不能再更新/替换` };
  }

  const cand = findCandidate(input.fingerprint);
  if (!cand) return { ok: false, error: "找不到这条候选，可能候选文件已更新" };
  if (adoptedFingerprints().has(cand.fingerprint)) return { ok: false, error: "这条已经在库里了" };

  const prepared = prepareFields(cand, input);
  if (!prepared.ok) return { ok: false, error: prepared.error };
  const f = prepared.fields;
  const today = new Date().toISOString().slice(0, 10);
  const iso = new Date().toISOString();
  const reviewer = input.reviewedBy.trim();
  const note = (input.changeNote ?? "").trim();
  const src = fs.readFileSync(PROMPTS_FILE, "utf8");
  const beforeCount = scanCardRanges(src).filter((r) => r.id).length;
  const provenance = { repo: cand.repo, url: cand.url, fetchedAt: cand.fetchedAt, rawText: cand.rawText };

  try {
    if (input.action === "update") {
      const card: PromptCard = {
        ...oldCard,
        id: oldCard.id,
        slug: oldCard.slug ?? cand.fingerprint,
        title: f.title,
        oneLiner: f.oneLiner,
        layer: f.layer,
        goal: f.goal,
        tags: f.tags,
        before: f.before,
        after: f.after,
        variables: (oldCard.variables ?? []).filter((v) => f.after.includes(`{{${v.name}}}`)),
        whyItWorks: f.whyItWorks,
        pitfalls: f.pitfalls,
        models: input.models && input.models.length ? f.models : oldCard.models.length ? oldCard.models : f.models,
        source: f.source,
        publishedAt: oldCard.publishedAt,
        score: f.score,
        reviewStatus: "approved",
        reviewedBy: reviewer,
        reviewedAt: today,
        version: (oldCard.version ?? 1) + 1,
        updatedAt: today,
        provenance,
      };
      delete card.changeNote;
      if (note) card.changeNote = note;
      if (f.needsReview.length) card.needsReview = f.needsReview;
      else delete card.needsReview;

      const nextSrc = replaceCardSource(src, card);
      const ranges = scanCardRanges(nextSrc).filter((r) => r.id);
      if (ranges.length !== beforeCount) throw new Error("源码卡片数量校验失败");
      if (ranges.filter((r) => r.id === card.id).length !== 1) throw new Error(`源码里 ${card.id} 不唯一`);

      const history = readHistory(oldCard.id);
      history.push({ archivedAt: iso, archivedBy: reviewer, reason: "update", card: oldCard });
      const nextReviewed = readReviewed()
        .items.filter((e) => e.fingerprint !== cand.fingerprint)
        .map((e) =>
          e.action === "approved" && e.adoptedId === oldCard.id
            ? { ...e, action: "superseded" as const, supersededBy: oldCard.id, reviewedAt: iso }
            : e,
        );
      nextReviewed.push({
        fingerprint: cand.fingerprint,
        slug: cand.slug,
        title: card.title,
        action: "approved",
        reviewedBy: reviewer,
        reviewedAt: iso,
        adoptedId: card.id,
      });
      // 人工手写卡没有 reviewed 记录，或上一版指纹没有留痕时，补一条 superseded 记录，
      // 否则旧候选会因为「不再在库里」而重新变成待审。
      const oldFp = oldCard.provenance?.rawText ? fingerprint(oldCard.provenance.rawText) : null;
      if (oldFp && oldFp !== cand.fingerprint && !nextReviewed.some((e) => e.fingerprint === oldFp)) {
        nextReviewed.push({
          fingerprint: oldFp,
          slug: oldCard.slug ?? oldFp,
          title: oldCard.title,
          action: "superseded",
          reviewedBy: reviewer,
          reviewedAt: iso,
          adoptedId: oldCard.id,
          supersededBy: oldCard.id,
        });
      }

      const backupFiles = writeFilesWithBackup([
        { file: historyFile(oldCard.id), content: `${JSON.stringify({ id: oldCard.id, history }, null, 2)}\n` },
        { file: PROMPTS_FILE, content: nextSrc },
        { file: REVIEWED_FILE, content: `${JSON.stringify({ items: nextReviewed }, null, 2)}\n` },
      ]);
      return { ok: true, card, oldId: oldCard.id, backupFiles };
    }

    const newId = nextId(today);
    if (newId === oldCard.id) throw new Error("新卡 id 与旧卡冲突");
    const newCard: PromptCard = {
      id: newId,
      slug: cand.fingerprint,
      title: f.title,
      oneLiner: f.oneLiner,
      layer: f.layer,
      goal: f.goal,
      tags: f.tags,
      before: f.before,
      after: f.after,
      variables: [],
      whyItWorks: f.whyItWorks,
      pitfalls: f.pitfalls,
      models: f.models.length ? f.models : ["deepseek"],
      source: f.source,
      publishedAt: today,
      score: f.score,
      reviewStatus: "approved",
      reviewedBy: reviewer,
      reviewedAt: today,
      version: 1,
      supersedes: oldCard.id,
      ...(note ? { changeNote: note } : {}),
      ...(f.needsReview.length ? { needsReview: f.needsReview } : {}),
      provenance,
    };
    const oldUpdated: PromptCard = {
      ...oldCard,
      reviewStatus: "superseded",
      supersededBy: newId,
      supersededAt: today,
      updatedAt: today,
      changeNote: note || `由 ${newId} 替换`,
    };
    let nextSrc = replaceCardSource(src, oldUpdated);
    nextSrc = appendCardSource(nextSrc, newCard);
    const ranges = scanCardRanges(nextSrc).filter((r) => r.id);
    if (ranges.length !== beforeCount + 1) throw new Error("源码卡片数量校验失败");
    if (ranges.filter((r) => r.id === newId).length !== 1) throw new Error(`新卡 ${newId} 在源码里不唯一`);

    const nextReviewed = readReviewed()
      .items.filter((e) => e.fingerprint !== cand.fingerprint)
      .map((e) =>
        e.action === "approved" && e.adoptedId === oldCard.id
          ? { ...e, action: "superseded" as const, supersededBy: newId, reviewedAt: iso }
          : e,
      );
    nextReviewed.push({
      fingerprint: cand.fingerprint,
      slug: cand.slug,
      title: newCard.title,
      action: "approved",
      reviewedBy: reviewer,
      reviewedAt: iso,
      adoptedId: newId,
    });

    const history = readHistory(oldCard.id);
    history.push({ archivedAt: iso, archivedBy: reviewer, reason: "replace", card: oldCard });

    const backupFiles = writeFilesWithBackup([
      { file: historyFile(oldCard.id), content: `${JSON.stringify({ id: oldCard.id, history }, null, 2)}\n` },
      { file: PROMPTS_FILE, content: nextSrc },
      { file: REVIEWED_FILE, content: `${JSON.stringify({ items: nextReviewed }, null, 2)}\n` },
    ]);
    return { ok: true, card: newCard, oldId: oldCard.id, backupFiles };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (err instanceof WriteFailure) return { ok: false, error: msg };
    return { ok: false, error: `更新失败：${msg}` };
  }
}

export function reject(input: { fingerprint: string; reviewedBy: string }): { ok: boolean; error?: string } {
  try {
    return withReviewLock(() => {
      if (!input.reviewedBy?.trim()) return { ok: false, error: "缺少审核人：reviewedBy 必填" };
      const cand = findCandidate(input.fingerprint);
      if (!cand) return { ok: false, error: "找不到这条候选" };
      if (adoptedFingerprints().has(cand.fingerprint)) return { ok: false, error: "这条已经上架，不能驳回" };
      try {
        writeReviewed({
          fingerprint: cand.fingerprint,
          slug: cand.slug,
          title: cand.title,
          action: "rejected",
          reviewedBy: input.reviewedBy.trim(),
          reviewedAt: new Date().toISOString(),
        });
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : String(err) };
      }
    });
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export interface ConfirmInput {
  /** 要复核的卡片 id（lib/prompts.ts 里的 id） */
  id: string;
  reviewedBy: string;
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
}

/** 人工复核已上架卡片（needsReview）时的请求体校验 */
export function parseConfirmInput(raw: unknown): { ok: true; value: ConfirmInput } | { ok: false; error: string } {
  if (!isRecord(raw)) return { ok: false, error: "请求体必须是 JSON 对象" };
  if (typeof raw.id !== "string" || !raw.id.trim()) return { ok: false, error: "缺少 id：要复核哪张卡？" };
  const base = parseApproveInput({ ...raw, fingerprint: raw.id });
  if (!base.ok) return base;
  const v = base.value;
  const value: ConfirmInput = { id: v.fingerprint, reviewedBy: v.reviewedBy };
  if (v.title !== undefined) value.title = v.title;
  if (v.oneLiner !== undefined) value.oneLiner = v.oneLiner;
  if (v.layer !== undefined) value.layer = v.layer;
  if (v.goal !== undefined) value.goal = v.goal;
  if (v.tags !== undefined) value.tags = v.tags;
  if (v.before !== undefined) value.before = v.before;
  if (v.after !== undefined) value.after = v.after;
  if (v.whyItWorks !== undefined) value.whyItWorks = v.whyItWorks;
  if (v.pitfalls !== undefined) value.pitfalls = v.pitfalls;
  if (v.models !== undefined) value.models = v.models;
  if (v.score !== undefined) value.score = v.score;
  return { ok: true, value };
}

/** 人工复核自动上架的卡片：原地更新内容、写回人工审稿人并清掉 needsReview 标记 */
export function confirmCard(
  input: ConfirmInput,
): { ok: true; card: PromptCard; backupFiles: string[] } | { ok: false; error: string } {
  try {
    return withReviewLock(() => {
      if (!input.reviewedBy?.trim()) return { ok: false, error: "缺少审核人：reviewedBy 必填" };
      const oldCard = getPrompt(input.id.trim());
      if (!oldCard) return { ok: false, error: `找不到卡片 ${input.id}` };
      if ((oldCard.reviewStatus ?? "approved") !== "approved") {
        return { ok: false, error: `卡片 ${oldCard.id} 当前不是上架状态，不能复核确认` };
      }
      if (!oldCard.needsReview?.length) {
        return { ok: false, error: `卡片 ${oldCard.id} 没有待人工确认的字段` };
      }

      const before = typeof input.before === "string" && input.before.trim() ? input.before.trim() : oldCard.before.trim();
      if (!before) return { ok: false, error: "新手原话（before）必填才能确认" };
      const pitfalls = Array.isArray(input.pitfalls)
        ? input.pitfalls.map((s) => s.trim()).filter(Boolean)
        : oldCard.pitfalls;
      if (pitfalls.length === 0) return { ok: false, error: "踩坑（pitfalls）至少写一条才能确认" };
      const title = typeof input.title === "string" && input.title.trim() ? input.title.trim() : oldCard.title;
      const oneLiner = typeof input.oneLiner === "string" && input.oneLiner.trim() ? input.oneLiner.trim() : oldCard.oneLiner;
      const after = typeof input.after === "string" && input.after.trim() ? input.after.trim() : oldCard.after;
      const layer = typeof input.layer === "number" ? input.layer : oldCard.layer;
      const goal = input.goal && GOALS.includes(input.goal) ? input.goal : oldCard.goal;
      const tags = Array.isArray(input.tags)
        ? input.tags.map((t) => t.trim()).filter(Boolean).slice(0, 4)
        : oldCard.tags;
      const whyItWorks = Array.isArray(input.whyItWorks)
        ? input.whyItWorks.map((s) => s.trim()).filter(Boolean)
        : oldCard.whyItWorks;
      const models = Array.isArray(input.models) && input.models.length
        ? input.models.filter((m) => MODELS.includes(m))
        : oldCard.models;
      const score = typeof input.score === "number" && Number.isFinite(input.score)
        ? Math.round(Math.min(5, Math.max(0, input.score)) * 10) / 10
        : oldCard.score;
      const today = new Date().toISOString().slice(0, 10);
      const reviewer = input.reviewedBy.trim();
      const card: PromptCard = {
        ...oldCard,
        title,
        oneLiner,
        layer,
        goal,
        tags,
        before,
        after,
        whyItWorks,
        pitfalls,
        models: models.length ? models : oldCard.models.length ? oldCard.models : ["deepseek"],
        score,
        reviewStatus: "approved",
        reviewedBy: reviewer,
        reviewedAt: today,
      };
      delete card.needsReview;

      const src = fs.readFileSync(PROMPTS_FILE, "utf8");
      const beforeCount = scanCardRanges(src).filter((r) => r.id).length;
      const nextSrc = replaceCardSource(src, card);
      const ranges = scanCardRanges(nextSrc).filter((r) => r.id);
      if (ranges.length !== beforeCount) throw new Error("源码卡片数量校验失败");
      if (ranges.filter((r) => r.id === card.id).length !== 1) throw new Error(`源码里 ${card.id} 不唯一`);
      const backupFiles = writeFilesWithBackup([{ file: PROMPTS_FILE, content: nextSrc }]);
      return { ok: true as const, card, backupFiles };
    });
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

/** 供前端判断「这条是不是已经在库里」，包括人工手写但带 provenance 的卡 */
export function isAdopted(rawText: string): boolean {
  return adoptedFingerprints().has(fingerprint(rawText));
}
