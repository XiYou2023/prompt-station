/**
 * 候选预评（人工审核前的「AI 筛子」）。
 * 做什么：对 data/candidates 里的候选逐条打分、判层级、定分类、给理由；
 * 结果写到 data/scores/<date>.json，审核页按分数从高到低排，人先看分高的。
 *
 * 边界：
 *   - 只「建议」，不写 lib/prompts.ts、不写 data/reviewed.json，上不上架仍由人点按钮决定；
 *   - 不抓取、不改候选文件，纯离线读候选 + 调模型；
 *   - 模型接口默认走本机 magpie 网关（OpenAI 兼容），可用环境变量覆盖：
 *       LLM_BASE_URL   默认 http://127.0.0.1:3425/v1
 *       LLM_API_KEY    默认读 ~/.dsh/.env 里的 MAGPIE_GATEWAY_KEY
 *       LLM_MODEL      默认 trae-cn/deepseek-v4.1-flash（Magpie 里当前可用的路由）
 *       LLM_MODEL_FALLBACK  主模型被上游拦截/没吐 JSON 时的备用模型
 *
 * 用法：
 *   node scripts/score.mjs                  # 给所有未评分的候选打分
 *   node scripts/score.mjs --date=2026-12-16
 *   node scripts/score.mjs --limit=10       # 只打前 10 条
 *   node scripts/score.mjs --rescore        # 忽略已有评分，全部重打
 *   npm run score                           # 等价于 node scripts/score.mjs
 *
 * 评分字段（写进 data/scores/<date>.json）：
 *   fingerprint / score(0-5) / layer(L0-L4) / goal / reason / tags / dims
 *   dims = { usefulness, clarity, domestic, novelty }，每项 0-10。
 */
import fs from "node:fs";
import path from "node:path";
import { isChinesePrompt } from "../lib/language.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const CAND_DIR = path.join(ROOT, "data", "candidates");
const SCORE_DIR = path.join(ROOT, "data", "scores");

const BASE_URL = (process.env.LLM_BASE_URL || "http://127.0.0.1:3425/v1").replace(/\/+$/, "");
const MODEL = process.env.LLM_MODEL || "trae-cn/deepseek-v4.1-flash";
const FALLBACK_MODEL = process.env.LLM_MODEL_FALLBACK ?? "auto/qwen3.8-flash";
const CONCURRENCY = Math.max(1, Number(process.env.SCORE_CONCURRENCY || 4));

/** 提示词要服务的常见目标。 */
const GOALS = ["写作文案", "做PPT", "做海报", "数据分析", "办公自动化", "学习顾问", "生活助手"];

const SYSTEM_PROMPT = `你是提示词收录编辑的初筛助手。给你一条从开源仓库抓来的中文提示词（正文以中文为主，可能夹有英文术语、变量或代码片段），按下面的标准打分并输出 JSON，不要输出任何别的文字。

输出严格是一个 JSON 对象：
{"score": 0~5 的一位小数,
 "layer": 0~4 的整数,
 "goal": 必须从这七个里原样选一个：${GOALS.join("、")}（不要自己另写说法）,
 "usefulness": 0~10, "clarity": 0~10, "domestic": 0~10, "novelty": 0~10,
 "reason": "不超过 30 个汉字，说明为什么给这个分",
 "tags": ["2 到 4 个中文标签"]}

评分标准：
- score：5=非常好用、有明确结构、直接能用；4=好用；3=一般；2=较弱；<2=基本没用。
- layer：L0=一句话指令；L1=角色+清晰指令；L2=有结构的分步指令；L3=整合了工作流/多个步骤/约束；L4=完整方法论/多角色协作。
- usefulness 给国内用户用不用得上；domestic 给换成中文语境还成不成立；novelty 给这条是不是新东西（别人也有、只换名词的模板要打低分）。
- 像"Act as X ... I will ..."这种只换名词、换个角色就能复制一份的模板化提示词，novelty 打低分，reason 写「模板化，与多条目撞脸」。
- 尽量给 3~4 分之间，不要轻易给满分，也不要都给同一分。`;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));

