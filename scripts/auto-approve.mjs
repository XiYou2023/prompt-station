/**
 * 自动审核：把 AI 打分 ≥ 阈值的高分候选自动上架。
 *
 * 做什么：
 *   1. 扫 data/scores 全部日期，挑出 score >= 阈值（默认 3.8）的候选；
 *   2. 剔除非中文正文、已上架、已驳回、疑似已有卡的新版（同仓库同来源锚点，或旧卡原文相似度 >= 0.75）、
 *      与库内卡片高度近似（相似度 >= 0.9）的；
 *   3. 让模型补齐 before / pitfalls / whyItWorks / oneLiner / tags；
 *   4. 调 lib/review-server.ts 的 approve() 真正上架——不复制它的校验逻辑。
 *
 * 边界（重要）：
 *   - 采集时被截断的原文（candidate.truncated === true）一律跳过，不上架：
 *     残缺的提示词复制到 AI 里就是残缺指令，页面上又看不出来，只能等重采；
 *   - 疑似已有卡的新版一律不自动上架，留给人在审核页对比后「更新旧卡 / 替换旧卡」；
 *   - 上架的卡一律带 needsReview: ["before", "pitfalls"]，页面上标「待人工确认」，
 *     AI 补的 before 与 pitfalls 只是占位，人工必须复核后才能当真；
 *   - approve() 的两条硬规则（before 必填、pitfalls 至少一条）原样保留，不绕过；
 *   - 默认 --dry-run，只打印会动哪些卡；加 --apply 才真的写文件；
 *   - 不改候选文件、不改评分文件、不加依赖。
 *
 * 用法：
 *   node scripts/auto-approve.mjs                  # 干跑，看会动哪些卡
 *   node scripts/auto-approve.mjs --apply          # 真的上架
 *   node scripts/auto-approve.mjs --min-score=3.5  # 换阈值
 *   node scripts/auto-approve.mjs --limit=1        # 只处理 1 条，便于先验证
 *   node scripts/auto-approve.mjs --reviewer=张三   # 留痕用，默认「AI 自动审核」
 *
 * 模型接口与 scripts/score.mjs 一致（默认本机 magpie 网关），可用环境变量覆盖：
 *   LLM_BASE_URL / LLM_API_KEY / LLM_MODEL / LLM_MODEL_FALLBACK
 */
import fs from "node:fs";
import path from "node:path";
import { registerHooks } from "node:module";

// lib/*.ts 内部用 "./review" 这种无扩展名相对导入，Node 原生跑 TS 时补成 .ts
registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context);
    } catch (e) {
      if (specifier.startsWith(".") && !/\.[cm]?[jt]sx?$/.test(specifier)) {
        return nextResolve(`${specifier}.ts`, context);
      }
      throw e;
    }
  },
});

const ROOT = path.resolve(import.meta.dirname, "..");
const CAND_DIR = path.join(ROOT, "data", "candidates");
const SCORE_DIR = path.join(ROOT, "data", "scores");

const BASE_URL = (process.env.LLM_BASE_URL || "http://127.0.0.1:3425/v1").replace(/\/+$/, "");
const MODEL = process.env.LLM_MODEL || "trae-cn/deepseek-v4.1-flash";
const FALLBACK_MODEL = process.env.LLM_MODEL_FALLBACK ?? "auto/qwen3.8-flash";

