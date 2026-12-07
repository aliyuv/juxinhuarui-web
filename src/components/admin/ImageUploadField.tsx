'use client';

/**
 * 通用后台图片上传组件（ImageUploadField）
 * 支持点击本地选择图片上传至持久化卷（POST /api/upload），也允许手动填入图片路径，并实时预览。
 */
import { useRef, useState, type ChangeEvent } from 'react';
import { Loader2, Upload } from 'lucide-react';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
}

export function ImageUploadField({ label, value, onChange }: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr('');
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const json = await res.json();
      if (!res.ok) {
        setErr(json.error || '上传失败');
        return;
      }
      onChange(json.url);
    } catch {
      setErr('网络异常，上传失败');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-brand-ink">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/... 或点击右侧上传"
          className="flex-1 rounded border border-brand-ink/15 px-3 py-2 text-xs"
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex shrink-0 items-center gap-1 rounded border border-brand-red/40 bg-brand-red/5 px-3 py-2 text-xs font-semibold text-brand-red hover:bg-brand-red hover:text-white transition-colors disabled:opacity-50"
        >
          {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
          <span>{uploading ? '上传中' : '上传图片'}</span>
        </button>
      </div>
      {err && <p className="text-[11px] text-brand-red">{err}</p>}
      {value && (
        <div className="flex items-center gap-3 rounded border border-brand-ink/10 bg-brand-paper p-2">
          <img src={value} alt="图片预览" className="h-12 w-16 rounded object-cover" />
          <span className="text-[11px] text-brand-muted truncate">{value}</span>
        </div>
      )}
    </div>
  );
}