function parseJson(text) {
  let s = String(text ?? "").trim();
  const m = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (m) s = m[1].trim();
  const start = s.indexOf("{");
  const end = s.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("模型没有返回 JSON");
  return JSON.parse(s.slice(start, end + 1));
}

function pickGoal(raw) {
  const s = String(raw ?? "").trim();
  if (GOALS.includes(s)) return s;
  // 模型常自己另写说法（如「扮演Linux终端并只输出命令结果」），按关键词归到最近的类
  const rules = [
    [/PPT|幻灯片|演示/i, "做PPT"],
    [/海报|图片|绘图|图像|设计图|logo/i, "做海报"],
    [/数据|表格|Excel|统计|分析|报表/i, "数据分析"],
    [/自动化|脚本|工作流|批处理|流程/i, "办公自动化"],
    [/文案|写作|翻译|润色|改写|文章|小说|剧本|标题/i, "写作文案"],
    [/生活|购物|旅行|健身|菜谱|健康|情绪|恋爱|宠物/i, "生活助手"],
  ];
  for (const [re, goal] of rules) if (re.test(s)) return goal;
  return "学习顾问";
}

function normalizeResult(parsed) {
  const layer = clamp(Math.round(Number(parsed.layer ?? 1)), 0, 4);
  const scoreRaw = Number(parsed.score);
  const score = Number.isFinite(scoreRaw) ? Math.round(clamp(scoreRaw, 0, 5) * 10) / 10 : 3.0;
  const goal = pickGoal(parsed.goal);
  const tags = Array.isArray(parsed.tags)
    ? parsed.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 4)
    : [];
  return {
    score,
    layer,
    goal,
    reason: String(parsed.reason ?? "").trim().slice(0, 60),
    tags,
    dims: {
      usefulness: clamp(Number(parsed.usefulness) || 0, 0, 10),
      clarity: clamp(Number(parsed.clarity) || 0, 0, 10),
      domestic: clamp(Number(parsed.domestic) || 0, 0, 10),
      novelty: clamp(Number(parsed.novelty) || 0, 0, 10),
    },
  };
}

async function chatOnce(key, model, candidate) {
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      max_tokens: 500,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `来源：${candidate.sourceName}\n标题：${candidate.title}\n正文：\n${String(candidate.rawText).slice(0, 1200)}`,
        },
      ],
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text || !String(text).trim()) {
    const fin = data?.choices?.[0]?.finish_reason ?? "?";
    throw new Error(`模型返回空内容（finish=${fin}）`);
  }
  return normalizeResult(parseJson(text));
}

async function callModel(key, candidate) {
  try {
    return await chatOnce(key, MODEL, candidate);
  } catch (e) {
    // 主模型被上游安全过滤（100041）或没吐 JSON 时，换备用模型再试一次
    if (!FALLBACK_MODEL || FALLBACK_MODEL === MODEL) throw e;
    console.warn(`  ↻ ${candidate.title.slice(0, 20)} 主模型失败，改试 ${FALLBACK_MODEL}（${String(e.message).slice(0, 60)}）`);
    return await chatOnce(key, FALLBACK_MODEL, candidate);
  }
}

