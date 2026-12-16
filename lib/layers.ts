import type { LayerInfo, GoalInfo, ModelKey } from "./types";

/**
 * 五层模型是全站骨架：新手不是缺提示词，是不知道自己卡在哪一层。
 */
export const LAYERS: LayerInfo[] = [
  {
    level: 0,
    name: "直呼型",
    nickname: "只下命令，不给材料",
    typical: "帮我做个PPT",
    diagnosis:
      "你把 AI 当成了许愿池。它不知道给谁看、要放什么内容、长什么样，只能拿一堆通用废话填满你。",
    upgrade: "先补三样东西：给谁看（受众）、拿什么做（素材）、要什么样（格式与篇幅）。",
    action: "补要素，进入 L1",
  },
  {
    level: 1,
    name: "补要素型",
    nickname: "说清任务，说清对象",
    typical: "帮我做个PPT，公司季度复盘用，8页，讲给部门总监听",
    diagnosis:
      "你已经能拿到能用的结果了，但每次都要现场现编一套要求，换个场景又得重新想一遍。",
    upgrade: "把「角色 + 目标 + 受众 + 约束 + 输出格式」五要素固定成模板，下次直接套用。",
    action: "套模板，进入 L2",
  },
  {
    level: 2,
    name: "给范例型",
    nickname: "给 AI 一个参照物",
    typical: "照这份优秀报告的写法，把我的数据写成同样风格",
    diagnosis:
      "你开始会「喂例子」了，这是质变的一步：AI 擅长模仿结构，不擅长凭空懂你的审美。",
    upgrade: "例子要选对（结构清晰、风格统一），并且要明确告诉 AI「只学结构，不抄内容」。",
    action: "做拆解，进入 L3",
  },
  {
    level: 3,
    name: "分步编排型",
    nickname: "把大任务拆成几轮",
    typical: "先列大纲给我确认，再逐页写，最后统一润色语言",
    diagnosis:
      "你已经会像带实习生一样带 AI 了：分轮次、每轮只干一件事、每轮检查一下再往下走。",
    upgrade: "把多轮流程沉淀成一套可复用的对话脚本，下次一口气跑完。",
    action: "固化成脚本，进入 L4",
  },
  {
    level: 4,
    name: "系统化型",
    nickname: "把提示词变成你的资产",
    typical: "固定角色卡 + 固定输出规范 + 变量化，存进自己的提示词库",
    diagnosis:
      "你不再「用」提示词，而是在「造」提示词。同一个模板配上不同变量，就能覆盖一整类工作。",
    upgrade: "持续维护版本，记录哪条对哪个模型有效，把经验沉淀成自己的方法。",
    action: "开始积累自己的提示词库",
  },
];

export const GOALS: GoalInfo[] = [
  { key: "做PPT", emoji: "📊", desc: "汇报、复盘、方案、路演" },
  { key: "做海报", emoji: "🎨", desc: "宣传单、朋友圈图、活动物料" },
  { key: "写作文案", emoji: "✍️", desc: "公众号、小红书、周报、邮件" },
  { key: "数据分析", emoji: "📈", desc: "看懂表格、找结论、写解读" },
  { key: "办公自动化", emoji: "⚙️", desc: "Excel 公式、脚本、批量处理" },
  { key: "学习顾问", emoji: "📚", desc: "自学规划、讲明白一个概念" },
  { key: "生活助手", emoji: "🧭", desc: "决策、计划、日常琐事" },
];

export const MODEL_LABEL: Record<ModelKey, string> = {
  deepseek: "DeepSeek",
  doubao: "豆包",
  gpt: "ChatGPT",
  claude: "Claude",
  kimi: "Kimi",
  tongyi: "通义千问",
};

export const LAYER_SHORT = ["L0", "L1", "L2", "L3", "L4"];
