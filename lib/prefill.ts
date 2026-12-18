/**
 * 审核页 AI 预填：给人工审核的候选生成一份可编辑的卡片字段草稿。
 *
 * 只调用模型并把结果写进 data/prefill/<fingerprint>.json 缓存；
 * 不写 lib/prompts.ts、不写 data/reviewed.json——上不上架仍由人在审核页点「确认上架」。
 * 模型接口与 scripts/score.mjs / auto-approve.mjs 保持一致，可用环境变量覆盖：
 *   LLM_BASE_URL / LLM_API_KEY / LLM_MODEL / LLM_MODEL_FALLBACK
 */
import fs from "node:fs";
import path from "node:path";
import type { Candidate } from "./review";
import { isChinesePrompt } from "./language";

const PREFILL_DIR = path.join(process.cwd(), "data", "prefill");
const BASE_URL = (process.env.LLM_BASE_URL || "http://127.0.0.1:3425/v1").replace(/\/+$/, "");
const MODEL = process.env.LLM_MODEL || "trae-cn/deepseek-v4.1-flash";
const FALLBACK_MODELS = (process.env.LLM_MODEL_FALLBACK ?? "auto/qwen3.8-flash,zcode/GLM-5.4,qwenwork/deepseek-flash")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const GOALS = ["写作文案", "做PPT", "做海报", "数据分析", "办公自动化", "学习顾问", "生活助手"];

class HttpError extends Error {
  status: number;
  constructor(status: number, body: string) {
    super(`HTTP ${status} ${body}`);
    this.status = status;
  }
}

/** 模型触发 429（限流/额度用尽）后的冷却时间：期间直接跳过它，避免白打请求 */
const MODEL_COOLDOWN_MS = 60_000;
const modelCooldownUntil = new Map<string, number>();

function isRateLimited(err: unknown): boolean {
  if (err instanceof HttpError && err.status === 429) return true;
  const msg = err instanceof Error ? err.message : String(err);
  return /\b429\b|rate limit|quota|usage limit/i.test(msg);
}

const SYSTEM_PROMPT = `你是提示词站的编辑助手。给你一条从开源仓库抓来的提示词原文，你要把它整理成一张能上架的中文卡片字段，输出严格是一个 JSON 对象，不要输出任何别的文字。

输出格式：
{"title": "中文标题，具体，不要写成分类名",
 "oneLiner": "一句话说清这条能帮你干成什么，30 字内",
 "layer": 0~4 的整数,
 "goal": 必须从这七个里原样选一个：${GOALS.join("、")},
 "tags": ["2 到 4 个中文标签"],
 "before": "新手会怎么问这件事的一句话原话，要像真人随口问的，不要写得像提示词",
 "whyItWorks": ["为什么这样写有效，2 到 3 条，每条一句话"],
 "pitfalls": ["用这条最容易踩的坑，2 到 3 条，每条一句话"]}

要求：
- 全部用简体中文。after 字段由程序直接用原文，你不用输出。
- before 必须是「新手原话」级别：短、口语、信息不全，比如「Excel 公式怎么用 VLOOKUP」。不要把它写成完整的提示词。
- pitfalls 要具体到能指导操作（比如「WPS 与 Excel 函数兼容性有差异，用 WPS 要说明」），不要写「注意质量」这种空话。
- 输入保证是中文提示词（正文以中文为主，可能夹有英文术语、变量或代码片段），保留这些术语，不要改变原意，不要添加原文没有的能力。
- 拿不准的事实不要编，宁可在 pitfalls 里写「需人工确认」。
- layer：L0=一句话指令；L1=角色+清晰指令；L2=有结构的分步指令；L3=整合工作流/多步骤/约束；L4=完整方法论。`;

export interface PrefillFields {
  title: string;
  oneLiner: string;
  layer: number;
  goal: string;
  tags: string[];
  before: string;
  whyItWorks: string[];
  pitfalls: string[];
}

