"use client";

import Link from "next/link";
import { useState } from "react";
import { LAYERS } from "@/lib/layers";

/**
 * 5 道题，每题 4 个选项对应 L0-L3 的行为，
 * 总分换算成层级 —— 这是本站区别于普通提示词站的钩子。
 */
const QUESTIONS: { q: string; opts: string[] }[] = [
  {
    q: "你让 AI「做点东西」时，通常说的是哪种话？",
    opts: [
      "帮我做个PPT / 帮我写个文案",
      "帮我写个周报，周五前给领导看，一页",
      "照这份报告的写法，把我的数据写成一样的结构",
      "先列大纲给我确认，再逐段写，最后统一润色",
    ],
  },
  {
    q: "AI 给了你不满意的结果，你的第一反应是？",
    opts: [
      "换一个再问一遍，或者干脆自己写",
      "把不满意的点说清楚，让它重写一次",
      "贴一个我喜欢的样板，让它照着改",
      "判断是哪一环出了问题，修那一环再继续",
    ],
  },
  {
    q: "你会不会给 AI 提供资料？",
    opts: ["基本不提供，就一句话", "会简单说下背景和自己想要什么", "会贴表格、样例、参考链接", "会分批给，每一步都给对应的材料"],
  },
  {
    q: "同一类任务第二次做时，你是怎么做的？",
    opts: ["重新想一遍怎么跟 AI 说", "把上次的话复制过来改改", "存一份自己改好的模板", "用固定的角色卡 + 变量填一遍"],
  },
  {
    q: "你觉得自己目前最大的瓶颈是？",
    opts: ["AI 老是答得空泛，好像听不懂人话", "能拿到能用的结果，但每次都要现场发挥", "想让输出更像我的风格，但不知道怎么喂例子", "想让流程更稳，别再反复返工"],
  },
];

export default function QuizPage() {
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);

  const done = step >= QUESTIONS.length;
  // 每题 4 个选项对应 L0–L3（最高 3 分），满分 15 分；把 0–15 线性映射到 L0–L4
  const level = done ? Math.max(0, Math.min(4, Math.round((score / (QUESTIONS.length * 3)) * 4))) : 0;
  const info = LAYERS[level];

  function pick(idx: number) {
    setScore((s) => s + idx);
    setStep((s) => s + 1);
  }

  function reset() {
    setStep(0);
    setScore(0);
  }

  return (
    <main className="wrap">
      <section className="hero" style={{ paddingBottom: 0 }}>
        <h1 style={{ fontSize: 28 }}>测测你卡在第几层</h1>
        <p className="sub">5 道题，如实选就行，没有对错，只看你平时怎么说。</p>
      </section>

      <div className="quiz-card">
        {!done ? (
          <>
            <div className="progress">
              <div
                className="progress-bar"
                style={{ width: `${(step / QUESTIONS.length) * 100}%` }}
              />
            </div>
            <div className="quiz-step">
              第 {step + 1} / {QUESTIONS.length} 题
            </div>
            <h2 className="quiz-q">{QUESTIONS[step].q}</h2>
            <div className="quiz-opts">
              {QUESTIONS[step].opts.map((opt, i) => (
                <button
                  key={opt}
                  type="button"
                  className="quiz-opt"
                  onClick={() => pick(i)}
                >
                  {opt}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="quiz-step">你的结果</div>
            <div className="result-level">L{info.level}</div>
            <h2 className="quiz-q" style={{ marginTop: 8 }}>
              {info.name} · {info.nickname}
            </h2>
            <div className="kv">
              <b>只差一句诊断：</b>
              {info.diagnosis}
            </div>
            <div className="kv">
              <b>下一步补什么：</b>
              {info.upgrade}
            </div>
            <div className="copy-bar" style={{ justifyContent: "flex-start", marginTop: 20 }}>
              <Link href={`/library?layer=${info.level}`} className="btn primary">
                看 L{info.level} 的提示词
              </Link>
              <button type="button" className="btn ghost" onClick={reset}>
                重新测
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
