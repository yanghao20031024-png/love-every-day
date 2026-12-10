"use client";

import { useLoveData } from "@/hooks/useLoveData";
import EmptyState from "@/components/EmptyState";
import HomeSkeleton from "@/components/LoadingSkeleton";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

/**
 * 首页信息层级（对标市面情侣 App 的首页）：
 * 1. 主视觉：情侣 + 在一起天数合并为一张 Hero 卡，计时器最突出
 * 2. 今日：最近的纪念日 + 今日情话入口，一眼看到“今天要做什么”
 * 3. 快捷入口：按“记录 / 计划”分组，4 列图标宫格，拇指可达
 * 4. 最新动态：有内容列 3 条，没内容给空状态 + 引导按钮
 */
export default function Home() {
  const { data, loading, error, refresh } = useLoveData();
  const [time, setTime] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const update = () => {
      const start = new Date(data.couple.startDate).getTime();
      if (Number.isNaN(start)) return;
      const diff = Math.max(0, Date.now() - start);
      setTime({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
      });
    };

    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [data.couple.startDate]);

  const today = useMemo(() => new Date().toISOString().split("T")[0], []);

  const nextCountdown = useMemo(() => {
    const sorted = [...data.countdowns].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    return (
      sorted.find((cd) => cd.date >= today) ?? sorted[sorted.length - 1] ?? null
    );
  }, [data.countdowns, today]);

  const todaysQuestion = useMemo(
    () => data.dailyQuestions.find((q) => q.date === today),
    [data.dailyQuestions, today]
  );
  const dailyAnswered =
    !!todaysQuestion && todaysQuestion.answeredBy1 && todaysQuestion.answeredBy2;

  if (loading) {
    return <HomeSkeleton />;
  }

  if (error) {
    return (
      <div className="card p-8 text-center">
        <p className="text-4xl" aria-hidden>
          🥺
        </p>
        <h1 className="mt-3 text-lg font-bold text-gray-800">数据加载失败了</h1>
        <p className="mt-1 text-sm text-gray-500">{error}</p>
        <button type="button" onClick={refresh} className="btn-primary mt-5">
          重新加载
        </button>
      </div>
    );
  }

  const recentEvents = data.timeline.slice(-3).reverse();

  return (
    <div className="space-y-4 animate-fade-in md:space-y-6">
      {/* 主视觉：情侣 + 计时器合一 */}
      <section className="card overflow-hidden p-6 text-center md:p-8" aria-label="在一起天数">
        <div className="flex items-center justify-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-pink-love to-purple-love text-3xl md:h-20 md:w-20">
            {data.couple.person1.avatar ? (
              <img
                src={data.couple.person1.avatar}
                alt={`${data.couple.person1.name}的头像`}
                className="h-full w-full rounded-full object-cover"
              />
            ) : (
              "👦"
            )}
          </div>
          <div className="animate-heartbeat text-3xl md:text-4xl" aria-hidden>
            💕
          </div>
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-love to-pink-love text-3xl md:h-20 md:w-20">
            {data.couple.person2.avatar ? (
              <img
                src={data.couple.person2.avatar}
                alt={`${data.couple.person2.name}的头像`}
                className="h-full w-full rounded-full object-cover"
              />
            ) : (
              "👧"
            )}
          </div>
        </div>
        <h1 className="mt-4 text-xl font-bold text-pink-love md:text-2xl">
          {data.couple.person1.name} & {data.couple.person2.name}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          自 {data.couple.startDate} 在一起的每一天都值得纪念
        </p>
        <div className="mt-5 flex items-center justify-center gap-2 md:gap-4">
          <TimeBlock value={time.days} label="天" large />
          <span className="text-2xl text-pink-love" aria-hidden>
            :
          </span>
          <TimeBlock value={time.hours} label="时" />
          <span className="text-2xl text-pink-love" aria-hidden>
            :
          </span>
          <TimeBlock value={time.minutes} label="分" />
          <span className="text-2xl text-pink-love" aria-hidden>
            :
          </span>
          <TimeBlock value={time.seconds} label="秒" />
        </div>
      </section>

      {/* 今日：最近纪念日 + 今日情话 */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2" aria-label="今日">
        <div className="card p-5">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-purple-love">
            <span aria-hidden>🎂</span> 最近的纪念日
          </h2>
          {nextCountdown ? (
            <CountdownItem
              title={nextCountdown.title}
              date={nextCountdown.date}
              emoji={nextCountdown.emoji}
            />
          ) : (
            <p className="py-2 text-sm text-gray-400">
              还没有纪念日，去添加你们的重要日子吧~
            </p>
          )}
          <Link
            href="/countdown"
            className="mt-3 inline-block text-sm font-medium text-pink-love"
          >
            查看全部纪念日 →
          </Link>
        </div>
        <Link href="/daily" className="card block p-5">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-pink-love">
            <span aria-hidden>💬</span> 今日情话
          </h2>
          {todaysQuestion ? (
            <>
              <p className="text-sm text-gray-700">{todaysQuestion.question}</p>
              <p className="mt-2 text-sm font-medium text-pink-love">
                {dailyAnswered ? "你们今天都回答啦，去看看对方的答案 →" : "今天的问题还没答完，去回答 →"}
              </p>
            </>
          ) : (
            <p className="text-sm text-gray-500">
              今天还没有新的问题，去每日情话看看吧 →
            </p>
          )}
        </Link>
      </section>

      {/* 快捷入口：按记录 / 计划分组 */}
      <section aria-label="快捷入口">
        <h2 className="mb-3 text-base font-bold text-gray-800">记录</h2>
        <div className="grid grid-cols-4 gap-3">
          {[
            { href: "/timeline", emoji: "📅", label: "时间轴" },
            { href: "/album", emoji: "📸", label: "相册" },
            { href: "/diary", emoji: "📝", label: "日记" },
            { href: "/letters", emoji: "💌", label: "情书" },
          ].map((item) => (
            <Link key={item.href} href={item.href} className="card p-4 text-center">
              <div className="mb-2 text-3xl" aria-hidden>
                {item.emoji}
              </div>
              <h3 className="text-sm font-bold text-gray-800">{item.label}</h3>
            </Link>
          ))}
        </div>
        <h2 className="mb-3 mt-5 text-base font-bold text-gray-800">计划</h2>
        <div className="grid grid-cols-4 gap-3">
          {[
            { href: "/wishlist", emoji: "🌟", label: "愿望清单" },
            { href: "/coupons", emoji: "🎫", label: "爱情券" },
            { href: "/countdown", emoji: "🎂", label: "纪念日" },
            { href: "/daily", emoji: "💬", label: "每日情话" },
          ].map((item) => (
            <Link key={item.href} href={item.href} className="card p-4 text-center">
              <div className="mb-2 text-3xl" aria-hidden>
                {item.emoji}
              </div>
              <h3 className="text-sm font-bold text-gray-800">{item.label}</h3>
            </Link>
          ))}
        </div>
      </section>

      {/* 最新动态 */}
      <section className="card p-6" aria-label="最新动态">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-pink-love">
            <span aria-hidden>✨</span> 最新动态
          </h2>
          <Link href="/timeline" className="text-sm font-medium text-pink-love">
            查看全部 →
          </Link>
        </div>
        {recentEvents.length > 0 ? (
          <div className="space-y-4">
            {recentEvents.map((event) => (
              <div
                key={event.id}
                className="flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-pink-love/5"
              >
                <span className="text-2xl" aria-hidden>
                  {event.emoji || "💕"}
                </span>
                <div className="min-w-0">
                  <h3 className="truncate font-medium text-gray-800">{event.title}</h3>
                  <p className="text-sm text-gray-500">{event.date}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            emoji="💕"
            title="还没有记录"
            description="去时间轴添加你们的第一个美好时刻吧"
            actionLabel="去记录"
            actionHref="/timeline"
          />
        )}
      </section>
    </div>
  );
}

function TimeBlock({ value, label, large }: { value: number; label: string; large?: boolean }) {
  return (
    <div className="text-center">
      <div
        className={`${
          large ? "text-5xl" : "text-3xl"
        } min-w-[60px] rounded-xl bg-white px-4 py-2 font-bold text-pink-love shadow-sm`}
      >
        {String(value).padStart(2, "0")}
      </div>
      <span className="mt-1 block text-sm text-gray-500">{label}</span>
    </div>
  );
}

function CountdownItem({ title, date, emoji }: { title: string; date: string; emoji: string }) {
  const target = new Date(`${date}T00:00:00`).getTime();
  const diffDays = Number.isNaN(target)
    ? 0
    : Math.ceil((target - Date.now()) / (1000 * 60 * 60 * 24));
  const statusText = diffDays > 0 ? "天后" : diffDays === 0 ? "就是今天" : "已过去";
  const numberText = diffDays === 0 ? "今" : String(Math.abs(diffDays));

  return (
    <div className="flex items-center justify-between rounded-lg bg-purple-love/5 p-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="text-xl" aria-hidden>
          {emoji}
        </span>
        <div className="min-w-0">
          <h3 className="truncate font-medium text-gray-800">{title}</h3>
          <p className="text-sm text-gray-500">{date}</p>
        </div>
      </div>
      <div className="shrink-0 text-right">
        <div className="text-2xl font-bold text-purple-love">{numberText}</div>
        <div className="text-xs text-gray-500">{statusText}</div>
      </div>
    </div>
  );
}