export interface PrefillRecord {
  fingerprint: string;
  generatedAt: string;
  model: string;
  fields: PrefillFields;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));

function parseJson(text: string): Record<string, unknown> {
  let s = String(text ?? "").trim();
  const m = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (m) s = m[1].trim();
  const start = s.indexOf("{");
  const end = s.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("模型没有返回 JSON");
  return JSON.parse(s.slice(start, end + 1)) as Record<string, unknown>;
}

function pickGoal(raw: unknown): string {
  const s = String(raw ?? "").trim();
  if (GOALS.includes(s)) return s;
  const rules: [RegExp, string][] = [
    [/PPT|幻灯片|演示/i, "做PPT"],
    [/海报|图片|绘图|图像|设计图|logo|图表|diagram/i, "做海报"],
    [/数据|表格|Excel|统计|分析|报表/i, "数据分析"],
    [/自动化|脚本|工作流|批处理|流程|commit|git/i, "办公自动化"],
    [/文案|写作|翻译|润色|改写|文章|小说|剧本|标题/i, "写作文案"],
    [/生活|购物|旅行|健身|菜谱|健康|情绪|恋爱|宠物/i, "生活助手"],
  ];
  for (const [re, goal] of rules) if (re.test(s)) return goal;
  return "学习顾问";
}

function strList(v: unknown, max: number): string[] {
  return Array.isArray(v) ? v.map((x) => String(x).trim()).filter(Boolean).slice(0, max) : [];
}

function normalize(parsed: Record<string, unknown>, cand: Candidate): PrefillFields {
  return {
    title: String(parsed.title ?? cand.title).trim().slice(0, 60) || cand.title,
    oneLiner: String(parsed.oneLiner ?? cand.title).trim().slice(0, 60) || cand.title,
    layer: clamp(Math.round(Number(parsed.layer ?? 1)), 0, 4),
    goal: pickGoal(parsed.goal),
    tags: strList(parsed.tags, 4),
    before: String(parsed.before ?? "").trim(),
    whyItWorks: strList(parsed.whyItWorks, 4),
    pitfalls: strList(parsed.pitfalls, 4),
  };
}

/** 读已生成的预填缓存；没有或损坏时返回 null（下次会重新生成） */
export function readPrefill(fingerprint: string): PrefillRecord | null {
  const file = path.join(PREFILL_DIR, `${fingerprint}.json`);
  if (!fs.existsSync(file)) return null;
  try {
    const parsed: unknown = JSON.parse(fs.readFileSync(file, "utf8"));
    const record = validPrefillRecord(parsed);
    return record && record.fingerprint === fingerprint ? record : null;
  } catch {
    return null;
  }
}

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === "string");
}

/** 缓存结构校验：字段类型不对就当作没有缓存重新生成，避免把坏字段当成有效预填 */
function validPrefillRecord(parsed: unknown): PrefillRecord | null {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  const record = parsed as Record<string, unknown>;
  if (
    typeof record.fingerprint !== "string" ||
    typeof record.generatedAt !== "string" ||
    typeof record.model !== "string"
  ) {
    return null;
  }
  const fields = record.fields;
  if (!fields || typeof fields !== "object" || Array.isArray(fields)) return null;
  const f = fields as Record<string, unknown>;
  if (typeof f.title !== "string" || typeof f.oneLiner !== "string" || typeof f.before !== "string") return null;
  if (f.before.trim().length === 0) return null;
  if (typeof f.layer !== "number" || !Number.isInteger(f.layer) || f.layer < 0 || f.layer > 4) return null;
  if (typeof f.goal !== "string" || !GOALS.includes(f.goal)) return null;
  if (!isStringArray(f.tags) || !isStringArray(f.whyItWorks) || !isStringArray(f.pitfalls)) return null;
  if (!f.pitfalls.some((s) => s.trim().length > 0)) return null;
  return parsed as PrefillRecord;
}

