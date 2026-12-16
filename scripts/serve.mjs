/**
 * 开发服务器启动器（替代 `next dev`）。
 *
 * 为什么需要它：这台机器的 DSH 沙箱禁止 fork/spawn，而 `next dev` 的父进程会先
 * `child_process.fork()` 一个 server 子进程再等它回传端口；`next build` 也会
 * spawn 构建 worker。两者都会 EPERM。
 *
 * 于是一个进程里做完两件事：
 *   1. 伪造 IPC，让 start-server 走它原本「等父进程下发参数」的分支，由当前进程
 *      直接监听端口；
 *   2. 预置 `.next/dev` 里框架不会生成的清单文件：`package.json`、`BUILD_ID`，
 *      以及 dev 产物本来就没有的 `required-server-files.json`（它由 `next build`
 *      生成，缺了页面渲染直接 500）。
 *
 * 启动后直接访问 http://127.0.0.1:3210/ 即可；改完代码刷新页面就是热更新后的结果。
 */
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

// 以下必须在 require 之前设置：加载 next 时会按环境变量决定 NODE_ENV 与 bundler。
// 不设 NODE_ENV 时 dev server 无条件要求构建产物，设成 development 才走 dev 分支。
process.env.NODE_ENV = "development";
process.env.NEXT_TELEMETRY_DISABLED = "1";
// 显式选择 webpack（本项目没有 turbopack 配置，而「什么都没设」会被当成 turbopack）
process.env.IS_WEBPACK_TEST = "1";
delete process.env.TURBOPACK;
// 标记成 worker 并伪造 IPC，让 start-server 走它原本「等父进程下发参数」的分支
process.env.NEXT_PRIVATE_WORKER = "1";
// 必须：`next dev` 的 CLI 会把 __NEXT_DEV_SERVER=1 作为环境变量传给 server 子进程
// （见 next/dist/cli/next-dev.js 的 fork env）。我们绕开 CLI 直调 startServer，
// 不补这一条的话：
//   - 服务端 app-render 不注入 `self.__next_r=...` 引导脚本；
//   - 客户端 bundle 仍按 dev 编译，app-index 走 reactDebugChannel 分支去读
//     self.__next_r，读不到就抛 InvariantError，整个水合中断。
// 表现就是页面能渲染（SSR 出来的），但所有按钮点了都没反应——React 根本没接管。
process.env.__NEXT_DEV_SERVER = "1";

const dir = path.resolve(process.cwd());
const distDir = path.join(dir, ".next", "dev");
const requiredServerFiles = path.join(distDir, "required-server-files.json");

function buildManifest() {
  const candidates = [
    "package.json",
    "routes-manifest.json",
    "server/pages-manifest.json",
    "build-manifest.json",
    "prerender-manifest.json",
    "server/preview-props.json",
    "server/middleware-manifest.json",
    "server/middleware-build-manifest.js",
    "server/middleware-react-loadable-manifest.js",
    "react-loadable-manifest.json",
    "server/next-font-manifest.js",
    "server/next-font-manifest.json",
    "server/app-paths-manifest.json",
    "server/app-path-routes-manifest.json",
    "server/server-reference-manifest.js",
    "server/server-reference-manifest.json",
  ];
  // dev 产物里既没有 required-server-files.json，也没有 BUILD_ID（后者要先读前者
  // 才知道 distDir），所以清单里把 BUILD_ID 直接当成已存在，读不到由框架兜底补。
  return {
    version: 1,
    config: {
      reactStrictMode: true,
      distDir: ".next/dev",
      experimental: { useTypeScriptCli: false, agentUpgrade: false },
    },
    appDir: dir,
    relativeAppDir: "",
    files: [...new Set(candidates)]
      .filter((rel) => fs.existsSync(path.join(distDir, rel)))
      .map((rel) => path.join(distDir, rel)),
    ignore: [],
  };
}

// 预置清单：dev server 会清空并重建 .next/dev 的大部分内容，但这些文件它不生成，
// 少了页面就渲染不出来。小清单只在缺失时写，required-server-files 每次重写。
fs.mkdirSync(distDir, { recursive: true });
for (const [rel, content] of [
  ["package.json", '{ "type": "commonjs" }'],
  ["BUILD_ID", "development"],
]) {
  const file = path.join(distDir, rel);
  if (!fs.existsSync(file)) fs.writeFileSync(file, content);
}
fs.writeFileSync(requiredServerFiles, JSON.stringify(buildManifest(), null, 2));

const require = createRequire(import.meta.url);
const { startServer } = require("next/dist/server/lib/start-server");

const port = Number(process.env.PORT || 3210);
const options = {
  dir,
  port,
  allowRetry: true,
  isDev: true,
  hostname: "127.0.0.1",
};

// start-server 只有在 `process.env.NEXT_PRIVATE_WORKER && process.send` 都成立时
// 才会注册 'message' 监听，所以 send 必须是真实函数。
process.send = function fakeSend(msg) {
  if (msg && msg.nextWorkerReady) {
    setTimeout(() => process.emit("message", { nextWorkerOptions: options }), 0);
  }
  return true;
};

await startServer(options);
