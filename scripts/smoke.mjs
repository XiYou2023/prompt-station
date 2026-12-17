const BASE = process.env.BASE || "http://127.0.0.1:3210";
const { prompts } = await import("../lib/prompts.ts");

async function get(path) {
  const res = await fetch(BASE + path, { redirect: "manual" });
  const text = await res.text();
  return { status: res.status, text };
}

const checks = [];
function check(name, ok, extra = "") {
  checks.push({ name, ok, extra });
}

// 1. 首页
const home = await get("/");
check("首页 200", home.status === 200, `status=${home.status}`);
check("首页含今日精选", home.text.includes("今日精选"));
const cards = (home.text.match(/data-testid="prompt-card"/g) || []).length;
check("首页卡片数 > 0", cards > 0, `cards=${cards}`);
check("首页含五层 L0-L4", ["L0", "L1", "L2", "L3", "L4"].every((l) => home.text.includes(l)));
check("首页含标题钩子", home.text.includes("帮我做个PPT"));

// 2. 提示词库
const lib = await get("/library");
check("库页 200", lib.status === 200, `status=${lib.status}`);
const libCards = (lib.text.match(/data-testid="prompt-card"/g) || []).length;
check(`库页卡片数 = ${prompts.length}`, libCards === prompts.length, `cards=${libCards}`);
check("库页有搜索框", lib.text.includes('type="search"'));
check("库页有排序筛选", lib.text.includes("按评分"));

// 3. 五层地图
const layers = await get("/layers");
check("五层页 200", layers.status === 200, `status=${layers.status}`);
check(
  "五层页含 5 个锚点",
  ["L0", "L1", "L2", "L3", "L4"].every((l) => layers.text.includes(`id="${l}"`)),
);

// 4. 自测
const quiz = await get("/quiz");
check("自测页 200", quiz.status === 200, `status=${quiz.status}`);
check("自测显示第 1 题", quiz.text.replace(/<!--[\s\S]*?-->/g, "").includes("第 1 / 5 题"));

// 5. 详情页（逐条检查）
for (const p of prompts) {
  const r = await get(`/prompt/${p.id}`);
  const ok = r.status === 200 && r.text.includes(p.oneLiner.split("，")[0]);
  check(`详情 ${p.id}`, ok, `status=${r.status}`);
}

// 6. 未知 id 兜底
const bad = await get("/prompt/p-00000000-99");
check("未知 id 有兜底文案", bad.text.includes("没找到这条提示词"), `status=${bad.status}`);

const failed = checks.filter((c) => !c.ok);
for (const c of checks) {
  console.log(`${c.ok ? "PASS" : "FAIL"}  ${c.name}${c.extra ? "  (" + c.extra + ")" : ""}`);
}
console.log(`\n${checks.length - failed.length}/${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
