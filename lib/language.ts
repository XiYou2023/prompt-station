/**
 * 提示词正文的语言判定：本站只收录中文提示词内容。
 *
 * 判据：正文里汉字数量占「汉字 + 拉丁字母」的比例 ≥ 0.5。
 * 实测中文卡最低 0.603，英文卡最高 0.158，阈值 0.5 可以稳定分开；
 * 允许中文提示词里夹英文术语、变量和代码片段，但不能以英文为主。
 */
export const CHINESE_RATIO_THRESHOLD = 0.5;
const HAN_RE = /[\u3400-\u4dbf\u4e00-\u9fff]/g;
const LATIN_RE = /[A-Za-z]/g;

export function chineseCharStats(text: string): { han: number; latin: number; ratio: number } {
  const s = String(text ?? "");
  const han = (s.match(HAN_RE) ?? []).length;
  const latin = (s.match(LATIN_RE) ?? []).length;
  return { han, latin, ratio: han + latin === 0 ? 0 : han / (han + latin) };
}

export function isChinesePrompt(text: string): boolean {
  return chineseCharStats(text).ratio >= CHINESE_RATIO_THRESHOLD;
}
