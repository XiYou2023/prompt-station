export type Layer = 0 | 1 | 2 | 3 | 4;
export type Goal =
  | "写作文案"
  | "做PPT"
  | "做海报"
  | "数据分析"
  | "办公自动化"
  | "学习顾问"
  | "生活助手";
export type ModelKey = "deepseek" | "doubao" | "gpt" | "claude" | "kimi" | "tongyi";

/**
 * 卡片的审核状态：只有 approved 的卡会出现在对外页面上。
 * superseded：被新版本替换下架，记录仍留在源码里供旧链接重定向与溯源。
 */
export type ReviewStatus = "draft" | "approved" | "rejected" | "superseded";

/** AI 生成时需要人工复核的字段：由人确认或补齐后才允许上架 */
export type NeedsReview = "before" | "pitfalls" | "whyItWorks";

/**
 * 每张卡都要能自证：这条提示词是从哪拉下来的、当时原文长什么样。
 * 机器采集时自动写入，人工审稿时只读，不能被后续流程覆盖。
 */
export interface Provenance {
  /** 来源仓库或文档的短名，如 "awesome-chatgpt-prompts" */
  repo: string;
  /** 原文链接 */
  url: string;
  /** 抓取日期 YYYY-MM-DD */
  fetchedAt: string;
  /** 原文提示词（截断到 4000 字，用于复核与去重） */
  rawText: string;
}

export interface PromptCard {
  /** 稳定 id，格式 p-YYYYMMDD-序号，用于卡片 key 与详情页路由 */
  id: string;
  /** 去重用的稳定 id，不随日期变（详情页链接固定用它，新日期同一条提示词不会换链接） */
  slug?: string;
  /** 卡片标题，越具体越好，不要写成分类名 */
  title: string;
  /** 一句话说清“这条能帮你干成什么”，会显示在卡片副标题 */
  oneLiner: string;
  /** 该提示词所处的层级，详见 lib/layers.ts */
  layer: Layer;
  /** 所属目标分类 */
  goal: Goal;
  /** 场景标签，2-4 个，用于筛选与搜索 */
  tags: string[];
  /** 新手会说的原话（通常是 L0 级别的） */
  before: string;
  /** 改写后的可用提示词，多行，可直接复制 */
  after: string;
  /** after 里用 {{变量}} 包裹的待替换内容说明 */
  variables: { name: string; hint: string }[];
  /** 为什么这样写有效，逐条说清设计意图 */
  whyItWorks: string[];
  /** 常见踩坑，必须写，这是本站在 AI 自动整合之外坚持人审的部分 */
  pitfalls: string[];
  /** 适用模型 */
  models: ModelKey[];
  /** 一手来源 */
  source: { title: string; url: string; author?: string; date?: string };
  /** 上架日期，用于“今日精选”与排序 */
  publishedAt: string; // YYYY-MM-DD
  /** 编辑评分 0-5，一位小数 */
  score: number;
  /** 本周主推 */
  featured?: boolean;
  /** 审核状态，缺省视为 approved（人工手写的卡） */
  reviewStatus?: ReviewStatus;
  /** 上架审核人与时间，AI 生成的卡必须有 */
  reviewedBy?: string;
  reviewedAt?: string; // YYYY-MM-DD
  /** 人工复核尚未通过的字段；为空/缺省才允许上架 */
  needsReview?: NeedsReview[];
  /** 原文溯源，机器采集的卡必备 */
  provenance?: Provenance;
  /** 版本号：原地更新旧卡时递增，缺省视为 1 */
  version?: number;
  /** 最近一次更新或替换的日期 YYYY-MM-DD */
  updatedAt?: string;
  /** 最近一次更新或替换的说明 */
  changeNote?: string;
  /** 替换时被下架的旧卡 id（新卡记录来源关系） */
  supersedes?: string;
  /** 被哪张新卡替换：旧卡对外不可见，旧详情页链接重定向到新卡 */
  supersededBy?: string;
  /** 被替换下架的日期 YYYY-MM-DD */
  supersededAt?: string;
}

export interface LayerInfo {
  level: Layer;
  name: string;
  nickname: string;
  /** 新手在这一层的典型原话 */
  typical: string;
  /** 一句话诊断 */
  diagnosis: string;
  /** 这一层需要补什么 */
  upgrade: string;
  /** 升级动作提示 */
  action: string;
}

export interface GoalInfo {
  key: Goal;
  emoji: string;
  desc: string;
}
