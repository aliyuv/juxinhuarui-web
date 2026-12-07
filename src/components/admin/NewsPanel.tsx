'use client';

/**
 * 新闻动态管理面板（NewsPanel）
 * 支持新增、编辑修改、本地封面图上传与删除二次确认。
 */
import { useState, type FormEvent } from 'react';
import type { NewsArticle } from '@prisma/client';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { ImageUploadField } from './ImageUploadField';

interface NewsPanelProps {
  articles: NewsArticle[];
  onArticlesChange: (articles: NewsArticle[]) => void;
  onNotify: (msg: string) => void;
}

const EMPTY_FORM = {
  slug: '',
  title: '',
  category: '品牌动态',
  summary: '',
  content: '',
  coverImage: '/images/news/news-1.webp',
  isPublished: true,
};

export function NewsPanel({ articles, onArticlesChange, onNotify }: NewsPanelProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  function startEdit(a: NewsArticle) {
    setEditingId(a.id);
    setForm({
      slug: a.slug,
      title: a.title,
      category: a.category,
      summary: a.summary,
      content: a.content,
      coverImage: a.coverImage,
      isPublished: a.isPublished,
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const isEdit = editingId !== null;
    const res = await fetch(isEdit ? `/api/news/${editingId}` : '/api/news', {
      method: isEdit ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    if (!res.ok) {
      onNotify(`${isEdit ? '保存' : '发布'}失败：${json.error}`);
      return;
    }
    if (isEdit) {
      onArticlesChange(articles.map((a) => (a.id === editingId ? json.data : a)));
      onNotify('文章已更新！');
    } else {
      onArticlesChange([json.data, ...articles]);
      onNotify('新文章已成功发布！');
    }
    resetForm();
  }

  async function handleDelete(id: number) {
    const res = await fetch(`/api/news/${id}`, { method: 'DELETE' });
    if (res.ok) {
      onArticlesChange(articles.filter((a) => a.id !== id));
      if (editingId === id) resetForm();
      setConfirmDeleteId(null);
      onNotify('文章已删除');
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 rounded-xl border border-brand-ink/10 bg-white p-6 shadow-card space-y-3"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold flex items-center gap-1.5">
            {editingId ? <Pencil className="h-4 w-4 text-brand-red" /> : <Plus className="h-4 w-4 text-brand-red" />}
            <span>{editingId ? '编辑品牌文章' : '发布品牌新闻 / 行业洞察'}</span>
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs text-brand-muted hover:text-brand-ink"
            >
              <X className="h-3.5 w-3.5" />
              <span>取消编辑</span>
            </button>
          )}
        </div>

        <input
          required
          placeholder="URL 标识（如 news-2026-spring）"
          value={form.slug}
          onChange={(e) => setForm({ ...form, slug: e.target.value })}
          className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
        />
        <input
          required
          placeholder="文章标题"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
        />
        <input
          required
          placeholder="分类（供应链技术 / 品牌动态 / 行业洞察 / 门店喜讯）"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
        />
        <input
          required
          placeholder="文章摘要"
          value={form.summary}
          onChange={(e) => setForm({ ...form, summary: e.target.value })}
          className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
        />
        <textarea
          required
          rows={5}
          placeholder="正文内容（支持换行分段）"
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
        />

        <ImageUploadField
          label="文章封面图"
          value={form.coverImage}
          onChange={(url) => setForm({ ...form, coverImage: url })}
        />

        <button
          type="submit"
          className="w-full rounded bg-brand-red py-2.5 text-xs font-semibold text-white hover:bg-brand-redDark"
        >
          {editingId ? '保存文章修改' : '立即发布文章'}
        </button>
      </form>

      <div className="lg:col-span-7 space-y-3">
        {articles.map((a) => (
          <div
            key={a.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-brand-ink/10 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center gap-3 min-w-0">
              <img src={a.coverImage} alt={a.title} className="h-14 w-16 rounded object-cover shrink-0" />
              <div className="min-w-0">
                <div className="font-semibold text-sm truncate">{a.title}</div>
                <div className="text-xs text-brand-muted">
                  {a.category} · {new Date(a.publishedAt).toLocaleDateString('zh-CN')} · /{a.slug}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => startEdit(a)}
                aria-label={`编辑文章 ${a.title}`}
                className="rounded border border-brand-ink/15 px-2.5 py-1 text-xs text-brand-ink hover:bg-brand-paper"
              >
                编辑
              </button>
              {confirmDeleteId === a.id ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleDelete(a.id)}
                    className="rounded bg-brand-red px-2 py-1 text-xs font-semibold text-white"
                  >
                    确认删除
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="rounded border border-brand-ink/15 px-2 py-1 text-xs text-brand-muted"
                  >
                    取消
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(a.id)}
                  className="text-brand-muted hover:text-brand-red p-1"
                  aria-label={`删除文章 ${a.title}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
