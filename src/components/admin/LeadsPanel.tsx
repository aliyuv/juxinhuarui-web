'use client';

/**
 * 客户留资线索 CRM 面板（LeadsPanel）
 * 功能：按类型/状态筛选、关键词实时搜索、状态流转、销售内部跟进备注保存、二次确认删除、导出 Excel CSV。
 */
import { useMemo, useState } from 'react';
import type { Lead } from '@prisma/client';
import { Download, Save, Search, Trash2 } from 'lucide-react';

const LEAD_TYPE_LABEL: Record<string, string> = {
  OEM_SAMPLE: 'B2B试样/OEM',
  FRANCHISE: '俏八妹加盟',
  CONTACT: '综合咨询',
};

const LEAD_STATUS_LABEL: Record<string, string> = {
  NEW: '待跟进',
  CONTACTED: '已联系',
  CLOSED: '已归档',
};

interface LeadsPanelProps {
  leads: Lead[];
  canDelete?: boolean;
  onLeadsChange: (leads: Lead[]) => void;
  onNotify: (msg: string) => void;
}

export function LeadsPanel({ leads, canDelete = true, onLeadsChange, onNotify }: LeadsPanelProps) {
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [keyword, setKeyword] = useState('');
  const [noteDrafts, setNoteDrafts] = useState<Record<number, string>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const filteredLeads = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return leads.filter((lead) => {
      if (typeFilter !== 'ALL' && lead.type !== typeFilter) return false;
      if (statusFilter !== 'ALL' && lead.status !== statusFilter) return false;
      if (kw) {
        const haystack = [
          lead.name,
          lead.phone,
          lead.company,
          lead.productInterest,
          lead.message,
          lead.followUpNote,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(kw)) return false;
      }
      return true;
    });
  }, [leads, typeFilter, statusFilter, keyword]);

  async function handleUpdateLead(
    id: number,
    patch: { status?: 'NEW' | 'CONTACTED' | 'CLOSED'; followUpNote?: string },
    successText: string
  ) {
    const res = await fetch(`/api/leads/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const json = await res.json();
      onLeadsChange(leads.map((l) => (l.id === id ? json.data : l)));
      onNotify(successText);
    }
  }

  async function handleDeleteLead(id: number) {
    const res = await fetch(`/api/leads/${id}`, { method: 'DELETE' });
    if (res.ok) {
      onLeadsChange(leads.filter((l) => l.id !== id));
      setConfirmDeleteId(null);
      onNotify('线索已删除');
    }
  }

  function handleExportCsv() {
    if (filteredLeads.length === 0) {
      onNotify('当前筛选条件下暂无线索可导出');
      return;
    }
    const headers = [
      'ID', '类型', '姓名', '电话', '公司/品牌', '省', '市', '区县',
      '意向产品', '需求备注', '状态', '销售跟进备注', '提交时间',
    ];
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = filteredLeads.map((l) => [
      l.id,
      LEAD_TYPE_LABEL[l.type] || l.type,
      l.name,
      l.phone,
      l.company || '',
      l.province || '',
      l.city || '',
      l.district || '',
      l.productInterest || '',
      l.message || '',
      LEAD_STATUS_LABEL[l.status] || l.status,
      l.followUpNote || '',
      new Date(l.createdAt).toLocaleString('zh-CN'),
    ]);
    const csv = '\uFEFF' + [headers, ...rows].map((r) => r.map(esc).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `juxinhuarui-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`已导出 ${filteredLeads.length} 条线索到 CSV 文件`);
  }

  return (
    <div className="space-y-4">
      {/* 筛选与搜索工具条 */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-ink/10 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-brand-muted" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索姓名、手机号、公司、备注..."
              className="w-56 rounded-lg border border-brand-ink/15 bg-brand-paper/50 pl-8 pr-3 py-1.5 text-xs focus:border-brand-red focus:outline-none"
            />
          </div>

          <select
            aria-label="按咨询类型筛选"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-lg border border-brand-ink/15 bg-white px-3 py-1.5 text-xs"
          >
            <option value="ALL">全部类型</option>
            <option value="OEM_SAMPLE">B2B试样/OEM</option>
            <option value="FRANCHISE">俏八妹加盟</option>
            <option value="CONTACT">综合咨询</option>
          </select>

          <select
            aria-label="按跟进状态筛选"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-brand-ink/15 bg-white px-3 py-1.5 text-xs"
          >
            <option value="ALL">全部状态</option>
            <option value="NEW">待跟进</option>
            <option value="CONTACTED">已联系</option>
            <option value="CLOSED">已归档</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 rounded-lg border border-brand-ink/15 bg-brand-paper px-3.5 py-1.5 text-xs font-semibold text-brand-ink hover:bg-brand-cream transition-colors"
        >
          <Download className="h-3.5 w-3.5 text-brand-red" />
          <span>导出当前结果 CSV（{filteredLeads.length}）</span>
        </button>
      </div>

      {/* 线索表格 */}
      <div className="overflow-x-auto rounded-xl border border-brand-ink/10 bg-white shadow-card">
        <table className="min-w-full divide-y divide-brand-ink/10 text-sm">
          <thead className="bg-brand-cream text-left text-xs font-semibold text-brand-ink">
            <tr>
              <th className="px-4 py-3">类型 / 时间</th>
              <th className="px-4 py-3">客户信息</th>
              <th className="px-4 py-3">意向与需求</th>
              <th className="px-4 py-3">销售跟进备注</th>
              <th className="px-4 py-3">状态</th>
              <th className="px-4 py-3">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-ink/10">
            {filteredLeads.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-brand-muted">
                  暂无符合条件的客户线索
                </td>
              </tr>
            ) : (
              filteredLeads.map((lead) => {
                const draftNote = noteDrafts[lead.id] ?? lead.followUpNote ?? '';
                const noteChanged = draftNote !== (lead.followUpNote ?? '');
                return (
                  <tr key={lead.id} className="hover:bg-brand-paper/50 align-top">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="rounded bg-brand-red/10 px-2 py-0.5 text-xs font-semibold text-brand-red">
                        {LEAD_TYPE_LABEL[lead.type] || lead.type}
                      </span>
                      <div className="mt-1 text-[11px] text-brand-muted">
                        {new Date(lead.createdAt).toLocaleString('zh-CN')}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-brand-ink">{lead.name}</div>
                      <div className="text-xs font-mono text-brand-red">{lead.phone}</div>
                      <div className="text-[11px] text-brand-muted">
                        {lead.company || [lead.province, lead.city, lead.district].filter(Boolean).join('/') || '-'}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs max-w-[220px]">
                      <div className="font-medium text-brand-ink">{lead.productInterest || '-'}</div>
                      <div className="text-brand-muted line-clamp-3 mt-0.5">{lead.message || '-'}</div>
                    </td>
                    <td className="px-4 py-3 min-w-[220px]">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={draftNote}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({ ...prev, [lead.id]: e.target.value }))
                          }
                          placeholder="如：已寄样品，周五回访"
                          className="w-full rounded border border-brand-ink/15 px-2.5 py-1 text-xs focus:border-brand-red focus:outline-none"
                        />
                        {noteChanged && (
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateLead(lead.id, { followUpNote: draftNote }, '跟进备注已保存')
                            }
                            aria-label={`保存线索 ${lead.name} 备注`}
                            className="shrink-0 rounded bg-brand-ink p-1.5 text-white hover:bg-brand-red"
                          >
                            <Save className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`更新线索 ${lead.name} 状态`}
                        value={lead.status}
                        onChange={(e) =>
                          handleUpdateLead(
                            lead.id,
                            { status: e.target.value as 'NEW' | 'CONTACTED' | 'CLOSED' },
                            '线索状态已更新'
                          )
                        }
                        className="rounded border border-brand-ink/15 bg-white px-2 py-1 text-xs"
                      >
                        {Object.entries(LEAD_STATUS_LABEL).map(([val, label]) => (
                          <option key={val} value={val}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {!canDelete ? (
                        <span className="text-[11px] text-brand-muted">仅超管可删</span>
                      ) : confirmDeleteId === lead.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDeleteLead(lead.id)}
                            aria-label={`确认删除线索 ${lead.name}`}
                            className="rounded bg-brand-red px-2 py-1 text-xs font-semibold text-white"
                          >
                            确认
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded border border-brand-ink/15 px-2 py-1 text-xs text-brand-muted"
                          >
                            取消
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(lead.id)}
                          aria-label={`删除线索 ${lead.name}`}
                          className="text-brand-muted hover:text-brand-red p-1"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
