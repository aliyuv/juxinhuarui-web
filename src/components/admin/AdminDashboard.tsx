'use client';

/**
 * 聚鑫华睿轻量内容与线索管理后台（AdminDashboard）
 * 功能模块清晰拆分：
 * 1. 管理员登录鉴权（HttpOnly Cookie）
 * 2. 客户留资线索管理（按类型/状态筛选、一键标记已联系/归档、删除）
 * 3. B2B 供应链产品管理（查看列表、快速新增、删除）
 * 4. 新闻动态发布管理（查看列表、快速发布、删除）
 */
import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import type { Lead, NewsArticle, Product } from '@prisma/client';
import {
  ArrowLeft,
  Download,
  Inbox,
  LogOut,
  Newspaper,
  Package,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';

type Tab = 'leads' | 'products' | 'news';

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

export function AdminDashboard() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState<Tab>('leads');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [notice, setNotice] = useState('');
  // 删除二次确认状态（如 "lead:5" / "product:2" / "news:1"），防止误点直接删库
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  // 新增产品表单状态
  const [newProduct, setNewProduct] = useState({
    slug: '',
    name: '',
    category: '牛油底料',
    subtitle: '',
    description: '',
    specs: '500g/袋 · 支持定制',
    moq: '免费寄样 · 支持 OEM/ODM 贴牌',
    flavorProfile: '麻辣醇厚 · 标准化出品',
    imageUrl: '/images/products/master-2-base.webp',
    featured: false,
  });

  // 新增新闻表单状态
  const [newArticle, setNewArticle] = useState({
    slug: '',
    title: '',
    category: '品牌动态',
    summary: '',
    content: '',
    coverImage: '/images/news/news-1.webp',
  });

  async function loadAllData() {
    const [leadsRes, prodRes, newsRes] = await Promise.all([
      fetch('/api/leads'),
      fetch('/api/products'),
      fetch('/api/news'),
    ]);
    if (leadsRes.ok) setLeads((await leadsRes.json()).data || []);
    if (prodRes.ok) setProducts((await prodRes.json()).data || []);
    if (newsRes.ok) setArticles((await newsRes.json()).data || []);
  }

  useEffect(() => {
    fetch('/api/admin/session')
      .then((res) => {
        if (res.ok) {
          setAuthenticated(true);
          void loadAllData();
        }
      })
      .finally(() => setAuthChecked(true));
  }, []);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setLoginError('');
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const json = await res.json();
    if (!res.ok) {
      setLoginError(json.error || '登录失败');
      return;
    }
    setAuthenticated(true);
    setPassword('');
    await loadAllData();
  }

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuthenticated(false);
  }

  async function handleUpdateLeadStatus(id: number, status: 'NEW' | 'CONTACTED' | 'CLOSED') {
    const res = await fetch(`/api/leads/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
      setNotice('线索状态已更新');
    }
  }

  async function handleDeleteLead(id: number) {
    const res = await fetch(`/api/leads/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setLeads((prev) => prev.filter((l) => l.id !== id));
      setConfirmDeleteKey(null);
      setNotice('线索已删除');
    }
  }

  /** 一键导出客户线索为 Excel 兼容的 UTF-8 BOM CSV 文件 */
  function handleExportLeadsCsv() {
    if (leads.length === 0) {
      setNotice('当前暂无线索可导出');
      return;
    }
    const headers = ['ID', '类型', '姓名', '电话', '公司/品牌', '省', '市', '区县', '意向产品', '需求备注', '状态', '提交时间'];
    const escapeCell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = leads.map((l) => [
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
      new Date(l.createdAt).toLocaleString('zh-CN'),
    ]);
    const csv = '\uFEFF' + [headers, ...rows].map((r) => r.map(escapeCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `juxinhuarui-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice(`已导出 ${leads.length} 条线索到 CSV 文件`);
  }

  async function handleCreateProduct(e: FormEvent) {
    e.preventDefault();
    setNotice('');
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProduct),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice(`新增失败：${json.error}`);
      return;
    }
    setProducts((prev) => [...prev, json.data]);
    setNewProduct({
      ...newProduct,
      slug: '',
      name: '',
      subtitle: '',
      description: '',
    });
    setNotice('新产品已成功发布到官网！');
  }

  async function handleDeleteProduct(id: number) {
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setConfirmDeleteKey(null);
      setNotice('产品已删除');
    }
  }

  async function handleCreateArticle(e: FormEvent) {
    e.preventDefault();
    setNotice('');
    const res = await fetch('/api/news', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newArticle),
    });
    const json = await res.json();
    if (!res.ok) {
      setNotice(`发布失败：${json.error}`);
      return;
    }
    setArticles((prev) => [json.data, ...prev]);
    setNewArticle({
      ...newArticle,
      slug: '',
      title: '',
      summary: '',
      content: '',
    });
    setNotice('新文章已成功发布！');
  }

  async function handleDeleteArticle(id: number) {
    const res = await fetch(`/api/news/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setArticles((prev) => prev.filter((a) => a.id !== id));
      setConfirmDeleteKey(null);
      setNotice('文章已删除');
    }
  }

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-ink text-white text-sm">
        正在检查登录状态...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink-luxury px-4">
        <div className="w-full max-w-md rounded-2xl border border-brand-gold/30 bg-brand-paper p-8 shadow-elevated">
          <div className="text-center mb-6">
            <ShieldCheck className="mx-auto h-10 w-10 text-brand-red" />
            <h1 className="mt-2 font-display text-2xl font-bold text-brand-ink">
              聚鑫华睿官网管理后台
            </h1>
            <p className="mt-1 text-xs text-brand-muted">
              用于管理 B2B 试样线索、加盟预约、供应链产品与新闻动态
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-brand-ink mb-1">管理员账号</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded border border-brand-ink/15 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-brand-ink mb-1">管理员密码</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="请输入后台密码"
                className="w-full rounded border border-brand-ink/15 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            {loginError && (
              <p role="alert" className="text-xs font-medium text-brand-red">
                {loginError}
              </p>
            )}
            <button
              type="submit"
              className="w-full rounded bg-brand-red py-2.5 text-sm font-semibold text-white hover:bg-brand-redDark"
            >
              安全登录后台
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link href="/" className="text-xs text-brand-muted hover:text-brand-red">
              ← 返回聚鑫华睿官网首页
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-paper">
      {/* 后台顶部栏 */}
      <header className="bg-brand-ink text-white border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link href="/" className="inline-flex items-center gap-1 text-xs text-brand-gold hover:text-white">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>返回官网</span>
            </Link>
            <h1 className="font-display text-lg font-bold">聚鑫华睿 · 内容与线索管理后台</h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded border border-white/20 px-3 py-1.5 text-xs hover:bg-white/10"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>退出登录</span>
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        {/* 模块切换 Tab */}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setActiveTab('leads')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold ${
              activeTab === 'leads' ? 'bg-brand-red text-white' : 'bg-white text-brand-ink border border-brand-ink/10'
            }`}
          >
            <Inbox className="h-4 w-4" />
            <span>客户留资线索 ({leads.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold ${
              activeTab === 'products' ? 'bg-brand-red text-white' : 'bg-white text-brand-ink border border-brand-ink/10'
            }`}
          >
            <Package className="h-4 w-4" />
            <span>供应链产品 ({products.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('news')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold ${
              activeTab === 'news' ? 'bg-brand-red text-white' : 'bg-white text-brand-ink border border-brand-ink/10'
            }`}
          >
            <Newspaper className="h-4 w-4" />
            <span>新闻动态 ({articles.length})</span>
          </button>
        </div>

        {notice && (
          <div role="status" className="rounded-lg border border-brand-gold/40 bg-amber-50 px-4 py-2.5 text-xs font-medium text-brand-ink">
            {notice}
          </div>
        )}

        {/* Tab 1: 留资线索 */}
        {activeTab === 'leads' && (
          <div className="space-y-3">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleExportLeadsCsv}
                className="inline-flex items-center gap-1.5 rounded-lg border border-brand-ink/15 bg-white px-3.5 py-2 text-xs font-semibold text-brand-ink hover:bg-brand-cream transition-colors"
              >
                <Download className="h-3.5 w-3.5 text-brand-red" />
                <span>导出线索 CSV（Excel 可直接打开）</span>
              </button>
            </div>
            <div className="overflow-x-auto rounded-xl border border-brand-ink/10 bg-white shadow-card">
              <table className="min-w-full divide-y divide-brand-ink/10 text-sm">
                <thead className="bg-brand-cream text-left text-xs font-semibold text-brand-ink">
                  <tr>
                    <th className="px-4 py-3">类型</th>
                    <th className="px-4 py-3">姓名 / 电话</th>
                    <th className="px-4 py-3">公司 / 意向区域</th>
                    <th className="px-4 py-3">意向与需求</th>
                    <th className="px-4 py-3">状态</th>
                    <th className="px-4 py-3">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-ink/10">
                  {leads.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-brand-muted">
                        暂无客户留资记录
                      </td>
                    </tr>
                  ) : (
                    leads.map((lead) => {
                      const delKey = `lead:${lead.id}`;
                      return (
                        <tr key={lead.id} className="hover:bg-brand-paper/50">
                          <td className="px-4 py-3">
                            <span className="rounded bg-brand-red/10 px-2 py-0.5 text-xs font-semibold text-brand-red">
                              {LEAD_TYPE_LABEL[lead.type] || lead.type}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold">{lead.name}</div>
                            <div className="text-xs text-brand-muted">{lead.phone}</div>
                          </td>
                          <td className="px-4 py-3 text-xs text-brand-muted">
                            <div>{lead.company || '-'}</div>
                            <div>
                              {[lead.province, lead.city, lead.district].filter(Boolean).join('/') || '-'}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs max-w-xs">
                            <div className="font-medium text-brand-ink">{lead.productInterest || '-'}</div>
                            <div className="text-brand-muted line-clamp-2">{lead.message || '-'}</div>
                          </td>
                          <td className="px-4 py-3">
                            <select
                              aria-label={`更新线索 ${lead.name} 状态`}
                              value={lead.status}
                              onChange={(e) =>
                                handleUpdateLeadStatus(
                                  lead.id,
                                  e.target.value as 'NEW' | 'CONTACTED' | 'CLOSED'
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
                          <td className="px-4 py-3">
                            {confirmDeleteKey === delKey ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteLead(lead.id)}
                                  aria-label={`确认删除线索 ${lead.name}`}
                                  className="rounded bg-brand-red px-2 py-1 text-xs font-semibold text-white hover:bg-brand-redDark"
                                >
                                  确认
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteKey(null)}
                                  className="rounded border border-brand-ink/15 px-2 py-1 text-xs text-brand-muted hover:bg-brand-paper"
                                >
                                  取消
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteKey(delKey)}
                                aria-label={`删除线索 ${lead.name}`}
                                className="text-brand-muted hover:text-brand-red"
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
        )}

        {/* Tab 2: 产品管理 */}
        {activeTab === 'products' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCreateProduct}
              className="lg:col-span-5 rounded-xl border border-brand-ink/10 bg-white p-6 shadow-card space-y-3"
            >
              <h2 className="font-display text-lg font-bold flex items-center gap-1.5">
                <Plus className="h-4 w-4 text-brand-red" />
                <span>新增供应链产品</span>
              </h2>
              <input
                required
                placeholder="URL 标识（小写英文+连字符，如 hotpot-oil-3）"
                value={newProduct.slug}
                onChange={(e) => setNewProduct({ ...newProduct, slug: e.target.value })}
                className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="产品名称（如：聚鑫华睿 | 醇香老火锅底料）"
                value={newProduct.name}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="分类（牛油底料 / 清油底料 / 专用红油 / 调味粉 / 特色锅底）"
                value={newProduct.category}
                onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="一句话核心卖点"
                value={newProduct.subtitle}
                onChange={(e) => setNewProduct({ ...newProduct, subtitle: e.target.value })}
                className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
              />
              <textarea
                required
                rows={3}
                placeholder="产品详细介绍"
                value={newProduct.description}
                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="w-full rounded bg-brand-red py-2 text-xs font-semibold text-white hover:bg-brand-redDark"
              >
                发布产品到官网
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-brand-ink/10 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <img src={p.imageUrl} alt={p.name} className="h-12 w-12 rounded object-cover" />
                    <div>
                      <div className="font-semibold text-sm">{p.name}</div>
                      <div className="text-xs text-brand-muted">{p.category} · /{p.slug}</div>
                    </div>
                  </div>
                  {confirmDeleteKey === `product:${p.id}` ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id)}
                        className="rounded bg-brand-red px-2 py-1 text-xs font-semibold text-white"
                      >
                        确认删除
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(null)}
                        className="rounded border border-brand-ink/15 px-2 py-1 text-xs text-brand-muted"
                      >
                        取消
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteKey(`product:${p.id}`)}
                      className="text-brand-muted hover:text-brand-red p-1"
                      aria-label={`删除产品 ${p.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: 新闻管理 */}
        {activeTab === 'news' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCreateArticle}
              className="lg:col-span-5 rounded-xl border border-brand-ink/10 bg-white p-6 shadow-card space-y-3"
            >
              <h2 className="font-display text-lg font-bold flex items-center gap-1.5">
                <Plus className="h-4 w-4 text-brand-red" />
                <span>发布品牌新闻 / 行业洞察</span>
              </h2>
              <input
                required
                placeholder="URL 标识（如 news-2026-spring）"
                value={newArticle.slug}
                onChange={(e) => setNewArticle({ ...newArticle, slug: e.target.value })}
                className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="文章标题"
                value={newArticle.title}
                onChange={(e) => setNewArticle({ ...newArticle, title: e.target.value })}
                className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="分类（供应链技术 / 品牌动态 / 行业洞察）"
                value={newArticle.category}
                onChange={(e) => setNewArticle({ ...newArticle, category: e.target.value })}
                className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
              />
              <input
                required
                placeholder="文章摘要"
                value={newArticle.summary}
                onChange={(e) => setNewArticle({ ...newArticle, summary: e.target.value })}
                className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
              />
              <textarea
                required
                rows={4}
                placeholder="正文内容（支持换行分段）"
                value={newArticle.content}
                onChange={(e) => setNewArticle({ ...newArticle, content: e.target.value })}
                className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="w-full rounded bg-brand-red py-2 text-xs font-semibold text-white hover:bg-brand-redDark"
              >
                立即发布文章
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {articles.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded-xl border border-brand-ink/10 bg-white p-4 shadow-sm"
                >
                  <div>
                    <div className="font-semibold text-sm">{a.title}</div>
                    <div className="text-xs text-brand-muted">
                      {a.category} · {new Date(a.publishedAt).toLocaleDateString('zh-CN')}
                    </div>
                  </div>
                  {confirmDeleteKey === `news:${a.id}` ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDeleteArticle(a.id)}
                        className="rounded bg-brand-red px-2 py-1 text-xs font-semibold text-white"
                      >
                        确认删除
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(null)}
                        className="rounded border border-brand-ink/15 px-2 py-1 text-xs text-brand-muted"
                      >
                        取消
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteKey(`news:${a.id}`)}
                      className="text-brand-muted hover:text-brand-red p-1"
                      aria-label={`删除文章 ${a.title}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
