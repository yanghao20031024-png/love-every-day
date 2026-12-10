/**
 * 加载骨架屏：之前首页加载时只有一个跳动的爱心，
 * 用户不知道在加载什么。骨架屏按真实卡片布局占位，
 * 减少加载前后的布局跳动。
 */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`skeleton ${className}`} />;
}

export default function HomeSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="加载中">
      <div className="card p-6 text-center">
        <Skeleton className="mx-auto h-20 w-20 rounded-full" />
        <Skeleton className="mx-auto mt-4 h-6 w-40 rounded-lg" />
        <Skeleton className="mx-auto mt-2 h-4 w-56 rounded-lg" />
      </div>
      <div className="card p-6 text-center">
        <Skeleton className="mx-auto h-10 w-48 rounded-xl" />
        <Skeleton className="mx-auto mt-3 h-4 w-32 rounded-lg" />
      </div>
      <div className="grid grid-cols-4 gap-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-20 rounded-2xl" />
        ))}
      </div>
      <span className="sr-only">正在加载，请稍候</span>
    </div>
  );
}
