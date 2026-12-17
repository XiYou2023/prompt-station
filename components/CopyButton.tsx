"use client";

import { useEffect, useState } from "react";

export default function CopyButton({
  text,
  label = "一键复制提示词",
  className = "btn primary",
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(t);
  }, [copied]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // 非安全上下文（如局域网 http）下 clipboard 不可用，退回到 textarea 方案
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        const ok = document.execCommand("copy");
        if (ok) setCopied(true);
      } finally {
        document.body.removeChild(ta);
      }
    }
  }

  return (
    <button type="button" className={className} onClick={handleCopy}>
      {copied ? "已复制 ✓" : label}
    </button>
  );
}
