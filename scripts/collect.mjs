#!/usr/bin/env node
/**
 * 候选采集器（半自动工作流的第一环）。
 *
 * 定位：只负责「把开源来源里的提示词拉下来、规范成统一结构、落盘」。
 * 它不下判断、不写卡片、不发布——一律进入人工审核队列，由人决定收录与否。
 *
 * 设计约束（来自实际踩坑）：
 *   1. 来源可插拔：新增一个源只改 SOURCES，不碰下游代码；
 *   2. 抓不到就跳过并告警：单源失败只打 ✗，不让整条流水线挂掉；
 *   3. 只碰开源来源：GitHub 开源仓库 + 官方文档，不抓社交平台（反爬 + 版权灰区）；
 *   4. 原文可溯源：每条候选都带 repo / url / license / rawText。
 *   5. 跨天不重复：已出现在其它日期候选文件里的指纹不再收录，从源里继续往后取新条目
 *      ——否则每天都是同一批置顶候选。
 *
 * 用法：
 *   node scripts/collect.mjs                  # 抓全部来源
 *   node scripts/collect.mjs --source=xxx     # 只抓一个来源
 *   node scripts/collect.mjs --limit=50       # 每个来源最多保留多少条
 *   node scripts/collect.mjs --dry            # 只报告，不写盘
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "data", "candidates");
/** 原文入库上限：够人工判断，又不至于把候选文件撑爆 */
const RAW_MAX = 4000;
const MIN_LEN = 80;

/**
 * 来源白名单。字段：
 *   key      唯一标识，也是候选的 repo 字段
 *   name     展示名（写进告警和候选文件）
 *   kind     csv | markdown | html
 *   urls     按优先级排列的抓取地址，第一个失败自动褪到下一个（镜像只做传输，内容仍以仓库为准）
 *   repoUrl  人看的来源页
 *   license  许可证说明，写进候选，审核时要知道能不能商用
 *   csv      kind=csv 时的列名映射
 */
const SOURCES = [
  {
    key: "prompts-chat",
    name: "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
    kind: "markdown",
    urls: [
      "https://ghfast.top/https://raw.githubusercontent.com/f/prompts.chat/main/PROMPTS.md",
      "https://raw.githubusercontent.com/f/prompts.chat/main/PROMPTS.md",
    ],
    repoUrl: "https://github.com/f/prompts.chat",
    license: "CC0-1.0（仓库 LICENSE，注意其中部分提示词为社区贡献）",
    /** 主库是 `## 标题` + 围栏代码块的结构，正文在 ``` 里 */
    markdown: { body: "fence", titlePrefix: "Act as" },
  },
  {
    key: "chatgpt-prompts-chinese",
    name: "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
    kind: "csv",
    urls: [
      "https://ghfast.top/https://raw.githubusercontent.com/Vipuser2023/chatgpt-prompts-chinese/main/prompts-zh.csv",
      "https://raw.githubusercontent.com/Vipuser2023/chatgpt-prompts-chinese/main/prompts-zh.csv",
    ],
    repoUrl: "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
    license: "CC0-1.0",
    /** 这个仓库的 CSV 没有表头：第一列 slug、第二列中文标题、第三列正文（含换行） */
    csv: { hasHeader: false, columns: { slug: 0, title: 1, prompt: 2 } },
  },
  {
    key: "awesome-chatgpt-prompts-zh-cn",
    name: "CHENJIAMIAN/awesome-chatgpt-prompts-zh-CN（主库全量中文翻译，CC0）",
    kind: "csv",
    urls: [
      "https://ghfast.top/https://raw.githubusercontent.com/CHENJIAMIAN/awesome-chatgpt-prompts-zh-CN/main/prompts_zh-CN.csv",
      "https://raw.githubusercontent.com/CHENJIAMIAN/awesome-chatgpt-prompts-zh-CN/main/prompts_zh-CN.csv",
    ],
    repoUrl: "https://github.com/CHENJIAMIAN/awesome-chatgpt-prompts-zh-CN",
    license: "CC0-1.0",
    csv: { hasHeader: true, columns: { slug: "act", title: "act", prompt: "prompt" } },
  },
];

function arg(name, fallback) {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  if (hit) return hit.slice(name.length + 3);
  return process.argv.includes(`--${name}`) ? true : fallback;
}

