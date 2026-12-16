import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // 不生成 AGENTS.md 提示文件，保持项目目录干净（Next 16 起该开关在顶层，不在 experimental 里）
  agentRules: false,
  experimental: {
    // 本机沙箱禁止 fork/spawn，Next 默认会起子进程读 tsconfig（`tsc --showConfig`，
    // webpack 路径）并以 fork 方式跑 dev server，都会 EPERM。
    // 这里改为走 TypeScript 编译器 API（同进程），类型检查仍由 `npm run typecheck` 负责。
    useTypeScriptCli: false,
    agentUpgrade: false,
  },
};

export default nextConfig;
