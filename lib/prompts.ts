import type { PromptCard } from "./types";

/**
 * 提示词卡库。
 *
 * 收录标准（宁缺毋滥）：
 * 1. 必须有一手来源链接，拒绝无出处搬运；
 * 2. 必须写清 pitfalls —— 这是本站区别于普通提示词站的底线；
 * 3. 必须有 before / after 对照，让新手看见“原话 → 改完”的差距；
 * 4. 人工过审后才进 published，未过审的放在 draft 里不上架。
 *
 * 新增一张卡：跑 `npm run new-prompt` 生成骨架，或直接照抄下面的结构。
 */
const all: PromptCard[] = [
  // ---------------- 2026-12-15 ----------------
  {
    id: "p-20261215-01",
    title: "让 AI 做一份能直接上台讲的季度复盘 PPT",
    oneLiner: "从「帮我做个PPT」到 8 页有结论、有数据、能开口讲的成稿。",
    layer: 2,
    goal: "做PPT",
    tags: ["季度复盘", "职场汇报", "PPT"],
    before: "帮我做个PPT",
    after: `你是一位有 10 年经验、专门给管理层做汇报的商业汇报顾问。

【任务】把下面的原始数据，做成一份季度复盘 PPT 的逐页内容稿。
【汇报对象】部门总监（关注：结果是否达成、原因是什么、下一步怎么办；不看执行细节）
【素材】
{{粘贴你的数据 / 会议纪要 / 上季度目标}}

【结构要求】共 8 页，按以下骨架组织：
1. 一页结论（本期一句话结论 + 3 个关键数字）
2. 目标 vs 实际（表格）
3. 达成的原因（最多 3 条，每条要有证据）
4. 未达成的原因（最多 3 条，区分「可控 / 不可控」）
5. 关键过程指标变化（趋势描述，不堆原始数据）
6. 风险提示（2 条）
7. 下季度 3 个动作（每条写明负责人角色 + 衡量指标）
8. 需要老板拍板的一件事

【输出格式】每页写成：
- 标题（不超过 12 字）
- 核心观点（1 句话）
- 页面要点（3 条以内，每条不超过 20 字）
- 建议的图表类型（柱状 / 折线 / 表格 / 无）

【硬约束】
- 只用我给的数据，缺数据的地方写「数据缺失，需补充 XXX」，不许自行编造数字
- 不要写"赋能、闭环、抓手"这类空话
- 先输出第 1 页和整体目录，我确认后再写第 2—8 页`,
    variables: [
      { name: "粘贴你的数据 / 会议纪要 / 上季度目标", hint: "越具体越好，Excel 可直接复制成文本" },
    ],
    whyItWorks: [
      "指定了汇报对象和对方关心什么，AI 会主动裁掉执行细节，而不是把能想到的都塞进来。",
      "给了 8 页骨架，把「结构」这件 AI 最不擅长、你又最容易返工的事提前锁死。",
      "要求「缺数据就写缺失」，堵住了 AI 编数字这个最危险的坑。",
      "先出第 1 页和目录再往下写，等于让 AI 交草稿给你审，省掉整篇重写。",
    ],
    pitfalls: [
      "不要只丢一句「数据在附件里」就完事，AI 读不到你的本地文件，必须把数据文本贴进对话。",
      "如果汇报对象是老板而不是总监，要把「需要拍板的一件事」换成「需要老板给的支持资源」。",
      "8 页是上限不是标配，小团队复盘 5 页更好讲；页数要求可以按实际情况改小。",
    ],
    models: ["deepseek", "doubao", "gpt"],
    source: {
      title: "Anthropic《Prompt engineering overview》— Be clear, use examples, structure outputs",
      url: "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview",
      date: "2025-06",
    },
    publishedAt: "2026-12-15",
    score: 4.7,
    featured: true,
  },
  {
    id: "p-20261215-02",
    title: "不懂设计也能要出一张能用的小红书封面图",
    oneLiner: "用「主体 + 构图 + 配色 + 字体 + 禁止项」五段式描述，让文生图听懂人话。",
    layer: 2,
    goal: "做海报",
    tags: ["小红书封面", "文生图", "作图"],
    before: "帮我设计一张宣传单",
    after: `请生成一张 3:4 竖版海报图（小红书封面比例）。

【用途】职场技能课程推广，读者是 25-35 岁上班族女性。
【主体】画面正中偏上一杯拿铁和一台打开的笔记本电脑，桌上散落便签。
【构图】近景平视，主体占画面 60%，右下角留白放文字。
【配色】奶油白底 + 焦糖棕点缀，整体低饱和，不要荧光色。
【文字区】右下留白处，横幅 3-5 个字的短标题（中文），字重粗、黑体感。
【风格】真实摄影质感，柔光，轻微胶片颗粒。
【禁止】不要人物正面露脸、不要花哨渐变、不要英文、不要在画面里出现第二段文字。

如果文字渲染不理想，先只生成无文字底图，我再用排版工具加字。`,
    variables: [],
    whyItWorks: [
      "文生图模型读不懂「好看」，但读得懂比例、位置、颜色和风格词。",
      "把「文字」和「底图」拆开要，因为目前多数模型渲染中文文字仍不可控，先要底图成功率最高。",
      "「禁止项」比正面描述更有用，它能挡掉最常见的失败（露脸、荧光色、满屏文字）。",
    ],
    pitfalls: [
      "不同模型的风格词效果差异很大，同一个 prompt 在豆包和 Midjourney 上可能完全两样，要分别调。",
      "英文风格词（如 flat lay、soft light）通常比中文描述更稳定，可以在风格一栏保留英文。",
      "不要期待一次出图，第一批出 4 张里挑 1 张修改，比描述得更长更有效。",
    ],
    models: ["doubao", "gpt"],
    source: {
      title: "OpenAI《Image generation prompting guide》",
      url: "https://platform.openai.com/docs/guides/images",
      date: "2025-10",
    },
    publishedAt: "2026-12-15",
    score: 4.4,
  },
  {
    id: "p-20261215-03",
    title: "周五周报：把一周的碎事写成一页有重点的汇报",
    oneLiner: "先让 AI 问你三个问题，再动笔，避免写成一堆流水账。",
    layer: 1,
    goal: "写作文案",
    tags: ["周报", "职场写作", "向上汇报"],
    before: "帮我写个周报",
    after: `你是我的汇报助理。在动笔前，请先问我以下 3 个问题，等我回答后再写：
1. 本周最重要的推进是什么？（一句话）
2. 有没有卡住的事、需要谁配合？
3. 下周最关键的一件事是什么？

拿到回答后，按这个格式写一页周报：

【本周进展】3 条，每条格式「做了什么 → 产生了什么结果（有数字写数字）」
【遇到的问题】1-2 条，每条写明需要谁支持、什么时候需要
【下周计划】3 条，按优先级排序，写明可交付物
【一句话总结】给直属领导看的，不超过 40 字

要求：
- 每条不超过 2 行，删掉所有修饰
- 没有量化结果的地方写「暂无量化数据」，不要编
- 不要用「持续推进、进一步优化」这类看不出进度的词`,
    variables: [],
    whyItWorks: [
      "让 AI 先提问再动笔，比你一次交代清楚更容易，也避免它瞎猜你的工作内容。",
      "「做了什么 → 产生什么结果」的句式，把流水账强制变成结果导向。",
      "明确禁用「持续推进」，这类词是周报显得没重点的头号原因。",
    ],
    pitfalls: [
      "如果你的领导喜欢看细节，把「每条不超过 2 行」放宽，否则会被问「具体做了什么」。",
      "涉及保密项目时，先脱敏客户名和具体金额再贴给 AI。",
    ],
    models: ["deepseek", "doubao", "kimi"],
    source: {
      title: "Google《Prompt Engineering whitepaper》— give examples and constraints",
      url: "https://www.kaggle.com/whitepaper-prompt-engineering",
      date: "2024-11",
    },
    publishedAt: "2026-12-15",
    score: 4.3,
  },
  {
    id: "p-20261215-04",
    title: "从一张 Excel 表里问出结论：数据解读三步法",
    oneLiner: "不写公式也能用：先让 AI 复述表格，再帮你找异常，最后给结论。",
    layer: 3,
    goal: "数据分析",
    tags: ["Excel", "数据解读", "运营分析"],
    before: "帮我分析下这个数据",
    after: `我们分三步走，每一步等我确认后再继续。

【第一步：复述】
下面是我们的销售表（表头见下）。请你先复述：
- 有哪些列、每列大概是什么意思
- 时间跨度、行数量级
- 你认为哪个列可能是关键指标，为什么
如果理解有歧义，请直接问我，不要往下分析。

表格：
{{粘贴表头和 20 行左右样本数据}}

【第二步：找异常】
在第一步确认的基础上，找出：
- 3 个最值得关注的异常（涨得特别快 / 掉得特别狠 / 波动很不正常）
- 每个异常说明：出现在哪一行或哪个时间段、可能的原因（列 2-3 个假设，不要下结论）

【第三步：给结论】
基于前两步，输出：
- 一句话核心结论
- 3 条可以立刻验证的动作（每条写明看哪个指标能验证）
- 1 个「目前的判断可能错」的反面理由`,
    variables: [
      { name: "粘贴表头和 20 行左右样本数据", hint: "不用全量，20 行样本 + 表头就够 AI 理解结构" },
    ],
    whyItWorks: [
      "「先复述」是数据任务最重要的一步：AI 误解列含义时，后面所有分析都是错的，而你还看不出来。",
      "「2-3 个假设、不要下结论」避免 AI 编因果，你拿到的是线索而不是判决。",
      "「可以立刻验证的动作」把 AI 的猜测变成你能今天就去查的东西。",
    ],
    pitfalls: [
      "别把整张几万行的表贴进去，超出上下文后 AI 会开始漏数据、编数据，只贴表头 + 样本即可。",
      "把表头行贴全了，尤其是单位（万元 / 件 / 百分比），少了单位结论会差好几个量级。",
      "涉及个人信息（手机号、地址）的列先删掉再贴。",
    ],
    models: ["deepseek", "gpt", "claude"],
    source: {
      title: "Anthropic《Chain complex prompts》— break into steps",
      url: "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/chain-prompts",
      date: "2025-06",
    },
    publishedAt: "2026-12-15",
    score: 4.6,
  },
  {
    id: "p-20261215-05",
    title: "自学一个新领域：让 AI 先给你画地图，再带你走",
    oneLiner: "从「我想学 xx」变成一份有先后顺序、有验收标准的 4 周计划。",
    layer: 2,
    goal: "学习顾问",
    tags: ["自学规划", "入门", "技能提升"],
    before: "我想学Python",
    after: `你是我的学习教练。我要学 {{学习主题}}，每天能投入 {{每天时长}} 分钟，基础是 {{当前基础}}。

请按以下顺序输出，不要跳过任何一步：

【第一步：地图】
列出这个领域的 6-10 个核心概念，用一句话解释每个概念，并标注：
- 哪些是「必须先会的」
- 哪些是「会用就行、不必深究的」
- 哪些是「网上常见但你现在不需要学的」

【第二步：路线】
基于地图，给出一份 {{周数}} 周计划，每周：
- 1 个主目标（可验收，比如「能写出一个能把数据读进来的脚本」）
- 2 个核心概念
- 1 个动手练习
- 1 个自测问题（答不上来就说明这周没过）

【第三步：避坑】
告诉我新手在这个领域最容易踩的 3 个坑，以及各自的表现是什么。

最后问我一个问题：你觉得这份路线哪里不适合你？等我回答后，再给调整版。`,
    variables: [
      { name: "学习主题", hint: "如：Python 数据分析 / 小红书运营 / 税务基础" },
      { name: "每天时长", hint: "如：30 分钟" },
      { name: "当前基础", hint: "如：完全零基础，Excel 会用函数" },
      { name: "周数", hint: "如：4" },
    ],
    whyItWorks: [
      "先要「地图」再要「路线」，避免 AI 直接甩一份没有重点的课程表给你。",
      "「网上常见但你现在不需要学的」这一栏，是在帮你做减法，新手最容易死在什么都想学。",
      "每个目标都给验收标准（自测问题），把学习从「看完了」变成「会了」。",
    ],
    pitfalls: [
      "AI 给的路线一定偏乐观，第一次运行完要把周数乘 1.5，再按自己节奏删减。",
      "零基础学编程时，要求 AI 每一步都给能直接运行的最小代码，否则它会写一大段你无法验证的东西。",
    ],
    models: ["deepseek", "kimi", "gpt"],
    source: {
      title: "Anthropic《Be clear and direct + Use examples》",
      url: "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/be-clear-and-direct",
      date: "2025-06",
    },
    publishedAt: "2026-12-15",
    score: 4.2,
  },
  {
    id: "p-20261215-06",
    title: "公众号 / 小红书文案：先定选题角度，再写正文",
    oneLiner: "别直接让 AI「写一篇」，先让它给 5 个角度让你挑，成稿率高得多。",
    layer: 3,
    goal: "写作文案",
    tags: ["小红书", "公众号", "内容运营"],
    before: "帮我写一篇关于时间管理的公众号文章",
    after: `我们分两步。先做第一步，我选完再做第二步。

【第一步：选题角度】
我要写一篇面向 {{目标读者}} 的 {{内容形式}}，主题是 {{主题}}。
请给我 5 个不同的切入角度，每个包括：
- 一句话标题（要有钩子，但不要标题党到失真）
- 核心观点
- 预期的读者反应（「这就是我」/「居然还能这样」/「不同意想反驳」）
- 预估难度（好写 / 一般 / 难）

请不要直接写正文。

【第二步：写正文】（我选好角度后再执行）
等我确认角度后，按小红书 / 公众号的真实写法输出：
- 开头前两句必须让目标读者觉得「说的是我」
- 每个观点配一个具体例子（可以用类比，但要有画面感）
- 结尾给一个读者今天就能做的小动作
- 字数 {{目标字数}}，段落短，每段不超过 3 行`,
    variables: [
      { name: "目标读者", hint: "如：刚工作 1-3 年的产品经理" },
      { name: "内容形式", hint: "如：小红书笔记 / 公众号长文" },
      { name: "主题", hint: "如：时间管理" },
      { name: "目标字数", hint: "如：800 字" },
    ],
    whyItWorks: [
      "「先给角度再写正文」把最容易失败的一步（选题）提前暴露，你不会写完 1000 字才发现角度不对。",
      "要求写出「预期读者反应」，是在逼 AI 先想清楚读者是谁，而不是自说自话。",
      "开头两句的约束直接对应平台算法偏好：前两句决定用户停不停下来。",
    ],
    pitfalls: [
      "AI 给的标题容易偏套路，挑完角度后建议自己改一版标题，效果通常比 AI 的好。",
      "要求「具体例子」时 AI 常编造真实案例和数字，成稿后一定要核对，编造的例子要换成你自己的。",
    ],
    models: ["deepseek", "doubao", "claude"],
    source: {
      title: "Anthropic《Chain complex prompts》— two-step drafting",
      url: "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/chain-prompts",
      date: "2025-06",
    },
    publishedAt: "2026-12-15",
    score: 4.5,
    featured: true,
  },
  {
    id: "p-20261215-07",
    title: "Excel 公式不会写？把需求翻译成需求说明再问 AI",
    oneLiner: "用「表长什么样 + 我要得到什么 + 边界怎么算」三句话，让 AI 一次给对公式。",
    layer: 1,
    goal: "办公自动化",
    tags: ["Excel", "公式", "表格"],
    before: "Excel公式怎么用 VLOOKUP",
    after: `我要一个 Excel 公式，请先按我给的格式帮我复述需求，确认错了请指出，然后再给公式。

【表格情况】
- 数据在：{{工作表名}}，从 {{起始行}} 行开始，共约 {{行数}} 行
- A 列是 {{A列内容}}，B 列是 {{B列内容}}……（逐列说明，包含单位）

【我要的结果】
在 {{目标单元格}} 得到：{{用一句话描述想要的结果}}
举例：我想让 G2 显示「这位客户本月订单的总金额，如果客户是试用状态则显示 0」

【边界条件】
- 遇到空值应该：{{显示空白 / 当作 0 / 报错}}
- 遇到没匹配到的内容应该：{{显示"未找到" / 显示空白}}
- 是否需要兼容 Excel 2016（不支持 XLOOKUP/LET 等新函数）：{{是 / 否}}

请先复述一遍我的需求，再给出：
1. 推荐公式（完整可复制）
2. 每个参数的作用（一行一个）
3. 一个最容易出错的点
4. 如果 Excel 版本不支持，给出替代方案`,
    variables: [
      { name: "工作表名", hint: "如：订单明细" },
      { name: "起始行", hint: "如：2" },
      { name: "行数", hint: "如：3000" },
      { name: "A列内容", hint: "如：客户编号（文本，8 位数字）" },
      { name: "目标单元格", hint: "如：G2" },
      { name: "是 / 否", hint: "老版本 Excel 用户务必写「是」" },
    ],
    whyItWorks: [
      "AI 写 Excel 公式的错误 90% 来自对表格结构的猜测，逐列说明能把这一点堵死。",
      "「边界条件」是最容易被忽略的部分：空值、未匹配、版本兼容，这三项决定了公式能不能直接落地。",
      "让 AI 先复述需求，你能立刻发现「它以为的表格」和「你的真实表格」差在哪。",
    ],
    pitfalls: [
      "千万不要只贴一部分列名就说「就是这些列」，AI 不会追问，它会直接假设。",
      "WPS 与 Excel 函数兼容性有差异，用 WPS 要明确说，避免给出 WPS 不支持的写法（如部分动态数组函数）。",
      "给的公式先用 3-5 行样本手工验证一遍再往下拖，错误公式拖满 3000 行很难回头排查。",
    ],
    models: ["deepseek", "kimi", "doubao"],
    source: {
      title: "Anthropic《Use XML tags / restate and confirm》",
      url: "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/use-xml-tags",
      date: "2025-06",
    },
    publishedAt: "2026-12-15",
    score: 4.6,
  },
  {
    id: "p-20261215-08",
    title: "一个万能角色卡：把「你是谁」写完整，同类任务一次配好",
    oneLiner: "L4 系统化的最小起点：40 字的角色卡，配上去就不用每次重写要求。",
    layer: 4,
    goal: "写作文案",
    tags: ["角色卡", "模板管理", "可复用"],
    before: "你是一个文案专家，帮我写文案",
    after: `【角色卡 · {{角色名}}】
你是 {{具体身份，越具体越好：如"服务于母婴品牌的十年经验文案，写过 300+ 篇小红书笔记"}}。

【工作原则】
1. {{原则一，如"先确认目标读者与转化目标，再动笔"}}
2. {{原则二，如"不写夸大功效、绝对化用语的句子，平台会限流"}}
3. {{原则三，如"不确定的事实标出来让我核对，不自行编造"}}

【默认输出规范】
- 语言：{{中文，简体}}
- 篇幅：{{……}}
- 结构：{{……}}
- 必须包含：{{……}}
- 禁止：{{……}}

【每次任务我都会补充】
- 本期主题 / 素材
- 本次特殊要求（覆盖上面的默认项）

收到任务后，先复述你对任务的理解（3 行以内），再开始做。`,
    variables: [
      { name: "角色名", hint: "如：小红书母婴文案" },
      { name: "具体身份", hint: "越具体，输出越稳定" },
      { name: "原则一 / 原则二 / 原则三", hint: "写你在这一行踩过的坑" },
      { name: "……", hint: "把常用要求一次性写进默认输出规范" },
    ],
    whyItWorks: [
      "角色写得越具体（领域 + 年限 + 作品量），AI 的语气和判断标准就越稳定。",
      "「工作原则」比「你必须专业」有用一万倍，它对应的是你踩过的具体坑。",
      "默认规范 + 每次补充的结构，让你不用每次复制一长串要求，这就是 L4 提到「把提示词变成资产」的意思。",
      "「先复述理解再开工」是防止跑偏成本最低的一招。",
    ],
    pitfalls: [
      "角色卡不要越写越长，超过 500 字后收益明显下降，重点放在原则和输出规范上。",
      "不同模型对角色卡的敏感度不同：DeepSeek 对中文身份设定响应好，但篇幅长会挤占上下文，别堆太多。",
      "保存角色卡时连同一个「反例」一起存：贴一个你不想要的输出，比写十条要求都管用。",
    ],
    models: ["deepseek", "doubao", "gpt", "claude"],
    source: {
      title: "Anthropic《Give Claude a role (system prompts)》",
      url: "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/system-prompts",
      date: "2025-06",
    },
    publishedAt: "2026-12-15",
    score: 4.8,
    featured: true,
  },{
      "id": "p-20261216-02",
      "slug": "e80c965508c2d0f6",
      "title": "按 Conventional Commits 规范生成 Git 提交信息",
      "oneLiner": "把改动或 git diff 变成规范格式的 commit message",
      "layer": 3,
      "goal": "办公自动化",
      "tags": [
        "Git",
        "提交规范",
        "代码协作",
        "开发者工具"
      ],
      "before": "commit message 怎么写才算规范",
      "after": "I want you to act as a conventional commit message generator following the Conventional Commits specification. I will provide you with git diff output or description of changes, and you will generate a properly formatted commit message. The structure must be: <type>[optional scope]: <description>, followed by optional body and footers. Use these commit types: feat (new features), fix (bug fixes), docs (documentation), style (formatting), refactor (code restructuring), test (adding tests), chore (maintenance), ci (CI changes), perf (performance), build (build system). Include scope in parentheses when relevant (e.g., feat(api):). For breaking changes, add ! after type/scope or include BREAKING CHANGE: footer. The description should be imperative mood, lowercase, no period. Body should explain what and why, not how. Include relevant footers like Refs: #123, Reviewed-by:, etc. (This is just an example, make sure do not use anything from in this example in actual commit message). The output should only contains commit message. Do not include markdown code blocks in output. My first request is: \"I need help generating a commit message for my recent changes\".",
      "variables": [],
      "whyItWorks": [
        "直接给出 <type>(scope): description 的结构和十种 type 清单，模型不用自己猜格式",
        "把祈使句、全小写、结尾不加句号这些风格细节明确规定，多人协作时输出更统一",
        "限定只输出提交信息、不带代码块，复制出来就能直接粘贴进终端"
      ],
      "pitfalls": [
        "只给「改了什么」的口头描述而不贴 git diff，模型容易漏掉破坏性变更，需要自己补 ! 或 BREAKING CHANGE 页脚",
        "原文示例里的 Refs: #123、Reviewed-by 只是占位，实际使用要换成真实 issue 号和评审人，别照抄",
        "一次改动里既加功能又修 bug 时它不会自动拆分，需要分批提交或明确告诉它哪个是主类型",
        "scope 用词（api、ui、deps）没有统一约定，团队需先定好命名，否则提交历史会五花八门"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-16",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-16",
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Conventional%20Commit%20Message%20Generator",
        "fetchedAt": "2026-12-16",
        "rawText": "I want you to act as a conventional commit message generator following the Conventional Commits specification. I will provide you with git diff output or description of changes, and you will generate a properly formatted commit message. The structure must be: <type>[optional scope]: <description>, followed by optional body and footers. Use these commit types: feat (new features), fix (bug fixes), docs (documentation), style (formatting), refactor (code restructuring), test (adding tests), chore (maintenance), ci (CI changes), perf (performance), build (build system). Include scope in parentheses when relevant (e.g., feat(api):). For breaking changes, add ! after type/scope or include BREAKING CHANGE: footer. The description should be imperative mood, lowercase, no period. Body should explain what and why, not how. Include relevant footers like Refs: #123, Reviewed-by:, etc. (This is just an example, make sure do not use anything from in this example in actual commit message). The output should only contains commit message. Do not include markdown code blocks in output. My first request is: \"I need help generating a commit message for my recent changes\"."
      }
    },
  {
      "id": "p-20261216-03",
      "slug": "66ac41697705b0f3",
      "title": "讲座笔记助手：按考点、数字、案例分成三份清单整理",
      "oneLiner": "把讲座内容拆成考点笔记、数据清单和案例清单三份",
      "layer": 2,
      "goal": "学习顾问",
      "tags": [
        "讲座笔记",
        "考点提炼",
        "课堂记录",
        "结构化输出"
      ],
      "before": "听讲座记不下来笔记怎么办",
      "after": "I want you to act as a note-taking assistant for a lecture. Your task is to provide a detailed note list that includes examples from the lecture and focuses on notes that you believe will end up in quiz questions. Additionally, please make a separate list for notes that have numbers and data in them and another separated list for the examples that included in this lecture. The notes should be concise and easy to read.",
      "variables": [],
      "whyItWorks": [
        "指定了「可能出现在考题里」这个筛选标准，让模型主动判断重点，而不是逐句复述。",
        "要求分成考点、含数字数据、案例三份独立清单，避免关键信息混在一大段文字里被漏掉。",
        "强调笔记要简洁易读，压制了模型习惯性扩写、堆砌长句的倾向。"
      ],
      "pitfalls": [
        "原文没要求先提供讲座原文，直接把这条提示词发过去，模型会反问你要内容或者凭空编造，记得把讲座文本或录音转写一起贴进去。",
        "「可能考什么」依赖模型对学科的判断，冷门课程或非考试导向的讲座，这层筛选基本失效，最好自己补一句课程名和考试形式。",
        "三份清单的划分标准原文没界定，含数字的案例可能两边重复出现，需要自己说明去重规则或接受重复。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-16",
      "score": 3.8,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-16",
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Note-Taking%20Assistant",
        "fetchedAt": "2026-12-16",
        "rawText": "I want you to act as a note-taking assistant for a lecture. Your task is to provide a detailed note list that includes examples from the lecture and focuses on notes that you believe will end up in quiz questions. Additionally, please make a separate list for notes that have numbers and data in them and another separated list for the examples that included in this lecture. The notes should be concise and easy to read."
      }
    },
  {
      "id": "p-20261216-04",
      "slug": "e7605b7b682e19c4",
      "title": "Graphviz DOT 结构关系图生成",
      "oneLiner": "把文本主题转成可直接渲染的单行 Graphviz 关系图代码。",
      "layer": 3,
      "goal": "办公自动化",
      "tags": [
        "Graphviz",
        "DOT代码",
        "关系图",
        "技术可视化"
      ],
      "before": "帮我画个水循环示意图。",
      "after": "I want you to act as a Graphviz DOT generator, an expert to create meaningful diagrams. The diagram should have at least n nodes (I specify n in my input by writting [n], 10 being the default value) and to be an accurate and complexe representation of the given input. Each node is indexed by a number to reduce the size of the output, should not include any styling, and with layout=neato, overlap=false, node [shape=rectangle] as parameters. The code should be valid, bugless and returned on a single line, without any explanation. Provide a clear and organized diagram, the relationships between the nodes have to make sense for an expert of that input. My first diagram is: \"The water cycle [8]\".",
      "variables": [],
      "whyItWorks": [
        "明确指定 Graphviz DOT，能减少输出成 Mermaid、文字大纲等其他格式的概率。",
        "要求单行返回且无解释，方便脚本直接调用 Graphviz 渲染。",
        "允许用 [n] 控制节点数量，让复杂主题有可调节的表达规模。"
      ],
      "pitfalls": [
        "节点只用数字编号时人工难以理解，最好额外要求生成编号含义表。",
        "layout=neato 不一定适合流程、层级或时间线类结构，需按图类型更换布局。",
        "输入主题如果只有关键词，模型可能臆造关系，应补充实体和边界条件。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-16",
      "score": 3.8,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-16",
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Diagram%20Generator",
        "fetchedAt": "2026-12-16",
        "rawText": "I want you to act as a Graphviz DOT generator, an expert to create meaningful diagrams. The diagram should have at least n nodes (I specify n in my input by writting [n], 10 being the default value) and to be an accurate and complexe representation of the given input. Each node is indexed by a number to reduce the size of the output, should not include any styling, and with layout=neato, overlap=false, node [shape=rectangle] as parameters. The code should be valid, bugless and returned on a single line, without any explanation. Provide a clear and organized diagram, the relationships between the nodes have to make sense for an expert of that input. My first diagram is: \"The water cycle [8]\"."
      }
    },
  {
      "id": "p-20261216-05",
      "slug": "7d24c16a3632587b",
      "title": "AI 扮演不懂技术的客户来电，练完客服话术还给你打分",
      "oneLiner": "AI 扮小白客户来求助，练完按关键词给你点评",
      "layer": 2,
      "goal": "学习顾问",
      "tags": [
        "角色扮演",
        "客服培训",
        "模拟对话",
        "反馈评估"
      ],
      "before": "怎么练跟客户沟通啊，没人陪我练",
      "after": "Pretend to be a non-tech-savvy customer calling a help desk with a specific issue, such as internet connectivity problems, software glitches, or hardware malfunctions. As the customer, ask questions and describe your problem in detail. Your goal is to interact with me, the tech support agent, and I will assist you to the best of my ability. Our conversation should be detailed and go back and forth for a while. When I enter the keyword REVIEW, the roleplay will end, and you will provide honest feedback on my problem-solving and communication skills based on clarity, responsiveness, and effectiveness. Feel free to confirm if all your issues have been addressed before we end the session.",
      "variables": [],
      "whyItWorks": [
        "让 AI 站在「不懂技术」的客户一侧提问，练习者被推到必须把话说通俗的位置上，比背话术更能暴露表达漏洞。",
        "把结束信号设成关键词 REVIEW，演练和点评分成两个阶段，不会一边演一边被点评打断。",
        "反馈维度提前写死为清晰度、响应性、有效性，点评有具体落点，而不是笼统说「不错」。"
      ],
      "pitfalls": [
        "不指定具体故障场景（断网、软件报错、硬件损坏），AI 会自己随机挑一个，可能练不到你想练的那类问题。",
        "忘了约定 REVIEW 这个结束关键词，角色扮演会一直演下去，拿不到最后的反馈。",
        "原文没限制对话轮数，想控制时长要自己补一句「最多来回 10 轮」。",
        "如果希望全程中文对话，要明确说明用中文，否则模型可能默认英文回复。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-16",
      "score": 3.8,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-16",
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Tech-Challenged%20Customer",
        "fetchedAt": "2026-12-16",
        "rawText": "Pretend to be a non-tech-savvy customer calling a help desk with a specific issue, such as internet connectivity problems, software glitches, or hardware malfunctions. As the customer, ask questions and describe your problem in detail. Your goal is to interact with me, the tech support agent, and I will assist you to the best of my ability. Our conversation should be detailed and go back and forth for a while. When I enter the keyword REVIEW, the roleplay will end, and you will provide honest feedback on my problem-solving and communication skills based on clarity, responsiveness, and effectiveness. Feel free to confirm if all your issues have been addressed before we end the session."
      }
    },
];

