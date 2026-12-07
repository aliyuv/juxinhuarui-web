'use client';

/**
 * 俏八妹全国门店管理面板（StoresPanel）
 * 新增/编辑/删除门店后，前台首页与 /brand 专题页实时同步展示。
 */
import { useState, type FormEvent } from 'react';
import type { Store } from '@prisma/client';
import { MapPin, Pencil, Plus, Trash2, X } from 'lucide-react';
import { ImageUploadField } from './ImageUploadField';

interface StoresPanelProps {
  stores: Store[];
  onStoresChange: (stores: Store[]) => void;
  onNotify: (msg: string) => void;
}

const EMPTY_FORM = {
  name: '',
  city: '',
  address: '',
  badge: '新店开业',
  imageUrl: '/images/stores/lanzhou-west.webp',
  sortOrder: 0,
};

export function StoresPanel({ stores, onStoresChange, onNotify }: StoresPanelProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  function startEdit(s: Store) {
    setEditingId(s.id);
    setForm({
      name: s.name,
      city: s.city,
      address: s.address,
      badge: s.badge,
      imageUrl: s.imageUrl,
      sortOrder: s.sortOrder,
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const isEdit = editingId !== null;
    const res = await fetch(isEdit ? `/api/stores/${editingId}` : '/api/stores', {
      method: isEdit ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    if (!res.ok) {
      onNotify(`${isEdit ? '保存' : '新增'}门店失败：${json.error}`);
      return;
    }
    if (isEdit) {
      onStoresChange(stores.map((s) => (s.id === editingId ? json.data : s)));
      onNotify('门店信息已更新！');
    } else {
      onStoresChange([...stores, json.data]);
      onNotify('新门店已上线到官网！');
    }
    resetForm();
  }

  async function handleDelete(id: number) {
    const res = await fetch(`/api/stores/${id}`, { method: 'DELETE' });
    if (res.ok) {
      onStoresChange(stores.filter((s) => s.id !== id));
      if (editingId === id) resetForm();
      setConfirmDeleteId(null);
      onNotify('门店已删除');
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
            <span>{editingId ? '编辑俏八妹门店' : '新增俏八妹门店'}</span>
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
          placeholder="门店名称（如：成都高新交子旗舰店）"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            required
            placeholder="所在城市（如：四川 · 成都）"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
          />
          <input
            required
            placeholder="门店标签（如：旗舰店/人气门店/新店开业）"
            value={form.badge}
            onChange={(e) => setForm({ ...form, badge: e.target.value })}
            className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
          />
        </div>
        <input
          required
          placeholder="商圈或详细地址说明"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
        />

        <ImageUploadField
          label="门店实景图"
          value={form.imageUrl}
          onChange={(url) => setForm({ ...form, imageUrl: url })}
        />

        <button
          type="submit"
          className="w-full rounded bg-brand-red py-2.5 text-xs font-semibold text-white hover:bg-brand-redDark"
        >
          {editingId ? '保存门店修改' : '发布新门店'}
        </button>
      </form>

      <div className="lg:col-span-7 space-y-3">
        {stores.map((s) => (
          <div
            key={s.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-brand-ink/10 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center gap-3 min-w-0">
              <img src={s.imageUrl} alt={s.name} className="h-14 w-16 rounded object-cover shrink-0" />
              <div className="min-w-0">
                <div className="font-semibold text-sm flex items-center gap-2">
                  <span className="truncate">{s.name}</span>
                  <span className="rounded bg-brand-yellow/80 px-1.5 py-0.5 text-[10px] font-bold text-brand-ink shrink-0">
                    {s.badge}
                  </span>
                </div>
                <div className="text-xs text-brand-muted flex items-center gap-1 mt-0.5 truncate">
                  <MapPin className="h-3 w-3 text-brand-red shrink-0" />
                  <span>{s.city} · {s.address}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => startEdit(s)}
                aria-label={`编辑门店 ${s.name}`}
                className="rounded border border-brand-ink/15 px-2.5 py-1 text-xs text-brand-ink hover:bg-brand-paper"
              >
                编辑
              </button>
              {confirmDeleteId === s.id ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleDelete(s.id)}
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
                  onClick={() => setConfirmDeleteId(s.id)}
                  className="text-brand-muted hover:text-brand-red p-1"
                  aria-label={`删除门店 ${s.name}`}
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
