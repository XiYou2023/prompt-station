import type { Metadata } from "next";
import "./globals.css";
import Nav from "@/components/Nav";

export const metadata: Metadata = {
  title: "提示词加油站 · 每天 5 条好提示词，专治「帮我做个PPT」",
  description:
    "面向 AI 新手的提示词精选站。每天收录 5-8 条经过人工复核的高质量提示词，配 before/after 对照、要素拆解和踩坑提示。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <Nav />
        {children}
        <footer className="footer">
          <div className="wrap">
            <p>
              提示词加油站 · 纯本地运行的 MVP · 内容来自公开来源的人工整理与改写，每条卡片保留一手出处。
            </p>
            <p>使用建议：复制提示词后，把 {"{{变量}}"} 替换成你自己的真实材料，效果差别很大。</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
