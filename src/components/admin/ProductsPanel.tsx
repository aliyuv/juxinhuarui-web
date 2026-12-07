'use client';

/**
 * B2B 供应链产品管理面板（ProductsPanel）
 * 支持完整新增、编辑修改、首页推荐开关（featured）、本地图片上传与删除二次确认。
 */
import { useState, type FormEvent } from 'react';
import type { Product } from '@prisma/client';
import { Pencil, Plus, Star, Trash2, X } from 'lucide-react';
import { ImageUploadField } from './ImageUploadField';

interface ProductsPanelProps {
  products: Product[];
  onProductsChange: (products: Product[]) => void;
  onNotify: (msg: string) => void;
}

const EMPTY_FORM = {
  slug: '',
  name: '',
  category: '牛油底料',
  subtitle: '',
  description: '',
  specs: '500g/袋 · 支持餐饮连锁定制',
  moq: '免费申请试样 · 支持 OEM/ODM 贴牌定制',
  flavorProfile: '麻辣醇厚 · 标准化出品',
  imageUrl: '/images/products/master-2-base.webp',
  featured: false,
  sortOrder: 0,
};

export function ProductsPanel({ products, onProductsChange, onNotify }: ProductsPanelProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  function startEdit(p: Product) {
    setEditingId(p.id);
    setForm({
      slug: p.slug,
      name: p.name,
      category: p.category,
      subtitle: p.subtitle,
      description: p.description,
      specs: p.specs,
      moq: p.moq,
      flavorProfile: p.flavorProfile,
      imageUrl: p.imageUrl,
      featured: p.featured,
      sortOrder: p.sortOrder,
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const isEdit = editingId !== null;
    const url = isEdit ? `/api/products/${editingId}` : '/api/products';
    const res = await fetch(url, {
      method: isEdit ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    if (!res.ok) {
      onNotify(`${isEdit ? '保存' : '新增'}失败：${json.error}`);
      return;
    }
    if (isEdit) {
      onProductsChange(products.map((p) => (p.id === editingId ? json.data : p)));
      onNotify('产品信息已更新！');
    } else {
      onProductsChange([...products, json.data]);
      onNotify('新产品已成功发布到官网！');
    }
    resetForm();
  }

  async function handleDelete(id: number) {
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      onProductsChange(products.filter((p) => p.id !== id));
      if (editingId === id) resetForm();
      setConfirmDeleteId(null);
      onNotify('产品已删除');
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
            <span>{editingId ? '编辑供应链产品' : '新增供应链产品'}</span>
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
          placeholder="URL 标识（小写英文+连字符，如 hotpot-oil-3）"
          value={form.slug}
          onChange={(e) => setForm({ ...form, slug: e.target.value })}
          className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
        />
        <input
          required
          placeholder="产品名称（如：聚鑫华睿 | 醇香老火锅底料）"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            required
            placeholder="分类（牛油底料/清油底料/专用红油/调味粉/特色锅底）"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
          />
          <input
            required
            placeholder="风味标签（如：麻辣醇厚）"
            value={form.flavorProfile}
            onChange={(e) => setForm({ ...form, flavorProfile: e.target.value })}
            className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
          />
        </div>
        <input
          required
          placeholder="一句话核心卖点"
          value={form.subtitle}
          onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
          className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
        />
        <input
          required
          placeholder="规格说明（如：500g/袋 · 2.5kg/袋）"
          value={form.specs}
          onChange={(e) => setForm({ ...form, specs: e.target.value })}
          className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
        />
        <input
          required
          placeholder="起订/贴牌政策（如：免费寄样 · OEM定制）"
          value={form.moq}
          onChange={(e) => setForm({ ...form, moq: e.target.value })}
          className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
        />
        <textarea
          required
          rows={3}
          placeholder="产品详细介绍"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
        />

        <ImageUploadField
          label="产品实拍图"
          value={form.imageUrl}
          onChange={(url) => setForm({ ...form, imageUrl: url })}
        />

        <label className="flex items-center gap-2 text-xs text-brand-ink cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            className="rounded border-brand-ink/20 text-brand-red"
          />
          <span>在官网首页「源头工厂核心产品矩阵」中推荐展示</span>
        </label>

        <button
          type="submit"
          className="w-full rounded bg-brand-red py-2.5 text-xs font-semibold text-white hover:bg-brand-redDark"
        >
          {editingId ? '保存产品修改' : '发布产品到官网'}
        </button>
      </form>

      <div className="lg:col-span-7 space-y-3">
        {products.map((p) => (
          <div
            key={p.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-brand-ink/10 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center gap-3 min-w-0">
              <img src={p.imageUrl} alt={p.name} className="h-14 w-14 rounded object-cover shrink-0" />
              <div className="min-w-0">
                <div className="font-semibold text-sm flex items-center gap-1.5">
                  <span className="truncate">{p.name}</span>
                  {p.featured && (
                    <span className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 shrink-0">
                      <Star className="h-2.5 w-2.5 fill-current" />
                      首页推荐
                    </span>
                  )}
                </div>
                <div className="text-xs text-brand-muted truncate">
                  {p.category} · /{p.slug} · {p.specs}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => startEdit(p)}
                aria-label={`编辑产品 ${p.name}`}
                className="rounded border border-brand-ink/15 px-2.5 py-1 text-xs text-brand-ink hover:bg-brand-paper"
              >
                编辑
              </button>
              {confirmDeleteId === p.id ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id)}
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
                  onClick={() => setConfirmDeleteId(p.id)}
                  className="text-brand-muted hover:text-brand-red p-1"
                  aria-label={`删除产品 ${p.name}`}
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
