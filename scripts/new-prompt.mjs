/**
 * 新建一张提示词卡骨架：node scripts/new-prompt.mjs "标题"
 * 只打印骨架，不直接改 lib/prompts.ts —— 人工过审后再粘进去。
 */
const title = process.argv.slice(2).join(" ") || "这里写卡片标题";
const today = new Date();
const ymd = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, "0")}${String(
  today.getDate(),
).padStart(2, "0")}`;
const iso = `${ymd.slice(0, 4)}-${ymd.slice(4, 6)}-${ymd.slice(6, 8)}`;

const skeleton = `{
  id: "p-${ymd}-XX",
  title: ${JSON.stringify(title)},
  oneLiner: "一句话说清这条能帮你干成什么。",
  layer: 1,
  goal: "写作文案",
  tags: ["场景一", "场景二"],
  before: "新手原话",
  after: \`改写后的提示词（多行，用 {{变量}} 标出待替换内容）
【任务】……
【素材】{{贴入素材}}
【输出格式】……
【硬约束】缺数据时写「数据缺失」，不许编造\`,
  variables: [{ name: "贴入素材", hint: "说清该贴什么、贴多少" }],
  whyItWorks: ["为什么这一句有效", "为什么那个约束必要"],
  pitfalls: ["最容易踩的坑", "换模型的注意点"],
  models: ["deepseek"],
  source: { title: "一手来源标题", url: "https://", date: "YYYY-MM" },
  publishedAt: "${iso}",
  score: 4.0,
},
`;

console.log(skeleton);
