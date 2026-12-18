# 提示词加油站

每天从开源仓库里收一批提示词，AI 打分粗筛，人工终审，上架的才进站。

一个 Next.js 16（App Router）应用，数据全部是仓库里的普通文件，没有数据库。

## 它解决什么问题

「帮我做个 PPT」这种需求，扔给模型的原文往往写不清目标、素材和输出格式。这个站做两件事：

1. 把一句话的模糊需求，改写成带【任务】【素材】【输出格式】【硬约束】的提示词；
2. 按「五层」给你定位——从 L0 只会提问，到 L4 能把提示词当工程资产管理。

## 快速开始

```bash
npm install
npm run dev          # http://127.0.0.1:3210
```

要求 Node.js >= 20.9.0（Next 16 的下限）。

### 受限沙箱里跑不起来？

如果 `next dev` 报 `EPERM` / `spawn` 失败（多见于被禁 fork/spawn 的沙箱环境），用单进程启动器代替：

```bash
PORT=3211 node scripts/serve.mjs
```

它绕开 CLI 的子进程 fork，直接调 `startServer`，并补齐 dev 产物里缺的清单文件。详见脚本头部注释。

## 页面

| 路径 | 作用 |
| --- | --- |
| `/` | 今日精选 |
| `/library` | 全部提示词，可按名称搜索 |
| `/layers` | 五层能力地图 |
| `/quiz` | 测测你在第几层 |
| `/prompt/[id]` | 单条详情 |
| `/review` | 审核工作台（**仅开发环境**，见下） |

## 数据流水线

```
collect.mjs  →  data/candidates/<date>.json   抓取 + 指纹去重
score.mjs    →  data/scores/<date>.json       AI 打分、判层、给理由
auto-approve →  lib/prompts.ts + reviewed.json  ≥阈值自动上架，标「待人工确认」
审核页       →  lib/prompts.ts                 人工终审，补 before / pitfalls
```

四条硬规则：

- **AI 只当筛子**，不直接定稿。自动上架的卡片一律带 `needsReview`，页面上标「待人工确认」。
- **采集时被截断的原文一律拦下**，等重采。残缺提示词复制到 AI 里就是残缺指令，页面又看不出来。
- **下架待重采只删 approved 记录，不标 rejected**——rejected 会按指纹永久屏蔽，重采也进不来。
- **写盘脚本默认 dry-run**，加 `--apply` 才真正落盘。

### 脚本

```bash
node scripts/collect.mjs [--source=xxx] [--limit=50] [--dry]
node scripts/score.mjs   [--date=2026-12-16] [--limit=10] [--rescore]
node scripts/auto-approve.mjs [--apply] [--min-score=3.8] [--limit=1] [--reviewer=张三]
node scripts/smoke.mjs   # 页面冒烟检查，需先起服务
```

`score.mjs` 与 `auto-approve.mjs` 需要模型接口，用环境变量覆盖（见 `.env.example`）。默认读本机 magpie 网关，不配置会直接报「没有模型密钥」。

## 审核页

`/review` 只在 `NODE_ENV !== "production"` 时存在，生产环境直接 404——避免上游被误开成公开入口。

审核页会**写文件**（追加 `lib/prompts.ts`、更新 `data/reviewed.json`）。所以：

- 本地或自托管（有可写磁盘）可以用；
- 部署到 Vercel 这类只读文件系统时，审核功能不可用，只能浏览。这是设计如此，不是 bug。

审核口令：`REVIEW_TOKEN` 环境变量，不设时默认 `local`。

### 更新旧卡 / 替换下架

同一条提示词出新版时，候选卡片上会提示与库里旧卡的近似关系，展开后可以对比旧卡与新版，二选一：