const GOALS = ["写作文案", "做PPT", "做海报", "数据分析", "办公自动化", "学习顾问", "生活助手"];
/** 与审核页 submit() 里「高度近似要二次确认」保持同一条线 */
const SIMILARITY_BLOCK = 0.9;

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
- 输入保证是中文提示词（可能夹有英文术语、变量或代码片段），保留这些术语，不要改变原意，不要添加原文没有的能力。
- 拿不准的事实不要编，宁可在 pitfalls 里写「需人工确认」。
- layer：L0=一句话指令；L1=角色+清晰指令；L2=有结构的分步指令；L3=整合工作流/多步骤/约束；L4=完整方法论。`;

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
  const rules = [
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

function strList(v, max) {
  return Array.isArray(v) ? v.map((x) => String(x).trim()).filter(Boolean).slice(0, max) : [];
}

function normalize(parsed, cand) {
  const before = String(parsed.before ?? "").trim();
  const pitfalls = strList(parsed.pitfalls, 4);
  return {
    title: String(parsed.title ?? cand.title).trim().slice(0, 60) || cand.title,
    oneLiner: String(parsed.oneLiner ?? cand.title).trim().slice(0, 60) || cand.title,
    layer: clamp(Math.round(Number(parsed.layer ?? 1)), 0, 4),
    goal: pickGoal(parsed.goal),
    tags: strList(parsed.tags, 4),
    before,
    whyItWorks: strList(parsed.whyItWorks, 4),
    pitfalls,
  };
}

async function chatOnce(key, model, cand, scoreEntry) {
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      max_tokens: 900,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `来源：${cand.sourceName}\n原始标题：${cand.title}\nAI 打分：${scoreEntry.score}（${scoreEntry.reason}）\n原文：\n${String(cand.rawText).slice(0, 2000)}`,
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
  return normalize(parseJson(text), cand);
}

async function callModel(key, cand, scoreEntry) {
  try {
    return await chatOnce(key, MODEL, cand, scoreEntry);
  } catch (e) {
    if (!FALLBACK_MODEL || FALLBACK_MODEL === MODEL) throw e;
    console.warn(`  ↻ ${cand.title.slice(0, 20)} 主模型失败，改试 ${FALLBACK_MODEL}（${String(e.message).slice(0, 60)}）`);
    return await chatOnce(key, FALLBACK_MODEL, cand, scoreEntry);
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

/** 读全部日期的评分与候选，按指纹建索引 */
function loadAll() {
  const scores = new Map();
  if (fs.existsSync(SCORE_DIR)) {
    for (const f of fs.readdirSync(SCORE_DIR).filter((n) => /^\d{4}-\d{2}-\d{2}\.json$/.test(n))) {
      try {
        const arr = JSON.parse(fs.readFileSync(path.join(SCORE_DIR, f), "utf8"));
        if (Array.isArray(arr)) for (const s of arr) scores.set(s.fingerprint, s);
      } catch {
        console.warn(`! 评分文件损坏，跳过：${f}`);
      }
    }
  }
  const cands = new Map();
  if (fs.existsSync(CAND_DIR)) {
    for (const f of fs.readdirSync(CAND_DIR).filter((n) => /^\d{4}-\d{2}-\d{2}\.json$/.test(n))) {
      try {
        const arr = JSON.parse(fs.readFileSync(path.join(CAND_DIR, f), "utf8"));
        if (Array.isArray(arr)) for (const c of arr) cands.set(c.fingerprint, c);
      } catch {
        console.warn(`! 候选文件损坏，跳过：${f}`);
      }
    }
  }
  return { scores, cands };
}

async function main() {
  const apply = Boolean(arg("apply", false));
  const minScore = Number(arg("min-score", "3.8"));
  const limit = Number(arg("limit", "0"));
  const reviewer = String(arg("reviewer", "AI 自动审核"));
  const key = apiKey();

  const { readScores, approve, isAdopted } = await import("../lib/review-server.ts");
  const { findCloseCards } = await import("../lib/similarity.ts");
  const { promptCardsForSimilarity, prompts } = await import("../lib/prompts.ts");
  const { buildVersionIndex, findSuspectedUpdates, versionCardOf } = await import("../lib/version.ts");
  const { readReviewed } = await import("../lib/review.ts");
  const { isChinesePrompt } = await import("../lib/language.ts");

  const { scores, cands } = loadAll();
  const rejected = new Set(readReviewed().items.filter((e) => e.action === "rejected").map((e) => e.fingerprint));
  const existing = promptCardsForSimilarity();
  const versionIndex = buildVersionIndex(prompts);

  const picked = [];
  const skipped = { low: 0, adopted: 0, rejected: 0, noCand: 0, nonChinese: 0, truncated: [], suspected: [], similar: [] };

  for (const s of [...scores.values()].sort((a, b) => b.score - a.score)) {
    if (!(s.score >= minScore)) {
      skipped.low++;
      continue;
    }
    const cand = cands.get(s.fingerprint);
    if (!cand) {
      skipped.noCand++;
      continue;
    }
    if (!isChinesePrompt(cand.rawText)) {
      skipped.nonChinese++;
      continue;
    }
    if (isAdopted(cand.rawText)) {
      skipped.adopted++;
      continue;
    }
    if (rejected.has(s.fingerprint)) {
      skipped.rejected++;
      continue;
    }
    // 采集时被截断的原文（rawText 顶到 4000 字上限、句子断在半个词上）不能上架：
    // 用户复制到 AI 里拿到的是一段残缺指令，而页面上完全看不出来。
    // 这条候选留在候选池里等重新采集，不进自动上架。
    if (cand.truncated) {
      skipped.truncated.push({ title: cand.title, len: cand.rawText.length });
      continue;
    }
    // 疑似已有卡的新版（同来源锚点或旧卡原文高度近似）：不自动上架，
    // 让人在审核页对比后决定「更新旧卡 / 替换旧卡」还是当新卡上架。
    const suspects = findSuspectedUpdates(cand, versionIndex);
    if (suspects.length) {
      skipped.suspected.push({ title: cand.title, hit: suspects[0] });
      continue;
    }
    const close = findCloseCards(`${cand.rawText}\n${cand.title}`, existing, SIMILARITY_BLOCK, 1);
    if (close.length) {
      skipped.similar.push({ title: cand.title, hit: close[0] });
      continue;
    }
    picked.push({ score: s, cand });
  }

  console.log(`阈值 ${minScore} 分｜评分总数 ${scores.size}｜命中 ${picked.length} 条待上架`);
  console.log(
    `跳过：低于阈值 ${skipped.low}｜已上架 ${skipped.adopted}｜已驳回 ${skipped.rejected}｜缺候选 ${skipped.noCand}｜非中文 ${skipped.nonChinese}｜原文截断 ${skipped.truncated.length}｜疑似新版 ${skipped.suspected.length}｜高度近似 ${skipped.similar.length}`,
  );
  for (const x of skipped.truncated) {
    console.log(`  ✂ 截断跳过：${x.title.slice(0, 30)}（原文顶到 ${x.len} 字上限，等重采）`);
  }
  for (const x of skipped.suspected) {
    const why = x.hit.reason === "anchor" ? "同来源锚点" : `旧卡原文相似 ${Math.round(x.hit.similarity * 100)}%`;
    console.log(`  = 疑似新版跳过：${x.title.slice(0, 30)} ≈ ${x.hit.id}《${x.hit.title.slice(0, 24)}》（${why}）`);
  }
  for (const x of skipped.similar) {
    console.log(`  ~ 近似跳过：${x.title.slice(0, 30)} ≈ ${x.hit.id}《${x.hit.title.slice(0, 24)}》${Math.round(x.hit.similarity * 100)}%`);
  }

  const todo = limit > 0 ? picked.slice(0, limit) : picked;
  if (todo.length === 0) {
    console.log("\n没有需要处理的候选。");
    return;
  }

  if (!apply) {
    console.log("\n=== 干跑（加 --apply 才会真的上架）===");
    for (const { score, cand } of todo) {
      console.log(`  ${score.score} 分｜${cand.title.slice(0, 44)}｜${score.goal}｜L${score.layer}`);
    }
    console.log("\n干跑结束，未写任何文件。");
    return;
  }

  if (!key) {
    console.error("没有模型密钥：请设置 LLM_API_KEY 或 MAGPIE_GATEWAY_KEY（默认会读 ~/.dsh/.env）。");
    process.exitCode = 1;
    return;
  }

  let ok = 0;
  let fail = 0;
  for (const { score, cand } of todo) {
    process.stdout.write(`→ ${cand.title.slice(0, 40)} … `);
    try {
      // 同一批前面刚上架的卡也要参与比对，避免两条近似候选在批内都被自动上架
      const lateSuspects = findSuspectedUpdates(cand, versionIndex);
      if (lateSuspects.length) {
        fail++;
        console.log(`跳过：与刚上架的卡疑似新版（${lateSuspects[0].id}）`);
        continue;
      }
      const lateClose = findCloseCards(`${cand.rawText}\n${cand.title}`, existing, SIMILARITY_BLOCK, 1);
      if (lateClose.length) {
        fail++;
        console.log(`跳过：与刚上架的卡高度近似（${lateClose[0].id}）`);
        continue;
      }
      const gen = await callModel(key, cand, score);
      const result = approve({
        fingerprint: cand.fingerprint,
        reviewedBy: reviewer,
        title: gen.title,
        oneLiner: gen.oneLiner,
        layer: gen.layer,
        goal: gen.goal,
        tags: gen.tags,
        before: gen.before,
        after: cand.rawText,
        whyItWorks: gen.whyItWorks,
        pitfalls: gen.pitfalls,
        score: score.score,
        // AI 补的 before / pitfalls 一律标待人工确认，人工复核后清掉
        needsReview: ["before", "pitfalls"],
      });
      if (!result.ok) throw new Error(result.error);
      ok++;
      existing.push({ id: result.card.id, title: result.card.title, after: result.card.after });
      const versionEntry = versionCardOf(result.card);
      if (versionEntry) versionIndex.push(versionEntry);
      console.log(`已上架 ${result.card.id}`);
    } catch (e) {
      fail++;
      console.log(`✗ ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  console.log(`\n完成：上架 ${ok} 条，失败 ${fail} 条。`);
  if (ok > 0) {
    console.log("这些卡都带 needsReview（待人工确认），请到审核页或 lib/prompts.ts 复核 before 与 pitfalls。");
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
