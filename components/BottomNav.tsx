"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface Tab {
  href: string;
  label: string;
  emoji: string;
  match: (pathname: string) => boolean;
}

const tabs: Tab[] = [
  { href: "/", label: "首页", emoji: "🏠", match: (p) => p === "/" },
  { href: "/timeline", label: "时间轴", emoji: "📅", match: (p) => p.startsWith("/timeline") },
  { href: "/album", label: "相册", emoji: "📸", match: (p) => p.startsWith("/album") },
  { href: "/diary", label: "日记", emoji: "📝", match: (p) => p.startsWith("/diary") },
  { href: "/settings", label: "我的", emoji: "⚙️", match: (p) => p.startsWith("/settings") },
];

/**
 * 移动端底部导航栏：市面情侣类 App（小恩爱、恋爱记）的主导航都在底部，
 * 拇指可达，5 个一级入口固定可见，不再藏在汉堡菜单里。
 * 桌面端隐藏，桌面端继续用顶部导航。
 */
export default function BottomNav() {
  const pathname = usePathname();

  if (pathname.startsWith("/auth/")) return null;

  return (
    <nav
      aria-label="主导航"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-pink-love/20 bg-white/90 backdrop-blur-md md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="grid grid-cols-5">
        {tabs.map((tab) => {
          const active = tab.match(pathname);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-[60px] flex-col items-center justify-center gap-0.5 py-2 ${
                active ? "text-pink-love" : "text-gray-400"
              }`}
            >
              <span className="text-xl leading-none" aria-hidden>
                {tab.emoji}
              </span>
              <span className="text-[11px] font-medium">{tab.label}</span>
              <span
                className={`h-1 w-6 rounded-full ${active ? "bg-pink-love" : "bg-transparent"}`}
                aria-hidden
              />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
