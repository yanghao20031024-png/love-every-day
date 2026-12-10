"use client";

import Link from "next/link";

interface EmptyStateProps {
  emoji?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}

/**
 * 统一空状态：之前各页面空状态写法不一（有的只有一行灰字），
 * 现在统一为 emoji + 标题 + 说明 + 一个主操作按钮。
 */
export default function EmptyState({
  emoji = "💕",
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="py-10 text-center">
      <div className="mb-3 text-5xl" aria-hidden>
        {emoji}
      </div>
      <p className="font-medium text-gray-700">{title}</p>
      {description ? <p className="mt-1 text-sm text-gray-400">{description}</p> : null}
      {actionLabel && actionHref ? (
        <Link href={actionHref} className="btn-primary mt-5 inline-block">
          {actionLabel}
        </Link>
      ) : null}
      {actionLabel && !actionHref && onAction ? (
        <button type="button" onClick={onAction} className="btn-primary mt-5">
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
