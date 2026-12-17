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

/** 文本的字符二元组集合；与多个对象比对时先算一次可复用。 */
export function bigramSignature(text: unknown): Set<string> {
  return bigrams(text);
}

export function jaccard(A: ReadonlySet<string>, B: ReadonlySet<string>): number {
  if (A.size === 0 || B.size === 0) return 0;
  let inter = 0;
  const [small, large] = A.size <= B.size ? [A, B] : [B, A];
  for (const g of small) if (large.has(g)) inter++;
  return inter / (A.size + B.size - inter);
}

export function similarity(a: unknown, b: unknown): number {
  return jaccard(bigrams(a), bigrams(b));
}

/**
 * 同批两两查重：返回每个下标 i 的近亲列表（原始相似度，未四舍五入），只含 >= threshold 的 j，按 j 升序。
 * 先用倒排索引只数共同二元组，避免 O(n²) 反复构建集合；结果与逐对调用 similarity 一致。
 */
export function findPairsAbove(texts: unknown[], threshold: number): { index: number; similarity: number }[][] {
  const sigs = texts.map((t) => bigrams(t));
  const postings = new Map<string, number[]>();
  for (let j = 0; j < sigs.length; j++) {
    for (const g of sigs[j]) {
      let list = postings.get(g);
      if (!list) {
        list = [];
        postings.set(g, list);
      }
      list.push(j);
    }
  }
  return sigs.map((A, i) => {
    const out: { index: number; similarity: number }[] = [];
    if (A.size === 0) return out;
    const counts = new Map<number, number>();
    for (const g of A) {
      const list = postings.get(g);
      if (!list) continue;
      for (const j of list) {
        if (j !== i) counts.set(j, (counts.get(j) ?? 0) + 1);
      }
    }
    for (const [j, inter] of counts) {
      const B = sigs[j];
      if (B.size === 0) continue;
      const sim = inter / (A.size + B.size - inter);
      if (sim >= threshold) out.push({ index: j, similarity: sim });
    }
    out.sort((a, b) => a.index - b.index);
    return out;
  });
}

/**
 * 找一条文本在「已入库卡片」里的近亲。
 * 返回按相似度倒序的前 top 个，只保留 >= threshold 的。
 */
export function findCloseCards(text: unknown, cards: SimilarCard[], threshold = 0.5, top = 3): CloseCard[] {
  const A = bigrams(text);
  let sigs = cardSigCache.get(cards);
  if (!sigs || sigs.length !== cards.length) {
    sigs = cards.map((c) => bigrams(`${c.after ?? ""}\n${c.title ?? ""}`));
    cardSigCache.set(cards, sigs);
  }
  const out: CloseCard[] = [];
  for (let k = 0; k < cards.length; k++) {
    const sim = jaccard(A, sigs[k]);
    if (sim >= threshold) {
      out.push({ id: cards[k].id, title: cards[k].title, similarity: Math.round(sim * 100) / 100 });
    }
  }
  return out.sort((a, b) => b.similarity - a.similarity).slice(0, top);
}

// 同一张已入库卡列表会在一次 buildQueue 里被比对上百次，按数组引用缓存其二元组集合。
const cardSigCache = new WeakMap<SimilarCard[], Set<string>[]>();
