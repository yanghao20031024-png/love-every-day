import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import BottomNav from "@/components/BottomNav";
import { AuthProvider } from "@/context/AuthContext";

export const metadata: Metadata = {
  title: "恋爱每一天 💕",
  description: "记录我们在一起的每一天",
};

const FLOAT_EMOJIS = ["💕", "💗", "💖", "✨", "🌸", "💝"];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="gradient-bg min-h-screen">
        <AuthProvider>
          <Navbar />
          <main className="relative z-10 mx-auto max-w-6xl px-4 pb-28 pt-16 md:pb-10 md:pt-20">
            {children}
          </main>
          <BottomNav />
          <FloatingHearts />
        </AuthProvider>
      </body>
    </html>
  );
}

function FloatingHearts() {
  // 位置/延迟/大小由下标推导，不用 Math.random()，
  // 避免服务端与客户端渲染不一致导致的水合闪烁；
  // 数量从 8 减到 6，层级降到内容之下，不再遮挡点击。
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      {FLOAT_EMOJIS.map((emoji, i) => (
        <div
          key={i}
          className="absolute animate-float"
          style={{
            left: `${(i * 17 + 6) % 100}%`,
            bottom: "-20px",
            animationDelay: `${(i % 5) * 1.1}s`,
            fontSize: `${12 + ((i * 7) % 16)}px`,
          }}
        >
          {emoji}
        </div>
      ))}
    </div>
  );
}