function apiKey() {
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

function arg(name, fallback) {
  const hit = process.argv.slice(2).find((a) => a === `--${name}` || a.startsWith(`--${name}=`));
  if (!hit) return fallback;
  if (hit.includes("=")) return hit.slice(hit.indexOf("=") + 1);
  return true;
}

async function mapPool(items, worker, concurrency) {
  const out = new Array(items.length);
  let cursor = 0;
  async function run() {
    for (;;) {
      const i = cursor++;
      if (i >= items.length) return;
      out[i] = await worker(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, run));
  return out;
}

function readScoreFile(date) {
  const file = path.join(SCORE_DIR, `${date}.json`);
  if (!fs.existsSync(file)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function main() {
  const onlyDate = arg("date", "");
  const rescore = Boolean(arg("rescore", false));
  const limit = Number(arg("limit", "0"));
  const key = apiKey();
  if (!key) {
    console.error("没有模型密钥：请设置 LLM_API_KEY 或 MAGPIE_GATEWAY_KEY（默认会读 ~/.dsh/.env）。");
    process.exitCode = 1;
    return;
  }

  const dates = onlyDate
    ? [onlyDate]
    : fs
        .readdirSync(CAND_DIR)
        .filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
        .map((f) => f.slice(0, 10))
        .sort()
        .reverse();

  let totalDone = 0;
  let totalFail = 0;
  let remaining = limit > 0 ? limit : Infinity;
  for (const date of dates) {
    const candFile = path.join(CAND_DIR, `${date}.json`);
    if (!fs.existsSync(candFile)) {
      console.warn(`! 候选文件不存在，跳过：${candFile}`);
      continue;
    }
    let items;
    try {
      items = JSON.parse(fs.readFileSync(candFile, "utf8"));
      if (!Array.isArray(items)) throw new Error("文件内容不是数组");
    } catch (e) {
      console.warn(`! 候选文件损坏，跳过：${candFile}（${e.message}）`);
      continue;
    }
    items = items.filter((c) => isChinesePrompt(c.rawText));
    const itemFps = new Set(items.map((c) => c.fingerprint));
    const prevAll = readScoreFile(date);
    const prev = prevAll.filter((s) => itemFps.has(s.fingerprint));
    const scoreFile = path.join(SCORE_DIR, `${date}.json`);
    if (prev.length !== prevAll.length) {
      // 英文候选的旧评分不再保留：只留下当前中文候选的评分
      fs.mkdirSync(SCORE_DIR, { recursive: true });
      fs.writeFileSync(`${scoreFile}.tmp`, JSON.stringify(prev, null, 2));
      fs.renameSync(`${scoreFile}.tmp`, scoreFile);
    }
    const scored = new Map(prev.map((s) => [s.fingerprint, s]));

    let todo = items.filter((c) => rescore || !scored.has(c.fingerprint));
    if (remaining <= 0) break;
    if (limit > 0) todo = todo.slice(0, remaining);
    remaining -= todo.length;

    if (todo.length === 0) {
      console.log(`= ${date}：${items.length} 条候选已全部评分，无需重打（--rescore 可强制重打）`);
      continue;
    }

    console.log(`> ${date}：待评 ${todo.length} / ${items.length} 条，并发 ${CONCURRENCY}，模型 ${MODEL}`);
    let done = 0;
    let lastSave = 0;
    // 每 25 条（或失败时）落一次盘：脚本中途被杀时已评的分数不丢
    const savePartial = () => {
      if (done - lastSave < 25) return;
      lastSave = done;
      const partial = [...scored.values()].sort((a, b) => b.score - a.score);
      fs.mkdirSync(SCORE_DIR, { recursive: true });
      const file = path.join(SCORE_DIR, `${date}.json`);
      fs.writeFileSync(`${file}.tmp`, JSON.stringify(partial, null, 2));
      fs.renameSync(`${file}.tmp`, file);
    };
    const results = await mapPool(
      todo,
      async (c) => {
        try {
          const r = await callModel(key, c);
          scored.set(c.fingerprint, { fingerprint: c.fingerprint, ...r });
          done++;
          if (done % 10 === 0 || done === todo.length) console.log(`  ${done}/${todo.length}`);
          savePartial();
          return { ok: true };
        } catch (e) {
          done++;
          totalFail++;
          console.warn(`  ✗ ${c.title.slice(0, 28)}：${e.message}`);
          savePartial();
          return { ok: false };
        }
      },
      CONCURRENCY,
    );
    const ok = results.filter((r) => r && r.ok).length;
    totalDone += ok;

    const merged = [...scored.values()].sort((a, b) => b.score - a.score);
    fs.mkdirSync(SCORE_DIR, { recursive: true });
    const outFile = path.join(SCORE_DIR, `${date}.json`);
    fs.writeFileSync(`${outFile}.tmp`, JSON.stringify(merged, null, 2));
    fs.renameSync(`${outFile}.tmp`, outFile);
    console.log(`  ✓ 写入 data/scores/${date}.json，共 ${merged.length} 条评分`);
  }

  console.log(`\n完成：本次评分 ${totalDone} 条，失败 ${totalFail} 条。`);
  if (totalFail > 0) console.log("失败条目下次重跑会再试（已评分的不会重打，除非 --rescore）。");
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
