/**
 * 发布本地审核结果：本地审核 → 只提交 prompts.ts / reviewed.json → 推送触发部署。
 *
 * 适用场景：浏览站在 Vercel 等只读托管上，审核写文件只在本地/可写环境进行。
 * 本脚本只碰这两个数据文件，不会提交其它未提交的代码或配置。
 *
 * 用法：
 *   node scripts/publish-review.mjs                 # 干跑：只展示将会提交的数据改动
 *   node scripts/publish-review.mjs --apply         # 提交这两个文件
 *   node scripts/publish-review.mjs --apply --push  # 提交并推送当前分支（触发自动部署）
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "..");
const FILES = ["lib/prompts.ts", "data/reviewed.json"];
const args = new Set(process.argv.slice(2));
const apply = args.has("--apply");
const push = args.has("--push");

function git(argv, opts = {}) {
  const r = spawnSync("git", argv, { cwd: ROOT, encoding: "utf8", ...opts });
  if (r.error) throw r.error;
  if (r.status !== 0) {
    throw new Error(`git ${argv.join(" ")} 失败：${(r.stderr || r.stdout || "").trim()}`);
  }
  return (r.stdout || "").trim();
}

try {
  git(["rev-parse", "--is-inside-work-tree"]);
} catch (e) {
  console.error(`当前目录不是 git 仓库：${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
}

for (const rel of FILES) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) {
    console.error(`找不到文件：${rel}`);
    process.exit(1);
  }
  if (fs.readFileSync(full, "utf8").includes("\uFFFD")) {
    console.error(`${rel} 含乱码字符 U+FFFD，先修复再发布。`);
    process.exit(1);
  }
}

const branch = git(["rev-parse", "--abbrev-ref", "HEAD"]);
const status = git(["status", "--porcelain", "--", ...FILES]);
if (!status) {
  console.log("审核数据没有变化，无需发布。");
  process.exit(0);
}

console.log(`当前分支：${branch}`);
console.log("将发布的审核数据改动：");
console.log(git(["diff", "--stat", "--", ...FILES]));
console.log(status);

if (!apply) {
  console.log("\n=== 干跑（加 --apply 才会提交）===");
  console.log("提交后再加 --push，或手动 git push 触发线上部署。");
  process.exit(0);
}

const now = new Date();
const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
const message = `content: 发布审核结果（${stamp}）`;

git(["add", "--", ...FILES]);
const commit = git(["commit", "-m", message, "--", ...FILES]);
console.log(`\n已提交：${commit.split("\n")[0]}`);
console.log("注：data/card-history/ 为本地版本快照，不入库；线上展示以 prompts.ts 为准。");

if (push) {
  let upstream = "";
  try {
    upstream = git(["rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{u}"]);
  } catch {
    console.error("当前分支没有上游分支，请先手动执行一次 git push -u origin <branch>，再用 --push。");
    process.exit(1);
  }
  const aheadFiles = git(["log", "--name-only", "--pretty=format:", "@{u}..HEAD"])
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  const outside = [...new Set(aheadFiles)].filter((f) => !FILES.includes(f));
  if (outside.length) {
    console.error(
      `拒绝推送：本地还有未推送提交改动了审核数据以外的文件：${outside.join(", ")}。请先处理这些提交再发布。`,
    );
    process.exit(1);
  }
  if (aheadFiles.length === 0) {
    console.log("没有需要推送的新提交。");
    process.exit(0);
  }
  console.log(`\n推送 ${branch} …`);
  console.log(git(["push", upstream.split("/")[0] || "origin", branch]) || "已推送。");
  console.log("推送完成：若账号已接入 Vercel 等自动部署，稍候线上会更新。");
} else {
  console.log(`下一步：git push（或 node scripts/publish-review.mjs --apply --push）触发线上部署。`);
}
