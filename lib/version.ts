/**
 * 疑似新版识别。
 *
 * 候选和库里已上架旧卡同仓库、且满足下面任一条件时，判为「疑似新版」：
 *   1. URL 锚点相同（prompts.chat 每条提示词的锚点就是它的来源标题）；
 *   2. 候选原文与旧卡 provenance.rawText 的字符二元组 Jaccard 相似度 >= 0.75。
 *
 * 只用于「提醒人」和「阻止自动上架」，不自动改卡、不自动删候选。
 */
import type { PromptCard } from "./types";
import { bigramSignature, jaccard } from "./similarity";

export const VERSION_TEXT_SIMILARITY = 0.75;

export type UpdateReason = "anchor" | "text";

export interface SuspectedUpdate {
  id: string;
  title: string;
  similarity: number;
  reason: UpdateReason;
}

export interface VersionCard {
  id: string;
  title: string;
  repo: string;
  anchor: string;
  sig: Set<string>;
}

function normalizeRepo(url: string): string {
  return String(url ?? "")
    .trim()
    .replace(/\/+$/, "")
    .replace(/\.git$/i, "")
    .toLowerCase();
}

function urlAnchor(url: string): string {
  const s = String(url ?? "");
  const i = s.indexOf("#");
  if (i < 0) return "";
  const frag = s.slice(i + 1).split("?")[0];
  let decoded = frag;
  try {
    decoded = decodeURIComponent(frag);
  } catch {
    // 非法转义时保留原样
  }
  return decoded.trim().toLowerCase().replace(/[-_\s]+/g, " ");
}

/** 预先算好每张已上架卡片的仓库、锚点和原文签名，buildQueue / auto-approve 各建一次复用 */
export function buildVersionIndex(cards: PromptCard[]): VersionCard[] {
  const out: VersionCard[] = [];
  for (const card of cards) {
    const entry = versionCardOf(card);
    if (entry) out.push(entry);
  }
  return out;
}

/** 单张卡的版本索引项；没有 provenance 的卡不参与疑似新版比对 */
export function versionCardOf(card: PromptCard): VersionCard | null {
  if (!card.provenance) return null;
  return {
    id: card.id,
    title: card.title,
    repo: normalizeRepo(card.provenance.repo),
    anchor: urlAnchor(card.provenance.url),
    sig: bigramSignature(card.provenance.rawText),
  };
}

export function findSuspectedUpdates(
  cand: { repo: string; url: string; rawText: string },
  index: VersionCard[],
): SuspectedUpdate[] {
  if (!index.length) return [];
  const repo = normalizeRepo(cand.repo);
  const anchor = urlAnchor(cand.url);
  const sig = bigramSignature(cand.rawText);
  const out: SuspectedUpdate[] = [];
  for (const card of index) {
    if (card.repo !== repo) continue;
    const sim = jaccard(sig, card.sig);
    let reason: UpdateReason | undefined;
    if (anchor && card.anchor && anchor === card.anchor) reason = "anchor";
    else if (sim >= VERSION_TEXT_SIMILARITY) reason = "text";
    if (!reason) continue;
    out.push({ id: card.id, title: card.title, similarity: Math.round(sim * 100) / 100, reason });
  }
  return out.sort((a, b) => b.similarity - a.similarity).slice(0, 3);
}
