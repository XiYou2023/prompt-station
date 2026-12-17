/**
 * 候选数据读取、去重与「写回仓库」的小工具集合。
 *
 * 这里全部是纯函数，方便在审核页的 API 路由里复用，也方便单测：
 *   - 候选文件按日期分片存在 data/candidates/YYYY-MM-DD.json
 *   - 上架动作只追加到 lib/prompts.ts 的 `prompts` 数组里，不改已有卡片
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

/** 一条候选的落盘结构（由 scripts/collect.mjs 写入） */
export interface Candidate {
  sourceKey: string;
  sourceName: string;
  repo: string;
  slug: string;
  title: string;
  url: string;
  rawText: string;
  truncated: boolean;
  fingerprint: string;
  fetchedAt: string;
  license: string;
}

export interface CandidateDay {
  date: string;
  label: string;
  /** 尚未出现在 lib/prompts.ts 里的候选（按指纹判断） */
  items: Candidate[];
  /** 已上架的条数，仅用于展示进度 */
  adoptedCount: number;
  /** 已驳回的条数（存在 data/reviewed.json 里） */
  rejectedCount: number;
  /** 候选文件本身是否缺失（今天还没跑采集） */
  missing: boolean;
}

const ROOT = process.cwd();
export const CANDIDATE_DIR = path.join(ROOT, "data", "candidates");
export const REVIEWED_FILE = path.join(ROOT, "data", "reviewed.json");
export const PROMPTS_FILE = path.join(ROOT, "lib", "prompts.ts");

export function normalize(text: string): string {
  return text.toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, "");
}

/** 与采集器同一套指纹算法：归一化后取 sha1 前 16 位 */
export function fingerprint(text: string): string {
  return crypto.createHash("sha1").update(normalize(text)).digest("hex").slice(0, 16);
}

export function listCandidateDates(): string[] {
  if (!fs.existsSync(CANDIDATE_DIR)) return [];
  return fs
    .readdirSync(CANDIDATE_DIR)
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .map((f) => f.slice(0, 10))
    .sort()
    .reverse();
}

export function readCandidates(date: string): Candidate[] | null {
  const file = path.join(CANDIDATE_DIR, `${date}.json`);
  if (!fs.existsSync(file)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return null;
  }
}

export interface ReviewedEntry {
  fingerprint: string;
  slug: string;
  title: string;
  /** 审核动作 */
  action: "approved" | "rejected" | "superseded";
  /** 审核人，写进卡片 reviewedBy 留痕 */
  reviewedBy: string;
  /** 审核时间 ISO */
  reviewedAt: string;
  /** 上架后卡片的 id，驳回时为空 */
  adoptedId?: string;
  /** action=superseded 时，替换它的新卡 id */
  supersededBy?: string;
}

export function readReviewed(): { items: ReviewedEntry[] } {
  if (!fs.existsSync(REVIEWED_FILE)) return { items: [] };
  let parsed: unknown;
  try {
    parsed = JSON.parse(fs.readFileSync(REVIEWED_FILE, "utf8"));
  } catch (err) {
    // 不能静默当成空文件：后续任何一次写入都会把整份审核历史覆盖掉
    throw new Error(`data/reviewed.json 解析失败，已停止写盘以免覆盖历史：${err instanceof Error ? err.message : String(err)}`);
  }
  if (!parsed || typeof parsed !== "object" || !Array.isArray((parsed as { items?: unknown }).items)) {
    throw new Error("data/reviewed.json 结构损坏：缺少 items 数组，已停止写盘以免覆盖历史");
  }
  return { items: (parsed as { items: ReviewedEntry[] }).items };
}

/**
 * 判断某个指纹是否已经在 lib/prompts.ts 里上架。
 * 直接读源码比对指纹，避免为了判重去 import 一个带副作用的模块；
 * 已上架的卡都带 provenance.rawText，所以指纹是稳定的。
 */
export function adoptedFingerprints(): Set<string> {
  const out = new Set<string>();
  if (!fs.existsSync(PROMPTS_FILE)) return out;
  const src = fs.readFileSync(PROMPTS_FILE, "utf8");
  for (const entry of readReviewed().items) {
    // superseded 也算已处理：旧候选不能因为被替换就重新冒出来供上架
    if (entry.action === "approved" || entry.action === "superseded") out.add(entry.fingerprint);
  }
  // 兼容人工手写的卡：它们没有 reviewed.json 记录，但有 provenance 时也能算出来
  for (const m of src.matchAll(/"rawText":\s*"((?:[^"\\]|\\.)*)"/g)) {
    try {
      out.add(fingerprint(JSON.parse(`"${m[1]}"`) as string));
    } catch {
      /* 源码里的转义不合法就跳过，不影响主流程 */
    }
  }
  return out;
}

export function dateLabel(date: string): string {
  const today = new Date().toISOString().slice(0, 10);
  if (date === today) return "今天";
  const diff = Math.round((Date.parse(today) - Date.parse(date)) / 86400000);
  if (diff === 1) return "昨天";
  return `${date}（${diff} 天前）`;
}