function clean(text) {
  return String(text ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function fingerprint(text) {
  // 归一化后做指纹：大小写、标点、空白都不该造成重复
  const norm = String(text).toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, "");
  return crypto.createHash("sha1").update(norm).digest("hex").slice(0, 16);
}

/** RFC4180 CSV 解析：支持引号包裹、引号内换行、"" 转义。同时兼容 CRLF。 */
function parseCsv(raw) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (inQuotes) {
      if (ch === '"') {
        if (raw[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

function cell(row, column, headerIndex) {
  if (typeof column === "number") return row[column] ?? "";
  const idx = headerIndex.get(column);
  return idx === undefined ? "" : (row[idx] ?? "");
}

/** CSV 来源：按列名映射成候选 */
function parseCsvSource(raw, source, fetchedAt) {
  const rows = parseCsv(raw);
  const headerIndex = new Map();
  let start = 0;
  if (source.csv.hasHeader) {
    rows[0].forEach((name, i) => headerIndex.set(name.trim(), i));
    start = 1;
  }
  const out = [];
  for (let i = start; i < rows.length; i++) {
    const row = rows[i];
    const title = clean(cell(row, source.csv.columns.title, headerIndex)).slice(0, 120);
    const prompt = clean(cell(row, source.csv.columns.prompt, headerIndex));
    const slug = clean(cell(row, source.csv.columns.slug, headerIndex));
    if (!title || prompt.length < MIN_LEN) continue; // 空行、占位行、残行直接丢
    const rawText = prompt.slice(0, RAW_MAX);
    out.push({
      sourceKey: source.key,
      sourceName: source.name,
      repo: source.repoUrl,
      slug: slug || fingerprint(prompt),
      title,
      url: source.repoUrl,
      rawText: rawText,
      truncated: prompt.length > RAW_MAX,
      fingerprint: fingerprint(rawText),
      fetchedAt,
      license: source.license,
    });
  }
  return out;
}

/**
 * markdown 来源：按二级标题切块。
 * body=fence 时取块里的第一个围栏代码块作为正文（主库格式），取不到再退回整块。
 */
function parseMarkdownSource(raw, source, fetchedAt) {
  const out = [];
  for (const block of raw.split(/\n(?=##\s)/g)) {
    const lines = block.split("\n");
    const title = clean((lines[0] || "").replace(/^#+\s*/, "")).slice(0, 120);
    if (!title) continue;
    let body = "";
    if (source.markdown?.body === "fence") {
      const fence = block.match(/```[^\n]*\n([\s\S]*?)```/);
      body = fence ? fence[1] : "";
    }
    if (!body) {
      // 没有围栏就退化为「去掉标题和署名行后的正文」
      body = lines.slice(1).join("\n");
    }
    const prompt = clean(body.replace(/^>\s?.*$/gm, ""));
    if (prompt.length < MIN_LEN) continue;
    const rawText = prompt.slice(0, RAW_MAX);
    out.push({
      sourceKey: source.key,
      sourceName: source.name,
      repo: source.repoUrl,
      slug: fingerprint(prompt),
      title,
      url: `${source.repoUrl}#${encodeURIComponent(title.slice(0, 60))}`,
      rawText: rawText,
      truncated: prompt.length > RAW_MAX,
      fingerprint: fingerprint(rawText),
      fetchedAt,
      license: source.license,
    });
  }
  return out;
}

/** 官方文档 / 静态 HTML：抓 <pre>、<blockquote> 里的正文。JS 渲染的空壳会自然得到 0 条。 */
function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|li|div|h\d|pre|blockquote)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

function parseHtmlSource(html, source, fetchedAt) {
  const out = [];
  for (const m of html.matchAll(/<(pre|blockquote)[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const prompt = clean(stripTags(m[2]).replace(/^[`"'\s]+|[`"'\s]+$/g, ""));
    if (prompt.length < MIN_LEN) continue;
    const title = clean(prompt.split("\n")[0]).slice(0, 60);
    const rawText = prompt.slice(0, RAW_MAX);
    out.push({
      sourceKey: source.key,
      sourceName: source.name,
      repo: source.repoUrl,
      slug: fingerprint(prompt),
      title,
      url: source.repoUrl,
      rawText: rawText,
      truncated: prompt.length > RAW_MAX,
      fingerprint: fingerprint(rawText),
      fetchedAt,
      license: source.license,
    });
  }
  return out;
}

/** 按 urls 顺序试抓，第一个成功的就用；全失败则抛出带全部失败原因的错 */
async function fetchWithMirrors(urls) {
  const errors = [];
  for (const url of urls) {
    try {
      const res = await fetch(url, {
        headers: { "user-agent": "prompt-station-collector/0.2" },
        signal: AbortSignal.timeout(60000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      if (text.length < 64) throw new Error(`内容过短（${text.length} 字节，疑似错误页）`);
      return { url, text };
    } catch (e) {
      const code = e.cause?.code ?? e.name ?? "";
      errors.push(`${new URL(url).host} ${code} ${e.message.slice(0, 60)}`.trim());
    }
  }
  throw new Error(`全部地址失败: ${errors.join(" | ")}`);
}

function parseByKind(raw, source, fetchedAt) {
  if (source.kind === "csv") return parseCsvSource(raw, source, fetchedAt);
  if (source.kind === "markdown") return parseMarkdownSource(raw, source, fetchedAt);
  if (source.kind === "html") return parseHtmlSource(raw, source, fetchedAt);
  throw new Error(`未知来源类型: ${source.kind}`);
}

async function main() {
  const only = arg("source");
  const limit = Number(arg("limit", "200"));
  const dry = Boolean(arg("dry", false));
  const fetchedAt = new Date().toISOString().slice(0, 10);

  // 往期候选指纹：同一个源内容不变，每天重跑只会捞到同一批置顶条目，
  // 所以跳过历史已收录的，继续往后取新条目（本次运行内仍按源内去重）。
  const seenBefore = new Set();
  if (fs.existsSync(OUT_DIR)) {
    for (const f of fs.readdirSync(OUT_DIR)) {
      if (!/^\d{4}-\d{2}-\d{2}\.json$/.test(f)) continue;
      try {
        for (const it of JSON.parse(fs.readFileSync(path.join(OUT_DIR, f), "utf8"))) seenBefore.add(it.fingerprint);
      } catch {
        // 个别日期文件坏了不影响本次采集
      }
    }
  }

  const collected = [];
  const report = [];
  for (const source of SOURCES) {
    if (only && source.key !== only) continue;
    try {
      const { url, text } = await fetchWithMirrors(source.urls);
      const items = parseByKind(text, source, fetchedAt);
      const seen = new Set();
      const kept = [];
      for (const item of items) {
        if (seen.has(item.fingerprint) || seenBefore.has(item.fingerprint)) continue;
        seen.add(item.fingerprint);
        kept.push(item);
        if (kept.length >= limit) break;
      }
      if (kept.length === 0) {
        // 抓到了但解析不出东西（多半是页面改成了 JS 渲染），或这一源已经采空，都要明确告警
        const warn =
          items.length === 0
            ? `抓取成功但解析出 0 条（${new URL(url).host}）`
            : `抓取成功但 ${items.length} 条均已采集过，无新增（${new URL(url).host}）`;
        report.push({ source, ok: false, fetched: true, count: 0, warn });
        continue;
      }
      collected.push(...kept);
      report.push({ source, ok: true, fetched: true, count: kept.length, host: new URL(url).host });
    } catch (e) {
      report.push({ source, ok: false, fetched: false, count: 0, error: e.message });
    }
  }

  // 跨源去重：同一条提示词挂在两个仓库下，只留先抓到的（SOURCES 靠前的来源优先）
  const outFile = path.join(OUT_DIR, `${fetchedAt}.json`);
  let prev = [];
  if (fs.existsSync(outFile)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(outFile, "utf8"));
      if (!Array.isArray(parsed)) throw new Error("文件内容不是数组");
      prev = parsed;
    } catch (e) {
      throw new Error(`已有候选文件 ${outFile} 解析失败，已停止写入以免覆盖：${e.message}`);
    }
  }
  const seen = new Set();
  const merged = [];
  for (const item of [...prev, ...collected]) {
    if (seen.has(item.fingerprint)) continue;
    seen.add(item.fingerprint);
    merged.push(item);
  }

  if (!dry) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
    const tmp = `${outFile}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(merged, null, 2));
    fs.renameSync(tmp, outFile);
  }

  for (const r of report) {
    if (r.ok) console.log(`✓ ${r.source.name}：${r.count} 条（${r.host}）`);
    else if (r.warn) console.warn(`! ${r.source.name}：${r.warn}`);
    else console.error(`✗ ${r.source.name}：${r.error}`);
  }
  const okCount = report.filter((r) => r.ok).length;
  const fetchedCount = report.filter((r) => r.fetched).length;
  console.log(
    `\n${dry ? "[dry] " : ""}本次净增 ${merged.length - prev.length} 条，候选文件累计 ${merged.length} 条` +
      (dry ? "（未写盘）" : `（${path.relative(ROOT, outFile)}）`),
  );

  // 退出码只反映「有没有抓取成功的来源」；采空无新增是正常状态，不算失败
  if (fetchedCount === 0) {
    console.error("\n没有任何来源抓取成功，请检查网络或镜像可用性。");
    process.exitCode = 1;
  } else if (okCount === 0) {
    console.log("\n本次没有新增候选（来源均已采集过或解析为空）。");
  } else if (okCount < report.length) {
    console.warn(`\n有 ${report.length - okCount} 个来源本次无新增或失败（见上）；其余来源正常。`);
  }
}

main().catch((e) => {
  console.error("采集器异常退出：", e);
  process.exitCode = 1;
});
