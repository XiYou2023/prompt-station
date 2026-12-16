"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "今日精选" },
  { href: "/library", label: "提示词库" },
  { href: "/layers", label: "五层地图" },
  { href: "/quiz", label: "测测你在第几层" },
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <div className="topbar">
      <div className="wrap topbar-inner">
        <Link href="/" className="brand">
          <span className="brand-dot" aria-hidden="true" />
          提示词加油站
        </Link>
        <nav className="navlinks">
          {NAV.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? "active" : ""}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