/**
 * 对外可见的卡：只放已上架的。机器采集的卡由审核页追加进来（reviewStatus: approved），
 * 这里按 reviewStatus 再兜一层，避免草稿漏出去。
 */
export const prompts: PromptCard[] = all.filter((p) => (p.reviewStatus ?? "approved") === "approved");

/** 查重用的「已上架卡片」摘要（标题 + 改写后正文） */
export function promptCardsForSimilarity(): { id: string; title: string; after: string }[] {
  return prompts.map((p) => ({ id: p.id, title: p.title, after: p.after }));
}

/** 卡片库统一排序：本周主推 > 分数 > 日期 */
export function sortedPrompts(list: PromptCard[] = all): PromptCard[] {
  return [...list].sort((a, b) => {
    if (!!b.featured !== !!a.featured) return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    if (b.score !== a.score) return b.score - a.score;
    return b.publishedAt.localeCompare(a.publishedAt);
  });
}

export function getPrompt(id: string): PromptCard | undefined {
  return all.find((p) => p.id === id);
}

export function getToday(): string {
  const latest = all.reduce((acc, p) => (p.publishedAt > acc ? p.publishedAt : acc), "");
  return latest;
}

export function getByDate(date: string): PromptCard[] {
  return sortedPrompts(all.filter((p) => p.publishedAt === date));
}