function apiKey(): string {
  const direct = process.env.LLM_API_KEY || process.env.MAGPIE_GATEWAY_KEY;
  if (direct && direct.trim()) return direct.trim();
  try {
    const envPath = path.join(process.env.USERPROFILE || process.env.HOME || "", ".dsh", ".env");
    const line = fs
      .readFileSync(envPath, "utf8")
      .split(/\r?\n/)
      .find((l) => /^MAGPIE_GATEWAY_KEY\s*=/.test(l));
    if (line) return line.slice(line.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "");
  } catch {
    /* 无 .env 就交给调用方报错 */
  }
  return "";
}

async function chatOnce(
  key: string,
  model: string,
  cand: Candidate,
  scoreLine: string,
): Promise<PrefillFields> {
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(90000),
    body: JSON.stringify({
      model,
      temperature: 0.3,
      max_tokens: 1400,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `来源：${cand.sourceName}\n原始标题：${cand.title}\n${scoreLine}原文：\n${String(cand.rawText).slice(0, 2000)}`,
        },
      ],
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    if (res.status === 429) modelCooldownUntil.set(model, Date.now() + MODEL_COOLDOWN_MS);
    throw new HttpError(res.status, text.slice(0, 200));
  }
  const data = (await res.json()) as { choices?: { message?: { content?: string }; finish_reason?: string }[] };
  const text = data?.choices?.[0]?.message?.content;
  if (!text || !String(text).trim()) {
    const fin = data?.choices?.[0]?.finish_reason ?? "?";
    throw new Error(`模型返回空内容（finish=${fin}）`);
  }
  return normalize(parseJson(text), cand);
}

async function generatePrefill(
  cand: Candidate,
  scoreEntry?: { score: number; reason?: string },
): Promise<PrefillRecord> {
  const key = apiKey();
  if (!key) throw new Error("服务端没有模型密钥：请设置 LLM_API_KEY 或 MAGPIE_GATEWAY_KEY（默认读 ~/.dsh/.env）");
  const scoreLine = scoreEntry ? `AI 打分：${scoreEntry.score}（${scoreEntry.reason ?? ""}）\n` : "";

  const models = [MODEL, ...FALLBACK_MODELS].filter((m, i, arr) => m && arr.indexOf(m) === i);
  const now = Date.now();
  const ready = models.filter((m) => (modelCooldownUntil.get(m) ?? 0) <= now);
  if (ready.length === 0) {
    throw new Error("模型接口触发限流或额度用尽（HTTP 429），请稍后点「重新预填」，或直接手动填写。");
  }
  const attempts = ready;
  let model = "";
  let fields: PrefillFields | null = null;
  let lastError: unknown = null;
  for (const m of attempts) {
    try {
      fields = await chatOnce(key, m, cand, scoreLine);
      model = m;
      break;
    } catch (e) {
      lastError = e;
    }
  }
  if (!fields) {
    if (attempts.every((m) => (modelCooldownUntil.get(m) ?? 0) > Date.now())) {
      throw new Error("模型接口触发限流或额度用尽（HTTP 429），请稍后点「重新预填」，或直接手动填写。");
    }
    throw lastError instanceof Error ? lastError : new Error(String(lastError));
  }
  if (!fields.before || fields.pitfalls.length === 0) {
    throw new Error("AI 返回的预填内容不完整（缺少新手原话或踩坑），请重试");
  }

  const record: PrefillRecord = {
    fingerprint: cand.fingerprint,
    generatedAt: new Date().toISOString(),
    model,
    fields,
  };
  fs.mkdirSync(PREFILL_DIR, { recursive: true });
  fs.writeFileSync(path.join(PREFILL_DIR, `${cand.fingerprint}.json`), `${JSON.stringify(record, null, 2)}\n`, "utf8");
  return record;
}

const inFlight = new Map<string, Promise<PrefillRecord>>();

