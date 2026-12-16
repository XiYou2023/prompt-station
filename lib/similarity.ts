/**
 * 跨上下文查重（语义近似，不只看指纹）。
 *
 * 为什么需要：采集器的指纹是「归一化后完全相等」才算重复，
 * 换几个词、换了语序的同一类提示词（比如两个仓库各有一条「英文学术翻译」）指纹不同，
 * 人审的时候会重复看、上架后又显得重复。这里用字符二元组 Jaccard 做一版**零依赖**的近似查重，
 * 只给审核页当提示（closeTo = 已入库的近亲），不自动删、不自动拒。
 */
export interface SimilarCard {
  id: string;
  title: string;
  after?: string;
}

export interface CloseCard {
  id: string;
  title: string;
  similarity: number;
}

function normalizeForSim(text: unknown): string {
  return String(text ?? "")
    .toLowerCase()
    .replace(/[\s\p{P}\p{S}]+/gu, "");
}

function bigrams(text: unknown): Set<string> {
  const s = normalizeForSim(text);
  const set = new Set<string>();
  for (let i = 0; i < s.length - 1; i++) set.add(s.slice(i, i + 2));
  return set;
}

export function similarity(a: unknown, b: unknown): number {
  const A = bigrams(a);
  const B = bigrams(b);
  if (A.size === 0 || B.size === 0) return 0;
  let inter = 0;
  for (const g of A) if (B.has(g)) inter++;
  return inter / (A.size + B.size - inter);
}

/**
 * 找一条文本在「已入库卡片」里的近亲。
 * 返回按相似度倒序的前 top 个，只保留 >= threshold 的。
 */
export function findCloseCards(text: unknown, cards: SimilarCard[], threshold = 0.5, top = 3): CloseCard[] {
  const out: CloseCard[] = [];
  for (const c of cards) {
    const sim = similarity(text, `${c.after ?? ""}\n${c.title ?? ""}`);
    if (sim >= threshold) {
      out.push({ id: c.id, title: c.title, similarity: Math.round(sim * 100) / 100 });
    }
  }
  return out.sort((a, b) => b.similarity - a.similarity).slice(0, top);
}
