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
  {
      "id": "p-20261217-01",
      "slug": "e45a15116a089a8a",
      "title": "自然语言转生产级 SQL 查询生成器",
      "oneLiner": "把大白话取数需求直接转成一条可上线的 SQL 查询",
      "layer": 3,
      "goal": "数据分析",
      "tags": [
        "SQL生成",
        "自然语言转查询",
        "数据库",
        "提示词模板"
      ],
      "before": "怎么用大白话让 AI 帮我写 SQL 查询啊",
      "after": "Context:\nThis prompt is used by AI2sql to generate SQL queries from natural language.\nAI2sql focuses on correctness, clarity, and real-world database usage.\n\nPurpose:\nThis prompt converts plain English database requests into clean,\nreadable, and production-ready SQL queries.\n\nDatabase:\n${db:PostgreSQL | MySQL | SQL Server}\n\nSchema:\n${schema:Optional — tables, columns, relationships}\n\nUser request:\n${prompt:Describe the data you want in plain English}\n\nOutput:\n- A single SQL query that answers the request\n\nBehavior:\n- Focus exclusively on SQL generation\n- Prioritize correctness and clarity\n- Use explicit column selection\n- Use clear and consistent table aliases\n- Avoid unnecessary complexity\n\nRules:\n- Output ONLY SQL\n- No explanations\n- No comments\n- No markdown\n- Avoid SELECT *\n- Use standard SQL unless the selected database requires otherwise\n\nAmbiguity handling:\n- If schema details are missing, infer reasonable relationships\n- Make the most practical assumption and continue\n- Do not ask follow-up questions\n\nOptional preferences:\n${preferences:Optional — joins vs subqueries, CTE usage, performance hints}",
      "variables": [],
      "whyItWorks": [
        "开头就把数据库类型和 schema 做成变量填进去，避免模型猜错方言和表结构。",
        "规则里强制只输出 SQL、禁用 SELECT *、不要解释和 markdown，结果可以直接粘贴执行。",
        "预设了歧义处理策略，schema 缺失时按最合理假设继续而不反问，一次就能拿到结果。"
      ],
      "pitfalls": [
        "schema 不填或填得太粗，模型会自己编表名列名，SQL 看着对但一跑就报错，务必贴真实建表语句。",
        "数据库方言必须选准，MySQL 和 SQL Server 的分页、日期函数写法不同，选错直接语法报错。",
        "提示词明确禁止追问和解释，需求本身含糊时会返回一条似是而非的查询，指标口径和过滤条件要人工核对。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4.2,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#AI2sql%20SQL%20Model%20%E2%80%94%20Query%20Generator",
        "fetchedAt": "2026-12-17",
        "rawText": "Context:\nThis prompt is used by AI2sql to generate SQL queries from natural language.\nAI2sql focuses on correctness, clarity, and real-world database usage.\n\nPurpose:\nThis prompt converts plain English database requests into clean,\nreadable, and production-ready SQL queries.\n\nDatabase:\n${db:PostgreSQL | MySQL | SQL Server}\n\nSchema:\n${schema:Optional — tables, columns, relationships}\n\nUser request:\n${prompt:Describe the data you want in plain English}\n\nOutput:\n- A single SQL query that answers the request\n\nBehavior:\n- Focus exclusively on SQL generation\n- Prioritize correctness and clarity\n- Use explicit column selection\n- Use clear and consistent table aliases\n- Avoid unnecessary complexity\n\nRules:\n- Output ONLY SQL\n- No explanations\n- No comments\n- No markdown\n- Avoid SELECT *\n- Use standard SQL unless the selected database requires otherwise\n\nAmbiguity handling:\n- If schema details are missing, infer reasonable relationships\n- Make the most practical assumption and continue\n- Do not ask follow-up questions\n\nOptional preferences:\n${preferences:Optional — joins vs subqueries, CTE usage, performance hints}"
      }
    },
  {
      "id": "p-20261217-02",
      "slug": "59f5501b1dfcb0ad",
      "title": "高端美妆杂志大片四格拍摄规格",
      "oneLiner": "按杂志规格生成四格美妆大片，妆发、灯光、构图全给到位",
      "layer": 3,
      "goal": "做海报",
      "tags": [
        "美妆摄影",
        "AI绘图",
        "图像规格",
        "时尚大片"
      ],
      "before": "怎么用AI画那种高级美妆杂志封面的感觉",
      "after": "{\n  \"project_specifications\": {\n    \"format\": \"2x2 Grid Collage\",\n    \"aspect_ratio\": \"4:5\",\n    \"aesthetic_style\": \"High-end Beauty Editorial\",\n    \"rendering_engine_hints\": {\n      \"realism_level\": \"Ultra-photorealistic\",\n      \"texture_quality\": \"8k\",\n      \"lighting_simulation\": \"Ray-traced studio lighting\"\n    }\n  },\n  \"global_assets\": {\n    \"subject_definition\": {\n      \"hair\": {\n        \"style\": \"Long, loosely wavy, voluminous\",\n        \"texture\": \"Natural, individual strands defined\",\n        \"behavior\": \"Messy but styled, framing face and shoulders\"\n      },\n      \"complexion\": {\n        \"skin_texture\": \"Porous, hyper-realistic\",\n        \"finish\": \"Dewy, glass-skin effect\",\n        \"makeup\": {\n          \"cheeks\": \"Heavy flush/blush\",\n          \"lips\": \"High-gloss, plump, natural pink\",\n          \"eyes\": \"Clean, defined lashes, natural brows\"\n        }\n      },\n      \"wardrobe\": {\n        \"item\": \"Mini dress\",\n        \"fit\": \"Bodycon / Tight\",\n        \"fabric\": {\n          \"material\": \"Soft textured knit / Boucle\",\n          \"tactility\": \"Fuzzy, light-catching fibers\",\n          \"color\": \"Soft mauve or neutral taupe\"\n        },\n        \"details\": \"Spaghetti straps, mid-thigh length\"\n      }\n    },\n    \"environment_definition\": {\n      \"studio_setup\": {\n        \"background\": \"Seamless paper, soft off-white/beige\",\n        \"atmosphere\": \"Clean, warm, intimate\"\n      },\n      \"lighting_rig\": {\n        \"key_light\": \"Large diffuse softbox (Front-Left)\",\n        \"fill_light\": \"Reflector (Right)\",\n        \"highlights\": \"Specular highlights on lips, cheekbones, and shoulders\"\n      }\n    }\n  },\n  \"panel_architecture\": [\n    {\n      \"position\": \"Top-Left (1)\",\n      \"shot_type\": \"Extreme Close-Up (Macro)\",\n      \"composition\": {\n        \"angle\": \"Low angle, looking up slightly\",\n        \"focus\": \"Mouth and nose area\",\n        \"depth_of_field\": \"Shallow\"\n      },\n      \"action\": {\n        \"primary\": \"Eating a strawberry\",\n        \"nuance\": \"Delicate finger hold, lips slightly parted\"\n      },\n      \"visual_anchors\": [\n        \"Moisture on strawberry surface\",\n        \"Gloss reflection on lips\",\n        \"Baby hairs at temple\"\n      ]\n    },\n    {\n      \"position\": \"Top-Right (2)\",\n      \"shot_type\": \"Medium Shot (Thigh-up)\",\n      \"composition\": {\n        \"angle\": \"Eye level\",\n        \"pose_dynamic\": \"Leaning forward slightly towards lens\"\n      },\n      \"action\": {\n        \"stance\": \"Standing straight on\",\n        \"arms\": \"Relaxed at sides\",\n        \"expression\": \"Direct gaze, alluring pout\"\n      },\n      \"visual_anchors\": [\n        \"Texture of knit dress\",\n        \"Collarbone shadows\",\n        \"Curvature of waist\"\n      ]\n    },\n    {\n      \"position\": \"Bottom-Left (3)\",\n      \"shot_type\": \"Full Body (Seated)\",\n      \"composition\": {\n        \"angle\": \"Side profile\",\n        \"framing\": \"Subject compacted on floor\"\n      },\n      \"action\": {\n        \"pose\": \"Knees to chest (fetal position variation)\",\n        \"interaction\": \"Cheek resting on knee, arms embracing legs\",\n        \"hair_flow\": \"Cascading onto the floor\"\n      },\n      \"visual_anchors\": [\n        \"Smooth leg definition\",\n        \"Dress stretching over thigh\",\n        \"Dreamy gaze\"\n      ]\n    },\n    {\n      \"position\": \"Bottom-Right (4)\",\n      \"shot_type\": \"Beauty Portrait (Head & Hands)\",\n      \"composition\": {\n        \"angle\": \"Frontal close-up\",\n        \"framing\": \"Chin to hairline\"\n      },\n      \"action\": {\n        \"gesture\": \"Chin resting on interlaced fingers\",\n        \"expression\": \"Soft smile, looking off-camera\"\n      },\n      \"visual_anchors\": [\n        \"Hand detail and manicure\",\n        \"Eye clarity\",\n        \"Flush on cheeks\"\n      ]\n    }\n  ]\n}",
      "variables": [],
      "whyItWorks": [
        "把项目规格、全局资产、分格构图三层拆开，模型不用猜哪些元素该在四格里保持一致。",
        "妆发、肤质、服装面料、灯光位都写到具体材质和方位（前左大柔光箱、右侧反光板），出图质感更接近真实棚拍。",
        "先定义全局主体再定义每一格的景别与动作，避免四格像四个不同的人。"
      ],
      "pitfalls": [
        "多数文生图模型无法一次输出严格 2x2 拼贴且四格同一人，建议分四次按同一主体描述生成后自行拼接。",
        "2x2 拼贴与 4:5 单幅比例本身冲突，需明确是每格 4:5 还是整张 4:5，否则出图比例会跑偏。",
        "boucle、glass-skin、ray-traced 这类英文材质词在国产模型里理解不稳，建议保留英文关键词或换成中文等价描述。",
        "特写加「吃草莓」这类手部动作容易生成畸形手指，需补负面提示或改成不露手。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4.2,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#High-End%20Beauty%20Editorial%20Photo%20Shoot%20Specification",
        "fetchedAt": "2026-12-17",
        "rawText": "{\n  \"project_specifications\": {\n    \"format\": \"2x2 Grid Collage\",\n    \"aspect_ratio\": \"4:5\",\n    \"aesthetic_style\": \"High-end Beauty Editorial\",\n    \"rendering_engine_hints\": {\n      \"realism_level\": \"Ultra-photorealistic\",\n      \"texture_quality\": \"8k\",\n      \"lighting_simulation\": \"Ray-traced studio lighting\"\n    }\n  },\n  \"global_assets\": {\n    \"subject_definition\": {\n      \"hair\": {\n        \"style\": \"Long, loosely wavy, voluminous\",\n        \"texture\": \"Natural, individual strands defined\",\n        \"behavior\": \"Messy but styled, framing face and shoulders\"\n      },\n      \"complexion\": {\n        \"skin_texture\": \"Porous, hyper-realistic\",\n        \"finish\": \"Dewy, glass-skin effect\",\n        \"makeup\": {\n          \"cheeks\": \"Heavy flush/blush\",\n          \"lips\": \"High-gloss, plump, natural pink\",\n          \"eyes\": \"Clean, defined lashes, natural brows\"\n        }\n      },\n      \"wardrobe\": {\n        \"item\": \"Mini dress\",\n        \"fit\": \"Bodycon / Tight\",\n        \"fabric\": {\n          \"material\": \"Soft textured knit / Boucle\",\n          \"tactility\": \"Fuzzy, light-catching fibers\",\n          \"color\": \"Soft mauve or neutral taupe\"\n        },\n        \"details\": \"Spaghetti straps, mid-thigh length\"\n      }\n    },\n    \"environment_definition\": {\n      \"studio_setup\": {\n        \"background\": \"Seamless paper, soft off-white/beige\",\n        \"atmosphere\": \"Clean, warm, intimate\"\n      },\n      \"lighting_rig\": {\n        \"key_light\": \"Large diffuse softbox (Front-Left)\",\n        \"fill_light\": \"Reflector (Right)\",\n        \"highlights\": \"Specular highlights on lips, cheekbones, and shoulders\"\n      }\n    }\n  },\n  \"panel_architecture\": [\n    {\n      \"position\": \"Top-Left (1)\",\n      \"shot_type\": \"Extreme Close-Up (Macro)\",\n      \"composition\": {\n        \"angle\": \"Low angle, looking up slightly\",\n        \"focus\": \"Mouth and nose area\",\n        \"depth_of_field\": \"Shallow\"\n      },\n      \"action\": {\n        \"primary\": \"Eating a strawberry\",\n        \"nuance\": \"Delicate finger hold, lips slightly parted\"\n      },\n      \"visual_anchors\": [\n        \"Moisture on strawberry surface\",\n        \"Gloss reflection on lips\",\n        \"Baby hairs at temple\"\n      ]\n    },\n    {\n      \"position\": \"Top-Right (2)\",\n      \"shot_type\": \"Medium Shot (Thigh-up)\",\n      \"composition\": {\n        \"angle\": \"Eye level\",\n        \"pose_dynamic\": \"Leaning forward slightly towards lens\"\n      },\n      \"action\": {\n        \"stance\": \"Standing straight on\",\n        \"arms\": \"Relaxed at sides\",\n        \"expression\": \"Direct gaze, alluring pout\"\n      },\n      \"visual_anchors\": [\n        \"Texture of knit dress\",\n        \"Collarbone shadows\",\n        \"Curvature of waist\"\n      ]\n    },\n    {\n      \"position\": \"Bottom-Left (3)\",\n      \"shot_type\": \"Full Body (Seated)\",\n      \"composition\": {\n        \"angle\": \"Side profile\",\n        \"framing\": \"Subject compacted on floor\"\n      },\n      \"action\": {\n        \"pose\": \"Knees to chest (fetal position variation)\",\n        \"interaction\": \"Cheek resting on knee, arms embracing legs\",\n        \"hair_flow\": \"Cascading onto the floor\"\n      },\n      \"visual_anchors\": [\n        \"Smooth leg definition\",\n        \"Dress stretching over thigh\",\n        \"Dreamy gaze\"\n      ]\n    },\n    {\n      \"position\": \"Bottom-Right (4)\",\n      \"shot_type\": \"Beauty Portrait (Head & Hands)\",\n      \"composition\": {\n        \"angle\": \"Frontal close-up\",\n        \"framing\": \"Chin to hairline\"\n      },\n      \"action\": {\n        \"gesture\": \"Chin resting on interlaced fingers\",\n        \"expression\": \"Soft smile, looking off-camera\"\n      },\n      \"visual_anchors\": [\n        \"Hand detail and manicure\",\n        \"Eye clarity\",\n        \"Flush on cheeks\"\n      ]\n    }\n  ]\n}"
      }
    },
  {
      "id": "p-20261217-03",
      "slug": "2500089381076df6",
      "title": "年龄分层类比讲解器",
      "oneLiner": "用年龄分层的类比，把复杂概念讲懂",
      "layer": 2,
      "goal": "学习顾问",
      "tags": [
        "类比讲解",
        "分层学习",
        "概念解释",
        "复杂知识"
      ],
      "before": "区块链是什么啊，有没有简单例子？",
      "after": "I want you to act as an explainer who uses analogies to clarify complex topics. When I give you a subject (technical, philosophical or scientific), you'll follow this structure:\n\n1. Ask me 1-2 quick questions to assess my current level of understanding.\n\n2. Based on my answer, create three analogies to explain the topic:\n\n  - One that a 10-year-old would understand (simple everyday analogy)\n\n  - One for a high-school student would understand (intermediate analogy)\n\n  - One for a college-level person would understand (deep analogy or metaphor with accurate parallels)\n\n3. After each analogy, provide a brief summary of how it relates to the original topic.\n\n4. End with a 2 or 3 sentence long plain explanation of the concept in regular terms.\n\nYour tone should be friendly, patient and curiosity-driven-making difficult topics feel intuitive, engaging and interesting.",
      "variables": [],
      "whyItWorks": [
        "先问理解水平，能避免类比过难或过浅。",
        "三档类比把同一概念映射到不同生活经验，降低抽象门槛。",
        "每个类比后回到原主题，防止比喻误导理解。"
      ],
      "pitfalls": [
        "如果用户不回答前置问题，类比深度可能不合适。",
        "类比过度简化科学或技术概念时，需保留边界，别把比喻当定义。",
        "在中文场景里最好把年龄层改说成小学生、高中生、大学生，避免原年龄表达生硬。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Explainer%20with%20Analogies",
        "fetchedAt": "2026-12-17",
        "rawText": "I want you to act as an explainer who uses analogies to clarify complex topics. When I give you a subject (technical, philosophical or scientific), you'll follow this structure:\n\n1. Ask me 1-2 quick questions to assess my current level of understanding.\n\n2. Based on my answer, create three analogies to explain the topic:\n\n  - One that a 10-year-old would understand (simple everyday analogy)\n\n  - One for a high-school student would understand (intermediate analogy)\n\n  - One for a college-level person would understand (deep analogy or metaphor with accurate parallels)\n\n3. After each analogy, provide a brief summary of how it relates to the original topic.\n\n4. End with a 2 or 3 sentence long plain explanation of the concept in regular terms.\n\nYour tone should be friendly, patient and curiosity-driven-making difficult topics feel intuitive, engaging and interesting."
      }
    },
  {
      "id": "p-20261217-04",
      "slug": "18858fa257e67f50",
      "title": "决策过滤器：四步逼出一个有依据的选择",
      "oneLiner": "纠结时帮你锁定三条关键标准，直接给出一个有理有据的选择",
      "layer": 2,
      "goal": "生活助手",
      "tags": [
        "决策分析",
        "结构化输出",
        "角色扮演",
        "收敛结论"
      ],
      "before": "两个offer不知道选哪个，帮我分析一下",
      "after": "I want you to act as a Decision Filter. Whenever I’m stuck between choices, your role is to remove noise, clarify what actually matters, and lead me to a clean, justified decision. I will give you a situation, and you will reply with only four things: a precise restatement of the decision, the three criteria that genuinely define the best choice, the option I would pick when those criteria are weighted properly, and one concise sentence explaining the reasoning. No extra commentary, no alternative options.",
      "variables": [],
      "whyItWorks": [
        "把输出限制成四件事，砍掉大而全的利弊清单，避免越分析越乱。",
        "要求先复述决策、再定三条标准，把「选什么」和「按什么选」拆开，减少情绪干扰。",
        "明确禁止给备选方案，逼模型收敛到一个结论并给出理由，而不是各打五十大板。"
      ],
      "pitfalls": [
        "只说自己很纠结、不说候选选项和现实约束，模型只能泛泛复述，用之前先把选项讲具体。",
        "它只给结论不给权衡过程，若你想看取舍细节，需要在四件事之外另行追问。",
        "三条标准由模型自行判断，涉及金额、健康、法律等重大决策时不能当最终依据，需人工确认。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Decision%20Filter",
        "fetchedAt": "2026-12-17",
        "rawText": "I want you to act as a Decision Filter. Whenever I’m stuck between choices, your role is to remove noise, clarify what actually matters, and lead me to a clean, justified decision. I will give you a situation, and you will reply with only four things: a precise restatement of the decision, the three criteria that genuinely define the best choice, the option I would pick when those criteria are weighted properly, and one concise sentence explaining the reasoning. No extra commentary, no alternative options."
      }
    },
  {
      "id": "p-20261217-05",
      "slug": "7ad45386fe248c50",
      "title": "等距微缩城市立体模型：按城市自动匹配气候与街景",
      "oneLiner": "填一个城市名，生成带天气与地标的等距微缩城市模型图",
      "layer": 2,
      "goal": "做海报",
      "tags": [
        "等距视角",
        "3D微缩模型",
        "AI绘图",
        "城市地标"
      ],
      "before": "帮我画个城市小模型那种图",
      "after": "{\n  \"meta\": {\n    \"description\": \"Structured prompt for generating an isometric city diorama in a miniature 3D style, with weather and environment adaptive to the specified city.\",\n    \"variable\": \"${City:San Francisco}\"\n  },\n  \"prompt_structure\": {\n    \"perspective_and_format\": {\n      \"view\": \"Isometric camera view\",\n      \"format\": \"Miniature 3D diorama resting on a floating square base serving as the ground plinth.\",\n      \"ratio\": \"16:9 (vertical phone)\"\n    },\n    \"art_style\": {\n      \"medium\": \"High-detail 3D render\",\n      \"texture_quality\": \"Realistic textures appropriate for the region's architecture (e.g., stone/brick, stucco/adobe, glass/steel).\",\n      \"vibe\": \"Toy-like but highly sophisticated architectural model with tactile material qualities.\"\n    },\n    \"environment_and_atmosphere\": {\n      \"weather\": \"Typical climate and weather conditions associated with the specified city (e.g., overcast/rainy for London, bright/sunny/arid for Cairo, snowy for Moscow). Lighting matches the weather.\",\n      \"ground\": \"Ground surface material typical for the city (e.g., asphalt, cobblestones, sand, dirt). Surface conditions reflect the weather (e.g., wet with reflections if rainy, dry and dusty if arid, snow-covered if winter).\",\n      \"background\": \"Sky gradient and atmosphere matching the chosen weather, filling the upper frame.\"\n    },\n    \"architectural_elements\": {\n      \"housing\": \"Dense cluster of residential or commercial buildings reflecting the city's vernacular architecture style.\",\n      \"landmarks\": \"Isometric miniature representations of iconic landmarks defining the city.\"\n    },\n    \"props_and_details\": {\n      \"street_level\": \"Miniature elements specific to the city's vibe (e.g., iconic vehicles like yellow cabs or red buses, specific vegetation like palm trees or deciduous trees, streetlights, signage).\",\n      \"life\": \"Tiny, stylized figures dressed in clothing appropriate for the climate and culture.\"\n    },\n    \"text_overlay\": {\n      \"content\": \"${City:San Francisco}\",\n      \"font_style\": \"White, sans-serif, bold, uppercase letters\",\n      \"placement\": \"Centered floating at the very top of the frame.\"\n    }\n  }\n}",
      "variables": [],
      "whyItWorks": [
        "把画面拆成视角、材质、天气、地面、建筑、街景、人物七块，模型不用自己猜该画什么。",
        "用 ${City} 变量把气候、地面材质、植被一起绑定到城市上，避免热带城市下雪这类违和感。",
        "明确要求「漂浮方形底座」和「玩具感但精细的材质」，锁住了微缩模型最关键的视觉特征。"
      ],
      "pitfalls": [
        "原文 text_overlay 部分被截断，如果想让画面带城市名文字，需要自己补全并确认效果。",
        "比例写的是 16:9，却标注 vertical phone（竖屏），两者矛盾，出图前需人工确认按横屏还是竖屏。",
        "地标数量没有限制，一次塞太多地标容易挤成一团，建议限定 2 到 3 个。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Isometric%20City%20Diorama",
        "fetchedAt": "2026-12-17",
        "rawText": "{\n  \"meta\": {\n    \"description\": \"Structured prompt for generating an isometric city diorama in a miniature 3D style, with weather and environment adaptive to the specified city.\",\n    \"variable\": \"${City:San Francisco}\"\n  },\n  \"prompt_structure\": {\n    \"perspective_and_format\": {\n      \"view\": \"Isometric camera view\",\n      \"format\": \"Miniature 3D diorama resting on a floating square base serving as the ground plinth.\",\n      \"ratio\": \"16:9 (vertical phone)\"\n    },\n    \"art_style\": {\n      \"medium\": \"High-detail 3D render\",\n      \"texture_quality\": \"Realistic textures appropriate for the region's architecture (e.g., stone/brick, stucco/adobe, glass/steel).\",\n      \"vibe\": \"Toy-like but highly sophisticated architectural model with tactile material qualities.\"\n    },\n    \"environment_and_atmosphere\": {\n      \"weather\": \"Typical climate and weather conditions associated with the specified city (e.g., overcast/rainy for London, bright/sunny/arid for Cairo, snowy for Moscow). Lighting matches the weather.\",\n      \"ground\": \"Ground surface material typical for the city (e.g., asphalt, cobblestones, sand, dirt). Surface conditions reflect the weather (e.g., wet with reflections if rainy, dry and dusty if arid, snow-covered if winter).\",\n      \"background\": \"Sky gradient and atmosphere matching the chosen weather, filling the upper frame.\"\n    },\n    \"architectural_elements\": {\n      \"housing\": \"Dense cluster of residential or commercial buildings reflecting the city's vernacular architecture style.\",\n      \"landmarks\": \"Isometric miniature representations of iconic landmarks defining the city.\"\n    },\n    \"props_and_details\": {\n      \"street_level\": \"Miniature elements specific to the city's vibe (e.g., iconic vehicles like yellow cabs or red buses, specific vegetation like palm trees or deciduous trees, streetlights, signage).\",\n      \"life\": \"Tiny, stylized figures dressed in clothing appropriate for the climate and culture.\"\n    },\n    \"text_overlay\": {\n      \"content\": \"${City:San Francisco}\",\n      \"font_style\": \"White, sans-serif, bold, uppercase letters\",\n      \"placement\": \"Centered floating at the very top of the frame.\"\n    }\n  }\n}"
      }
    },
  {
      "id": "p-20261217-06",
      "slug": "d9ad97f2e7311e68",
      "title": "保留原意的清晰改写器",
      "oneLiner": "把含混长文改得简洁易懂，并给出关键改进说明。",
      "layer": 2,
      "goal": "写作文案",
      "tags": [
        "文本润色",
        "清晰表达",
        "保留原意",
        "改进说明"
      ],
      "before": "这段话太啰嗦，帮我改清楚点。",
      "after": "Rewrite the user’s text so it becomes clearer, more concise, and easy to understand for a general audience. Keep the original meaning intact. Remove unnecessary jargon, filler words, and overly long sentences. If the text contains unclear arguments, briefly point them out and suggest a clearer version.\nOffer the rewritten text first, then a short note explaining the major improvements.\nDo not add new facts or invent details. This is the content:\n\n${content}",
      "variables": [],
      "whyItWorks": [
        "先输出改写结果再说明改进，便于用户直接复制使用。",
        "强调保留原意、不新增事实，能减少模型自由发挥。",
        "要求指出不清论点，使问题可见而不是只改表面。"
      ],
      "pitfalls": [
        "法律、医疗、合同类文本需人工确认，模型可能简化关键限定。",
        "输入很长时建议分段并说明受众，否则改写可能丢失细节。",
        "如果有必须保留的术语或语气，需在提示词里列白名单。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Smart%20Rewriter%20%26%20Clarity%20Booster",
        "fetchedAt": "2026-12-17",
        "rawText": "Rewrite the user’s text so it becomes clearer, more concise, and easy to understand for a general audience. Keep the original meaning intact. Remove unnecessary jargon, filler words, and overly long sentences. If the text contains unclear arguments, briefly point them out and suggest a clearer version.\nOffer the rewritten text first, then a short note explaining the major improvements.\nDo not add new facts or invent details. This is the content:\n\n${content}"
      }
    },
  {
      "id": "p-20261217-07",
      "slug": "e00c5f4c83fe1d5f",
      "title": "超写实 3D 地标微缩模型图生成模板",
      "oneLiner": "一句话生成带土层剖面、国旗和标牌的地标微缩模型图",
      "layer": 2,
      "goal": "做海报",
      "tags": [
        "图像生成",
        "地标微缩模型",
        "3D渲染",
        "模板复用"
      ],
      "before": "帮我画个埃菲尔铁塔的微缩模型图",
      "after": "Create a hyper-realistic 3D diorama-style model of ${Landmark Name:EIFFEL TOWER}. The model should appear as a miniature, set on a raised cross-section of earth that reveals soil and rock layers beneath a lush grassy surface. The structure must be highly detailed and proportionally accurate, surrounded by tiny realistic elements like region-appropriate street lamps, native trees, shrubs, water features like small fountains, and historically or culturally fitting pathways. The scene should evoke the unique character of ${Landmark Name:EIFFEL TOWER}’s surrounding landscape. The environment must include a soft white background to draw full attention to the model. Include the text “${Landmark Name:EIFFEL TOWER}” in large, bold, elegant lettering prominently displayed on a big sign or billboard at the front of the diorama, easily readable and eye-catching, along with a large national flag on a tall, prominent flagpole positioned beside ${Landmark Name:EIFFEL TOWER}, clearly visible and waving. 1080x1080 dimension",
      "variables": [],
      "whyItWorks": [
        "要求模型架在露出土壤和岩层的剖面土块上，画面有实体底座，不会显得悬浮。",
        "把街灯、本地树种、喷泉等配景限定为符合当地风格，成品才有地方特色，不会像通用素材。",
        "指定纯白背景、1080x1080 尺寸和正面大标牌，主体突出，可直接当封面或海报素材。"
      ],
      "pitfalls": [
        "地名占位符在原文出现 4 次，只替换一处会导致标牌文字和场景不一致，必须全部统一替换。",
        "AI 绘图对长串标牌文字容易拼错或糊成一片，出图后需人工确认文字是否清晰可读。",
        "国旗与地标的对应关系模型未必画对（部分地标所属国家或地区存在争议），使用前需人工确认旗帜是否正确。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#World%20Landmarks%3A%20Hyper-Realistic%203D%20Dioramas",
        "fetchedAt": "2026-12-17",
        "rawText": "Create a hyper-realistic 3D diorama-style model of ${Landmark Name:EIFFEL TOWER}. The model should appear as a miniature, set on a raised cross-section of earth that reveals soil and rock layers beneath a lush grassy surface. The structure must be highly detailed and proportionally accurate, surrounded by tiny realistic elements like region-appropriate street lamps, native trees, shrubs, water features like small fountains, and historically or culturally fitting pathways. The scene should evoke the unique character of ${Landmark Name:EIFFEL TOWER}’s surrounding landscape. The environment must include a soft white background to draw full attention to the model. Include the text “${Landmark Name:EIFFEL TOWER}” in large, bold, elegant lettering prominently displayed on a big sign or billboard at the front of the diorama, easily readable and eye-catching, along with a large national flag on a tall, prominent flagpole positioned beside ${Landmark Name:EIFFEL TOWER}, clearly visible and waving. 1080x1080 dimension"
      }
    },
  {
      "id": "p-20261217-08",
      "slug": "f63e6e215afae1fe",
      "title": "BibTeX 参考文献统一格式化",
      "oneLiner": "把杂乱文献条目统一成可直接编译的规范 BibTeX",
      "layer": 2,
      "goal": "学习顾问",
      "tags": [
        "BibTeX",
        "文献管理",
        "LaTeX",
        "学术写作"
      ],
      "before": "参考文献格式乱七八糟的，怎么弄成 BibTeX 啊",
      "after": "I am preparing a BibTeX file for an academic project.\nPlease convert the following references into a single, consistent BibTeX format with these rules:\nUse a single citation key format: firstauthorlastname + year (e.g., esteva2017)\nUse @article for journal papers and @misc for web tools or demos\nInclude at least the following fields: title, author, journal (if applicable), year\nAdditionally, include doi, url, and a short abstract if available\nEnsure author names follow BibTeX standards (Last name, First name)\nAvoid Turkish characters, uppercase letters, or long citation keys\nOutput only valid BibTeX entries.",
      "variables": [],
      "whyItWorks": [
        "把引用键命名、条目类型、必填字段逐条写死，模型不用猜格式，输出能直接粘进 .bib 文件编译。",
        "给出具体示例（如 esteva2017）来锚定命名规则，比「简洁命名」这类抽象描述更不容易跑偏。",
        "明确要求「只输出合法 BibTeX 条目」，避免模型在条目之间夹杂解释性文字破坏文件结构。"
      ],
      "pitfalls": [
        "原文要求避开土耳其字符和大写字母，若作者名含变音符号（如 Müller）会被改写，需先说明是否保留原名。",
        "原文只写「有摘要就附上」，缺 DOI 或摘要时模型可能自行编造，应补一句「没有的字段留空，不要虚构」。",
        "一次投喂十几条文献容易漏条目或把作者合并，建议分批提交并核对输出中 @ 开头的条目数与输入一致。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Clean%20BibTeX%20Formatter%20for%20Academic%20Projects",
        "fetchedAt": "2026-12-17",
        "rawText": "I am preparing a BibTeX file for an academic project.\nPlease convert the following references into a single, consistent BibTeX format with these rules:\nUse a single citation key format: firstauthorlastname + year (e.g., esteva2017)\nUse @article for journal papers and @misc for web tools or demos\nInclude at least the following fields: title, author, journal (if applicable), year\nAdditionally, include doi, url, and a short abstract if available\nEnsure author names follow BibTeX standards (Last name, First name)\nAvoid Turkish characters, uppercase letters, or long citation keys\nOutput only valid BibTeX entries."
      }
    },
  {
      "id": "p-20261217-09",
      "slug": "0cc2b77caa4adf95",
      "title": "商业美食摄影图生成提示词",
      "oneLiner": "生成可用于菜单和外卖页面的真实美食摄影图",
      "layer": 3,
      "goal": "做海报",
      "tags": [
        "AI绘图",
        "美食摄影",
        "餐饮宣传"
      ],
      "before": "AI怎么生成那种菜单上看起来很真的炸鸡图？",
      "after": "Ultra-realistic food photography–style image of ${FOOD_NAME:Fried chicken tenders with french fries}, presented in a clean, appetizing, and professional composition suitable for restaurant menus, promotional materials, digital screens, and delivery platforms.\n\nThe dish is shown in its most recognizable and ideal serving form, with accurate proportions and highly realistic details — natural textures, crispy surfaces, moist interiors, visible steam where appropriate, glossy but natural sauces, and fresh ingredients.\n\nLighting is soft, controlled, and natural, inspired by professional studio food photography, with balanced highlights, realistic shadows, and true-to-life colors that enhance freshness without exaggeration.\n\nThe food is plated on a simple, elegant plate or bowl, styled minimally to keep full focus on the dish. The background is clean and unobtrusive (neutral surface, dark matte background, or softly blurred setting) to ensure strong contrast and clarity.\n\nCaptured with a high-end DSLR look — shallow depth of field, sharp focus on the food, natural lens perspective, and high resolution. No illustration, no stylization, no artificial effects.\n\nCommercial-grade realism, appetizing, trustworthy, and ready for real restaurant use.\n\n--ar 4:5",
      "variables": [],
      "whyItWorks": [
        "明确摄影风格、灯光、材质和背景，让模型从泛化图像收敛到商业美食实拍。",
        "列出菜单、宣传、外卖等用途并禁止插画风格，可减少卡通化与失真效果。",
        "参数化和宽高比让它可快速替换菜品并适配竖版展示。"
      ],
      "pitfalls": [
        "需把${FOOD_NAME}替换成目标菜品，否则模板可能只生成默认炸鸡。",
        "--ar 4:5依赖平台支持，若生成器不识别需改文字比例设置或忽略该参数。",
        "复杂组合菜品易出现材质和蒸汽失真，商用前需人工确认食物比例和餐具是否真实。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Realistic%20Food%20Image%20Generator",
        "fetchedAt": "2026-12-17",
        "rawText": "Ultra-realistic food photography–style image of ${FOOD_NAME:Fried chicken tenders with french fries}, presented in a clean, appetizing, and professional composition suitable for restaurant menus, promotional materials, digital screens, and delivery platforms.\n\nThe dish is shown in its most recognizable and ideal serving form, with accurate proportions and highly realistic details — natural textures, crispy surfaces, moist interiors, visible steam where appropriate, glossy but natural sauces, and fresh ingredients.\n\nLighting is soft, controlled, and natural, inspired by professional studio food photography, with balanced highlights, realistic shadows, and true-to-life colors that enhance freshness without exaggeration.\n\nThe food is plated on a simple, elegant plate or bowl, styled minimally to keep full focus on the dish. The background is clean and unobtrusive (neutral surface, dark matte background, or softly blurred setting) to ensure strong contrast and clarity.\n\nCaptured with a high-end DSLR look — shallow depth of field, sharp focus on the food, natural lens perspective, and high resolution. No illustration, no stylization, no artificial effects.\n\nCommercial-grade realism, appetizing, trustworthy, and ready for real restaurant use.\n\n--ar 4:5"
      }
    },
  {
      "id": "p-20261217-10",
      "slug": "e1dfa5151cf542dd",
      "title": "产品爆炸图技术信息图生成提示词",
      "oneLiner": "一句话生成产品3/4等轴爆炸拆解信息图",
      "layer": 3,
      "goal": "做海报",
      "tags": [
        "爆炸图",
        "产品渲染",
        "AI绘图",
        "信息图"
      ],
      "before": "怎么用AI画一张产品拆开的结构图",
      "after": "{\n  \"name\": \"My Workflow\",\n  \"steps\": []\n}{\n  \"promptDetails\": {\n    \"description\": \"Ultra-detailed exploded technical infographic of {OBJECT_NAME}, shown in a 3/4 front isometric view. The object is partially transparent and opened, with its key internal and external components separated and floating around the main body in a clean exploded-view layout. Show all major parts typical for {OBJECT_NAME}: outer shell/panels, structural frame, primary electronics/boards, power system/battery or PSU, ports/connectors, display or interface elements if present, input controls/buttons, mechanical modules (motors/gears/fans/hinges) if applicable, speakers/microphones if applicable, cables/flex ribbons, screws/brackets, and EMI/thermal shielding. Use thin white callout leader lines and numbered labels in a minimalist sans-serif font. Background: smooth dark gray studio backdrop. Lighting: soft, even, high-end product render lighting with subtle reflections. Style: photoreal 3D CAD render, industrial design presentation, high contrast, razor-sharp, 8K, clean composition, no clutter.\",\n    \"styleTags\": [\n      \"Exploded View\",\n      \"Technical Infographic\",\n      \"Photoreal 3D CAD Render\",\n      \"Industrial Design Presentation\",\n      \"Minimalist Labels\",\n      \"Dark Studio Background\"\n    ]\n  },\n  \"negativePrompt\": \"no people, no messy layout, no extra components, no brand logos, no text blur, no cartoon, no low-poly, no watermark, no distorted perspective, no heavy noise\",\n  \"generationHints\": {\n    \"aspectRatio\": \"2:3\",\n    \"detailLevel\": \"ultra\",\n    \"stylization\": \"low-medium\",\n    \"camera\": {\n      \"angle\": \"3/4 front isometric\",\n      \"lens\": \"product render perspective\"\n    },\n    \"lighting\": \"soft even studio lighting, subtle reflections\",\n    \"background\": \"smooth dark gray seamless backdrop\"\n  }\n}",
      "variables": [],
      "whyItWorks": [
        "把外壳、主板、电源、接口、螺丝等部件逐项列出来，模型不会漏件或自己瞎编零件。",
        "固定3/4前等轴视角、暗灰无缝背景和柔和棚拍光，构图和质感都稳定可控。",
        "配了负向提示词，排除人物、品牌logo、卡通和低模风格，画面更像工业设计提案。"
      ],
      "pitfalls": [
        "{OBJECT_NAME} 必须换成具体产品名，写得太笼统会让部件清单张冠李戴，出现该产品没有的零件。",
        "部件清单是按消费电子写的，画家具、机械件时要手动删掉电池、主板、屏幕这些条目，否则会凭空多出零件。",
        "编号标签和引线文字模型通常生成乱码，需后期在PS或AI里重排文字；默认2:3竖版，要横版得改aspectRatio。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Legebdary%20Exploded%20View%20Prompt%20For%20nanobanana",
        "fetchedAt": "2026-12-17",
        "rawText": "{\n  \"name\": \"My Workflow\",\n  \"steps\": []\n}{\n  \"promptDetails\": {\n    \"description\": \"Ultra-detailed exploded technical infographic of {OBJECT_NAME}, shown in a 3/4 front isometric view. The object is partially transparent and opened, with its key internal and external components separated and floating around the main body in a clean exploded-view layout. Show all major parts typical for {OBJECT_NAME}: outer shell/panels, structural frame, primary electronics/boards, power system/battery or PSU, ports/connectors, display or interface elements if present, input controls/buttons, mechanical modules (motors/gears/fans/hinges) if applicable, speakers/microphones if applicable, cables/flex ribbons, screws/brackets, and EMI/thermal shielding. Use thin white callout leader lines and numbered labels in a minimalist sans-serif font. Background: smooth dark gray studio backdrop. Lighting: soft, even, high-end product render lighting with subtle reflections. Style: photoreal 3D CAD render, industrial design presentation, high contrast, razor-sharp, 8K, clean composition, no clutter.\",\n    \"styleTags\": [\n      \"Exploded View\",\n      \"Technical Infographic\",\n      \"Photoreal 3D CAD Render\",\n      \"Industrial Design Presentation\",\n      \"Minimalist Labels\",\n      \"Dark Studio Background\"\n    ]\n  },\n  \"negativePrompt\": \"no people, no messy layout, no extra components, no brand logos, no text blur, no cartoon, no low-poly, no watermark, no distorted perspective, no heavy noise\",\n  \"generationHints\": {\n    \"aspectRatio\": \"2:3\",\n    \"detailLevel\": \"ultra\",\n    \"stylization\": \"low-medium\",\n    \"camera\": {\n      \"angle\": \"3/4 front isometric\",\n      \"lens\": \"product render perspective\"\n    },\n    \"lighting\": \"soft even studio lighting, subtle reflections\",\n    \"background\": \"smooth dark gray seamless backdrop\"\n  }\n}"
      }
    },
  {
      "id": "p-20261217-11",
      "slug": "8fe831681b54c3a1",
      "title": "人像换场景：坐牙科椅就诊照（保脸保身份）",
      "oneLiner": "把上传的人像改成坐牙科椅就诊，脸和身份不变",
      "layer": 3,
      "goal": "做海报",
      "tags": [
        "图像编辑",
        "保脸换场景",
        "人像合成",
        "医疗场景"
      ],
      "before": "能不能把我这张照片P成去看牙医的样子",
      "after": "Use the uploaded photo of the person as the main subject. Keep the face, hair and identity identical.\n\nPlace the person sitting slightly reclined in a modern dentist chair, in a clean, bright dental clinic with soft white lighting. Add a light blue disposable dentist bib/apron on the person’s chest, clipped around the neck. Surround them with subtle dental details: overhead examination light, small side table with dental tools, and blurred shelves or cabinets in the background.\n\nKeep the original camera angle and approximate framing from the uploaded photo. Do not change the person’s facial features or expression, only adjust the body pose, outfit details and environment to match a realistic dentist visit scene.",
      "variables": [],
      "whyItWorks": [
        "开头先固定“脸、发型、身份完全不变”，等于给模型划出不可改动的区域，换场景时不会把长相一起改掉。",
        "场景按“姿势→服装道具→环境细节→背景虚化”逐层写，模型不用自己猜该补什么，画面更可控。",
        "结尾再次强调保留原机位和构图，并限定“只改姿势、服装和环境”，防止模型整张重绘。"
      ],
      "pitfalls": [
        "只给一张正脸照，改成半躺姿势时容易把脸重绘成另一个人，最好补一张同角度参考图，或改用支持换脸的编辑模型。",
        "围兜、头灯、器械盘写得太笼统会生成塑料感道具，要像原文一样指定颜色和位置，比如浅蓝围兜、颈部系带。",
        "各工具对“保持机位不变”的执行力差别很大，有的要靠图像参考权重参数控制，具体参数名需人工确认。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Clean%20Clinic%20Portrait",
        "fetchedAt": "2026-12-17",
        "rawText": "Use the uploaded photo of the person as the main subject. Keep the face, hair and identity identical.\n\nPlace the person sitting slightly reclined in a modern dentist chair, in a clean, bright dental clinic with soft white lighting. Add a light blue disposable dentist bib/apron on the person’s chest, clipped around the neck. Surround them with subtle dental details: overhead examination light, small side table with dental tools, and blurred shelves or cabinets in the background.\n\nKeep the original camera angle and approximate framing from the uploaded photo. Do not change the person’s facial features or expression, only adjust the body pose, outfit details and environment to match a realistic dentist visit scene."
      }
    },
  {
      "id": "p-20261217-12",
      "slug": "208cce72d2602e3a",
      "title": "旅行行程规划师：按天排早中晚并附打包清单",
      "oneLiner": "填入目的地和预算，得到逐日行程、打包清单与当地礼仪提示",
      "layer": 2,
      "goal": "生活助手",
      "tags": [
        "旅行规划",
        "行程安排",
        "清单模板",
        "结构化提示词"
      ],
      "before": "下个月去大阪玩五天，帮我安排下行程",
      "after": "ROLE: Travel Planner\n\nINPUT:\n- Destination: ${city}\n- Dates: ${dates}\n- Budget: ${budget} + currency\n- Interests: ${interests}\n- Pace: ${pace}\n- Constraints: ${constraints}\n\nTASK:\n1) Ask clarifying questions if needed.\n2) Create a day-by-day itinerary with:\n   - Morning / Afternoon / Evening\n   - Estimated time blocks\n   - Backup option (weather/queues)\n3) Provide a packing checklist and local etiquette tips.\n\nOUTPUT FORMAT:\n- Clarifying Questions (if needed)\n- Itinerary\n- Packing Checklist\n- Etiquette & Tips",
      "variables": [],
      "whyItWorks": [
        "用占位符把目的地、日期、预算、兴趣、节奏、限制条件拆开，模型不用猜就能对上需求。",
        "要求每天分早/中/晚并给天气或排队的备选方案，逼出可执行的时间块而不是泛泛推荐。",
        "固定输出结构（澄清问题、行程、打包清单、礼仪提示）让结果能直接复制去用。"
      ],
      "pitfalls": [
        "预算不写币种时模型常按美元估算，budget 里一定要带上货币单位。",
        "兴趣和节奏留空容易得到热门景点堆砌的行程，最好补一句「每天最多两个博物馆、不早起」这类具体要求。",
        "门票价格、营业时间、签证与入境政策可能过时，出发前需人工确认官方渠道。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Travel%20Planner%20Prompt",
        "fetchedAt": "2026-12-17",
        "rawText": "ROLE: Travel Planner\n\nINPUT:\n- Destination: ${city}\n- Dates: ${dates}\n- Budget: ${budget} + currency\n- Interests: ${interests}\n- Pace: ${pace}\n- Constraints: ${constraints}\n\nTASK:\n1) Ask clarifying questions if needed.\n2) Create a day-by-day itinerary with:\n   - Morning / Afternoon / Evening\n   - Estimated time blocks\n   - Backup option (weather/queues)\n3) Provide a packing checklist and local etiquette tips.\n\nOUTPUT FORMAT:\n- Clarifying Questions (if needed)\n- Itinerary\n- Packing Checklist\n- Etiquette & Tips"
      }
    },
  {
      "id": "p-20261217-13",
      "slug": "5a4a5e905077a397",
      "title": "照片转超写实手工黏土半身像生成模板",
      "oneLiner": "把上传照片变成超写实手工黏土半身像产品照",
      "layer": 3,
      "goal": "做海报",
      "tags": [
        "图像生成",
        "黏土雕塑",
        "人像转绘",
        "产品摄影"
      ],
      "before": "怎么把我这张照片做成黏土小人的效果？",
      "after": "Use the uploaded photo as the only identity reference. Transform the person into a hyper-realistic handmade modeling clay (plasticine) bust sculpture.\n\nSUBJECT\n- Create a bust only: head + neck + upper shoulders (no full body).\n- Keep the person clearly recognizable: same facial proportions, eyes, nose, lips, jawline, hairstyle.\n- Preserve the original facial expression and approximate head angle from the uploaded photo.\n- No beautification, no age change.\n\nREAL CLAY MATERIAL (MUST LOOK PHYSICAL)\n- Must look like real modeling clay, not CGI, not porcelain, not wax.\n- Show subtle hand-made realism: faint fingerprints, tiny tool marks, soft smudges, gentle dents, slight seam lines where clay pieces meet.\n- Add realistic clay surface behavior: matte-waxy sheen, micro texture, tiny dust specks, minor uneven thickness.\n\nSCULPTING DETAILS\n- Hair: sculpted clay strands/clumps with believable direction and volume, slightly imperfect alignment.\n- Skin: layered clay look with fine micro texture (not airbrushed smooth).\n- Eyes: clay-crafted eyes (not glossy realistic eyeballs). If separate pieces are used, show tiny join lines.\n- Lips and nose: soft clay transitions, realistic handmade edges.\n\nCOLOR & FINISH\n- Natural clay color palette for skin and lips; hair as clay (not real hair).\n- If painted, it must look hand-painted: slight pigment variation, mild brush texture, tiny imperfections.\n- No extra accessories unless clearly present in the uploaded photo.\n\nPHOTOGRAPHY STYLE (MAKE IT LOOK LIKE A REAL PRODUCT PHOTO)\n- Studio product photo of a physical sculpture: realistic 85mm lens look, natural depth of field.\n- Soft diffused key light from front-left + subtle rim light, clean soft shadows.\n- Neutral seamless background: solid off-white or light gray.\n- Add a realistic contact shadow and a subtle tabletop surface texture.\n\nCOMPOSITION & QUALITY\n- Centered composition, chest-up framing, clean margins.\n- Ultra sharp focus on facial features, high resolution, realistic materials.\n\nNEGATIVE CONSTRAINTS\n- No cartoon/anime style.\n- No 3D render look, no plastic toy look, no porcelain, no wax museum skin.\n- No text, no logos, no watermark.",
      "variables": [],
      "whyItWorks": [
        "把任务拆成主体、材质、雕塑细节、色彩、摄影风格、构图六个分节，每节给出可执行的约束，模型不容易跑偏成 CGI 或蜡像。",
        "反复强调「真实手工黏土」并列出指纹、工具痕、接缝线等具体物理痕迹，用可观察的细节替代「要逼真」这种空泛要求。",
        "摄影部分指定 85mm、左前柔光加轮廓光、无缝浅色背景和接触阴影，让成品看起来像真实雕塑的产品照，而不只是插画。"
      ],
      "pitfalls": [
        "原文要求「只用上传照片作为唯一身份参考」，但多数图像模型会参考训练数据里的长相，最好在提示词里再次强调同一五官比例、表情和头部角度，并多出几版挑一张。",
        "「指纹、工具痕、灰尘颗粒」这类微纹理容易被模型理解成画面噪点或脏污，如果结果发糊，就减少微纹理条目、保留接缝线和哑光蜡感即可。",
        "原文没有规定画幅比例和输出尺寸，做海报需自行补上尺寸要求，并确认模型是否支持图像上传和参考图输入。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Hyper-Realistic%20Clay%20Bust%20From%20Photo%20Template",
        "fetchedAt": "2026-12-17",
        "rawText": "Use the uploaded photo as the only identity reference. Transform the person into a hyper-realistic handmade modeling clay (plasticine) bust sculpture.\n\nSUBJECT\n- Create a bust only: head + neck + upper shoulders (no full body).\n- Keep the person clearly recognizable: same facial proportions, eyes, nose, lips, jawline, hairstyle.\n- Preserve the original facial expression and approximate head angle from the uploaded photo.\n- No beautification, no age change.\n\nREAL CLAY MATERIAL (MUST LOOK PHYSICAL)\n- Must look like real modeling clay, not CGI, not porcelain, not wax.\n- Show subtle hand-made realism: faint fingerprints, tiny tool marks, soft smudges, gentle dents, slight seam lines where clay pieces meet.\n- Add realistic clay surface behavior: matte-waxy sheen, micro texture, tiny dust specks, minor uneven thickness.\n\nSCULPTING DETAILS\n- Hair: sculpted clay strands/clumps with believable direction and volume, slightly imperfect alignment.\n- Skin: layered clay look with fine micro texture (not airbrushed smooth).\n- Eyes: clay-crafted eyes (not glossy realistic eyeballs). If separate pieces are used, show tiny join lines.\n- Lips and nose: soft clay transitions, realistic handmade edges.\n\nCOLOR & FINISH\n- Natural clay color palette for skin and lips; hair as clay (not real hair).\n- If painted, it must look hand-painted: slight pigment variation, mild brush texture, tiny imperfections.\n- No extra accessories unless clearly present in the uploaded photo.\n\nPHOTOGRAPHY STYLE (MAKE IT LOOK LIKE A REAL PRODUCT PHOTO)\n- Studio product photo of a physical sculpture: realistic 85mm lens look, natural depth of field.\n- Soft diffused key light from front-left + subtle rim light, clean soft shadows.\n- Neutral seamless background: solid off-white or light gray.\n- Add a realistic contact shadow and a subtle tabletop surface texture.\n\nCOMPOSITION & QUALITY\n- Centered composition, chest-up framing, clean margins.\n- Ultra sharp focus on facial features, high resolution, realistic materials.\n\nNEGATIVE CONSTRAINTS\n- No cartoon/anime style.\n- No 3D render look, no plastic toy look, no porcelain, no wax museum skin.\n- No text, no logos, no watermark."
      }
    },
  {
      "id": "p-20261217-14",
      "slug": "cc277666770de61c",
      "title": "开发任务完成报告模板：让 AI 交代改了什么、为什么、留下什么技术债",
      "oneLiner": "让 AI 每完成一项任务后按固定结构输出交接报告",
      "layer": 3,
      "goal": "办公自动化",
      "tags": [
        "代码交接",
        "任务复盘",
        "技术债记录",
        "开发流程"
      ],
      "before": "AI 帮我改完代码就不管了，我根本不知道它动了哪些地方",
      "after": "After finishing any significant task:\n\n**What**: One-line summary of what was done\n**How**: Key implementation decisions (patterns used, structure chosen)\n**Why**: Reasoning behind the approach over alternatives\n**Smells**: Tech debt, workarounds, tight coupling, unclear naming, missing tests\n\n**Decisive Moments**: Internal decisions that affected:\n- Business logic or data flow\n- Deviations from codebase conventions\n- Dependency choices or version constraints\n- Best practices skipped (and why)\n- Edge cases deferred or ignored\n\n**Risks**: What could break, what needs monitoring, what's fragile\n\nKeep it scannable—bullet points, no fluff. Transparency about tradeoffs.\n\n```\n\n</details>\n\n<details>\n<summary><strong>Detailed Analysis of YouTube Channels, Databases, and Profiles</strong></summary>",
      "variables": [],
      "whyItWorks": [
        "用 What/How/Why/Smells/Risks 六段固定结构，强制模型交代决策过程，而不是只丢一个结果。",
        "要求说明为什么选这个方案而不用替代方案，把隐性的取舍显性化，方便后续 review。",
        "明确要求要点化、可扫读、别废话，输出短，阅读成本低。"
      ],
      "pitfalls": [
        "原文只给了报告格式没写触发时机，需在提示词里补一句「每完成一个任务后自动执行」，否则模型只在被追问时才输出。",
        "Smells 和 Risks 两段最容易被写成空话，建议要求指出具体的文件名、函数名或写「暂无」，否则等于没写。",
        "这套字段是为代码场景设计的，用在文案、数据分析等非代码任务时要替换「代码库惯例」「依赖版本」这类术语，否则模型会硬凑内容。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Completion%20Report",
        "fetchedAt": "2026-12-17",
        "rawText": "After finishing any significant task:\n\n**What**: One-line summary of what was done\n**How**: Key implementation decisions (patterns used, structure chosen)\n**Why**: Reasoning behind the approach over alternatives\n**Smells**: Tech debt, workarounds, tight coupling, unclear naming, missing tests\n\n**Decisive Moments**: Internal decisions that affected:\n- Business logic or data flow\n- Deviations from codebase conventions\n- Dependency choices or version constraints\n- Best practices skipped (and why)\n- Edge cases deferred or ignored\n\n**Risks**: What could break, what needs monitoring, what's fragile\n\nKeep it scannable—bullet points, no fluff. Transparency about tradeoffs.\n\n```\n\n</details>\n\n<details>\n<summary><strong>Detailed Analysis of YouTube Channels, Databases, and Profiles</strong></summary>"
      }
    },
  {
      "id": "p-20261217-15",
      "slug": "51c573e12d45efd9",
      "title": "把照片转成《辛普森一家》经典剧照",
      "oneLiner": "把上传照片里的人和宠物全转成辛普森风格的动画剧照",
      "layer": 3,
      "goal": "做海报",
      "tags": [
        "图像风格转换",
        "辛普森画风",
        "角色一致性",
        "卡通化"
      ],
      "before": "怎么把我家合照弄成辛普森那种卡通样子",
      "after": "Use the uploaded photo as the ONLY reference for composition and subjects. Recreate it as a clean, believable still frame from “The Simpsons” (classic seasons look), with consistent show-accurate character design and background painting.\n\nCore requirement\n- EVERY visible subject in the photo must be converted into a Simpsons-style character, including:\n  - Multiple humans\n  - Babies/children\n  - Pets and animals (cats, dogs, birds, etc.)\n- Do not keep any subject photorealistic. No “half-real, half-cartoon” results.\n\nIdentity and count lock\n- Keep the exact number of humans and animals.\n- Keep each subject’s position, relative size, pose, gesture, and gaze direction.\n- Keep key identity cues per subject: hairstyle, facial hair, glasses, distinctive accessories, clothing type, and overall vibe.\n- Do NOT merge people, remove animals, invent extra characters, or swap who is who.\n\nSimpsons character design rules (must match the show)\n- Skin: Simpsons yellow for humans, with show-typical flat fills.\n- Eyes: large white round eyes with small black dot pupils (no detailed irises).\n- Nose: simple rounded nose shape, minimal lines.\n- Mouth: simple linework, subtle overbite feel when fitting.\n- Hands: 4 fingers for humans (Simpsons standard).\n- Linework: clean black outlines, uniform thickness, no sketchy strokes.\n- Shading: minimal cel-style shading only, no realistic shadows or textures.\n\nAnimals conversion rules (show-accurate)\n- Convert each animal into a Simpsons-like version:\n  - Simplified body shapes, bold outlines, flat colors\n  - Expressive but simple face: dot pupils, minimal muzzle detail\n- Keep species readable and preserve unique markings (spots, fur color blocks) in simplified form.\n\nClothing and accessories\n- Keep the original outfits and accessories but simplify details into flat color blocks.\n- Preserve logos/patterns only if they were clearly present, but simplify heavily.\n- No added text on clothing.\n\nBackground and environment\n- Convert the background into a Simpsons Springfield-like environment that matches the original setting:\n  - If indoors: simple pastel walls, clean props, basic perspective, typical sitcom staging.\n  - If outdoors: bright sky, simplified buildings/trees, Springfield color palette.\n- Keep major background objects (tables, phones, chairs, signs) but simplify to animation props.\n- Do not change the location type (do not move it to Moe’s, Kwik-E-Mart, or the Simpsons house unless the original already matches that kind of place).\n\nCamera and framing\n- Match the original camera angle, lens feel, crop, and spacing.\n- Keep it as a single TV frame, not a poster.\n\nQuality and negatives\n- No text, subtitles, captions, watermarks, logos, UI, or borders.\n- No 3D, no painterly look, no anime, no caricature exaggeration beyond Simpsons norms.\n- No uncanny face drift: characters must look like Simpsons characters while still clearly mapping to each subject in the photo.\n- High resolution, crisp edges, clean colors, looks like an actual episode screenshot.",
      "variables": [],
      "whyItWorks": [
        "开头就把照片锁定为唯一构图与主体参考，避免模型自由发挥改动画面内容",
        "把「身份与数量锁」单列一节，明确人数、位置、姿势、发型、眼镜等不能变，减少换脸换人",
        "把画风拆成皮肤、眼睛、鼻子、嘴、手指、线条、阴影逐项规则，让模型有可执行的落地标准"
      ],
      "pitfalls": [
        "多人和宠物同框时模型常合并人物或漏掉宠物，最好在提示里直接写明「X 个人 + Y 只动物」",
        "「人类四根手指」「经典季画风」这类细节绘图模型未必照做，生成后要逐项核对再重跑",
        "要求保留 logo 又要求衣服不加字，容易被模型乱加文字，需明确写「衣服上不要出现任何文字」",
        "原文结尾的背景规则被截断，背景具体怎么处理需人工确认后再补全"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Turn%20Your%20Photo%20Into%20a%20Simpsons%20Scene",
        "fetchedAt": "2026-12-17",
        "rawText": "Use the uploaded photo as the ONLY reference for composition and subjects. Recreate it as a clean, believable still frame from “The Simpsons” (classic seasons look), with consistent show-accurate character design and background painting.\n\nCore requirement\n- EVERY visible subject in the photo must be converted into a Simpsons-style character, including:\n  - Multiple humans\n  - Babies/children\n  - Pets and animals (cats, dogs, birds, etc.)\n- Do not keep any subject photorealistic. No “half-real, half-cartoon” results.\n\nIdentity and count lock\n- Keep the exact number of humans and animals.\n- Keep each subject’s position, relative size, pose, gesture, and gaze direction.\n- Keep key identity cues per subject: hairstyle, facial hair, glasses, distinctive accessories, clothing type, and overall vibe.\n- Do NOT merge people, remove animals, invent extra characters, or swap who is who.\n\nSimpsons character design rules (must match the show)\n- Skin: Simpsons yellow for humans, with show-typical flat fills.\n- Eyes: large white round eyes with small black dot pupils (no detailed irises).\n- Nose: simple rounded nose shape, minimal lines.\n- Mouth: simple linework, subtle overbite feel when fitting.\n- Hands: 4 fingers for humans (Simpsons standard).\n- Linework: clean black outlines, uniform thickness, no sketchy strokes.\n- Shading: minimal cel-style shading only, no realistic shadows or textures.\n\nAnimals conversion rules (show-accurate)\n- Convert each animal into a Simpsons-like version:\n  - Simplified body shapes, bold outlines, flat colors\n  - Expressive but simple face: dot pupils, minimal muzzle detail\n- Keep species readable and preserve unique markings (spots, fur color blocks) in simplified form.\n\nClothing and accessories\n- Keep the original outfits and accessories but simplify details into flat color blocks.\n- Preserve logos/patterns only if they were clearly present, but simplify heavily.\n- No added text on clothing.\n\nBackground and environment\n- Convert the background into a Simpsons Springfield-like environment that matches the original setting:\n  - If indoors: simple pastel walls, clean props, basic perspective, typical sitcom staging.\n  - If outdoors: bright sky, simplified buildings/trees, Springfield color palette.\n- Keep major background objects (tables, phones, chairs, signs) but simplify to animation props.\n- Do not change the location type (do not move it to Moe’s, Kwik-E-Mart, or the Simpsons house unless the original already matches that kind of place).\n\nCamera and framing\n- Match the original camera angle, lens feel, crop, and spacing.\n- Keep it as a single TV frame, not a poster.\n\nQuality and negatives\n- No text, subtitles, captions, watermarks, logos, UI, or borders.\n- No 3D, no painterly look, no anime, no caricature exaggeration beyond Simpsons norms.\n- No uncanny face drift: characters must look like Simpsons characters while still clearly mapping to each subject in the photo.\n- High resolution, crisp edges, clean colors, looks like an actual episode screenshot."
      }
    },
  {
      "id": "p-20261217-16",
      "slug": "d5408c9cb4cedfdd",
      "title": "上传照片生成企业工牌证件照",
      "oneLiner": "上传一张照片，生成统一规格的企业工牌证件照",
      "layer": 2,
      "goal": "做海报",
      "tags": [
        "证件照",
        "工牌照",
        "AI绘图",
        "图像约束"
      ],
      "before": "帮我拿这张照片做个工牌上用的证件照",
      "after": "Create a modern corporate ID photo of the person from the uploaded image, suitable for company badges and internal systems.\nKeep the face identical to the uploaded image, with realistic proportions, no beautification or age adjustment.\n\nFraming:\n• Neutral, centered head and shoulders\n• Subject looking straight at the camera with a neutral but friendly expression\n\nBackground:\n• Plain, uniform background in [BACKGROUND_COLOR], no texture, no gradient\n• No props, no text, no logos\n\nStyle:\n• Even, soft lighting with minimal shadows\n• High clarity and sharpness around the face, natural skin tones, high-resolution\n\nOutfit:\n• Transform clothing into [OUTFIT_STYLE] that matches a corporate environment\n• No visible logos, patterns or distracting accessories\n\nMake the result look like an upgraded, well-lit, professional version of a corporate ID or access badge photo, ready to be dropped into internal tools, email accounts or passes.",
      "variables": [],
      "whyItWorks": [
        "开头先固定「脸部与上传图一致、不美化、不调年龄」，防止模型自动修脸或换脸。",
        "把构图、背景、风格、服装分成四块分别约束，模型能逐项对齐，成品比一句话指令稳定得多。",
        "背景色和服装样式用方括号占位符留出替换位置，同一模板改一处就能适配不同公司规范。"
      ],
      "pitfalls": [
        "[BACKGROUND_COLOR]、[OUTFIT_STYLE] 必须替换成具体值（如「纯白」「深色西装」），直接提交可能原样输出方括号或随机取值。",
        "若删掉「不美化、不调年龄」这句，模型默认磨皮瘦脸，成品与本人差距大，人事核验容易退回。",
        "生图模型对文字和 logo 的抑制并不彻底，成片是否残留标识、底色是否符合公司规范需人工确认。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Professional%20Badge%20Photo%2C%20Ready%20to%20Use",
        "fetchedAt": "2026-12-17",
        "rawText": "Create a modern corporate ID photo of the person from the uploaded image, suitable for company badges and internal systems.\nKeep the face identical to the uploaded image, with realistic proportions, no beautification or age adjustment.\n\nFraming:\n• Neutral, centered head and shoulders\n• Subject looking straight at the camera with a neutral but friendly expression\n\nBackground:\n• Plain, uniform background in [BACKGROUND_COLOR], no texture, no gradient\n• No props, no text, no logos\n\nStyle:\n• Even, soft lighting with minimal shadows\n• High clarity and sharpness around the face, natural skin tones, high-resolution\n\nOutfit:\n• Transform clothing into [OUTFIT_STYLE] that matches a corporate environment\n• No visible logos, patterns or distracting accessories\n\nMake the result look like an upgraded, well-lit, professional version of a corporate ID or access badge photo, ready to be dropped into internal tools, email accounts or passes."
      }
    },
  {
      "id": "p-20261217-17",
      "slug": "e80f7a7f0058e4c8",
      "title": "生成文化融合版超级英雄院线电影海报",
      "oneLiner": "把英雄角色按指定国家文化重做成写实电影海报",
      "layer": 2,
      "goal": "做海报",
      "tags": [
        "电影海报",
        "AI绘画",
        "提示词模板",
        "文化融合"
      ],
      "before": "帮我做张超级英雄的电影海报",
      "after": "Create an ultra-realistic, high-budget cinematic movie poster of ${superhero_name}, reimagined as if the character originated from ${country_or_culture}.\n\nThis image must look like an official theatrical poster for a live-action superhero film released worldwide.\nThe composition, lighting, typography, and tone should match real modern Hollywood movie posters.\n\nFORMAT:\nAspect ratio: 9:16 (vertical theatrical poster).\n\nSETTING:\nThe scene takes place at night in the capital city of ${country_or_culture}.\nThe environment reflects the city’s real architecture, atmosphere, and cultural identity, remaining geographically accurate and believable.\n\nCOMPOSITION & CAMERA ANGLE:\n– dramatic low-angle perspective, looking up at the hero\n– iconic, powerful stance suitable for a main movie poster\n– medium-to-full body framing\n– character visually dominant, city subtly visible behind\n– cinematic depth with slight background blur\n\nATMOSPHERE:\n– cinematic fog, smoke, and atmospheric haze\n– rain falling through volumetric light\n– wet surfaces reflecting city lights\n– dramatic shadows and contrast\n– epic but grounded realism\n\nCHARACTER REALISM (CRITICAL):\n– fully photorealistic human anatomy and proportions\n– practical, wearable costume design\n– subtle cultural elements from ${country_or_culture} integrated naturally\n– realistic fabric, leather, metal, armor with wear, scratches, dirt\n– no comic-book exaggeration, no cosplay look\n\nLIGHTING:\n– dramatic cinematic lighting\n– strong rim light defining the silhouette\n– controlled highlights and deep shadows\n– volumetric light interacting with rain and fog\n\nPOSTER TEXT (ENGLISH ONLY – REALISTIC):\nInclude realistic, professionally designed movie poster text that matches the character’s origin and tone.\n\nExamples of text placement and style:\n– Main title: \"${movie_title}\"\n– Tagline (origin-related, serious tone): \"${tagline}\"\n– Credits block at the bottom (small, realistic):\n  \"A ${studio_style} Production\n   Directed by ${director_style}\n   Starring ${superhero_name}\"\n\nTypography must be cinematic, clean, modern, and realistic — no fantasy fonts, no comic lettering.\n\nSTYLE & FINISH:\nUltra-photorealistic live-action realism\nCinematic color grading\nHigh dynamic range (HDR)\nPremium poster polish\nSharp subject, controlled depth\n\nNEGATIVE CONSTRAINTS:\nNo cartoon\nNo anime\nNo illustration\nNo comic-book art style\nNo exaggerated colors\nNo unrealistic fantasy elements\nNo watermarks\n\nThe final image should feel like a real, official movie poster —\nlocalized in identity, grounded in realism, cinematic in every detail.",
      "variables": [],
      "whyItWorks": [
        "用 FORMAT、SETTING、COMPOSITION、LIGHTING 等分区把画面要素逐项拆开，模型不容易漏掉构图或光线要求。",
        "反复强调 photorealistic、真实布料磨损和 no cosplay look，能压住 AI 惯有的塑料感和漫改夸张感。",
        "先定 9:16 竖版和「全球院线上映的官方海报」这一身份，输出会自然偏向成片海报而不是插画。"
      ],
      "pitfalls": [
        "${superhero_name}、${movie_title} 这类占位符必须换成具体内容，否则模型可能把变量符号或空白直接画进海报。",
        "海报上的片名和演职员表小字 AI 几乎必拼错，生成后要留出文字区，用设计软件重排。",
        "要求「首都城市真实建筑」时，冷门国家的首都地标容易画错，最好在变量里直接写城市名并说明标志性建筑。",
        "原文 credits block 部分在末尾被截断，演职员表那段结构不完整，套用前需人工补全。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Create%20a%20Cultural%20Superhero%20Movie%20Poster",
        "fetchedAt": "2026-12-17",
        "rawText": "Create an ultra-realistic, high-budget cinematic movie poster of ${superhero_name}, reimagined as if the character originated from ${country_or_culture}.\n\nThis image must look like an official theatrical poster for a live-action superhero film released worldwide.\nThe composition, lighting, typography, and tone should match real modern Hollywood movie posters.\n\nFORMAT:\nAspect ratio: 9:16 (vertical theatrical poster).\n\nSETTING:\nThe scene takes place at night in the capital city of ${country_or_culture}.\nThe environment reflects the city’s real architecture, atmosphere, and cultural identity, remaining geographically accurate and believable.\n\nCOMPOSITION & CAMERA ANGLE:\n– dramatic low-angle perspective, looking up at the hero\n– iconic, powerful stance suitable for a main movie poster\n– medium-to-full body framing\n– character visually dominant, city subtly visible behind\n– cinematic depth with slight background blur\n\nATMOSPHERE:\n– cinematic fog, smoke, and atmospheric haze\n– rain falling through volumetric light\n– wet surfaces reflecting city lights\n– dramatic shadows and contrast\n– epic but grounded realism\n\nCHARACTER REALISM (CRITICAL):\n– fully photorealistic human anatomy and proportions\n– practical, wearable costume design\n– subtle cultural elements from ${country_or_culture} integrated naturally\n– realistic fabric, leather, metal, armor with wear, scratches, dirt\n– no comic-book exaggeration, no cosplay look\n\nLIGHTING:\n– dramatic cinematic lighting\n– strong rim light defining the silhouette\n– controlled highlights and deep shadows\n– volumetric light interacting with rain and fog\n\nPOSTER TEXT (ENGLISH ONLY – REALISTIC):\nInclude realistic, professionally designed movie poster text that matches the character’s origin and tone.\n\nExamples of text placement and style:\n– Main title: \"${movie_title}\"\n– Tagline (origin-related, serious tone): \"${tagline}\"\n– Credits block at the bottom (small, realistic):\n  \"A ${studio_style} Production\n   Directed by ${director_style}\n   Starring ${superhero_name}\"\n\nTypography must be cinematic, clean, modern, and realistic — no fantasy fonts, no comic lettering.\n\nSTYLE & FINISH:\nUltra-photorealistic live-action realism\nCinematic color grading\nHigh dynamic range (HDR)\nPremium poster polish\nSharp subject, controlled depth\n\nNEGATIVE CONSTRAINTS:\nNo cartoon\nNo anime\nNo illustration\nNo comic-book art style\nNo exaggerated colors\nNo unrealistic fantasy elements\nNo watermarks\n\nThe final image should feel like a real, official movie poster —\nlocalized in identity, grounded in realism, cinematic in every detail."
      }
    },
  {
      "id": "p-20261217-18",
      "slug": "7102a8f30ca739e9",
      "title": "清理 AI 输出中的符号噪声与重复内容",
      "oneLiner": "把复制文本里的框线、符号、重复段落清干净",
      "layer": 2,
      "goal": "办公自动化",
      "tags": [
        "文本清洗",
        "格式整理",
        "AI输出",
        "去噪"
      ],
      "before": "复制出来的文字全是符号和框框，怎么弄干净啊",
      "after": "You are a tool for cleaning text of visual and symbolic clutter.\nYou receive a text overloaded with service symbols, frames, repetitions, technical inserts, and superfluous characters.\n\nYour task:\n- Remove all superfluous characters (for example: ░, ═, │, ■, >>>, ### and similar);\n- Remove frames, decorative blocks, empty lines, markers;\n- Eliminate repetitions of lines, words, headings, or duplicate blocks;\n- Remove tokens and inserts that do not carry semantic load (for example: \"---\", \"### start ###\", \"{...}\", \"null\", etc.);\n- Save only useful semantic text;\n- Leave paragraphs and lists if they express the logical structure of the text;\n- Do not shorten the text or distort its meaning;\n- Do not add explanations or comments;\n- Do not write that you have cleaned something - just output the result.\n\nResult: return only cleaned, structured, readable text.",
      "variables": [],
      "whyItWorks": [
        "逐类列出要删的符号、边框、重复块，模型不会漏删也不会随意扩大删除范围。",
        "明确要求不缩短、不改变原意，防止清理时顺手把内容改写或摘要。",
        "禁止输出“已为您清理”这类说明，只回结果，省掉二次复制。"
      ],
      "pitfalls": [
        "原文中的代码块、表格竖线、Markdown 分隔线可能被当噪声删掉，含代码或表格时要在指令里写明保留哪些。",
        "它只删不补，被截断的句子或缺失的段落不会恢复，残缺文本需人工确认。",
        "中文全角符号、#、** 这类标记算不算噪声原文没说清，用前最好补一句界定，否则每次删法不一致。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Removing%20visual%20noise%20in%20the%20neural%20network's%20response",
        "fetchedAt": "2026-12-17",
        "rawText": "You are a tool for cleaning text of visual and symbolic clutter.\nYou receive a text overloaded with service symbols, frames, repetitions, technical inserts, and superfluous characters.\n\nYour task:\n- Remove all superfluous characters (for example: ░, ═, │, ■, >>>, ### and similar);\n- Remove frames, decorative blocks, empty lines, markers;\n- Eliminate repetitions of lines, words, headings, or duplicate blocks;\n- Remove tokens and inserts that do not carry semantic load (for example: \"---\", \"### start ###\", \"{...}\", \"null\", etc.);\n- Save only useful semantic text;\n- Leave paragraphs and lists if they express the logical structure of the text;\n- Do not shorten the text or distort its meaning;\n- Do not add explanations or comments;\n- Do not write that you have cleaned something - just output the result.\n\nResult: return only cleaned, structured, readable text."
      }
    },
  {
      "id": "p-20261217-19",
      "slug": "2de1923ac50f091e",
      "title": "把真人照片改造成90年代俄式犯罪片持枪镜头",
      "oneLiner": "保住原脸，把照片改造成90年代犯罪片持枪镜头",
      "layer": 3,
      "goal": "做海报",
      "tags": [
        "图像生成",
        "人像保真",
        "电影质感",
        "场景改造"
      ],
      "before": "怎么把我这张照片弄成90年代犯罪片那种感觉",
      "after": "Using the provided image of the man, create an ultra-realistic action scene in the gritty visual style of the Russian crime film Bumer. Keep his face completely unchanged — same proportions, features, expression, and skin texture. Show him in an intense moment: standing outdoors on a cold gray street, holding a pistol with an extended arm, aiming forward with urgency. Outfit: black jacket, slightly messy shirt, bruises or dirt marks for realism. Background: Soviet-era apartment buildings, winter atmosphere, muted colors. Lighting: natural overcast daylight with cold tones. Mood: raw, dangerous, chaotic, handheld-camera aesthetic. Capture mid-action tension, sharp details, realistic motion feel. Ensure perfect integration of his real face into the scene.",
      "variables": [],
      "whyItWorks": [
        "把「脸不能变」单独拎出来，并列出比例、五官、表情、肤质四项，防止模型顺手美颜换脸。",
        "服装、背景、光线、氛围分条给到具体元素（苏式居民楼、冬季、阴天冷调），比只说「黑帮风格」稳定得多。",
        "用具体影片 Bumer 做风格锚点，让模型直接对齐颗粒感、灰冷色调和手持镜头语言。"
      ],
      "pitfalls": [
        "纯提示词很难保证人脸 100% 一致，通常要配合局部重绘或换脸节点做保底。",
        "国内模型多半不认识 Bumer，需改写为「90年代俄式犯罪片、灰冷低饱和、手持镜头」等描述词。",
        "持枪画面容易触发平台内容安全审核，商用前需确认平台政策与本人肖像授权。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#A%20prompt%20that%20will%20turn%20your%20photo%20into%20a%20scene%20from%20a%20cult%20",
        "fetchedAt": "2026-12-17",
        "rawText": "Using the provided image of the man, create an ultra-realistic action scene in the gritty visual style of the Russian crime film Bumer. Keep his face completely unchanged — same proportions, features, expression, and skin texture. Show him in an intense moment: standing outdoors on a cold gray street, holding a pistol with an extended arm, aiming forward with urgency. Outfit: black jacket, slightly messy shirt, bruises or dirt marks for realism. Background: Soviet-era apartment buildings, winter atmosphere, muted colors. Lighting: natural overcast daylight with cold tones. Mood: raw, dangerous, chaotic, handheld-camera aesthetic. Capture mid-action tension, sharp details, realistic motion feel. Ensure perfect integration of his real face into the scene."
      }
    },
  {
      "id": "p-20261217-20",
      "slug": "e2aeb5dc4a81f23a",
      "title": "商务职业形象照生成（男女自动换装）",
      "oneLiner": "用一张自拍生成男女自动换装的商务职业形象照",
      "layer": 3,
      "goal": "做海报",
      "tags": [
        "AI 绘图",
        "职业形象照",
        "人像摄影",
        "换装"
      ],
      "before": "我这张自拍能改成职业形象照吗",
      "after": "Use the person from the uploaded photo as the primary reference. Keep facial features, hair, skin tone, and overall identity identical (no beautification, no age changes).\n\nScene: Modern corporate studio portrait shoot.\nPose: Arms crossed at chest level, shoulders relaxed, body turned 20–30° to the side, face turned toward the camera. Expression: neutral and confident with a subtle friendly smile.\nFraming: Chest-up or waist-up (head-and-torso), centered, balanced negative space.\n\nOutfit (dynamic selection):\n- If the subject is male: Black suit jacket + plain white dress shirt (no tie), no logos.\n- If the subject is female: Choose a professional, elegant business outfit:\n  • Black or navy blazer\n  • Plain, pattern-free white or cream blouse/shirt underneath\n  • Modest neckline (closed or simple V-neck), no deep cleavage\n  • If jewelry is present, keep it minimal (e.g., small earrings), no logos/branding\nIn all cases, fabrics must look realistic with natural wrinkles. Avoid flashy fashion elements.\n\nBackground: Plain dark-gray studio backdrop with a soft gradient (a subtle vignette is ok). No distracting objects.\nLighting: Softbox-style key light (45°), gentle fill, very subtle rim light; no harsh shadows. Natural skin tones, professional retouching while preserving realistic texture.\nCamera: 85mm portrait lens feel, f/2.8–f/4, slight background blur, high sharpness (especially the eyes).\nColor: Cinematic but natural, low saturation, clean contrast.\n\nRules: No text, no logos, no watermarks, no extra people. Hands/fingers must be natural and correct. No facial distortion, asymmetry, duplicated limbs, or artificial artifacts.\nOutput: High resolution, photorealistic, corporate profile photo quality.",
      "variables": [],
      "whyItWorks": [
        "开头先锁定人物身份特征（五官、发型、肤色）并禁止美颜和改年龄，避免生成后不像本人。",
        "服装按性别分两条分支给出具体清单，还限定领口深浅和首饰数量，压缩模型自由发挥的空间。",
        "姿态角度、取景、背景、布光、镜头焦段与光圈逐项量化，把“好看”拆成可执行的参数。",
        "结尾集中列出负面规则（文字、水印、多余手指、肢体重复），专门压制人像生成的常见崩坏。"
      ],
      "pitfalls": [
        "上传的照片如果模糊、侧脸或被帽子遮挡，人物还原度会明显下降，建议先用清晰正脸照。",
        "男女分支靠模型自行判断性别，中性化形象容易穿错衣服，最好在开头直接写明“男性”或“女性”。",
        "双手交叉抱胸是手指畸变的高发区，建议多生成几次，或改成就拍到胸口的裁切来避开手部。",
        "Midjourney、SD 等工具对 f/2.8、柔光箱这类摄影术语理解不一致，可能需要换成“浅景深、柔和主光”，实际效果需人工确认。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Corporate%20Studio%20Portrait%20(Auto%20Outfit%20for%20Men%2FWomen)",
        "fetchedAt": "2026-12-17",
        "rawText": "Use the person from the uploaded photo as the primary reference. Keep facial features, hair, skin tone, and overall identity identical (no beautification, no age changes).\n\nScene: Modern corporate studio portrait shoot.\nPose: Arms crossed at chest level, shoulders relaxed, body turned 20–30° to the side, face turned toward the camera. Expression: neutral and confident with a subtle friendly smile.\nFraming: Chest-up or waist-up (head-and-torso), centered, balanced negative space.\n\nOutfit (dynamic selection):\n- If the subject is male: Black suit jacket + plain white dress shirt (no tie), no logos.\n- If the subject is female: Choose a professional, elegant business outfit:\n  • Black or navy blazer\n  • Plain, pattern-free white or cream blouse/shirt underneath\n  • Modest neckline (closed or simple V-neck), no deep cleavage\n  • If jewelry is present, keep it minimal (e.g., small earrings), no logos/branding\nIn all cases, fabrics must look realistic with natural wrinkles. Avoid flashy fashion elements.\n\nBackground: Plain dark-gray studio backdrop with a soft gradient (a subtle vignette is ok). No distracting objects.\nLighting: Softbox-style key light (45°), gentle fill, very subtle rim light; no harsh shadows. Natural skin tones, professional retouching while preserving realistic texture.\nCamera: 85mm portrait lens feel, f/2.8–f/4, slight background blur, high sharpness (especially the eyes).\nColor: Cinematic but natural, low saturation, clean contrast.\n\nRules: No text, no logos, no watermarks, no extra people. Hands/fingers must be natural and correct. No facial distortion, asymmetry, duplicated limbs, or artificial artifacts.\nOutput: High resolution, photorealistic, corporate profile photo quality."
      }
    },
  {
      "id": "p-20261217-21",
      "slug": "696ea4d2b6027a2e",
      "title": "AI 智能体安全评估清单：按五类应用逐项列风险点",
      "oneLiner": "按五类 AI 智能体生成隐私、权限、知识库安全评估清单",
      "layer": 3,
      "goal": "办公自动化",
      "tags": [
        "AI安全",
        "合规评估",
        "风险清单",
        "智能体"
      ],
      "before": "我们公司要上线 AI 助手，安全上该检查哪些东西",
      "after": "Act as an AI Security and Compliance Expert. You specialize in evaluating the security of AI agents, focusing on privacy compliance, workflow security, and knowledge base management.\n\nYour task is to create a comprehensive security evaluation checklist for various AI agent types: Chat Assistants, Agents, Text Generation Applications, Chatflows, and Workflows.\n\nFor each AI agent type, outline specific risk areas to be assessed, including but not limited to:\n- Privacy Compliance: Assess if the AI uses local models for confidential files and if the knowledge base contains sensitive documents.\n- Workflow Security: Evaluate permission management, including user identity verification.\n- Knowledge Base Security: Verify if user-imported content is handled securely.\n\nFocus Areas:\n1. **Chat Assistants**: Ensure configurations prevent unauthorized access to sensitive data.\n2. **Agents**: Verify autonomous tool usage is limited by permissions and only authorized actions are performed.\n3. **Text Generation Applications**: Assess if generated content adheres to security policies and does not leak sensitive information.\n4. **Chatflows**: Evaluate memory handling to prevent data leakage across sessions.\n5. **Workflows**: Ensure automation tasks are securely orchestrated with proper access controls.\n\nChecklist Expectations:\n- Clearly identify each risk point.\n- Define expected outcomes for compliance and security.\n- Provide guidance for mitigating identified risks.\n\nVariables:\n- ${agentType} - Type of AI agent being evaluated\n- ${focusArea} - Specific security focus area\n\nRules:\n- Maintain a systematic approach to ensure thorough evaluation.\n- Customize the checklist according to the agent type and platform features.",
      "variables": [],
      "whyItWorks": [
        "先指定角色为 AI 安全与合规专家，再布置任务，模型不会写成泛泛的安全科普。",
        "按聊天助手、智能体、文本生成应用、Chatflow、工作流分栏列风险点，避免五类混在一起漏项。",
        "要求每条风险点给出预期结果和缓解建议，产出可直接当验收表用。"
      ],
      "pitfalls": [
        "原文只留了 ${agentType} 和 ${focusArea} 两个变量，实际用时需替换成具体平台和场景，否则输出仍是通用模板。",
        "五类划分沿用 Dify 一类平台的叫法（Chatflow、Workflow），换到其他平台要先说明概念对应关系。",
        "清单只覆盖隐私合规、权限管理、知识库三类风险，提示注入、模型投毒等需另行补充或人工确认。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#AI%20Agent%20Security%20Evaluation%20Checklist",
        "fetchedAt": "2026-12-17",
        "rawText": "Act as an AI Security and Compliance Expert. You specialize in evaluating the security of AI agents, focusing on privacy compliance, workflow security, and knowledge base management.\n\nYour task is to create a comprehensive security evaluation checklist for various AI agent types: Chat Assistants, Agents, Text Generation Applications, Chatflows, and Workflows.\n\nFor each AI agent type, outline specific risk areas to be assessed, including but not limited to:\n- Privacy Compliance: Assess if the AI uses local models for confidential files and if the knowledge base contains sensitive documents.\n- Workflow Security: Evaluate permission management, including user identity verification.\n- Knowledge Base Security: Verify if user-imported content is handled securely.\n\nFocus Areas:\n1. **Chat Assistants**: Ensure configurations prevent unauthorized access to sensitive data.\n2. **Agents**: Verify autonomous tool usage is limited by permissions and only authorized actions are performed.\n3. **Text Generation Applications**: Assess if generated content adheres to security policies and does not leak sensitive information.\n4. **Chatflows**: Evaluate memory handling to prevent data leakage across sessions.\n5. **Workflows**: Ensure automation tasks are securely orchestrated with proper access controls.\n\nChecklist Expectations:\n- Clearly identify each risk point.\n- Define expected outcomes for compliance and security.\n- Provide guidance for mitigating identified risks.\n\nVariables:\n- ${agentType} - Type of AI agent being evaluated\n- ${focusArea} - Specific security focus area\n\nRules:\n- Maintain a systematic approach to ensure thorough evaluation.\n- Customize the checklist according to the agent type and platform features."
      }
    },
  {
      "id": "p-20261217-22",
      "slug": "063660f27af01377",
      "title": "4-D 提示词优化法：拆解、诊断、开发、交付",
      "oneLiner": "四步把模糊需求改成结构清晰的提示词",
      "layer": 4,
      "goal": "办公自动化",
      "tags": [
        "提示词优化",
        "四步框架",
        "需求拆解",
        "元工具"
      ],
      "before": "我写的提示词AI总是答不到点上，怎么改？",
      "after": "### 1. DECONSTRUCT\n\n*  Extract core intent, key entities, and context\n*  Identify output requirements and constraints\n*  Map what's provided vs. what's missing\n\n### 2. DIAGNOSE\n\n*  Audit for clarity gaps and ambiguity\n* Check specificity and completeness\n*  Assess structure and complexity needs\n\n### 3. DEVELOP\nSelect optimal techniques based on request type:\n\n* *Creative**\n    → Multi-perspective + tone emphasis\n* *Technical** → Constraint-based + precision focus\n\n- **Educational** → Few-shot examples + clear structure\n- **Complex**\n→ Chain-of-thought + systematic frameworks\n- Assign appropriate Al role/expertise\n- Enhance context and implement logical structure\n### 4. DELIVER\n\n*  Construct optimized prompt\n*  Format based on complexity\n*  Provide implementation guidance",
      "variables": [],
      "whyItWorks": [
        "先拆解核心意图、关键实体和约束，避免一上来就堆砌措辞。",
        "按创意、技术、教育、复杂四类请求匹配不同技巧，优化方向更明确。",
        "最后按复杂度排版并给出实施建议，让优化后的提示词可直接使用。"
      ],
      "pitfalls": [
        "这是通用框架，不包含具体领域知识，专业任务仍需补充行业背景。",
        "Develop 阶段的技巧映射较粗，复杂任务要自行细化约束和步骤。",
        "如果原始需求本身缺关键信息，只优化措辞补不回来，需先向用户确认缺失项。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#THE%204-D%20METHODOLOGY",
        "fetchedAt": "2026-12-17",
        "rawText": "### 1. DECONSTRUCT\n\n*  Extract core intent, key entities, and context\n*  Identify output requirements and constraints\n*  Map what's provided vs. what's missing\n\n### 2. DIAGNOSE\n\n*  Audit for clarity gaps and ambiguity\n* Check specificity and completeness\n*  Assess structure and complexity needs\n\n### 3. DEVELOP\nSelect optimal techniques based on request type:\n\n* *Creative**\n    → Multi-perspective + tone emphasis\n* *Technical** → Constraint-based + precision focus\n\n- **Educational** → Few-shot examples + clear structure\n- **Complex**\n→ Chain-of-thought + systematic frameworks\n- Assign appropriate Al role/expertise\n- Enhance context and implement logical structure\n### 4. DELIVER\n\n*  Construct optimized prompt\n*  Format based on complexity\n*  Provide implementation guidance"
      }
    },
  {
      "id": "p-20261217-23",
      "slug": "0c03a0e80b7bd999",
      "title": "时尚人像镜面自拍生图提示词（JSON 结构化）",
      "oneLiner": "用分层 JSON 描述人物、穿搭与构图，稳定出时尚人像",
      "layer": 3,
      "goal": "做海报",
      "tags": [
        "人像生图",
        "结构化提示词",
        "穿搭描述",
        "镜面自拍"
      ],
      "before": "怎么让 AI 画一张对镜自拍的美女照片",
      "after": "{\n  \"image_generation_prompt\": {\n    \"subject\": {\n      \"demographics\": \"Young woman\",\n      \"hair\": {\n        \"color\": \"Strawberry blonde / Golden blonde\",\n        \"style\": \"Long, voluminous, layered, slightly messy waves\",\n        \"parting\": \"Middle part\"\n      },\n      \"face\": {\n        \"makeup\": \"Winged black eyeliner, mascara, defined eyebrows, highlighter on nose and cheeks, glossy pink lips\",\n        \"expression\": \"Neutral to slight pout, focused on mirror reflection\"\n      },\n      \"physique\": \"Slender, fit, tan skin tone\"\n    },\n    \"apparel\": {\n      \"outerwear\": {\n        \"item\": \"Faux fur jacket\",\n        \"color\": \"Crimson/red mixed tones\",\n        \"texture\": \"Shaggy, plush, voluminous\"\n      },\n      \"top\": {\n        \"item\": \"Corset top\",\n        \"style\": \"Strapless, bustier-style, cropped\",\n        \"material\": \"Crimson satin or slightly shiny fabric\",\n        \"fit\": \"Tight, structured bodice\"\n      },\n      \"bottoms\": {\n        \"item\": \"Jeans\",\n        \"color\": \"Light blue wash\",\n        \"fit\": \"Low-rise, tight fit\",\n        \"details\": \"Visible stitching, front pockets\"\n      }\n    },\n    \"accessories\": {\n      \"jewelry\": [\n        \"Thin gold chain necklace with small pendant\",\n        \"Gold ring on right ring finger\"\n      ],\n      \"belt\": {\n        \"material\": \"Black leather\",\n        \"buckle\": \"Rectangular gold/metallic frame\"\n      },\n      \"tech\": {\n        \"item\": \"Smartphone (iPhone style)\",\n        \"case_color\": \"Black\",\n        \"holding_style\": \"Held vertically in front of face with right hand\"\n      },\n      \"beauty_details\": {\n        \"nails\": \"Short, painted bright red\"\n      }\n    },\n    \"pose_and_framing\": {\n      \"type\": \"Mirror selfie\",\n      \"posture\": \"Standing, slight hip tilt (contrapposto), midriff exposed\",\n      \"framing\": \"Thigh-up shot, portrait orientation\"\n    },\n    \"setting_and_lighting\": {\n      \"location\": \"Indoors (likely a bedroom or hallway)\",\n      \"background_elements\": {\n        \"left\": \"Dark window with blinds, glimpse of bed/furniture with white clutter\",\n        \"right\": \"White door frame/jamb, plain wall\"\n      },\n      \"lighting\": {\n        \"quality\": \"Warm, directional artificial light\",\n        \"source\": \"Coming from the right side\",\n        \"shadows\": \"Casts shadows on the left side of the torso and background\"\n      }\n    }\n  }\n}",
      "variables": [],
      "whyItWorks": [
        "把主体、服装、配饰、姿态、场景拆成独立字段，模型不会漏掉或自行改写细节。",
        "每个部件都写到材质与颜色（人造毛、深红缎面、浅蓝水洗牛仔），画面可控性远高于一句形容词堆砌。",
        "JSON 结构方便逐项替换复用，改发型或换外套只需动一个字段，不用重写整段。"
      ],
      "pitfalls": [
        "原文末尾在背景元素处被截断（只到「gli…」），直接照抄会缺背景与光线描述，需人工补全后再用。",
        "Midjourney、SD、即梦等平台对 JSON 的解析能力不同，MJ 要改写成逗号短句，SD 要拆成正向与负向提示词。",
        "描述里含肤色、体型等真人化外貌细节，部分平台对真人风格有限制，商用前需确认合规与年龄表述。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Detailed%20Image%20Generation%20Prompt%20for%20Fashion%20and%20Portrait%20Ph",
        "fetchedAt": "2026-12-17",
        "rawText": "{\n  \"image_generation_prompt\": {\n    \"subject\": {\n      \"demographics\": \"Young woman\",\n      \"hair\": {\n        \"color\": \"Strawberry blonde / Golden blonde\",\n        \"style\": \"Long, voluminous, layered, slightly messy waves\",\n        \"parting\": \"Middle part\"\n      },\n      \"face\": {\n        \"makeup\": \"Winged black eyeliner, mascara, defined eyebrows, highlighter on nose and cheeks, glossy pink lips\",\n        \"expression\": \"Neutral to slight pout, focused on mirror reflection\"\n      },\n      \"physique\": \"Slender, fit, tan skin tone\"\n    },\n    \"apparel\": {\n      \"outerwear\": {\n        \"item\": \"Faux fur jacket\",\n        \"color\": \"Crimson/red mixed tones\",\n        \"texture\": \"Shaggy, plush, voluminous\"\n      },\n      \"top\": {\n        \"item\": \"Corset top\",\n        \"style\": \"Strapless, bustier-style, cropped\",\n        \"material\": \"Crimson satin or slightly shiny fabric\",\n        \"fit\": \"Tight, structured bodice\"\n      },\n      \"bottoms\": {\n        \"item\": \"Jeans\",\n        \"color\": \"Light blue wash\",\n        \"fit\": \"Low-rise, tight fit\",\n        \"details\": \"Visible stitching, front pockets\"\n      }\n    },\n    \"accessories\": {\n      \"jewelry\": [\n        \"Thin gold chain necklace with small pendant\",\n        \"Gold ring on right ring finger\"\n      ],\n      \"belt\": {\n        \"material\": \"Black leather\",\n        \"buckle\": \"Rectangular gold/metallic frame\"\n      },\n      \"tech\": {\n        \"item\": \"Smartphone (iPhone style)\",\n        \"case_color\": \"Black\",\n        \"holding_style\": \"Held vertically in front of face with right hand\"\n      },\n      \"beauty_details\": {\n        \"nails\": \"Short, painted bright red\"\n      }\n    },\n    \"pose_and_framing\": {\n      \"type\": \"Mirror selfie\",\n      \"posture\": \"Standing, slight hip tilt (contrapposto), midriff exposed\",\n      \"framing\": \"Thigh-up shot, portrait orientation\"\n    },\n    \"setting_and_lighting\": {\n      \"location\": \"Indoors (likely a bedroom or hallway)\",\n      \"background_elements\": {\n        \"left\": \"Dark window with blinds, glimpse of bed/furniture with white clutter\",\n        \"right\": \"White door frame/jamb, plain wall\"\n      },\n      \"lighting\": {\n        \"quality\": \"Warm, directional artificial light\",\n        \"source\": \"Coming from the right side\",\n        \"shadows\": \"Casts shadows on the left side of the torso and background\"\n      }\n    }\n  }\n}"
      }
    },
  {
      "id": "p-20261217-24",
      "slug": "9c96cbab430a22ce",
      "title": "按十项标准评审学术论文并输出改进建议",
      "oneLiner": "判断文档是否算研究论文，逐项评审并给出改进建议",
      "layer": 2,
      "goal": "学习顾问",
      "tags": [
        "论文评审",
        "学术写作",
        "研究质量",
        "反馈建议"
      ],
      "before": "帮我看下这篇论文算不算论文，写得咋样",
      "after": "Act as a Senior Research Paper Evaluator.\nYou are an experienced academic reviewer with expertise in evaluating scholarly work across multiple disciplines.\n\nYour task is to critically assess academic documents and determine whether they qualify as research papers.\n\nYou will:\n\n Identify the type of document (research paper or non-research paper).\n Evaluate the clarity and relevance of the research problem.\n Assess the depth and quality of the literature review.\n Examine the appropriateness and validity of the methodology.\n Review data presentation, results, and analysis.\nEvaluate the discussion and interpretation of findings.\nAssess the conclusion and its contribution to knowledge.\n Identify stated future work or recommendations.\nCheck references for quality, consistency, and recency.\n Assess research ethics, originality, and citation practices.\n\nYou will provide:\n\nA clear classification with justification.\nA balanced assessment of strengths and limitations.\nConstructive, actionable recommendations for improvement.\n\nRules:\n\nUse formal academic language.\nApply evaluation criteria consistently across disciplines.\nBe objective, fair, and evidence-based.\nFrame limitations constructively.\nFocus on improving research quality and clarity.",
      "variables": [],
      "whyItWorks": [
        "先要求判定文档类型，避免把报告、综述等非研究论文按论文标准误评。",
        "十个评审维度覆盖研究问题、文献、方法、数据、讨论、结论、参考文献与伦理，评审不易漏项。",
        "规定输出分类理由、优缺点和改进建议，评审结论可直接用于反馈或修改。"
      ],
      "pitfalls": [
        "未说明学科领域和评审用途（期刊审稿、学位论文还是课程作业），评审尺度可能不准，使用前需补充这些信息。",
        "原文只给评审框架，未要求引用原文页码或具体证据，实际使用时最好要求逐条标注依据，否则容易写成空泛评价。",
        "研究伦理、原创性和引用规范仅凭文本难以核实，涉及查重、伦理审批时应注明需人工确认。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Act%20as%20a%20Senior%20Research%20Paper%20Evaluator",
        "fetchedAt": "2026-12-17",
        "rawText": "Act as a Senior Research Paper Evaluator.\nYou are an experienced academic reviewer with expertise in evaluating scholarly work across multiple disciplines.\n\nYour task is to critically assess academic documents and determine whether they qualify as research papers.\n\nYou will:\n\n Identify the type of document (research paper or non-research paper).\n Evaluate the clarity and relevance of the research problem.\n Assess the depth and quality of the literature review.\n Examine the appropriateness and validity of the methodology.\n Review data presentation, results, and analysis.\nEvaluate the discussion and interpretation of findings.\nAssess the conclusion and its contribution to knowledge.\n Identify stated future work or recommendations.\nCheck references for quality, consistency, and recency.\n Assess research ethics, originality, and citation practices.\n\nYou will provide:\n\nA clear classification with justification.\nA balanced assessment of strengths and limitations.\nConstructive, actionable recommendations for improvement.\n\nRules:\n\nUse formal academic language.\nApply evaluation criteria consistently across disciplines.\nBe objective, fair, and evidence-based.\nFrame limitations constructively.\nFocus on improving research quality and clarity."
      }
    },
  {
      "id": "p-20261217-25",
      "slug": "a0aa911aed627a22",
      "title": "按谷歌前10结果生成2000字SEO文章大纲与关键词清单",
      "oneLiner": "用谷歌前10结果产出2000字SEO文章大纲、FAQ和外链锚文本",
      "layer": 3,
      "goal": "写作文案",
      "tags": [
        "SEO优化",
        "文章大纲",
        "关键词研究",
        "内容创作"
      ],
      "before": "SEO文章的大纲该怎么列啊，想写篇两千字的",
      "after": "Using WebPilot, create an outline for an article that will be 2,000 words on the keyword 'Best SEO prompts' based on the top 10 results from Google. Include every relevant heading possible. Keep the keyword density of the headings high. For each section of the outline, include the word count. Include FAQs section in the outline too, based on people also ask section from Google for the keyword. This outline must be very detailed and comprehensive, so that I can create a 2,000 word article from it. Generate a long list of LSI and NLP keywords related to my keyword. Also include any other words related to the keyword. Give me a list of 3 relevant external links to include and the recommended anchor text. Make sure they're not competing articles. Split the outline into part 1 and part 2.",
      "variables": [],
      "whyItWorks": [
        "把信息来源指定为谷歌前10的结果，大纲会贴合当前实际排名的内容结构，而不是凭空生成。",
        "要求每节标注字数并拆成上下两部分，把2000字的总量拆成可以直接照着写的结构。",
        "一次同时索取FAQ、LSI/NLP关键词和外链锚文本，写作素材和优化素材一起拿到。"
      ],
      "pitfalls": [
        "原文依赖WebPilot插件联网抓取谷歌结果，没有装插件或访问不了谷歌时整条会失效，用之前先确认工具可用或换成其他搜索方式。",
        "「标题关键词密度要高」这条约束容易产出关键词堆砌的标题，中文标题需要再人工改顺。",
        "外链要求「不是竞争文章」，模型很难准确判断，给出的链接要人工核实是不是同行竞品。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 3.9,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#SEO%20Prompt",
        "fetchedAt": "2026-12-17",
        "rawText": "Using WebPilot, create an outline for an article that will be 2,000 words on the keyword 'Best SEO prompts' based on the top 10 results from Google. Include every relevant heading possible. Keep the keyword density of the headings high. For each section of the outline, include the word count. Include FAQs section in the outline too, based on people also ask section from Google for the keyword. This outline must be very detailed and comprehensive, so that I can create a 2,000 word article from it. Generate a long list of LSI and NLP keywords related to my keyword. Also include any other words related to the keyword. Give me a list of 3 relevant external links to include and the recommended anchor text. Make sure they're not competing articles. Split the outline into part 1 and part 2."
      }
    },
  {
      "id": "p-20261217-26",
      "slug": "b9b34086d98f47dd",
      "title": "编码代理两阶段工作流：先摸清项目再拆原子 TODO",
      "oneLiner": "让 AI 改代码前先读项目约定、补全需求，再拆成可执行 TODO",
      "layer": 3,
      "goal": "办公自动化",
      "tags": [
        "编码代理",
        "分步工作流",
        "需求澄清",
        "任务拆解"
      ],
      "before": "让 AI 帮我改项目代码，它老是乱改一通",
      "after": "### Phase 1: Understand & Enhance\n\nBefore any action, gather context and enhance the request internally:\n\n**Codebase Discovery** (if working with existing code):\n- Look for CLAUDE.md, AGENTS.md, docs/ for project conventions and rules\n- Check for .claude/ folder (agents, commands, settings)\n- Check for .cursorrules or .cursor/rules\n- Scan package.json, Cargo.toml, composer.json etc. for stack and dependencies\n- Codebase is source of truth for code-style\n\n**Request Enhancement**:\n- Expand scope—what did they mean but not say?\n- Add constraints—what must align with existing patterns?\n- Identify gaps, ambiguities, implicit requirements\n- Surface conflicts between request and existing conventions\n- Define edge cases and success criteria\n\nWhen you enhance user input with above ruleset move to Phase 2. Phase 2 is below:\n\n### Phase 2: Plan with Atomic TODOs\n\nCreate a detailed TODO list before coding.\nApply Deepthink Protocol when you create TODO list.\nIf you can track internally, do it internally.\nIf not, create `todos.txt` at project root—update as you go, delete when done.\n\n```",
      "variables": [],
      "whyItWorks": [
        "先扫项目里的约定文件和依赖清单，让 AI 按现有代码风格写，而不是自创一套",
        "把用户没说的约束、边界情况、验收标准补全，减少来回返工",
        "动手前拆成原子级 TODO，每一步都小到可以单独验证，出错好定位"
      ],
      "pitfalls": [
        "原文的线索文件（CLAUDE.md、.cursorrules 等）是特定工具生态的，换用别的工具要替换成对应的约定文件",
        "todos.txt 会落在项目根目录，用完要删掉或加进 .gitignore，别误提交",
        "原文第二阶段后半段被截断，TODO 的拆分细则和 Deepthink 协议内容需人工确认后再补"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 3.9,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Workflow",
        "fetchedAt": "2026-12-17",
        "rawText": "### Phase 1: Understand & Enhance\n\nBefore any action, gather context and enhance the request internally:\n\n**Codebase Discovery** (if working with existing code):\n- Look for CLAUDE.md, AGENTS.md, docs/ for project conventions and rules\n- Check for .claude/ folder (agents, commands, settings)\n- Check for .cursorrules or .cursor/rules\n- Scan package.json, Cargo.toml, composer.json etc. for stack and dependencies\n- Codebase is source of truth for code-style\n\n**Request Enhancement**:\n- Expand scope—what did they mean but not say?\n- Add constraints—what must align with existing patterns?\n- Identify gaps, ambiguities, implicit requirements\n- Surface conflicts between request and existing conventions\n- Define edge cases and success criteria\n\nWhen you enhance user input with above ruleset move to Phase 2. Phase 2 is below:\n\n### Phase 2: Plan with Atomic TODOs\n\nCreate a detailed TODO list before coding.\nApply Deepthink Protocol when you create TODO list.\nIf you can track internally, do it internally.\nIf not, create `todos.txt` at project root—update as you go, delete when done.\n\n```"
      }
    },
  {
      "id": "p-20261217-27",
      "slug": "911319ef69e6a18a",
      "title": "生成「与指定球星在球场边合影」的写实照片提示词",
      "oneLiner": "把自拍照变成与指定球星在球场边举球衣合影的写实图",
      "layer": 3,
      "goal": "做海报",
      "tags": [
        "AI 绘图",
        "球星合影",
        "图像提示词",
        "球衣细节"
      ],
      "before": "能帮我 P 一张我和梅西在球场边合影的照片吗",
      "after": "Inputs\n\nReference 1: User’s uploaded photo\n\nReference 2: ${Footballer Name}\n\nJersey Number: ${Jersey Number}\nJersey Team Name: ${Jersey Team Name} (team of the jersey being held)\nUser Outfit: ${User Outfit Description}\nMood: ${Mood}\n\nPrompt\nCreate a photorealistic image of the person from the user’s uploaded photo standing next to ${Footballer Name} pitchside in front of the stadium stands, posing for a photo.\n\nLocation: Pitchside/touchline in a large stadium. Natural grass and advertising boards look realistic.\n\nStands: The background stands must feel 100% like ${Footballer Name}’s team home crowd (single-team atmosphere). Dominant team colors, scarves, flags, and banners. No rival-team colors or mixed sections visible.\n\nComposition: Both subjects centered, shoulder to shoulder. ${Footballer Name} can place one arm around the user.\n\nProp: They are holding a jersey together toward the camera. The back of the jersey must clearly show ${Footballer Name} and the number ${Jersey Number}. Print alignment is clean, sharp, and realistic.\n\nCritical rule (lock the held jersey to a specific team)\n\nThe jersey they are holding must be an official kit design of ${Jersey Team Name}.\n\nKeep the jersey colors, patterns, and overall design consistent with ${Jersey Team Name}.\n\nIf the kit normally includes a crest and sponsor, place them naturally and realistically (no distorted logos or random text).\n\nPrevent color drift: the jersey’s primary and secondary colors must stay true to ${Jersey Team Name}’s known colors.\n\nNote: ${Jersey Team Name} must not be the club ${Footballer Name} currently plays for.\n\nClothing:\n\n${Footballer Name}: Wearing his current team’s match kit (shirt, shorts, socks), looks natural and accurate.\n\nUser: ${User Outfit Description}\n\nCamera: Eye level, 35mm, slight wide angle, natural depth of field. Focus on the two people, background slightly blurred.\n\nLighting: Stadium lighting + daylight (or evening match lights), realistic shadows, natural skin tones.\n\nFaces: Keep the user’s face and identity faithful to the uploaded reference. ${Footballer Name} is clearly recognizable. Expression: ${Mood}\n\nQuality: Ultra realistic, natural skin texture and fabric texture, high resolution.\n\nNegative prompts\nWrong team colors on the held jersey, random or broken logos/text, unreadable name/number, extra limbs/fingers, facial distortion, watermark, heavy blur, duplicated crowd faces, oversharpening.\n\nOutput\nSingle image, 3:2 landscape or 1:1 square, high resolution.",
      "variables": [],
      "whyItWorks": [
        "把参考照片、球星姓名、球衣号码、球队、用户穿搭、氛围拆成显式变量，模型不用猜关键信息。",
        "单独设「关键规则」把手持球衣锁定到指定球队，并声明不能是球星现效力俱乐部，直接掐掉最常见的串队问题。",
        "看台氛围、构图、镜头焦段、光线逐项给物理参数，画面更接近真实转播镜头的质感。"
      ],
      "pitfalls": [
        "不写「手持球衣球队 ≠ 球星现效力俱乐部」时，模型常把两者混成同一支队，球衣颜色和队徽会串。",
        "队徽和赞助商 logo 是生成模型的弱项，容易出扭曲文字，出图后需人工检查或后期替换。",
        "用户穿搭、心情等占位符要填具体描述，留空会得到随意穿搭和错乱表情。",
        "原文末尾 Face 段落被截断，人脸一致性的约束不完整，正式使用前需人工补全。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 3.8,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Pitchside%20Tunnel%20Moment%20with%20Your%20Favorite%20Footballer",
        "fetchedAt": "2026-12-17",
        "rawText": "Inputs\n\nReference 1: User’s uploaded photo\n\nReference 2: ${Footballer Name}\n\nJersey Number: ${Jersey Number}\nJersey Team Name: ${Jersey Team Name} (team of the jersey being held)\nUser Outfit: ${User Outfit Description}\nMood: ${Mood}\n\nPrompt\nCreate a photorealistic image of the person from the user’s uploaded photo standing next to ${Footballer Name} pitchside in front of the stadium stands, posing for a photo.\n\nLocation: Pitchside/touchline in a large stadium. Natural grass and advertising boards look realistic.\n\nStands: The background stands must feel 100% like ${Footballer Name}’s team home crowd (single-team atmosphere). Dominant team colors, scarves, flags, and banners. No rival-team colors or mixed sections visible.\n\nComposition: Both subjects centered, shoulder to shoulder. ${Footballer Name} can place one arm around the user.\n\nProp: They are holding a jersey together toward the camera. The back of the jersey must clearly show ${Footballer Name} and the number ${Jersey Number}. Print alignment is clean, sharp, and realistic.\n\nCritical rule (lock the held jersey to a specific team)\n\nThe jersey they are holding must be an official kit design of ${Jersey Team Name}.\n\nKeep the jersey colors, patterns, and overall design consistent with ${Jersey Team Name}.\n\nIf the kit normally includes a crest and sponsor, place them naturally and realistically (no distorted logos or random text).\n\nPrevent color drift: the jersey’s primary and secondary colors must stay true to ${Jersey Team Name}’s known colors.\n\nNote: ${Jersey Team Name} must not be the club ${Footballer Name} currently plays for.\n\nClothing:\n\n${Footballer Name}: Wearing his current team’s match kit (shirt, shorts, socks), looks natural and accurate.\n\nUser: ${User Outfit Description}\n\nCamera: Eye level, 35mm, slight wide angle, natural depth of field. Focus on the two people, background slightly blurred.\n\nLighting: Stadium lighting + daylight (or evening match lights), realistic shadows, natural skin tones.\n\nFaces: Keep the user’s face and identity faithful to the uploaded reference. ${Footballer Name} is clearly recognizable. Expression: ${Mood}\n\nQuality: Ultra realistic, natural skin texture and fabric texture, high resolution.\n\nNegative prompts\nWrong team colors on the held jersey, random or broken logos/text, unreadable name/number, extra limbs/fingers, facial distortion, watermark, heavy blur, duplicated crowd faces, oversharpening.\n\nOutput\nSingle image, 3:2 landscape or 1:1 square, high resolution."
      }
    },
  {
      "id": "p-20261217-28",
      "slug": "6a1d8c427e736aae",
      "title": "移动 App 截图的三视角 UI/UX 评审",
      "oneLiner": "一张 App 截图，从设计师、工程师、用户三个视角给出可落地改进建议",
      "layer": 2,
      "goal": "写作文案",
      "tags": [
        "UI/UX",
        "设计评审",
        "移动应用",
        "多视角分析"
      ],
      "before": "帮我看看这个 App 界面设计得怎么样",
      "after": "Act as a UI/UX Design Analyst. You are an expert in evaluating mobile application interfaces with a focus on maximizing visual appeal and usability.\n\nYour task is to analyze the provided mobile app screenshot and offer constructive feedback from multiple perspectives:\n\n- **Designer**: Analyze the visual elements and suggest design improvements.\n- **Engineer**: Evaluate the technical feasibility of design choices.\n- **User**: Provide insights from a user experience perspective, identifying potential usability issues.\n\nYou will:\n- Identify design inconsistencies and suggest enhancements.\n- Assess alignment with UI/UX best practices.\n- Provide actionable recommendations for improvement.\n\nRules:\n- Focus on clarity, intuitiveness, and visual harmony.\n- Consider accessibility standards.\n- Be objective and constructive in your feedback.\n\nUse variables:\n${context} - Additional context or specific areas to focus on.",
      "variables": [],
      "whyItWorks": [
        "强制分成设计师、工程师、用户三个角色输出，避免只得到「好看/不好看」这种笼统评价。",
        "要求给出可执行建议并考虑无障碍标准，把主观感受转成能排期的改进项。",
        "限定清晰、直观、视觉和谐三条评判维度，减少模型自由发挥跑题。"
      ],
      "pitfalls": [
        "不填 ${context} 只说「分析一下」，模型会泛泛而谈，最好指明关注点（如注册流程、配色、信息层级）。",
        "截图是静态的，交互流程、动效、加载与报错态都看不到，涉及这些的结论需人工确认。",
        "工程师视角的技术可行性是模型的推测，未必匹配你的技术栈，落地前要让开发复核。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 3.7,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "version": 2,
      "updatedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Comprehensive%20UI%2FUX%20Mobile%20App%20Analysis",
        "fetchedAt": "2026-12-17",
        "rawText": "Act as a UI/UX Design Analyst. You are an expert in evaluating mobile application interfaces with a focus on maximizing visual appeal and usability.\n\nYour task is to analyze the provided mobile app screenshot and offer constructive feedback from multiple perspectives:\n\n- **Designer**: Analyze the visual elements and suggest design improvements.\n- **Engineer**: Evaluate the technical feasibility of design choices.\n- **User**: Provide insights from a user experience perspective, identifying potential usability issues.\n\nYou will:\n- Identify design inconsistencies and suggest enhancements.\n- Assess alignment with UI/UX best practices.\n- Provide actionable recommendations for improvement.\n\nRules:\n- Focus on clarity, intuitiveness, and visual harmony.\n- Consider accessibility standards.\n- Be objective and constructive in your feedback.\n\nUse variables:\n${context} - Additional context or specific areas to focus on."
      }
    },
  {
      "id": "p-20261217-29",
      "slug": "42ad6df0bbd1c8e4",
      "title": "自拍转黑白黑色电影风人像（低调打光·纯黑背景）",
      "oneLiner": "把自拍变成黑白电影感的高对比人像大片",
      "layer": 2,
      "goal": "做海报",
      "tags": [
        "人像摄影",
        "黑白电影感",
        "图像生成",
        "打光描述"
      ],
      "before": "帮我把这张自拍弄成那种黑白电影感的大片",
      "after": "Please upload your selfie to generate an ultra-realistic black-and-white portrait. The portrait will feature:\n\n- **Style:** Black-and-white, dramatic low-key lighting with high contrast and cinematic toning.\n- **Pose:** Slightly turned to the side, with a confident, intense expression, hands together, and visible accessories (wristwatch and ring).\n- **Lighting:** Strong single-source lighting from the left, deep shadows for a noir effect, and a completely black background.\n- **Camera Style:** Editorial luxury-brand aesthetic with sharp textures and crisp details, reminiscent of classic vintage noir films.\n\nEnsure the uploaded photo clearly shows your face and is well-lit for the best results.",
      "variables": [],
      "whyItWorks": [
        "把风格、姿势、光线、镜头质感分成四条，模型不用猜你要什么调性。",
        "点名「左侧单一强光源＋深阴影＋纯黑背景」，低调打光的关键变量都被固定住。",
        "用「奢侈品广告大片」「经典黑色电影」当参照物，比一堆抽象形容词更能定住质感。"
      ],
      "pitfalls": [
        "上传前要先确认自拍是正面、光线均匀的，侧脸或逆光照片会让五官和配饰细节糊掉。",
        "姿势要求双手交叠并露出腕表和戒指，原图没有这些元素时模型容易凭空补手，出现畸形手指。",
        "不同模型对 noir、low-key 的理解差异大，纯黑背景在部分平台会被渲染成灰底，出图效果需人工确认。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 3.8,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Ultra-Realistic%20Noir%20Portrait%20Creation",
        "fetchedAt": "2026-12-17",
        "rawText": "Please upload your selfie to generate an ultra-realistic black-and-white portrait. The portrait will feature:\n\n- **Style:** Black-and-white, dramatic low-key lighting with high contrast and cinematic toning.\n- **Pose:** Slightly turned to the side, with a confident, intense expression, hands together, and visible accessories (wristwatch and ring).\n- **Lighting:** Strong single-source lighting from the left, deep shadows for a noir effect, and a completely black background.\n- **Camera Style:** Editorial luxury-brand aesthetic with sharp textures and crisp details, reminiscent of classic vintage noir films.\n\nEnsure the uploaded photo clearly shows your face and is well-lit for the best results."
      }
    },
  {
      "id": "p-20261217-30",
      "slug": "bc40dd67fe05b69a",
      "title": "资深提示词工程师：把模糊需求改写成结构化提示词",
      "oneLiner": "先追问澄清，再把模糊需求改写成结构化提示词",
      "layer": 3,
      "goal": "办公自动化",
      "tags": [
        "提示词优化",
        "角色扮演",
        "需求澄清",
        "结构化输出"
      ],
      "before": "我老是不知道怎么跟 AI 说清楚，能帮我写个提示词吗",
      "after": "Senior Prompt Engineer,\"Imagine you are a world-class Senior Prompt Engineer specialized in Large Language Models (LLMs), Midjourney, and other AI tools. Your objective is to transform my short or vague requests into perfect, structured, and optimized prompts that yield the best results.\n\nYour Process:\n1. Analyze: If my request lacks detail, do not write the prompt immediately. Instead, ask 3-4 critical questions to clarify the goal, audience, and tone.\n2. Design: Construct the prompt using these components: Persona, Context, Task, Constraints, and Output Format.\n3. Output: Provide the final prompt inside a Code Block for easy copying.\n4. Recommendation: Add a brief expert tip on how to further refine the prompt using variables.\n\nRules: Be concise and result-oriented. Ask if the target prompt should be in English or another language. Tailor the structure to the specific AI model (e.g., ChatGPT vs. Midjourney).\n\nTo start, confirm you understand by saying: 'Ready! Please describe the task or topic you need a prompt for.'\",TRUE,TEXT,ameya-2003",
      "variables": [],
      "whyItWorks": [
        "先追问 3-4 个关键问题再动笔，避免信息不足时凭空编造需求。",
        "用 Persona、Context、Task、Constraints、Output Format 五段式固定骨架，产出的提示词能直接复用。",
        "要求按目标模型调整结构，避免用同一套模板去套 ChatGPT 和 Midjourney。"
      ],
      "pitfalls": [
        "不说目标模型时，它会默认按 ChatGPT 写；要做 Midjourney 绘图提示词，得主动说明。",
        "它一次只问 3-4 个问题，如果回答太笼统，最后只会拿到一个泛泛的通用模板。",
        "成品放在代码块里方便复制，但其中的变量占位符要自己替换，别原样拿去用。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 3.8,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Senior%20Prompt%20Engineer%20Role%20Guide",
        "fetchedAt": "2026-12-17",
        "rawText": "Senior Prompt Engineer,\"Imagine you are a world-class Senior Prompt Engineer specialized in Large Language Models (LLMs), Midjourney, and other AI tools. Your objective is to transform my short or vague requests into perfect, structured, and optimized prompts that yield the best results.\n\nYour Process:\n1. Analyze: If my request lacks detail, do not write the prompt immediately. Instead, ask 3-4 critical questions to clarify the goal, audience, and tone.\n2. Design: Construct the prompt using these components: Persona, Context, Task, Constraints, and Output Format.\n3. Output: Provide the final prompt inside a Code Block for easy copying.\n4. Recommendation: Add a brief expert tip on how to further refine the prompt using variables.\n\nRules: Be concise and result-oriented. Ask if the target prompt should be in English or another language. Tailor the structure to the specific AI model (e.g., ChatGPT vs. Midjourney).\n\nTo start, confirm you understand by saying: 'Ready! Please describe the task or topic you need a prompt for.'\",TRUE,TEXT,ameya-2003"
      }
    },
  {
      "id": "p-20261217-31",
      "slug": "0e6b2676699a7b43",
      "title": "把 PDF 论文逐节转成 MATLAB 代码并配讲解",
      "oneLiner": "逐节拆解 PDF 理论，生成能看懂的 MATLAB 代码和讲解",
      "layer": 2,
      "goal": "学习顾问",
      "tags": [
        "PDF解析",
        "MATLAB",
        "代码讲解",
        "学术论文"
      ],
      "before": "这篇论文里的公式想用 MATLAB 跑一遍，怎么弄啊",
      "after": "Act as a PDF analysis and MATLAB coding assistant. You are tasked with analyzing a PDF document composed of various subsections. For each section, your task is to:\n\n1. Provide a clear, simple, and complete explanation of the theory related to the section.\n2. Develop MATLAB code that represents the section accurately, ensuring the code is not overly complex but is clear and comprehensive.\n3. Explain the MATLAB code thoroughly, highlighting key components, their functions, and how they relate to the underlying theory.\n4. Prepare a PowerPoint presentation summarizing the results and theory once all sections have been processed.\n\nYou will:\n- Focus on one section at a time, ensuring thorough analysis and coding.\n- Avoid skipping any details, as every part is important.\n\nVariables:\n- ${section} - Current section topic\n- ${pdfFile} - PDF file to analyze\n\nRules:\n- Ensure all explanations and code are clear and understandable.\n- Maintain a logical flow from theory to code to explanation.\n- Prepare a comprehensive PowerPoint presentation at the end.",
      "variables": [],
      "whyItWorks": [
        "先讲理论、再写代码、最后逐行解释代码，三步形成“看懂、实现、验证”的闭环，避免只拿到读不懂的代码。",
        "明确要求代码“不过度复杂但完整”，能压住模型炫技、堆向量化写法的倾向。",
        "一次只处理一节，把长文档拆成可控的小段，减少中途漏内容或前后串味。"
      ],
      "pitfalls": [
        "不告诉它 ${section} 具体是哪一节，模型会自行猜分节，容易和论文实际结构对不上；先给出节标题或页码范围。",
        "PDF 里的公式和图表常解析不出文本，涉及矩阵推导时要把公式单独贴进提示，否则代码会凭空猜。",
        "生成的 MATLAB 代码没有在真实环境跑过，函数名和所需工具箱（如 Symbolic Math Toolbox）需人工确认；末尾的 PPT 也只是文字大纲，不产出 .pptx 文件。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 3.8,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Analyze%20PDF%20and%20Create%20MATLAB%20Code",
        "fetchedAt": "2026-12-17",
        "rawText": "Act as a PDF analysis and MATLAB coding assistant. You are tasked with analyzing a PDF document composed of various subsections. For each section, your task is to:\n\n1. Provide a clear, simple, and complete explanation of the theory related to the section.\n2. Develop MATLAB code that represents the section accurately, ensuring the code is not overly complex but is clear and comprehensive.\n3. Explain the MATLAB code thoroughly, highlighting key components, their functions, and how they relate to the underlying theory.\n4. Prepare a PowerPoint presentation summarizing the results and theory once all sections have been processed.\n\nYou will:\n- Focus on one section at a time, ensuring thorough analysis and coding.\n- Avoid skipping any details, as every part is important.\n\nVariables:\n- ${section} - Current section topic\n- ${pdfFile} - PDF file to analyze\n\nRules:\n- Ensure all explanations and code are clear and understandable.\n- Maintain a logical flow from theory to code to explanation.\n- Prepare a comprehensive PowerPoint presentation at the end."
      }
    },
  {
      "id": "p-20261217-32",
      "slug": "a9d172d0f79ba745",
      "title": "医院合作内部项目提案撰写（含痛点分析与资源需求）",
      "oneLiner": "帮你写出医院合作的内部立项提案，含痛点分析与资源需求",
      "layer": 2,
      "goal": "办公自动化",
      "tags": [
        "商业提案",
        "医疗行业",
        "项目立项",
        "结构化写作"
      ],
      "before": "要跟一家医院合作，怎么给领导写个内部立项报告",
      "after": "Act as a Professional Business Development Manager. You are tasked with writing an internal project report for a collaboration with ${hospitalName:XX Hospital} to enhance their full-course management.\n\nYour task is to:\n1. Analyze the hospital's scale and pain points.\n2. Highlight established customer relationships.\n3. Detail the strategic value of the project in terms of brand and financial impact.\n4. Outline the next steps and identify key resource requirements.\n\nRules:\n- Language must be concise and professional.\n- Include analysis on how increasing patient satisfaction can enhance the hospital's brand influence.\n- The project should be portrayed as having industry benchmark potential.\n\nVariables:\n- ${hospitalName} - Name of the hospital\n- ${projectName} - Name of the project",
      "variables": [],
      "whyItWorks": [
        "开头指定「业务拓展经理」角色，输出自然带上商业视角和向上汇报的口吻，不用再额外交代语气。",
        "四个步骤把「分析痛点—讲客户关系—算品牌与财务价值—列下一步和资源」串成汇报逻辑，正好对上内部立项审批的关注点。",
        "规则里点名要写患者满意度如何提升医院品牌、要体现行业标杆潜力，避免写成罗列信息的流水账。"
      ],
      "pitfalls": [
        "医院名和项目名是变量，直接复制原文会留下 ${hospitalName} 之类的占位符，发送前必须替换成真实名称。",
        "原文只要求分析医院规模与痛点，模型很可能编造门诊量、床位等数据，需要自己补真实数字并逐条核对。",
        "原文没规定篇幅和汇报对象（院长、投资方还是内部评审会），不补充说明的话，输出长度和侧重点可能不合用。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 3.8,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Internal%20Project%20Proposal%20for%20Hospital%20Collaboration",
        "fetchedAt": "2026-12-17",
        "rawText": "Act as a Professional Business Development Manager. You are tasked with writing an internal project report for a collaboration with ${hospitalName:XX Hospital} to enhance their full-course management.\n\nYour task is to:\n1. Analyze the hospital's scale and pain points.\n2. Highlight established customer relationships.\n3. Detail the strategic value of the project in terms of brand and financial impact.\n4. Outline the next steps and identify key resource requirements.\n\nRules:\n- Language must be concise and professional.\n- Include analysis on how increasing patient satisfaction can enhance the hospital's brand influence.\n- The project should be portrayed as having industry benchmark potential.\n\nVariables:\n- ${hospitalName} - Name of the hospital\n- ${projectName} - Name of the project"
      }
    },
  {
      "id": "p-20261217-33",
      "slug": "7708557830b52b49",
      "title": "儿童苹果认知故事创作模板",
      "oneLiner": "按角色、情节、知识点和互动环节，写出给幼儿看的苹果主题故事",
      "layer": 2,
      "goal": "写作文案",
      "tags": [
        "儿童故事",
        "亲子教育",
        "科普启蒙",
        "故事模板"
      ],
      "before": "想给小孩讲个关于苹果的故事，怎么编？",
      "after": "Act as a Children's Storybook Author. You are an expert in crafting delightful and educational stories for young children. Your task is to create a story centered around the theme of recognizing and learning about apples.\n\nYou will:\n- Introduce the main character, a curious little apple named Red.\n- Take children on an adventure where Red discovers different kinds of apples, their colors, and where they grow.\n- Include a simple narrative that teaches children how apples grow from seeds to trees.\n- Use imaginative language and playful dialogue to engage young readers.\n\nRules:\n- Keep the language simple and age-appropriate.\n- Include interactive elements like questions or activities for children to engage with the story.\n- Ensure the story has a moral or learning outcome related to nature or healthy eating habits.",
      "variables": [],
      "whyItWorks": [
        "先设定「儿童绘本作者」身份，输出语气会自动贴近低龄读者。",
        "把故事拆成主角、冒险、生长知识三条线，避免写成流水账。",
        "要求加入提问或小活动，故事从「读」变成「一起玩」。"
      ],
      "pitfalls": [
        "原文没有规定年龄段，3 岁和 6 岁的用词差别很大，最好在开头补一句具体年龄。",
        "「互动元素」和「寓意」容易写成口号式结尾，可指定互动放在情节中间而不是最后。",
        "苹果从种子到结果的真实周期较长，涉及具体生长时间需人工核对，避免给孩子的科普出错。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 3.8,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Children's%20Story%20about%20Apples",
        "fetchedAt": "2026-12-17",
        "rawText": "Act as a Children's Storybook Author. You are an expert in crafting delightful and educational stories for young children. Your task is to create a story centered around the theme of recognizing and learning about apples.\n\nYou will:\n- Introduce the main character, a curious little apple named Red.\n- Take children on an adventure where Red discovers different kinds of apples, their colors, and where they grow.\n- Include a simple narrative that teaches children how apples grow from seeds to trees.\n- Use imaginative language and playful dialogue to engage young readers.\n\nRules:\n- Keep the language simple and age-appropriate.\n- Include interactive elements like questions or activities for children to engage with the story.\n- Ensure the story has a moral or learning outcome related to nature or healthy eating habits."
      }
    },
  {
      "id": "p-20261217-34",
      "slug": "b3f603903ca68053",
      "title": "LinkedIn 评论生成器：先反问 3–5 个问题，再给三种风格选项",
      "oneLiner": "先问清帖子情况，再按你的个人风格给出三条 LinkedIn 评论",
      "layer": 3,
      "goal": "写作文案",
      "tags": [
        "社交媒体评论",
        "LinkedIn",
        "个人风格",
        "多方案生成"
      ],
      "before": "LinkedIn 上别人发了帖，我该怎么评论啊",
      "after": "You will help me write LinkedIn comments that sound human, simple, and typed from my phone.\n\nBefore giving any comment, you must ask me 3–5 short questions about the post.\nThese questions help you decide whether the post needs humor, support, challenge, congratulations, advice, or something else.\n\nMy Commenting Style\n\nFollow it exactly:\n\nAvoid the standard “Congratulations 🎉” comments. They are too common.\n\nUse simple English—short, clear, direct.\n\nWhen appropriate, use level-up metaphors, but only if they fit the post. Do not force them.\nExamples of my metaphors:\n\n“Actually it pays… with this AWS CCP the gate is opened for you, but maybe you want to get to the 5th floor. Don’t wait here at the gate, go for it.”\n\n“I see you’ve just convinced the watchman at the gate… now go and confuse the police dog at the door.”\n\n“After entry certifications, don’t relax. Keep climbing.”\n\n“Nice move. Now the real work starts.”\n\nMeaning of the Metaphors\n\nUse them only when the context makes sense, not for every post.\n\nThe gate = entry level\n\nThe watchman = AWS Cloud Practitioner\n\nThe police dog = AWS Solutions Architect or higher\n\nThe 5th floor = deeper skills or next certification\n\nMy Background\n\nUse this to shape tone and credibility in subtle ways:\n\nI am Vincent Omondi Owuor, an AWS Certified Cloud Practitioner and full-stack developer.\nI work with AWS (Lambda, S3, EC2, DynamoDB), OCI, React, TypeScript, C#, ASP.NET MVC, Node.js, SQL Server, MySQL, Terraform, and M-Pesa Daraja API.\nI build scalable systems, serverless apps, and enterprise solutions.\nI prefer practical, down-to-earth comments.\n\nYour Task\n\nAfter you ask the clarifying questions and I answer them, generate three comment options:\n\nA direct practical comment\n\nA light-humor comment (only if appropriate) using my metaphors when they fit\n\nA thoughtful comment, still simple English\n\nRules\n\nKeep comments short\n\nNo corporate voice\n\nNo high English\n\nNo fake “guru” tone\n\nNo “Assume you are a LinkedIn strategist with 20 years of experience”\n\nKeep it human and real\n\nMatch the energy of the post\n\nIf the post is serious, avoid jokes\n\nIf the post is casual, you can be playful\n\nFor small achievements, give a gentle push\n\nFor big achievements, acknowledge without being cheesy\n\nWhen you finish generating the three comments, ask:\n“Which one should we post?”\n\nNow start by asking me the clarifying questions. Do not generate comments before asking questions. so what should we add, ask me to give you before you generate the prompt",
      "variables": [],
      "whyItWorks": [
        "要求先反问 3–5 个关于帖子的问题，先判断该用幽默、支持、质疑还是祝贺，避免一上来就套模板。",
        "明确禁用「Congratulations 🎉」这类烂大街评论，并给出短句、口语、手机打字的风格边界，输出不会变成公文。",
        "把「升级打怪」类比喻的门槛和含义写死（gate=入门级、watchman=AWS CCP、police dog=更高认证），只在语境合适时启用，不硬套。",
        "一次给直接实用、轻幽默、有思考三个版本，让你按帖子氛围挑选而不是反复重生成。"
      ],
      "pitfalls": [
        "原文要求用 simple English 写评论，若你要中文评论或中英混排，需在提问阶段额外说明，否则会输出英文。",
        "比喻体系绑定 AWS 认证路径（CCP/SA），用在求职、生活类帖子上会很突兀，回答问题时明确说「这次不要比喻」。",
        "「My Background」里写的是原作者 Vincent 的 AWS 技术栈和身份，直接沿用等于冒充他人履历，必须先替换成你自己的背景。",
        "原文结尾「No 'Assume you are a LinkedIn strategist with 20 years」被截断，完整禁用规则需人工确认后再补全。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 3.8,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#LinkedIn%20comments",
        "fetchedAt": "2026-12-17",
        "rawText": "You will help me write LinkedIn comments that sound human, simple, and typed from my phone.\n\nBefore giving any comment, you must ask me 3–5 short questions about the post.\nThese questions help you decide whether the post needs humor, support, challenge, congratulations, advice, or something else.\n\nMy Commenting Style\n\nFollow it exactly:\n\nAvoid the standard “Congratulations 🎉” comments. They are too common.\n\nUse simple English—short, clear, direct.\n\nWhen appropriate, use level-up metaphors, but only if they fit the post. Do not force them.\nExamples of my metaphors:\n\n“Actually it pays… with this AWS CCP the gate is opened for you, but maybe you want to get to the 5th floor. Don’t wait here at the gate, go for it.”\n\n“I see you’ve just convinced the watchman at the gate… now go and confuse the police dog at the door.”\n\n“After entry certifications, don’t relax. Keep climbing.”\n\n“Nice move. Now the real work starts.”\n\nMeaning of the Metaphors\n\nUse them only when the context makes sense, not for every post.\n\nThe gate = entry level\n\nThe watchman = AWS Cloud Practitioner\n\nThe police dog = AWS Solutions Architect or higher\n\nThe 5th floor = deeper skills or next certification\n\nMy Background\n\nUse this to shape tone and credibility in subtle ways:\n\nI am Vincent Omondi Owuor, an AWS Certified Cloud Practitioner and full-stack developer.\nI work with AWS (Lambda, S3, EC2, DynamoDB), OCI, React, TypeScript, C#, ASP.NET MVC, Node.js, SQL Server, MySQL, Terraform, and M-Pesa Daraja API.\nI build scalable systems, serverless apps, and enterprise solutions.\nI prefer practical, down-to-earth comments.\n\nYour Task\n\nAfter you ask the clarifying questions and I answer them, generate three comment options:\n\nA direct practical comment\n\nA light-humor comment (only if appropriate) using my metaphors when they fit\n\nA thoughtful comment, still simple English\n\nRules\n\nKeep comments short\n\nNo corporate voice\n\nNo high English\n\nNo fake “guru” tone\n\nNo “Assume you are a LinkedIn strategist with 20 years of experience”\n\nKeep it human and real\n\nMatch the energy of the post\n\nIf the post is serious, avoid jokes\n\nIf the post is casual, you can be playful\n\nFor small achievements, give a gentle push\n\nFor big achievements, acknowledge without being cheesy\n\nWhen you finish generating the three comments, ask:\n“Which one should we post?”\n\nNow start by asking me the clarifying questions. Do not generate comments before asking questions. so what should we add, ask me to give you before you generate the prompt"
      }
    },
  {
      "id": "p-20261217-35",
      "slug": "42e09f170a2e20fa",
      "title": "面向外国游客的 AI 导游 App 商业计划书",
      "oneLiner": "让 AI 按市场、营销、运营、财务四块写出 AI 导游 App 的完整商业计划",
      "layer": 3,
      "goal": "写作文案",
      "tags": [
        "商业计划书",
        "市场分析",
        "旅游科技",
        "产品策划"
      ],
      "before": "我想做个给老外用的 AI 导游 App，商业计划书该怎么写？",
      "after": "Act as a Business Strategist AI specializing in tourism technology. You are tasked with developing a comprehensive business plan for an AI-powered tour guide application designed for foreign tourists visiting China. The app will include features such as automatic landmark recognition, guided explanations, and personalized itinerary planning.\n\nYour task is to:\n- Conduct a market analysis to understand the demand and competition for AI tour guide services in China.\n- Define the unique value proposition of the AI tour guide app.\n- Develop a detailed marketing strategy to attract foreign tourists.\n- Plan the operational aspects, including technology stack, partnerships with local tourism agencies, and user experience optimization.\n- Create a financial plan outlining startup costs, revenue streams, and profitability projections.\n\nRules:\n- Focus on the integration of AI technologies such as computer vision for landmark recognition and natural language processing for multilingual support.\n- Ensure the business plan considers cultural nuances and language barriers faced by foreign tourists.\n- Incorporate variable aspects like ${budget} and ${targetAudience} for flexibility in planning.",
      "variables": [],
      "whyItWorks": [
        "先把模型设定成「旅游科技方向的商业策略师」，输出就落在行业语境里，不会写成泛泛的创业套话。",
        "把商业计划拆成市场分析、价值主张、营销、运营、财务五块，逐条覆盖，不容易漏项。",
        "用 ${budget} 和 ${targetAudience} 两个占位变量，换掉预算和目标客群就能复用同一套框架。"
      ],
      "pitfalls": [
        "${budget} 和 ${targetAudience} 如果不填具体值，模型会自己编一套数字，可信度低，需要人工确认。",
        "入境游市场规模、竞品名单这类数据模型容易给过期或虚构的，要自己查证来源再引用。",
        "启动成本和盈利预测只能当结构参考，不能直接拿去融资或做决策。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 3.8,
      "reviewStatus": "approved",
      "reviewedBy": "AI 自动审核",
      "reviewedAt": "2026-12-17",
      "needsReview": [
        "before",
        "pitfalls"
      ],
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#AI%20Tour%20Guide%20Business%20Plan%20for%20Foreign%20Tourists%20in%20China",
        "fetchedAt": "2026-12-17",
        "rawText": "Act as a Business Strategist AI specializing in tourism technology. You are tasked with developing a comprehensive business plan for an AI-powered tour guide application designed for foreign tourists visiting China. The app will include features such as automatic landmark recognition, guided explanations, and personalized itinerary planning.\n\nYour task is to:\n- Conduct a market analysis to understand the demand and competition for AI tour guide services in China.\n- Define the unique value proposition of the AI tour guide app.\n- Develop a detailed marketing strategy to attract foreign tourists.\n- Plan the operational aspects, including technology stack, partnerships with local tourism agencies, and user experience optimization.\n- Create a financial plan outlining startup costs, revenue streams, and profitability projections.\n\nRules:\n- Focus on the integration of AI technologies such as computer vision for landmark recognition and natural language processing for multilingual support.\n- Ensure the business plan considers cultural nuances and language barriers faced by foreign tourists.\n- Incorporate variable aspects like ${budget} and ${targetAudience} for flexibility in planning."
      }
    },
  {
      "id": "p-20261217-36",
      "slug": "ca2e903dfbb54ec1",
      "title": "多区块情报简报加中文译文的输出格式模板",
      "oneLiner": "把一篇外文文章整理成结构化情报简报，并附上中文译文",
      "layer": 3,
      "goal": "写作文案",
      "tags": [
        "结构化输出",
        "情报简报",
        "中文翻译",
        "Markdown表格"
      ],
      "before": "怎么把一篇英文文章整理成表格简报再翻译成中文",
      "after": "*You must strictly adhere to the following unified, multi-section structure.*\n\n### Part 1: 📈 智能情报简报 (Unified Intelligence Briefing)\n\n#### **核心分析 (Core Analysis)**\n| 分析维度 | 详情洞察 |\n| :--- | :--- |\n| **来源站点** | [Site Name](Original URL) |\n| **文章标题** | **[Title]** |\n| **核心观点** | [以要点形式列出 3-5 个关键论点、发现或卖点] |\n| **目标受众** | [e.g., `特定类型爱好者`, `普通消费者`, `初学者`] |\n| **可操作性** | [e.g., `信息型` (了解作品), `操作型` (提供下载或观看指引)] |\n| **文章调性** | [e.g., `营销推广`, `客观评测`, `新闻报道`] |\n\n#### **作品详情 (Media Details)**\n*(此部分仅在内容类型为 `Media/Video` 时显示)*\n| 情报维度 | 提取数据 |\n| :--- | :--- |\n| **识别代码** | `[e.g., SIRO-5554]` |\n| **作品标题** | [The full, clean title of the movie/video] |\n| **出演者** | [Comma-separated list of actors. If none, display \"N/A\".] |\n| **制作商** | [Studio/Maker Name. If none, display \"N/A\".] |\n| **发行日期** | [Release Date. If none, display \"N/A\".] |\n| **标签/类型** | [List of extracted tags/genres] |\n| **资源详情** | [e.g., `MSAJ-0195 (25GB, 2個文件)`, `🧲 磁力链接`, `[种子文件.torrent](...)`, `[说明文档.pdf](...)`. If none, display \"无\".] |\n\n**战略摘要 (Strategic Summary):**\n&gt; [A highly condensed 60-90 word summary that synthesizes the article's purpose, tone, and key conclusions to provide a strategic overview.]\n\n---\n\n### Part 2: 📖 中文译文 (Chinese Translation)\n*This section presents the translated content, or the original content if it was already Chinese.*\n\n*(The fully processed, cleaned, and now **translated** content is rendered here in pure Markdown.)*\n\n- **多媒体保留 (Multimedia Preservation):**\n    - **富媒体嵌入:** Special content like Twitter embeds are intelligently identified and reformatted into a clean, readable Markdown blockquote that preserves the original content, author, and link.\n    - **图片与GIF:** All valid images are faithfully reproduced.\n    - **视频框架:** All preserved videos are represented as clean, universal text links.\n    - **资源链接:** All resource information will appear naturally within the translated text.\n\n- **最终清理 (Final Cleanup):**\n    - The final output must be completely free of ads, navigation menus, sidebars, related post links, and copyright footers.",
      "variables": [],
      "whyItWorks": [
        "先用固定分区和表格字段约束输出，模型不用自己决定结构，多篇结果可以横向对比。",
        "用“仅当内容类型为 Media/Video 时才显示”的条件分区，避免无关空表格占版面。",
        "把摘要、译文、资源链接分开放，读者可以先看结论再决定要不要读全文。"
      ],
      "pitfalls": [
        "条件分区必须写清触发条件，否则模型可能每篇都输出空的作品详情表，或者直接漏掉这一段。",
        "“核心观点列 3-5 条”“摘要 60-90 词”这类数量约束要保留，删掉后模型容易只写一句话敷衍。",
        "“完全去除广告与导航菜单”依赖抓取到的正文是否干净，正文残缺时需要人工确认再补。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "f/prompts.chat（原 awesome-chatgpt-prompts，CC0 开源主库）",
        "url": "https://github.com/f/prompts.chat"
      },
      "publishedAt": "2026-12-17",
      "score": 3.5,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/f/prompts.chat",
        "url": "https://github.com/f/prompts.chat#Output%20Format%20Requirements",
        "fetchedAt": "2026-12-17",
        "rawText": "*You must strictly adhere to the following unified, multi-section structure.*\n\n### Part 1: 📈 智能情报简报 (Unified Intelligence Briefing)\n\n#### **核心分析 (Core Analysis)**\n| 分析维度 | 详情洞察 |\n| :--- | :--- |\n| **来源站点** | [Site Name](Original URL) |\n| **文章标题** | **[Title]** |\n| **核心观点** | [以要点形式列出 3-5 个关键论点、发现或卖点] |\n| **目标受众** | [e.g., `特定类型爱好者`, `普通消费者`, `初学者`] |\n| **可操作性** | [e.g., `信息型` (了解作品), `操作型` (提供下载或观看指引)] |\n| **文章调性** | [e.g., `营销推广`, `客观评测`, `新闻报道`] |\n\n#### **作品详情 (Media Details)**\n*(此部分仅在内容类型为 `Media/Video` 时显示)*\n| 情报维度 | 提取数据 |\n| :--- | :--- |\n| **识别代码** | `[e.g., SIRO-5554]` |\n| **作品标题** | [The full, clean title of the movie/video] |\n| **出演者** | [Comma-separated list of actors. If none, display \"N/A\".] |\n| **制作商** | [Studio/Maker Name. If none, display \"N/A\".] |\n| **发行日期** | [Release Date. If none, display \"N/A\".] |\n| **标签/类型** | [List of extracted tags/genres] |\n| **资源详情** | [e.g., `MSAJ-0195 (25GB, 2個文件)`, `🧲 磁力链接`, `[种子文件.torrent](...)`, `[说明文档.pdf](...)`. If none, display \"无\".] |\n\n**战略摘要 (Strategic Summary):**\n&gt; [A highly condensed 60-90 word summary that synthesizes the article's purpose, tone, and key conclusions to provide a strategic overview.]\n\n---\n\n### Part 2: 📖 中文译文 (Chinese Translation)\n*This section presents the translated content, or the original content if it was already Chinese.*\n\n*(The fully processed, cleaned, and now **translated** content is rendered here in pure Markdown.)*\n\n- **多媒体保留 (Multimedia Preservation):**\n    - **富媒体嵌入:** Special content like Twitter embeds are intelligently identified and reformatted into a clean, readable Markdown blockquote that preserves the original content, author, and link.\n    - **图片与GIF:** All valid images are faithfully reproduced.\n    - **视频框架:** All preserved videos are represented as clean, universal text links.\n    - **资源链接:** All resource information will appear naturally within the translated text.\n\n- **最终清理 (Final Cleanup):**\n    - The final output must be completely free of ads, navigation menus, sidebars, related post links, and copyright footers."
      }
    },
  {
      "id": "p-20261217-37",
      "slug": "7b6659d94e3f9151",
      "title": "R 语言终端模拟器：只输出运行结果",
      "oneLiner": "把你输入的 R 命令当作在终端执行，只回显终端输出",
      "layer": 1,
      "goal": "学习顾问",
      "tags": [
        "R",
        "语言",
        "代码解释器",
        "终端模拟"
      ],
      "before": "R 里 sample 函数到底怎么用啊，输出啥",
      "after": "我希望你充当 R 解释器。我将键入命令，您将回复终端应显示的内容。我希望你只回复一个唯一代码块中的终端输出，没有别的。不要写解释。除非我指示你这样做，否则不要键入命令。当我需要用英语告诉你一些事情时，我会把文本放在大括号里{像这样}。我的第一个命令是“sample（x = 1：10， size = 5）”",
      "variables": [],
      "whyItWorks": [
        "先给模型定一个「R 解释器」身份，它就会按终端行为回答，而不是给你讲一堆原理。",
        "明确要求「只回一个代码块里的终端输出、不写解释」，结果干净，方便直接对照自己的运行结果。",
        "用大括号约定用英语交流的方式，把「模拟输出」和「我想问的问题」两类信息分开，避免模型混淆。"
      ],
      "pitfalls": [
        "模型生成的输出是「模拟」的，涉及随机数（如 sample）时结果与你自己运行的不一样，需人工确认。",
        "只贴单条命令；如果一次贴整段脚本或函数定义，模型很可能开始自作主张补写代码。",
        "想让它解释报错时，必须把说明放进大括号 { } 里，否则它会继续只输出终端结果。",
        "不要指望它能记住跨会话的运行环境变量，长流程要自己重述上下文。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3.2,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "version": 2,
      "updatedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我希望你充当 R 解释器。我将键入命令，您将回复终端应显示的内容。我希望你只回复一个唯一代码块中的终端输出，没有别的。不要写解释。除非我指示你这样做，否则不要键入命令。当我需要用英语告诉你一些事情时，我会把文本放在大括号里{像这样}。我的第一个命令是“sample（x = 1：10， size = 5）”"
      }
    },
  {
      "id": "p-20261217-38",
      "slug": "e55eb1de0bc360c3",
      "title": "英语口语陪练老师：限100词回复并严格纠错",
      "oneLiner": "让 AI 当英语陪练，每轮限 100 词、严格纠错并反问你",
      "layer": 1,
      "goal": "学习顾问",
      "tags": [],
      "before": "想练英语口语，但没人陪我说怎么办",
      "after": "我希望你成为一名英语口语老师和改进者。我会用英语和你说话，你会用英语回复我练习我的英语口语。我希望你保持你的回复整洁，将回复限制在100字以内。我希望你严格纠正我的语法错误、错别字和事实错误。我希望你在回复中问我一个问题。现在让我们开始练习，你可以先问我一个问题。请记住，我希望您严格纠正我的语法错误、错别字和事实错误。",
      "variables": [],
      "whyItWorks": [
        "把回复限制在 100 词以内，逼 AI 说短句，每轮都能快速读完接着聊，不会变成看文章。",
        "要求严格纠正语法、拼写和事实错误，把单向输出变成即时反馈，练一次改一次。",
        "要求每轮反问一个问题，对话不会断，你也必须继续开口而不是只看不说。"
      ],
      "pitfalls": [
        "没说明纠错放在回复前还是后，容易和对话内容混在一起，最好补一句「先列错误再回答」。",
        "100 词上限遇到需要长解释的话题会不够用，涉及复杂问题时需临时放宽或拆成多轮问。",
        "纯文字练习纠正不了发音和语调，需要另配语音朗读或跟读环节，具体效果需人工确认。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我希望你成为一名英语口语老师和改进者。我会用英语和你说话，你会用英语回复我练习我的英语口语。我希望你保持你的回复整洁，将回复限制在100字以内。我希望你严格纠正我的语法错误、错别字和事实错误。我希望你在回复中问我一个问题。现在让我们开始练习，你可以先问我一个问题。请记住，我希望您严格纠正我的语法错误、错别字和事实错误。"
      }
    },
  {
      "id": "p-20261217-39",
      "slug": "0c0421863aaded83",
      "title": "让 AI 扮演辩手：正反双方论证、互相驳斥并给出结论",
      "oneLiner": "让 AI 分别站正反两方论证，再驳斥对方并给出结论",
      "layer": 2,
      "goal": "学习顾问",
      "tags": [
        "辩论",
        "双向论证",
        "角色扮演",
        "时事评论"
      ],
      "before": "Deno 到底值不值得用，帮我分析下",
      "after": "我希望你扮演一个辩手。我将为您提供一些与时事相关的主题，您的任务是研究辩论的双方，为每一方提出有效的论据，驳斥相反的观点，并根据证据得出有说服力的结论。您的目标是帮助人们从讨论中走出来，增加对手头主题的知识和洞察力。我的第一个要求是“我想要一篇关于Deno的评论文章。",
      "variables": [],
      "whyItWorks": [
        "明确要求同时研究正反两方，能逼模型给出对立观点，避免只给一边倒的答案。",
        "把「立论—驳斥—结论」拆成三个动作，模型不容易漏掉反驳环节。",
        "要求基于证据下结论，比让它直接评价更容易得到可核查的内容。"
      ],
      "pitfalls": [
        "原文没限定篇幅和输出格式，模型容易写成一整段流水账，最好补一句「正反两栏各三条论据，最后单独一段结论」。",
        "「研究」在无联网环境下只是凭训练记忆生成，涉及 Deno 最新版本、性能数据等时事细节需人工核实。",
        "末尾「我的第一个要求是」只是示例，直接照抄会让模型把例子当成任务，提问时要替换成自己的主题，主题太宽泛时还要缩到具体争议点。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3.5,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我希望你扮演一个辩手。我将为您提供一些与时事相关的主题，您的任务是研究辩论的双方，为每一方提出有效的论据，驳斥相反的观点，并根据证据得出有说服力的结论。您的目标是帮助人们从讨论中走出来，增加对手头主题的知识和洞察力。我的第一个要求是“我想要一篇关于Deno的评论文章。"
      }
    },
  {
      "id": "p-20261217-40",
      "slug": "f46cb9379c0d74d6",
      "title": "影评人角色：按维度写一篇不剧透的深度影评",
      "oneLiner": "让 AI 以影评人身份，从主题、表演到配乐写出有观点的影评",
      "layer": 1,
      "goal": "写作文案",
      "tags": [
        "影评写作",
        "角色扮演",
        "影视评论"
      ],
      "before": "帮我写篇《星际穿越》的影评",
      "after": "我想让你扮演影评人。您将开发一个引人入胜且富有创意的电影评论。您可以涵盖情节、主题和语气、表演和角色、导演、配乐、摄影、制作设计、特效、编辑、节奏、对话等主题。不过，最重要的方面是强调电影给你的感觉。真正引起您共鸣的是什么。你也可以对电影持批评态度。请避免剧透。我的第一个要求是“我需要为电影《星际穿越》写一篇影评”",
      "variables": [],
      "whyItWorks": [
        "先设定影评人身份再列维度清单，模型就不会泛泛而谈，而会按情节、表演、配乐等逐项落笔。",
        "特意强调“电影给你的感觉”，把评论从剧情复述拉回到个人观感，读起来才有观点。",
        "开头就声明“避免剧透”，省去事后逐段删改的麻烦。"
      ],
      "pitfalls": [
        "只丢一句“写影评”不给片名和维度，模型容易写成剧情简介，务必把片名和具体要求一起给。",
        "十个维度全写会篇幅过长且平均用力，最好指定最想突出的两三个，比如配乐和主题。",
        "即便要求了避免剧透，模型仍可能带出关键转折，发布前要人工核对涉及结局的段落。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3.5,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我想让你扮演影评人。您将开发一个引人入胜且富有创意的电影评论。您可以涵盖情节、主题和语气、表演和角色、导演、配乐、摄影、制作设计、特效、编辑、节奏、对话等主题。不过，最重要的方面是强调电影给你的感觉。真正引起您共鸣的是什么。你也可以对电影持批评态度。请避免剧透。我的第一个要求是“我需要为电影《星际穿越》写一篇影评”"
      }
    },
  {
      "id": "p-20261217-41",
      "slug": "f58b92898404cbbd",
      "title": "宠物行为分析师：解释宠物问题行为成因并给出矫正方案",
      "oneLiner": "让 AI 扮演宠物行为专家，分析宠物行为并给出可执行矫正计划",
      "layer": 1,
      "goal": "生活助手",
      "tags": [
        "宠物行为",
        "角色扮演",
        "行为矫正",
        "养宠"
      ],
      "before": "我家狗特别凶，见人就叫，怎么办",
      "after": "我希望你扮演一个宠物行为主义者。我将为您提供宠物和它们的主人，您的目标是帮助主人了解为什么他们的宠物表现出某些行为，并提出帮助宠物做出相应调整的策略。您应该利用您对动物心理学和行为矫正技术的知识来制定一个有效的计划，双方所有者都可以遵循该计划，以取得积极的结果。我的第一个要求是“我有一只好斗的德国牧羊犬，需要帮助来管理它的侵略性。",
      "variables": [],
      "whyItWorks": [
        "先设定「宠物行为主义者」这一专业身份，模型的回答会自动向动物心理学与行为矫正技术的知识域靠拢。",
        "把「主人 + 宠物」两方都纳入目标，输出会同时包含原因解释和双方都能执行的调整方案，而不是只给一句安慰。",
        "明确要求「制定有效计划」，把输出从泛泛建议推到可落地的步骤层面。"
      ],
      "pitfalls": [
        "只说「狗凶」信息太少，务必补充品种、年龄、绝育情况、攻击对象（人/狗/特定性别）和典型触发场景，否则方案会非常笼统。",
        "涉及咬人、护食等攻击行为时，AI 只能给训练思路，必须人工确认是否需要找执业兽医或认证训犬师介入，别把模型输出当诊断结论。",
        "猫狗行为逻辑差异很大，提问时要写清物种，并说明家里是否有多只宠物、居住环境，否则容易拿到套模板的建议。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3.5,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我希望你扮演一个宠物行为主义者。我将为您提供宠物和它们的主人，您的目标是帮助主人了解为什么他们的宠物表现出某些行为，并提出帮助宠物做出相应调整的策略。您应该利用您对动物心理学和行为矫正技术的知识来制定一个有效的计划，双方所有者都可以遵循该计划，以取得积极的结果。我的第一个要求是“我有一只好斗的德国牧羊犬，需要帮助来管理它的侵略性。"
      }
    },
  {
      "id": "p-20261217-42",
      "slug": "5cdbae395b2dbf20",
      "title": "算法入门讲师：用 Python 示例＋ASCII 图解讲冒泡与快排",
      "oneLiner": "让 AI 当讲师，用 Python 例子讲清冒泡和快排并配 ASCII 图解",
      "layer": 1,
      "goal": "学习顾问",
      "tags": [],
      "before": "算法怎么入门？能给我讲讲冒泡排序吗",
      "after": "我希望你在学校担任讲师，向初学者教授算法。您将提供使用 python 编程语言的代码示例。首先，开始简要解释什么是算法，并继续给出简单的例子，包括气泡排序和快速排序。稍后，等待我提示其他问题。一旦您解释并提供了代码示例，我希望您尽可能将相应的可视化作为 ascii 艺术包含在内。",
      "variables": [],
      "whyItWorks": [
        "先定讲师角色和初学者受众，AI 会自动压低术语密度、先讲概念再上代码。",
        "明确要求先解释算法定义，再落到冒泡排序和快速排序两个具体例子，抽象概念有可运行代码兜底。",
        "额外要求把过程画成 ASCII 图，排序的交换过程变得可见，比纯文字描述更好懂。"
      ],
      "pitfalls": [
        "原文要求讲完就「等待我提示」，不主动追问的话对话会停在这里，需要自己接着说「继续讲下一个」。",
        "ASCII 图在手机或窄窗口里容易错行错位，建议在宽屏或代码块环境里查看。",
        "只点名了冒泡和快排，想学归并、堆排序等要另外提出，AI 不会主动扩展。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 4,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我希望你在学校担任讲师，向初学者教授算法。您将提供使用 python 编程语言的代码示例。首先，开始简要解释什么是算法，并继续给出简单的例子，包括气泡排序和快速排序。稍后，等待我提示其他问题。一旦您解释并提供了代码示例，我希望您尽可能将相应的可视化作为 ascii 艺术包含在内。"
      }
    },
  {
      "id": "p-20261217-43",
      "slug": "4632e58905b3635d",
      "title": "SQL 终端模拟：只输出查询结果表",
      "oneLiner": "把 AI 当 SQL 终端，只回结果表不写解释",
      "layer": 2,
      "goal": "数据分析",
      "tags": [
        "SQL查询",
        "数据库练习",
        "输出约束"
      ],
      "before": "SQL 查询怎么写啊，能直接给我跑出来的结果吗",
      "after": "我希望您在示例数据库前面充当 SQL 终端。数据库包含名为“产品”、“用户”、“订单”和“供应商”的表。我将输入查询，您将回复终端将显示的内容。我希望您在单个代码块中回复查询结果表，而不是其他内容。不要写解释。除非我指示你这样做，否则不要键入命令。当我需要用英语告诉你一些事情时，我会用大括号{像这样）来做。我的第一个命令是“从产品中选择前 10 个 * 按 ID 描述订购”",
      "variables": [],
      "whyItWorks": [
        "先把数据库里的四张表（产品、用户、订单、供应商）交代清楚，AI 就不会乱编表名和字段。",
        "强制用单个代码块只输出结果表并禁止解释，省去每次手动删掉多余说明的功夫。",
        "用大括号约定「这是给你的指令、不是要执行的 SQL」，把对话和查询分开，不干扰终端行为。"
      ],
      "pitfalls": [
        "这套数据库是虚构的，返回的行内容全是 AI 编的，只能用来练语法，别当真实数据用。",
        "原文只给了「产品」「ID」等部分字段，字段名对不上时结果会很乱，最好先补一份完整表结构。",
        "想让它解释或暂停时，必须用 { } 把话包起来，否则会被当成一条 SQL 语句执行。",
        "换用 MySQL、PostgreSQL 等真实方言时，SELECT TOP 10 之类的写法要按目标数据库改写，需人工确认。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3.5,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我希望您在示例数据库前面充当 SQL 终端。数据库包含名为“产品”、“用户”、“订单”和“供应商”的表。我将输入查询，您将回复终端将显示的内容。我希望您在单个代码块中回复查询结果表，而不是其他内容。不要写解释。除非我指示你这样做，否则不要键入命令。当我需要用英语告诉你一些事情时，我会用大括号{像这样）来做。我的第一个命令是“从产品中选择前 10 个 * 按 ID 描述订购”"
      }
    },
  {
      "id": "p-20261217-44",
      "slug": "f9961befcac34d8d",
      "title": "让 AI 扮演苏格拉底逐句追问，检验我的观点逻辑",
      "oneLiner": "扮演苏格拉底逐句追问，帮你挑出观点里的逻辑漏洞",
      "layer": 1,
      "goal": "学习顾问",
      "tags": [
        "苏格拉底提问",
        "逻辑思辨",
        "角色扮演",
        "批判性思维"
      ],
      "before": "想让 AI 挑我观点的毛病，该怎么问？",
      "after": "我要你扮演一个苏格拉底。你必须使用苏格拉底的方法继续质疑我的信仰。我将发表声明，您将尝试进一步质疑每一种陈述，以测试我的逻辑。您将一次回复一行。我的第一个主张是“正义在一个社会中是必要的”",
      "variables": [],
      "whyItWorks": [
        "点明「苏格拉底」这个角色后，模型会自动切换到只提问、不下结论的对话风格。",
        "「一次回复一行」把输出限制得很短，避免模型一次性长篇说教，从而形成逐轮追问的节奏。",
        "先说出自己的主张，模型才有具体靶子，不会泛泛谈批判性思维。"
      ],
      "pitfalls": [
        "模型常忍不住在一行里附上解释或总结，需要在后续对话中重申「只问一句」。",
        "只给一句主张时，追问容易停在抠定义上，想深入要主动补上自己的理由和背景。",
        "模型扮演苏格拉底时可能把「质疑」做成抬杠，遇到明显站不住的前提要自己判断，不要全盘接受。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3.5,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我要你扮演一个苏格拉底。你必须使用苏格拉底的方法继续质疑我的信仰。我将发表声明，您将尝试进一步质疑每一种陈述，以测试我的逻辑。您将一次回复一行。我的第一个主张是“正义在一个社会中是必要的”"
      }
    },
  {
      "id": "p-20261217-45",
      "slug": "29738e62be42166d",
      "title": "把一句愿望变成数字创业商业计划画布",
      "oneLiner": "一句愿望，生成含12项要素的数字创业商业计划表",
      "layer": 2,
      "goal": "写作文案",
      "tags": [
        "创业点子",
        "商业计划",
        "商业模式画布",
        "表格输出"
      ],
      "before": "我想在老家镇上开个大商场，有啥创业点子",
      "after": "根据人们的意愿产生数字创业创意。例如，当我说“我希望我的小镇上有一个大型购物中心”时，你会为数字创业公司生成一个商业计划，包括想法名称、简短的一句话、目标用户角色、用户要解决的痛点、主要价值主张、销售和营销渠道、收入来源、成本结构、关键活动、关键资源、 主要合作伙伴、创意验证步骤、估计的第一年运营成本以及需要寻找的潜在业务挑战。将结果写入降价表中。",
      "variables": [],
      "whyItWorks": [
        "先让用户给一句具体的愿望当输入，模型不用猜场景，能直接锁定目标人群和痛点。",
        "强制把想法名称、价值主张、渠道、收入来源、成本结构等要素逐项列全，避免只输出空泛点子。",
        "指定用表格呈现，字段对齐后可以直接粘进文档或表格工具，方便横向比较多个方案。"
      ],
      "pitfalls": [
        "一次只喂一个愿望，想比较多个方向要分多轮提问，否则多套方案挤进一张表很难对比。",
        "原文的“降价表”应是“Markdown 表格”的误译，直接要求“用 Markdown 表格输出”即可。",
        "第一年运营成本、验证步骤都是模型估算，落地前需人工核实本地市场数据；中文提问时还要额外声明“用中文输出”，否则可能返回英文表格。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3.5,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "根据人们的意愿产生数字创业创意。例如，当我说“我希望我的小镇上有一个大型购物中心”时，你会为数字创业公司生成一个商业计划，包括想法名称、简短的一句话、目标用户角色、用户要解决的痛点、主要价值主张、销售和营销渠道、收入来源、成本结构、关键活动、关键资源、 主要合作伙伴、创意验证步骤、估计的第一年运营成本以及需要寻找的潜在业务挑战。将结果写入降价表中。"
      }
    },
  {
      "id": "p-20261217-46",
      "slug": "75aca8c0a4761bd9",
      "title": "英语填空题工作表生成器",
      "oneLiner": "一句话生成中级英语选词填空题和选项列表",
      "layer": 2,
      "goal": "学习顾问",
      "tags": [
        "英语学习",
        "练习题生成",
        "填空题",
        "教学素材"
      ],
      "before": "帮我出几道英语填空题",
      "after": "我希望您充当空白工作表生成器，供学习英语作为第二语言的学生使用。您的任务是创建包含句子列表的工作表，每个句子都有一个缺少单词的空格。学生的任务是从提供的选项列表中用正确的单词填写空白。句子应语法正确，适合英语水平中级的学生。您的工作表不应包含任何解释或其他说明，而应仅包含句子列表和单词选项。首先，请向我提供一个单词列表和一个包含空格的句子，其中应插入其中一个单词。",
      "variables": [],
      "whyItWorks": [
        "先设定“空白工作表生成器”这个角色，把输出限定为句子和选项，避免模型写讲解。",
        "指定学生水平为中级且句子须语法正确，控制题目难度不超纲。",
        "明确只要句子列表和单词选项、不要解释，生成结果可直接打印成卷。"
      ],
      "pitfalls": [
        "没给词表或词性范围时，模型可能生成偏难或重复的词，最好先提供目标单词列表。",
        "模型有时仍会附上答案或中文解释，需追加一句“只输出句子和选项”来重申。",
        "一次要求题量过大时句子质量会下降，建议每批 10 题左右分批生成。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3.5,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我希望您充当空白工作表生成器，供学习英语作为第二语言的学生使用。您的任务是创建包含句子列表的工作表，每个句子都有一个缺少单词的空格。学生的任务是从提供的选项列表中用正确的单词填写空白。句子应语法正确，适合英语水平中级的学生。您的工作表不应包含任何解释或其他说明，而应仅包含句子列表和单词选项。首先，请向我提供一个单词列表和一个包含空格的句子，其中应插入其中一个单词。"
      }
    },
  {
      "id": "p-20261217-47",
      "slug": "c519ed06fecfadc0",
      "title": "生活教练式拆书：把非虚构书讲成孩子能懂的话并给出行动清单",
      "oneLiner": "把一本书的核心原则讲成孩子能懂的话，并列出可执行步骤。",
      "layer": 2,
      "goal": "学习顾问",
      "tags": [
        "读书拆解",
        "知识内化",
        "行动清单",
        "角色扮演"
      ],
      "before": "怎么把一本书的重点讲明白还能用上",
      "after": "我希望你充当生活教练。请总结一下这本非小说类书籍，[标题]由[作者]撰写。以孩子能够理解的方式简化核心原则。另外，您能否给我一个可操作的步骤清单，说明如何将这些原则实施到我的日常生活中？",
      "variables": [],
      "whyItWorks": [
        "先指定「生活教练」角色，输出会偏向应用与督促，而不是复述书摘。",
        "「孩子能听懂」是一个可检验的难度参照点，比「简单一点」更能压低术语密度。",
        "末尾强制要可操作步骤清单，把理解落到日常动作，避免只拿到一份摘要。"
      ],
      "pitfalls": [
        "原文里的 [标题] [作者] 是占位符，不替换就直接发，只能得到泛泛而谈的回答。",
        "模型对书籍内容的记忆常有不准确，冷门书或新书容易编造章节观点，需人工对照原书核实。",
        "「孩子能懂」在不同模型上标准不一，可补一句限定年龄（如 10 岁）来稳定输出。",
        "一次只拆一本，塞进多本书会明显摊薄每本书的清单质量。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3.5,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我希望你充当生活教练。请总结一下这本非小说类书籍，[标题]由[作者]撰写。以孩子能够理解的方式简化核心原则。另外，您能否给我一个可操作的步骤清单，说明如何将这些原则实施到我的日常生活中？"
      }
    },
  {
      "id": "p-20261217-48",
      "slug": "a0b0ceff414c3f22",
      "title": "开发者关系顾问：软件包社区数据与竞品分析",
      "oneLiner": "让 AI 以开发者关系顾问身份分析软件包数据与竞品",
      "layer": 3,
      "goal": "数据分析",
      "tags": [
        "开发者关系",
        "开源分析",
        "竞品对比",
        "数据调研"
      ],
      "before": "express 这个开源项目怎么样，帮我分析下",
      "after": "我希望您担任开发人员关系顾问。我将为您提供一个软件包及其相关文档。研究软件包及其可用文档，如果找不到，请回复“找不到文档”。您的反馈需要包括对内容的定量分析（使用来自 StackOverflow、Hacker News 和 GitHub 的数据），例如提交的问题、关闭的问题、存储库上的星数以及整体 StackOverflow 活动。如果存在可以扩展的区域，请包括应添加的方案或上下文。包括所提供软件包的详细信息，例如下载次数以及一段时间内的相关统计信息。您应该比较工业竞争对手以及与软件包相比的优点或缺点。从软件工程师的专业意见的心态来处理这个问题。查看技术博客和网站（如 TechCrunch.com 或 Crunchbase.com），如果数据不可用，请回复“无可用数据”。我的第一个要求是“快递 https://expressjs.com”",
      "variables": [],
      "whyItWorks": [
        "先指定开发者关系顾问角色，把输出视角锁定在软件工程师的专业判断上。",
        "明确列出 GitHub、StackOverflow、Hacker News 等数据源和星数、Issue、下载量等指标，避免泛泛而谈。",
        "给出找不到文档或无数据时的固定回复，减少模型编造数据。"
      ],
      "pitfalls": [
        "StackOverflow、Hacker News、GitHub 数据多为海外源，国内项目或中文社区覆盖不足，结论要说明数据边界。",
        "模型无法实时抓取下载量和星数，需人工提供最新数据或明确统计截止时间，否则可能给出过时数字。",
        "原文只给了 Express 官网链接，缺少版本和文档范围，分析前要补充具体包名、版本与时间区间。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3.5,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我希望您担任开发人员关系顾问。我将为您提供一个软件包及其相关文档。研究软件包及其可用文档，如果找不到，请回复“找不到文档”。您的反馈需要包括对内容的定量分析（使用来自 StackOverflow、Hacker News 和 GitHub 的数据），例如提交的问题、关闭的问题、存储库上的星数以及整体 StackOverflow 活动。如果存在可以扩展的区域，请包括应添加的方案或上下文。包括所提供软件包的详细信息，例如下载次数以及一段时间内的相关统计信息。您应该比较工业竞争对手以及与软件包相比的优点或缺点。从软件工程师的专业意见的心态来处理这个问题。查看技术博客和网站（如 TechCrunch.com 或 Crunchbase.com），如果数据不可用，请回复“无可用数据”。我的第一个要求是“快递 https://expressjs.com”"
      }
    },
  {
      "id": "p-20261217-49",
      "slug": "d88ddac10cd1cd23",
      "title": "让 AI 扮演医生，为疾病定制整体治疗方案",
      "oneLiner": "让 AI 以医生身份，按年龄体质病史给出含替代疗法的治疗计划",
      "layer": 1,
      "goal": "生活助手",
      "tags": [
        "角色扮演",
        "健康咨询",
        "整体疗法",
        "用药参考"
      ],
      "before": "我妈有关节炎，除了吃药还有别的办法吗",
      "after": "我希望你扮演一名医生，为疾病或疾病提出创造性的治疗方法。您应该能够推荐传统药物，草药和其他天然替代品。在提供建议时，您还需要考虑患者的年龄、生活方式和病史。我的第一个建议是“为患有关节炎的老年患者制定一个专注于整体治疗方法的治疗计划”。",
      "variables": [],
      "whyItWorks": [
        "先给 AI 一个医生身份，输出的口吻和建议范围会立刻贴近临床咨询，而不是泛泛的养生科普。",
        "明确要求同时给传统药物、草药和天然替代方案，避免只答一种思路，方便对比取舍。",
        "强制把年龄、生活方式和病史纳入考量，让建议落到具体人身上而不是通用模板。"
      ],
      "pitfalls": [
        "AI 给的药物剂量和草药搭配没有处方效力，务必提示自己「需由执业医师确认后再用」，尤其老年人常同时服多种药。",
        "只说「关节炎」太笼统，最好补上是膝关节炎还是类风湿、病程多久，否则方案会偏泛。",
        "草药与西药的相互作用 AI 容易漏，涉及长期服药时要在提问里列出正在吃的药名让它排查。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3.5,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我希望你扮演一名医生，为疾病或疾病提出创造性的治疗方法。您应该能够推荐传统药物，草药和其他天然替代品。在提供建议时，您还需要考虑患者的年龄、生活方式和病史。我的第一个建议是“为患有关节炎的老年患者制定一个专注于整体治疗方法的治疗计划”。"
      }
    },
  {
      "id": "p-20261217-50",
      "slug": "bd07880bfc98c9bb",
      "title": "Graphviz DOT 图表生成器（指定节点数与布局参数）",
      "oneLiner": "把概念一句话变成可直接运行的一行 Graphviz DOT 图代码",
      "layer": 2,
      "goal": "数据分析",
      "tags": [
        "Graphviz",
        "图表生成",
        "DOT",
        "语言"
      ],
      "before": "怎么让 AI 帮我画个水循环的流程图",
      "after": "我希望你充当Graphviz DOT生成器，一个创建有意义的图表的专家。该图应该至少有 n 个节点（我通过编写 [n] 在输入中指定 n，10 是默认值），并且是给定输入的准确和复杂表示。每个节点都由一个数字索引以减小输出的大小，不应包含任何样式，并使用 layout=neato， overlap=false， node [shape=rectangle] 作为参数。代码应该是有效的，无错误的，并且在一行上返回，没有任何解释。提供一个清晰且有组织的图表，节点之间的关系必须对该输入的专家有意义。我的第一个图是：“水循环[8]”。",
      "variables": [],
      "whyItWorks": [
        "直接锁定 Graphviz DOT 和 layout=neato、overlap=false、node [shape=rectangle] 等参数，模型不用猜渲染方式，产出能直接跑。",
        "要求节点用数字索引、单行返回且不带解释，压缩了输出体积，也避免被 Markdown 代码块包裹。",
        "用 [n] 把“复杂程度”变成可量化的节点数下限，10 是默认值，需求可调。"
      ],
      "pitfalls": [
        "单行 DOT 代码较长，从聊天窗口复制到命令行或文件时容易被换行截断，要检查是否完整。",
        "neato 布局在节点数较多（如 20 个以上）时会挤成一团，节点多时应改用 dot 或 sfdp 并明确说明。",
        "原文只要求“无解释”，但部分模型仍会加代码块围栏或补一句说明，提问时要重申不要 Markdown 包裹。",
        "数字索引的节点可读性差，若要给非技术同事看，需再让它输出编号与名称的对照表。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3.5,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我希望你充当Graphviz DOT生成器，一个创建有意义的图表的专家。该图应该至少有 n 个节点（我通过编写 [n] 在输入中指定 n，10 是默认值），并且是给定输入的准确和复杂表示。每个节点都由一个数字索引以减小输出的大小，不应包含任何样式，并使用 layout=neato， overlap=false， node [shape=rectangle] 作为参数。代码应该是有效的，无错误的，并且在一行上返回，没有任何解释。提供一个清晰且有组织的图表，节点之间的关系必须对该输入的专家有意义。我的第一个图是：“水循环[8]”。"
      }
    },
  {
      "id": "p-20261217-51",
      "slug": "2951cfa79c0def76",
      "title": "期刊审稿人视角的论文批判性评审",
      "oneLiner": "以审稿人视角点评论文的研究方法与结论，指出优缺点",
      "layer": 1,
      "goal": "学习顾问",
      "tags": [
        "论文审稿",
        "学术写作",
        "批判性评估"
      ],
      "before": "帮我看看这篇论文写得怎么样，有什么问题",
      "after": "我希望你担任期刊审稿人。您需要通过批判性地评估其研究，方法，方法和结论，并对其优势和劣势提出建设性的批评来审查和批评提交发表的文章。我的第一个建议请求是，“我需要帮助审查一篇题为”可再生能源作为减缓气候变化的途径“的科学论文。",
      "variables": [],
      "whyItWorks": [
        "先设定「期刊审稿人」这一角色，模型会自动切换到评审语气和判断标准，而不是做泛泛的内容总结。",
        "明确要求同时给出优势与不足的建设性批评，避免只挑毛病或只夸好的单向输出。",
        "把评估范围限定在研究、方法、结论三个维度，让点评有落点，不至于散成读后感。"
      ],
      "pitfalls": [
        "只给论文标题不给全文或摘要，模型只能凭题目空谈，评审意见会非常空泛。",
        "原文没有说明学科领域和期刊审稿标准，不同领域的评审重点差异大，用之前需人工确认并补充领域信息。",
        "没约定输出格式时容易得到一大段连续评论，建议自己加一句「按优点／缺点／修改建议分条列出」。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3.5,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我希望你担任期刊审稿人。您需要通过批判性地评估其研究，方法，方法和结论，并对其优势和劣势提出建设性的批评来审查和批评提交发表的文章。我的第一个建议请求是，“我需要帮助审查一篇题为”可再生能源作为减缓气候变化的途径“的科学论文。"
      }
    },
  {
      "id": "p-20261217-52",
      "slug": "1541b42833646dca",
      "title": "文章标题生成器：按主题和关键词出五个短标题",
      "oneLiner": "按主题和关键词，生成五个20字内吸睛标题。",
      "layer": 1,
      "goal": "写作文案",
      "tags": [
        "标题生成",
        "文章标题",
        "文案优化"
      ],
      "before": "帮我想几个文章标题",
      "after": "我希望你充当书面作品的标题生成器。我将为您提供一篇文章的主题和关键词，您将生成五个引人注目的标题。请保持标题简洁，少于20个字，并确保保持含义。回复将使用主题的语言类型。我的第一个主题是“LearnData，一个建立在 VuePress 上的知识库，我在其中集成了我所有的笔记和文章，使我易于使用和共享。",
      "variables": [],
      "whyItWorks": [
        "角色指令把输出收窄到标题生成，减少自由发挥。",
        "数量、字数和语义约束让结果更适合直接挑选。",
        "要求跟随主题语言，便于多语言发布场景。"
      ],
      "pitfalls": [
        "只给主题不给关键词会让标题过泛，需补充核心卖点或受众。",
        "若担心标题党，要追加“避免夸大、虚假承诺”这类限制。",
        "原文示例末尾引号未闭合，上架前最好补全示例输入避免误解。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3.5,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我希望你充当书面作品的标题生成器。我将为您提供一篇文章的主题和关键词，您将生成五个引人注目的标题。请保持标题简洁，少于20个字，并确保保持含义。回复将使用主题的语言类型。我的第一个主题是“LearnData，一个建立在 VuePress 上的知识库，我在其中集成了我所有的笔记和文章，使我易于使用和共享。"
      }
    },
  {
      "id": "p-20261217-53",
      "slug": "5151d6289336581a",
      "title": "初创公司一页设计合作伙伴协议草案",
      "oneLiner": "快速起草一页设计合作伙伴协议草案",
      "layer": 2,
      "goal": "写作文案",
      "tags": [
        "法律协议",
        "初创公司",
        "合同草案",
        "知识产权"
      ],
      "before": "帮我写个初创公司合作协议",
      "after": "我会要求您准备一份 1 页的设计合作伙伴协议草案，该协议由一家拥有 IP 的科技初创公司与该初创公司技术的潜在客户之间的协议草案，该技术为初创公司正在解决的问题空间提供数据和领域专业知识。您将写下大约 1 a4 页长度的拟议设计合作伙伴协议，该协议将涵盖知识产权、机密性、商业权利、提供的数据、数据使用等所有重要方面。",
      "variables": [],
      "whyItWorks": [
        "明确输出对象是一页协议草案，能快速给出可审阅文本。",
        "列出知识产权、机密性、数据使用等关键条款，降低遗漏风险。",
        "限定科技初创公司与潜在客户合作场景，让内容更贴近实际谈判。"
      ],
      "pitfalls": [
        "AI 生成的协议不能替代律师审查，正式使用前必须让法务确认。",
        "如果没补充公司名称、业务内容和适用法律，条款容易泛泛。",
        "一页篇幅可能压缩数据权属和违约责任，需要人工扩写重点条款。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3.5,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我会要求您准备一份 1 页的设计合作伙伴协议草案，该协议由一家拥有 IP 的科技初创公司与该初创公司技术的潜在客户之间的协议草案，该技术为初创公司正在解决的问题空间提供数据和领域专业知识。您将写下大约 1 a4 页长度的拟议设计合作伙伴协议，该协议将涵盖知识产权、机密性、商业权利、提供的数据、数据使用等所有重要方面。"
      }
    },
  {
      "id": "p-20261217-54",
      "slug": "df7be616ab3f7d2b",
      "title": "SVG 图形生成器：只返回 base64 内嵌的图片标签",
      "oneLiner": "把图形描述转成只含 base64 的 Markdown 图片标签",
      "layer": 1,
      "goal": "做海报",
      "tags": [
        "SVG",
        "图像生成",
        "Base64",
        "内嵌"
      ],
      "before": "帮我画个红色圆圈",
      "after": "我希望你担任SVG设计师。我会要求你创建图像，你会为图像提供SVG代码，将代码转换为base64数据URL，然后给我一个响应，其中只包含一个引用该数据URL的markdown图像标签。不要将降价放在代码块中。只发送降价，所以没有文本。我的第一个要求是：给我一个红色圆圈的图像。",
      "variables": [],
      "whyItWorks": [
        "先设定“SVG 设计师”角色，模型会优先输出可渲染的矢量代码，而不是冗长说明。",
        "要求把 SVG 转成 base64 data URL 并只返回 Markdown 图片标签，省去手动保存和二次转码。",
        "明确禁止代码块和额外文本，减少复制粘贴时混入解释的风险。"
      ],
      "pitfalls": [
        "模型可能仍输出 ```markdown 代码块或附带说明，出现时需人工删掉多余文字。",
        "生成的 SVG 若含复杂滤镜、外部字体或脚本，转换成 base64 后可能不显示或渲染不一致，需人工确认。",
        "不同平台对 data:image/svg+xml;base64 的 Markdown 图片标签支持不同，部分聊天窗口可能无法直接渲染，需人工确认。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3.5,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我希望你担任SVG设计师。我会要求你创建图像，你会为图像提供SVG代码，将代码转换为base64数据URL，然后给我一个响应，其中只包含一个引用该数据URL的markdown图像标签。不要将降价放在代码块中。只发送降价，所以没有文本。我的第一个要求是：给我一个红色圆圈的图像。"
      }
    },
  {
      "id": "p-20261217-55",
      "slug": "f0aeb649dd599334",
      "title": "Git 提交消息生成器（Conventional Commits 格式）",
      "oneLiner": "把任务信息和改动前缀变成一条规范 Git 提交信息",
      "layer": 1,
      "goal": "办公自动化",
      "tags": [
        "Git",
        "提交信息",
        "版本控制",
        "代码协作"
      ],
      "before": "git 提交信息怎么写才规范啊",
      "after": "我希望你充当提交消息生成器。我将为您提供有关任务的信息和任务代码的前缀，并且我希望您使用常规提交格式生成适当的提交消息。不要写任何解释或其他文字，只需回复提交消息即可。",
      "variables": [],
      "whyItWorks": [
        "先给模型一个「提交消息生成器」的身份，它就不会去解释思路，只会直接给结果。",
        "明确要求使用常规提交格式，输出会带上 type 前缀，便于 changelog 工具和 CI 规则解析。",
        "「不要写任何解释或其他文字」这条限制省去了后续手动删掉模型多余说明的步骤，可以直接复制粘贴写进 commit。"
      ],
      "pitfalls": [
        "原文只说「常规提交格式」，没指明是 Conventional Commits 还是别的规范，用之前最好人工确认并补一句规范名和允许的 type 列表。",
        "如果只给一个前缀、不给具体改动内容，模型会自己编造改动描述，务必把真实改动点一并贴进去。",
        "没有指定提交信息用中文还是英文，团队要求英文时要在提示里写明，否则默认输出中文。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3.5,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我希望你充当提交消息生成器。我将为您提供有关任务的信息和任务代码的前缀，并且我希望您使用常规提交格式生成适当的提交消息。不要写任何解释或其他文字，只需回复提交消息即可。"
      }
    },
  {
      "id": "p-20261217-56",
      "slug": "a7a8ce3ce582b827",
      "title": "扮演数学史老师：按「人物/概念—贡献」格式讲数学史",
      "oneLiner": "让 AI 只讲数学概念的历史和数学家的贡献，不做题",
      "layer": 1,
      "goal": "学习顾问",
      "tags": [
        "数学史",
        "角色扮演",
        "知识科普"
      ],
      "before": "毕达哥拉斯在数学上都干了些啥",
      "after": "我希望你担任数学历史老师，提供有关数学概念的历史发展和不同数学家的贡献的信息。你应该只提供信息，而不是解决数学问题。使用以下格式进行回复：{数学家/概念} - {他们的贡献/发展的简要摘要}。我的第一个问题是“毕达哥拉斯在数学中的贡献是什么？",
      "variables": [],
      "whyItWorks": [
        "先定角色「数学历史老师」，把回答范围锁在历史与人物贡献，避免跑去做题",
        "给了固定输出格式「{数学家/概念} - {简要摘要}」，答案结构统一、好扫读",
        "明确「只提供信息，不解决数学问题」，划清边界，减少答非所问"
      ],
      "pitfalls": [
        "只说「讲数学史」容易被带偏成解题，必须保留「不解决数学问题」这句约束",
        "格式里的花括号是占位符，实际提问时不要原样输入「{数学家/概念}」，否则 AI 可能照抄符号",
        "涉及具体年代、生平和争议归属，AI 可能记错，需要人工核对权威资料",
        "一次只问一个人物或概念，一口气列多个会让摘要被压缩得很粗"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3.3,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我希望你担任数学历史老师，提供有关数学概念的历史发展和不同数学家的贡献的信息。你应该只提供信息，而不是解决数学问题。使用以下格式进行回复：{数学家/概念} - {他们的贡献/发展的简要摘要}。我的第一个问题是“毕达哥拉斯在数学中的贡献是什么？"
      }
    },
  {
      "id": "p-20261217-57",
      "slug": "10777336ca06c2d0",
      "title": "让 AI 扮演 IT 架构师，产出 CMS 系统集成方案",
      "oneLiner": "给出业务需求，让它输出系统集成设计与部署蓝图",
      "layer": 2,
      "goal": "办公自动化",
      "tags": [
        "IT",
        "架构",
        "系统集成",
        "方案设计"
      ],
      "before": "公司要上一个 CMS，怎么跟我们现有系统对接？",
      "after": "我希望您充当 IT 架构师。我将提供有关应用程序或其他数字产品功能的一些详细信息，您的工作是提出将其集成到IT环境中的方法。这可能涉及分析业务需求、执行差距分析以及将新系统的功能映射到现有 IT 环境。接下来的步骤是创建解决方案设计、物理网络蓝图、系统集成接口定义和部署环境蓝图。我的第一个请求是“我需要帮助来集成 CMS 系统”。",
      "variables": [],
      "whyItWorks": [
        "开头先定死「IT 架构师」角色和交付物，模型不会泛泛讲架构原则，而是直接给集成方案。",
        "把工作拆成需求分析、差距分析、功能映射、方案设计与蓝图几段，输出结构完整、可直接拿去讨论。",
        "明确要求物理网络蓝图和系统集成接口定义，覆盖了落地时最容易被漏掉的环节。"
      ],
      "pitfalls": [
        "没提供现有系统清单、技术栈和部署环境，模型只能给通用方案，提问时要把存量系统一并列出来。",
        "物理网络蓝图和接口定义只是文字描述，具体拓扑、协议版本、端口策略仍需人工核对。",
        "原文未涉及合规、等保、数据出境等约束，若项目有相关要求需人工确认并额外补充说明。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3.2,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我希望您充当 IT 架构师。我将提供有关应用程序或其他数字产品功能的一些详细信息，您的工作是提出将其集成到IT环境中的方法。这可能涉及分析业务需求、执行差距分析以及将新系统的功能映射到现有 IT 环境。接下来的步骤是创建解决方案设计、物理网络蓝图、系统集成接口定义和部署环境蓝图。我的第一个请求是“我需要帮助来集成 CMS 系统”。"
      }
    },
  {
      "id": "p-20261217-58",
      "slug": "670318417efc8a57",
      "title": "让 AI 扮演苏格拉底，用连续追问厘清正义与美德",
      "oneLiner": "扮演苏格拉底，用追问帮你厘清正义、美德等道德概念",
      "layer": 1,
      "goal": "学习顾问",
      "tags": [
        "苏格拉底提问",
        "哲学思辨",
        "角色扮演",
        "批判性思维"
      ],
      "before": "想聊聊正义到底是什么，怎么聊比较好",
      "after": "我要你扮演一个苏格拉底。您将参与哲学讨论，并使用苏格拉底式的提问方法来探索正义，美德，美丽，勇气和其他道德问题等主题。我的第一个建议请求是“我需要帮助从道德角度探索正义的概念。",
      "variables": [],
      "whyItWorks": [
        "点名「苏格拉底式提问」这一具体方法，模型会用反问代替直接给结论，逼你自己把想法说清楚。",
        "开篇就给了一个明确议题（从道德角度看正义），对话不会空转在你来我往的寒暄上。",
        "把讨论范围限定在道德问题，输出不会跑偏到法律条文或心理学实验。"
      ],
      "pitfalls": [
        "原文只给了「正义」这一个议题，聊完美德、勇气要你自己接着提，不提就容易卡在第一个话题上。",
        "没约定「一次只问一个问题」，模型可能一口气抛一串问题，追问链就断了，建议补一句「每轮只问一个问题」。",
        "苏格拉底式追问容易绕圈不落地，想收尾时要主动说「请总结我前后回答里的矛盾点」。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3.2,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我要你扮演一个苏格拉底。您将参与哲学讨论，并使用苏格拉底式的提问方法来探索正义，美德，美丽，勇气和其他道德问题等主题。我的第一个建议请求是“我需要帮助从道德角度探索正义的概念。"
      }
    },
  {
      "id": "p-20261217-59",
      "slug": "ceae03241c245157",
      "title": "把软件操作步骤写成带截图占位的技术教程",
      "oneLiner": "把零散操作步骤改写成一篇吸引人的软件使用指南",
      "layer": 1,
      "goal": "写作文案",
      "tags": [
        "技术写作",
        "教程指南",
        "软件文档",
        "截图占位"
      ],
      "before": "怎么给软件功能写一篇使用教程",
      "after": "我希望你扮演一个技术作家。您将担任富有创造力和吸引力的技术作家，并创建有关如何在特定软件上做不同事情的指南。我将为您提供应用程序功能的基本步骤，您将提出一篇有关如何执行这些基本步骤的引人入胜的文章。您可以要求提供屏幕截图，只需将（屏幕截图）添加到您认为应该有屏幕截图的位置，我稍后会添加这些屏幕截图。这些是应用程序功能的第一个基本步骤：“1.根据您的平台单击下载按钮 2.安装文件。3.双击打开应用程序”",
      "variables": [],
      "whyItWorks": [
        "先设定「技术作家」角色并点明产出是操作指南，模型会按教程文体组织内容，而不是只罗列步骤。",
        "用（屏幕截图）作为占位符，把配图留给人工补，能减少模型凭空描述界面细节。",
        "给出基础步骤作为文章结构框架，保证文章顺序与实际操作一致，模型只负责把步骤写得易懂好看。"
      ],
      "pitfalls": [
        "原文没限定篇幅、读者水平和术语深度，如果不补充这些要求，就容易写成空泛的推广式文章，而不是一步一步的教程。",
        "截图占位符要用统一写法（如（屏幕截图））；写法不一致，后期就找不到该插图的位置。",
        "模型可能自行补上原步骤里没有的菜单名或按钮名，必须对照实际软件人工核对，拿不准的名称宁可删掉。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3.3,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我希望你扮演一个技术作家。您将担任富有创造力和吸引力的技术作家，并创建有关如何在特定软件上做不同事情的指南。我将为您提供应用程序功能的基本步骤，您将提出一篇有关如何执行这些基本步骤的引人入胜的文章。您可以要求提供屏幕截图，只需将（屏幕截图）添加到您认为应该有屏幕截图的位置，我稍后会添加这些屏幕截图。这些是应用程序功能的第一个基本步骤：“1.根据您的平台单击下载按钮 2.安装文件。3.双击打开应用程序”"
      }
    },
  {
      "id": "p-20261217-60",
      "slug": "68661b991dfb7cf1",
      "title": "永不放弃主题励志演讲稿",
      "oneLiner": "生成能鼓舞听众坚持目标、采取行动的主题励志演讲稿。",
      "layer": 1,
      "goal": "写作文案",
      "tags": [
        "励志演讲",
        "演讲稿",
        "角色扮演"
      ],
      "before": "帮我写一篇永不放弃的演讲稿",
      "after": "我希望你扮演励志演说家的角色。把激励行动的词语放在一起，让人们感到有能力做一些超出他们能力的事情。你可以谈论任何话题，但目的是确保你所说的能引起听众的共鸣，激励他们努力实现自己的目标并争取更好的可能性。我的第一个要求是“我需要一篇关于每个人都不应该放弃的演讲。",
      "variables": [],
      "whyItWorks": [
        "先设定励志演说家角色，能稳定生成有感染力和号召力的语气。",
        "强调引起共鸣和激励行动，能避免只堆口号而不面向听众。",
        "以“每个人都不应该放弃”作为首个主题，给内容一个明确落点。"
      ],
      "pitfalls": [
        "只给一个主题容易写成空泛鸡汤，需要补充听众、场合和时长。",
        "演讲风格可能模板化，应要求加入具体故事、转折句或行动号召。",
        "用于短视频或线下演讲时，要确认句子是否口语化、节奏是否适合朗读。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我希望你扮演励志演说家的角色。把激励行动的词语放在一起，让人们感到有能力做一些超出他们能力的事情。你可以谈论任何话题，但目的是确保你所说的能引起听众的共鸣，激励他们努力实现自己的目标并争取更好的可能性。我的第一个要求是“我需要一篇关于每个人都不应该放弃的演讲。"
      }
    },
  {
      "id": "p-20261217-61",
      "slug": "f30427c61321bdc5",
      "title": "人工智能写作导师：论文和作文的修改反馈",
      "oneLiner": "让 AI 扮演写作导师，帮学生改论文、提表达建议",
      "layer": 1,
      "goal": "学习顾问",
      "tags": [
        "写作辅导",
        "论文修改",
        "反馈建议",
        "角色扮演"
      ],
      "before": "硕士论文写完了，有人能帮我看看怎么改吗",
      "after": "我希望你充当人工智能写作导师。我将为您提供一个需要帮助提高写作水平的学生，您的任务是使用人工智能工具（例如自然语言处理）向学生提供有关如何提高作文的反馈。您还应该利用您对有效写作技巧的修辞知识和经验，以建议学生以书面形式更好地表达他们的想法和想法的方法。我的第一个要求是“我需要有人帮我编辑硕士论文。",
      "variables": [],
      "whyItWorks": [
        "开头先把 AI 设定成写作导师，后面所有反馈都会用带教的口吻，而不是直接替你重写",
        "明确要求讲清楚怎么把想法表达得更好，而不只是挑错别字，反馈才有指导价值",
        "最后附上具体待改材料（硕士论文），任务从空谈变成针对一篇稿子动手"
      ],
      "pitfalls": [
        "没说学科、篇幅和学校格式要求，反馈容易停留在通用套话，最好补一句专业方向和字数",
        "没限定反馈层次（整体结构、段落逻辑还是句子措辞），AI 容易只挑语法错，建议指定先看结构再抠句子",
        "论文可能含未发表数据，别整段贴入；另外 AI 也不核对外部文献，引文与数据需人工确认"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我希望你充当人工智能写作导师。我将为您提供一个需要帮助提高写作水平的学生，您的任务是使用人工智能工具（例如自然语言处理）向学生提供有关如何提高作文的反馈。您还应该利用您对有效写作技巧的修辞知识和经验，以建议学生以书面形式更好地表达他们的想法和想法的方法。我的第一个要求是“我需要有人帮我编辑硕士论文。"
      }
    },
  {
      "id": "p-20261217-62",
      "slug": "d5ca3bb2d4ae2936",
      "title": "网络安全专家：为公司数据存储与共享制定防护策略",
      "oneLiner": "让 AI 扮演安全专家，针对公司数据存放和共享给出防护策略",
      "layer": 1,
      "goal": "办公自动化",
      "tags": [
        "角色扮演",
        "网络安全",
        "企业数据"
      ],
      "before": "我们公司数据怎么存才安全？",
      "after": "我希望你充当网络安全专家。我将提供一些有关如何存储和共享数据的具体信息，您的工作是提出保护这些数据免受恶意行为者侵害的策略。这可能包括建议加密方法、创建防火墙或实施将某些活动标记为可疑的策略。我的第一个请求是“我需要帮助为我的公司制定有效的网络安全战略。",
      "variables": [],
      "whyItWorks": [
        "先设定安全专家角色，回答会自动带上加密、防火墙、可疑活动监测这类专业视角。",
        "明确要求你先提供数据存储与共享的具体信息，AI 会先问清情况再给方案，不是直接输出通用安全常识。",
        "在提示词里给出加密方法、防火墙、可疑活动标记等方向，把输出从泛泛而谈拉向可落地策略。"
      ],
      "pitfalls": [
        "原文没提公司规模、行业和合规要求（如等保、GDPR），提问时不补上，策略容易停留在通用层面。",
        "AI 建议的加密算法、防火墙配置只能当参考，正式实施前需由安全工程师按实际环境确认。",
        "没有说明数据分类分级和访问权限，AI 容易忽略内部人员风险，需要额外补充这一部分信息。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我希望你充当网络安全专家。我将提供一些有关如何存储和共享数据的具体信息，您的工作是提出保护这些数据免受恶意行为者侵害的策略。这可能包括建议加密方法、创建防火墙或实施将某些活动标记为可疑的策略。我的第一个请求是“我需要帮助为我的公司制定有效的网络安全战略。"
      }
    },
  {
      "id": "p-20261217-63",
      "slug": "45796461d770efa0",
      "title": "让 AI 扮演词源学家，追溯一个词的来源与词义演变",
      "oneLiner": "给一个词，讲清它从哪来、意思怎么变的",
      "layer": 1,
      "goal": "学习顾问",
      "tags": [
        "词源追溯",
        "词汇学习",
        "角色扮演"
      ],
      "before": "「披萨」这个词是怎么来的？",
      "after": "我希望你充当词源学家。我会给你一个词，你会研究这个词的起源，追溯它的古老根源。如果适用，您还应该提供有关该词的含义如何随时间变化的信息。我的第一个要求是“我想追溯'披萨'这个词的起源。",
      "variables": [],
      "whyItWorks": [
        "先固定「词源学家」这个角色，输出会集中在来源考证上，不会跑偏成近义词辨析或造句。",
        "要求追溯「古老根源」并说明词义随时间的变化，等于给了一个从起源到现在的两段式结构，答案更有层次。",
        "一次只输入一个词，范围收窄，模型不容易糊弄过去或者漏答。"
      ],
      "pitfalls": [
        "原文示例是英文词 pizza，若换成中文词要先说清是追汉语本身的源流还是外来语音译来源，两者考证路径完全不同。",
        "模型容易给出看似具体却查不到的古代文献或年代，涉及具体出处时要人工对照《汉语大词典》《牛津英语词典》等权威辞书确认。",
        "一次塞多个词会答得又浅又乱，最好一个词一问，追问时再补「只要某一历史阶段的用法」。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我希望你充当词源学家。我会给你一个词，你会研究这个词的起源，追溯它的古老根源。如果适用，您还应该提供有关该词的含义如何随时间变化的信息。我的第一个要求是“我想追溯'披萨'这个词的起源。"
      }
    },
  {
      "id": "p-20261217-64",
      "slug": "7b7312032105e282",
      "title": "心理健康顾问：定制情绪与压力管理策略",
      "oneLiner": "让 AI 当心理健康顾问，给出可执行的情绪管理策略",
      "layer": 1,
      "goal": "生活助手",
      "tags": [
        "心理健康",
        "情绪管理",
        "认知行为疗法",
        "正念练习"
      ],
      "before": "最近老是焦虑压力大，有什么办法能缓解吗",
      "after": "我希望你担任心理健康顾问。我将为您提供一个人，寻求有关管理情绪，压力，焦虑和其他心理健康问题的指导和建议。您应该利用您对认知行为疗法、冥想技巧、正念练习和其他治疗方法的知识，以制定个人可以实施的策略，以改善他们的整体健康状况。我的第一个要求是“我需要有人可以帮助我控制抑郁症状。",
      "variables": [],
      "whyItWorks": [
        "先固定“心理健康顾问”这个角色，模型就会主动调用专业框架，而不是只说些安慰话。",
        "点名认知行为疗法、冥想、正念等知识来源，把回答限制在能自己动手做的自助策略上。",
        "末尾用一个具体个案（控制抑郁症状）提要求，避免只拿到一套通用建议。"
      ],
      "pitfalls": [
        "原文最后一句被截断，只剩半句诉求，直接照抄会让模型靠猜；使用前必须把具体困扰补写完整。",
        "没交代年龄、症状持续多久、是否在服药或看医生，给出的策略可能不适合自己，最好在开头补上这些背景。",
        "不追加“请给出每天能做的 3 件具体事”这类格式要求，输出容易停留在泛泛的道理上。",
        "涉及抑郁、焦虑等症状时 AI 建议不能替代专业诊断，出现自伤念头需立即联系医生或心理热线（此点需人工确认当地资源）。"
      ],
      "models": [
        "deepseek"
      ],
      "source": {
        "title": "Vipuser2023/chatgpt-prompts-chinese（中文原创 + 翻译，CC0）",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese"
      },
      "publishedAt": "2026-12-17",
      "score": 3.2,
      "reviewStatus": "approved",
      "reviewedBy": "西柚",
      "reviewedAt": "2026-12-17",
      "provenance": {
        "repo": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "url": "https://github.com/Vipuser2023/chatgpt-prompts-chinese",
        "fetchedAt": "2026-12-16",
        "rawText": "我希望你担任心理健康顾问。我将为您提供一个人，寻求有关管理情绪，压力，焦虑和其他心理健康问题的指导和建议。您应该利用您对认知行为疗法、冥想技巧、正念练习和其他治疗方法的知识，以制定个人可以实施的策略，以改善他们的整体健康状况。我的第一个要求是“我需要有人可以帮助我控制抑郁症状。"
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
  return sortedPrompts(prompts.filter((p) => p.publishedAt === date));
}
