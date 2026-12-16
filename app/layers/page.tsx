import Link from "next/link";
import { LAYERS, LAYER_SHORT } from "@/lib/layers";

export const metadata = {
  title: "五层地图 · 提示词加油站",
  description: "从「帮我做个PPT」到系统化提示词资产，新手的五层升级路径。",
};

export default function LayersPage() {
  return (
    <main className="wrap">
      <section className="hero" style={{ paddingBottom: 4 }}>
        <h1 style={{ fontSize: 28 }}>五层地图：你到底卡在哪一层？</h1>
        <p className="sub">
          新手的问题从来不是「没有提示词可抄」，而是不知道自己缺哪一步的要素。
          下面五层按真实对话从小到大排列，看看你平时说话停在哪一层。
        </p>
      </section>

      <div className="layer-page">
        {LAYERS.map((l) => (
          <section key={l.level} id={`L${l.level}`} className="layer-card">
            <span className="layer-tag">{LAYER_SHORT[l.level]}</span>
            <h3>{l.name}</h3>
            <div className="nick">{l.nickname}</div>
            <div className="quote">「{l.typical}」</div>
            <div className="kv">
              <b>只差一句诊断：</b>
              {l.diagnosis}
            </div>
            <div className="kv">
              <b>补上这一块：</b>
              {l.upgrade}
            </div>
            <Link
              href={`/library?layer=${l.level}`}
              className="more-link"
            >
              {l.action} →
            </Link>
          </section>
        ))}
      </div>

      <section className="section check-wrap">
        <div className="section-head">
          <h2>不确定自己在哪一层？</h2>
          <Link href="/quiz" className="more-link">
            做 5 道题测一测 →
          </Link>
        </div>
      </section>
    </main>
  );
}