- **更新旧卡**：原地更新 `lib/prompts.ts` 里旧卡的内容，保留 `id` 和详情页链接，`version` +1，写 `updatedAt` 与 `changeNote`。
- **替换旧卡**：新卡上架，旧卡标 `reviewStatus: "superseded"` 并写 `supersededBy`，不进对外列表，旧详情页 302 到新卡；`data/reviewed.json` 里旧卡记录改为 `superseded`（不会按指纹永久屏蔽）。
- 两者都会把改动前的旧卡快照追加到 `data/card-history/<id>.json`；写盘前给 `lib/prompts.ts`、`data/reviewed.json` 和对应历史文件各留一份带时间戳的 `.bak`，写入失败会回滚。
- 想当全新卡上架仍用「确认上架」；与已入库卡高度近似（≥0.9）时需要再点一次确认。

### 疑似新版识别

候选与某张已上架旧卡同仓库，且满足下面任一条件时，会在审核页标出「疑似新版」并展示旧卡对比：

- **同来源锚点**：两条的 URL `#` 锚点一致（`prompts.chat` 每条提示词的锚点就是来源标题，忽略大小写与编码差异）；
- **旧卡原文近似**：候选原文与旧卡 `provenance.rawText` 的字符二元组相似度 ≥ 0.75。

`auto-approve` 会自动跳过这两类候选（统计行里单独列出「疑似新版 N」），不自动上架；
在审核页人工确认后，仍可点「更新旧卡（保留链接与 id）」或「替换旧卡（旧卡下架并重定向）」。

## 部署

```bash
npm run build
npm start            # 默认 3210 端口
```

`next.config.ts` 里有两处非默认设置，都是为受限沙箱准备的（`useTypeScriptCli: false` 走同进程类型检查、`agentRules: false` 不生成提示文件）。在普通服务器上它们不影响运行。

### 部署到 Vercel

导入仓库即可，框架会自动识别为 Next.js。无需任何环境变量——浏览页面不需要模型密钥。

注意 `/review` 在 Vercel 上会 404（生产环境 + 只读文件系统），这是预期的。

### 线上审核方式：本地审核 → 推送数据触发部署

浏览站部署到只读托管（如 Vercel）时，线上不开放审核后台；推荐流程是：

1. 本地启动 `npm run review`（或 `PORT=3211 node scripts/serve.mjs`）打开 `/review`，正常审核、上架、更新或替换旧卡；
2. 执行 `node scripts/publish-review.mjs` 干跑，确认只会提交 `lib/prompts.ts` 与 `data/reviewed.json` 两个审核数据文件；
3. 执行 `node scripts/publish-review.mjs --apply --push` 提交并推送，随后由托管平台自动部署（或手动触发部署）。

`publish-review` 不会提交其它未提交的代码/配置；`data/card-history/` 与 `data/prefill/` 只留本地，不入库。

## 数据来源与许可

提示词正文来自以下开源仓库，均为 CC0-1.0（部分提示词为社区贡献）：

- [Vipuser/chatgpt-prompts-chinese](https://github.com/Vipuser/chatgpt-prompts-chinese)
- [CHENJIAMIAN/awesome-chatgpt-prompts-zh-cn](https://github.com/CHENJIAMIAN/awesome-chatgpt-prompts-zh-cn)

每条卡片在 `provenance` 里保留了 `repo`、`url`、`fetchedAt` 和 `rawText`，页面上也给出原文链接。转载或二次分发时请保留这些归属信息。

卡片的中文改写、踩坑说明和分层判断是本项目原创。

只收录以中文为主的提示词：正文中汉字数量需占汉字与英文字母总数的一半以上（`lib/language.ts` 的 `isChinesePrompt`，用于采集过滤、审核队列、AI 预填和自动上架）。英文原文的提示词不再采集，也不再上架。

## 目录

```
app/            页面与 API 路由
components/     UI 组件
lib/            prompts.ts（卡片数据）、review.ts（候选读写）、review-server.ts（上架/更新/替换/驳回）
data/           candidates/（候选）、scores/（AI 评分）、reviewed.json（审核留痕）、card-history/（旧卡版本快照）
scripts/        采集、打分、自动审核、启动器、冒烟检查
```