/**
 * 给一条候选生成（或取回缓存好的）AI 预填字段。
 * 有缓存直接返回 cached: true，不再调模型；同一条正在生成时复用同一个请求，不再调第二次模型。
 * 失败时抛错，不写缓存。
 */
export async function prefillCandidate(
  cand: Candidate,
  scoreEntry?: { score: number; reason?: string },
): Promise<{ record: PrefillRecord; cached: boolean }> {
  if (!isChinesePrompt(cand.rawText)) {
    throw new Error("只处理中文提示词：这条候选正文不是以中文为主");
  }
  const cached = readPrefill(cand.fingerprint);
  if (cached) return { record: cached, cached: true };

  let pending = inFlight.get(cand.fingerprint);
  if (!pending) {
    pending = generatePrefill(cand, scoreEntry).finally(() => {
      inFlight.delete(cand.fingerprint);
    });
    inFlight.set(cand.fingerprint, pending);
  }
  const record = await pending;
  return { record, cached: false };
}

interface WarmJob {
  cand: Candidate;
  scoreEntry?: { score: number; reason?: string };
  attempts?: number;
}

/** 后台预热并发数：本机网关能承受的保守值，避免同时打太多请求 */
const WARM_CONCURRENCY = 1;
const WARM_PAUSE_MS = 20_000;
const warmQueue: WarmJob[] = [];
const warmQueued = new Set<string>();
let warmRunning = 0;
let warmPausedUntil = 0;
let warmTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * 后台预热一条候选的预填缓存（不阻塞调用方，失败静默）。
 * 审核页加载时会把默认可见的待审队列按显示顺序塞进来，用户点开卡片时
 * 大多数已经有缓存、字段立刻出现；已经缓存/排队/生成中的会自动跳过。
 */
export function warmPrefill(cand: Candidate, scoreEntry?: { score: number; reason?: string }): void {
  const fp = cand.fingerprint;
  if (readPrefill(fp) || inFlight.has(fp) || warmQueued.has(fp)) return;
  warmQueued.add(fp);
  warmQueue.push({ cand, scoreEntry });
  drainWarmQueue();
}

function drainWarmQueue(): void {
  const now = Date.now();
  if (warmPausedUntil > now) {
    if (!warmTimer) {
      warmTimer = setTimeout(() => {
        warmTimer = null;
        drainWarmQueue();
      }, warmPausedUntil - now);
    }
    return;
  }
  while (warmRunning < WARM_CONCURRENCY && warmQueue.length > 0) {
    const job = warmQueue.shift()!;
    warmRunning += 1;
    void prefillCandidate(job.cand, job.scoreEntry)
      .catch((e) => {
        // 预热失败不影响页面：用户点开时仍会按需重试。
        // 触发 429 时暂停整个预热队列一会儿，并把这条放回队尾稍后重试，避免连着打满限流。
        if (isRateLimited(e)) {
          const now = Date.now();
          // 暂停时间至少要覆盖模型冷却窗口的剩余时间，否则会在冷却结束前反复重试耗尽 attempts 被丢掉
          const models = [MODEL, ...FALLBACK_MODELS].filter((m, i, arr) => m && arr.indexOf(m) === i);
          const waitForCooldown = Math.max(
            0,
            ...models.map((m) => (modelCooldownUntil.get(m) ?? 0) - now),
          );
          warmPausedUntil = now + Math.max(WARM_PAUSE_MS, waitForCooldown + 500);
          if ((job.attempts ?? 0) < 2 && !inFlight.has(job.cand.fingerprint) && !readPrefill(job.cand.fingerprint)) {
            warmQueue.push({ ...job, attempts: (job.attempts ?? 0) + 1 });
          }
        }
      })
      .finally(() => {
        // 被放回队尾等待重试的，保留排队标记；其余释放，让之后可以重新预热
        if (!warmQueue.some((j) => j.cand.fingerprint === job.cand.fingerprint)) {
          warmQueued.delete(job.cand.fingerprint);
        }
        warmRunning -= 1;
        drainWarmQueue();
      });
  }
}
