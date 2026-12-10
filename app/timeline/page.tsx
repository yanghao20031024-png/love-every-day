"use client";

import { useLoveData, TimelineEvent } from "@/hooks/useLoveData";
import EmptyState from "@/components/EmptyState";
import { useState, useRef } from "react";

const TITLE_MAX_LENGTH = 40;
const DESCRIPTION_MAX_LENGTH = 500;

export default function TimelinePage() {
  const { data, saveData, uploadImage } = useLoveData();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    date: new Date().toISOString().split("T")[0],
    title: "",
    description: "",
    emoji: "💕",
    images: [] as string[],
  });
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async () => {
    const title = form.title.trim();
    if (!title) {
      setFormError("请填写时刻标题。");
      return;
    }
    if (title.length > TITLE_MAX_LENGTH) {
      setFormError(`标题最多 ${TITLE_MAX_LENGTH} 个字。`);
      return;
    }
    if (!form.date) {
      setFormError("请选择日期。");
      return;
    }
    if (form.description.trim().length > DESCRIPTION_MAX_LENGTH) {
      setFormError(`描述最多 ${DESCRIPTION_MAX_LENGTH} 个字。`);
      return;
    }
    setFormError(null);
    setSubmitting(true);

    const newEvent: TimelineEvent = {
      id: editingId || Date.now().toString(),
      ...form,
      title,
      description: form.description.trim(),
    };

    let newTimeline;
    if (editingId) {
      newTimeline = data.timeline.map((t) => (t.id === editingId ? newEvent : t));
    } else {
      newTimeline = [...data.timeline, newEvent];
    }

    newTimeline.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const ok = await saveData({ ...data, timeline: newTimeline });
    setSubmitting(false);
    if (!ok) {
      setFormError("保存失败，请检查网络后重试。");
      return;
    }
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("确定要删除这个时刻吗？")) return;
    const newTimeline = data.timeline.filter((t) => t.id !== id);
    const ok = await saveData({ ...data, timeline: newTimeline });
    if (!ok) {
      setFormError("删除失败，请检查网络后重试。");
    }
  };

  const handleEdit = (event: TimelineEvent) => {
    setEditingId(event.id);
    setForm({
      date: event.date,
      title: event.title,
      description: event.description,
      emoji: event.emoji,
      images: event.images,
    });
    setFormError(null);
    setShowForm(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    for (const file of Array.from(files)) {
      const url = await uploadImage(file);
      if (url) {
        setForm((prev) => ({ ...prev, images: [...prev.images, url] }));
      }
    }
    // 允许连续选择同一张图片
    e.target.value = "";
  };

  const resetForm = () => {
    setForm({ date: new Date().toISOString().split("T")[0], title: "", description: "", emoji: "💕", images: [] });
    setFormError(null);
    setShowForm(false);
    setEditingId(null);
  };

  const emojis = ["💕", "❤️", "💖", "💗", "💝", "🌸", "✨", "🎉", "🎂", "🌹", "💍", "🏠", "✈️", "🎓", "👫"];

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-pink-love flex items-center gap-2">
          <span aria-hidden>📅</span> 恋爱时间轴
        </h1>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2"
          type="button"
        >
          <span aria-hidden>+</span> 添加时刻
        </button>
      </div>

      {/* 添加/编辑表单 */}
      {showForm && (
        <div className="card p-6 mb-8 animate-fade-in">
          <h2 className="text-xl font-bold text-pink-love mb-4">{editingId ? "编辑时刻" : "添加新时刻"}</h2>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <label htmlFor="timeline-date" className="block text-sm font-medium text-gray-700 mb-1">日期</label>
                <input
                  id="timeline-date"
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="input-love"
                />
              </div>
              <div className="w-32">
                <label htmlFor="timeline-emoji" className="block text-sm font-medium text-gray-700 mb-1">图标</label>
                <select
                  id="timeline-emoji"
                  value={form.emoji}
                  onChange={(e) => setForm({ ...form, emoji: e.target.value })}
                  className="input-love text-center text-xl"
                >
                  {emojis.map((e) => (
                    <option key={e} value={e}>{e}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="timeline-title" className="block text-sm font-medium text-gray-700 mb-1">标题</label>
              <input
                id="timeline-title"
                type="text"
                value={form.title}
                maxLength={TITLE_MAX_LENGTH}
                aria-invalid={!!formError}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="例如：第一次约会"
                className="input-love"
              />
              <p className="mt-1 text-right text-xs text-gray-400">
                {form.title.length}/{TITLE_MAX_LENGTH}
              </p>
            </div>
            <div>
              <label htmlFor="timeline-desc" className="block text-sm font-medium text-gray-700 mb-1">描述</label>
              <textarea
                id="timeline-desc"
                value={form.description}
                maxLength={DESCRIPTION_MAX_LENGTH}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="记录这个美好的时刻..."
                className="textarea-love"
              />
              <p className="mt-1 text-right text-xs text-gray-400">
                {form.description.length}/{DESCRIPTION_MAX_LENGTH}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">照片</label>
              <input type="file" ref={fileRef} onChange={handleImageUpload} multiple accept="image/*" className="hidden" />
              <div className="flex gap-2 flex-wrap">
                {form.images.map((img, i) => (
                  <div key={i} className="relative w-20 h-20">
                    <img src={img} alt="" className="w-full h-full object-cover rounded-lg" />
                    <button
                      type="button"
                      aria-label="移除这张照片"
                      onClick={() => setForm({ ...form, images: form.images.filter((_, idx) => idx !== i) })}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full text-xs"
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  aria-label="上传照片"
                  onClick={() => fileRef.current?.click()}
                  className="w-20 h-20 border-2 border-dashed border-pink-love/30 rounded-lg flex items-center justify-center text-pink-love hover:bg-pink-love/5 transition-colors"
                >
                  +
                </button>
              </div>
            </div>
            {formError ? (
              <p role="alert" className="text-sm text-red-500">
                {formError}
              </p>
            ) : null}
            <div className="flex gap-3">
              <button onClick={handleSubmit} disabled={submitting} className="btn-primary" type="button">
                {submitting ? "保存中…" : editingId ? "保存修改" : "添加时刻"}
              </button>
              <button
                onClick={resetForm}
                disabled={submitting}
                className="btn-secondary"
                type="button"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 时间轴展示 */}
      <div className="relative">
        {/* 中间线条 */}
        <div className="hidden md:block timeline-line" />

        <div className="space-y-8">
          {data.timeline.map((event, index) => (
            <div
              key={event.id}
              className={`relative flex flex-col md:flex-row items-start gap-4 animate-fade-in ${
                index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
              }`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* 时间轴节点 */}
              <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-gradient-to-br from-pink-love to-purple-love items-center justify-center text-white text-xl z-10 shadow-lg">
                {event.emoji}
              </div>

              {/* 内容卡片 */}
              <div className={`w-full md:w-[calc(50%-3rem)] ${index % 2 === 0 ? "md:pr-8" : "md:pl-8"}`}>
                <div className="card p-6">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl md:hidden">{event.emoji}</span>
                      <span className="text-sm text-pink-love font-medium">{event.date}</span>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(event)} className="text-gray-400 hover:text-pink-love transition-colors text-sm" type="button">
                        编辑
                      </button>
                      <button onClick={() => handleDelete(event.id)} className="text-gray-400 hover:text-red-500 transition-colors text-sm" type="button">
                        删除
                      </button>
                    </div>
                  </div>
                  <h3 className="text-lg font-bold text-gray-800 mb-2">{event.title}</h3>
                  {event.description && <p className="text-gray-600 mb-3">{event.description}</p>}
                  {event.images.length > 0 && (
                    <div className="flex gap-2 overflow-x-auto pb-2">
                      {event.images.map((img, i) => (
                        <img key={i} src={img} alt="" className="w-24 h-24 object-cover rounded-lg flex-shrink-0" />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* 占位 */}
              <div className="hidden md:block w-[calc(50%-3rem)]" />
            </div>
          ))}

          {data.timeline.length === 0 && (
            <EmptyState
              emoji="💕"
              title="还没有记录"
              description="点击上方按钮，添加你们的第一个美好时刻吧"
              actionLabel="添加第一个时刻"
              onAction={() => setShowForm(true)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
