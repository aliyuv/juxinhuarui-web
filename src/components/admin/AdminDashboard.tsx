'use client';

/**
 * 聚鑫华睿正式运营版管理后台（AdminDashboard）
 * 高度模块化拆分：
 * - 登录态鉴权与顶栏
 * - 运营数据概览卡 + 企业微信机器人实时状态与一键发测试消息
 * - 4 大独立管理面板：LeadsPanel / ProductsPanel / NewsPanel / StoresPanel
 */
import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import type { Lead, NewsArticle, Product, Store } from '@prisma/client';
import {
  ArrowLeft,
  BellRing,
  CheckCircle2,
  Inbox,
  LogOut,
  MapPin,
  Newspaper,
  Package,
  Send,
  Settings,
  ShieldCheck,
  UserCheck,
  XCircle,
} from 'lucide-react';
import type { AdminRole } from '@/repositories/admin-user.repository';
import type { NotificationSettings, SiteSettingsData } from '@/services/setting.service';
import { LeadsPanel } from './LeadsPanel';
import { ProductsPanel } from './ProductsPanel';
import { NewsPanel } from './NewsPanel';
import { StoresPanel } from './StoresPanel';
import { SettingsPanel } from './SettingsPanel';
import { NotificationsPanel } from './NotificationsPanel';
import { SecurityPanel, type AdminUserItem, type LoginLogItem } from './SecurityPanel';

type Tab = 'leads' | 'products' | 'news' | 'stores' | 'settings' | 'notifications' | 'security';

interface CurrentUser {
  userId: number;
  username: string;
  displayName: string;
  role: AdminRole;
}

interface WeComStatus {
  isVercel?: boolean;
  hasWebhook?: boolean;
  configured: boolean;
  authenticated: boolean;
  modeLabel?: string;
  subscribers: string[];
}

interface AuthDialogState {
  type: 'success' | 'error';
  title: string;
  message: string;
}

export function AdminDashboard({ initialUser = null }: { initialUser?: CurrentUser | null }) {
  const [authenticated, setAuthenticated] = useState(Boolean(initialUser));
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(initialUser);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [authDialog, setAuthDialog] = useState<AuthDialogState | null>(null);

  const [activeTab, setActiveTab] = useState<Tab>('leads');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [settings, setSettings] = useState<SiteSettingsData | null>(null);
  const [notifications, setNotifications] = useState<NotificationSettings>({
    webhookUrl: '',
    wecomBotId: '',
    wecomBotSecret: '',
    wecomTargetId: '',
  });
  const [wecomStatus, setWecomStatus] = useState<WeComStatus | null>(null);
  const [adminUsers, setAdminUsers] = useState<AdminUserItem[]>([]);
  const [loginLogs, setLoginLogs] = useState<LoginLogItem[]>([]);
  const [notice, setNotice] = useState('');

  async function refreshWeComStatus() {
    const wecomRes = await fetch('/api/admin/wecom-status');
    if (wecomRes.ok) setWecomStatus((await wecomRes.json()).data || null);
  }

  async function refreshSecurityData() {
    const [usersRes, logsRes] = await Promise.all([
      fetch('/api/admin/users'),
      fetch('/api/admin/login-logs'),
    ]);
    if (usersRes.ok) setAdminUsers((await usersRes.json()).data || []);
    if (logsRes.ok) setLoginLogs((await logsRes.json()).data || []);
  }

  async function loadAllData(role: AdminRole) {
    const baseCalls = [
      fetch('/api/leads'),
      fetch('/api/products'),
      fetch('/api/news'),
      fetch('/api/stores'),
    ];
    const [leadsRes, prodRes, newsRes, storeRes] = await Promise.all(baseCalls);
    if (leadsRes.ok) setLeads((await leadsRes.json()).data || []);
    if (prodRes.ok) setProducts((await prodRes.json()).data || []);
    if (newsRes.ok) setArticles((await newsRes.json()).data || []);
    if (storeRes.ok) setStores((await storeRes.json()).data || []);

    // 仅超级管理员加载高危配置、账号列表与登录审计日志
    if (role === 'SUPER_ADMIN') {
      const [wecomRes, settingsRes, notifRes, usersRes, logsRes] = await Promise.all([
        fetch('/api/admin/wecom-status'),
        fetch('/api/settings'),
        fetch('/api/admin/notifications'),
        fetch('/api/admin/users'),
        fetch('/api/admin/login-logs'),
      ]);
      if (wecomRes.ok) setWecomStatus((await wecomRes.json()).data || null);
      if (settingsRes.ok) setSettings((await settingsRes.json()).data || null);
      if (notifRes.ok) setNotifications((await notifRes.json()).data || null);
      if (usersRes.ok) setAdminUsers((await usersRes.json()).data || []);
      if (logsRes.ok) setLoginLogs((await logsRes.json()).data || []);
    }
  }

  // 已在服务端完成登录态校验，进入页面后直接静默拉取业务数据（零闪屏）
  useEffect(() => {
    if (initialUser) {
      void loadAllData(initialUser.role);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        const errMsg = json.error || '账号或密码错误，请重新输入';
        setLoginError(errMsg);
        setAuthDialog({
          type: 'error',
          title: '登录失败',
          message: errMsg,
        });
        return;
      }

      setAuthenticated(true);
      setCurrentUser(json.user);
      setActiveTab('leads');
      setPassword('');
      setAuthDialog({
        type: 'success',
        title: '登录成功',
        message: `欢迎回来，${json.user.displayName}（${json.user.role === 'SUPER_ADMIN' ? '超级管理员' : '编辑员'}）！`,
      });
      setTimeout(() => {
        setAuthDialog((prev) => (prev?.type === 'success' ? null : prev));
      }, 2200);
      await loadAllData(json.user.role);
    } catch {
      const errMsg = '网络异常，无法连接登录服务，请稍后重试';
      setLoginError(errMsg);
      setAuthDialog({
        type: 'error',
        title: '登录失败',
        message: errMsg,
      });
    }
  }

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuthenticated(false);
    setCurrentUser(null);
  }

  async function handleTestWeCom() {
    setNotice('正在发送企业微信测试消息...');
    const res = await fetch('/api/admin/wecom-status', { method: 'POST' });
    const json = await res.json();
    setNotice(json.message || (res.ok ? '测试消息发送成功' : '测试消息发送失败'));
  }

  const authModalElement = authDialog ? (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={authDialog.title}
    >
      <div className="w-full max-w-sm rounded-2xl border border-brand-ink/10 bg-white p-6 text-center shadow-elevated space-y-4">
        {authDialog.type === 'success' ? (
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        ) : (
          <XCircle className="mx-auto h-12 w-12 text-brand-red" />
        )}
        <div className="space-y-1.5">
          <h3 className="font-display text-xl font-bold text-brand-ink">{authDialog.title}</h3>
          <p className="text-sm text-brand-muted leading-relaxed">{authDialog.message}</p>
        </div>
        <button
          type="button"
          onClick={() => setAuthDialog(null)}
          className={`w-full rounded-lg py-2.5 text-sm font-semibold text-white transition-colors ${
            authDialog.type === 'success'
              ? 'bg-emerald-600 hover:bg-emerald-700'
              : 'bg-brand-red hover:bg-brand-redDark'
          }`}
        >
          {authDialog.type === 'success' ? '进入管理后台' : '我知道了'}
        </button>
      </div>
    </div>
  ) : null;

  if (!authenticated) {
    return (
      <>
        {authModalElement}
        <div className="min-h-screen flex items-center justify-center bg-ink-luxury px-4">
        <div className="w-full max-w-md rounded-2xl border border-brand-gold/30 bg-brand-paper p-8 shadow-elevated">
          <div className="text-center mb-6">
            <ShieldCheck className="mx-auto h-10 w-10 text-brand-red" />
            <h1 className="mt-2 font-display text-2xl font-bold text-brand-ink">
              聚鑫华睿官网管理后台
            </h1>
            <p className="mt-1 text-xs text-brand-muted">
              用于管理 B2B 试样线索、加盟预约、供应链产品、新闻动态与俏八妹门店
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
      </>
    );
  }

  const isSuperAdmin = currentUser?.role === 'SUPER_ADMIN';
  const pendingLeadCount = leads.filter((l) => l.status === 'NEW').length;

  return (
    <>
      {authModalElement}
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
          <div className="flex items-center gap-3">
            {currentUser && (
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs">
                <UserCheck className="h-3.5 w-3.5 text-brand-gold" />
                <span>{currentUser.displayName}</span>
                <span className="rounded bg-brand-red px-1.5 py-0.5 text-[10px] font-semibold">
                  {isSuperAdmin ? '超级管理员' : '编辑员'}
                </span>
              </span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded border border-white/20 px-3 py-1.5 text-xs hover:bg-white/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>退出登录</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        {/* 运营概览与企微实时状态栏 */}
        <div className={`grid grid-cols-2 gap-4 ${isSuperAdmin ? 'lg:grid-cols-5' : 'lg:grid-cols-4'}`}>
          <div className="rounded-xl border border-brand-ink/10 bg-white p-4 shadow-sm">
            <div className="text-xs text-brand-muted">待跟进新线索</div>
            <div className="mt-1 font-display text-2xl font-bold text-brand-red">{pendingLeadCount}</div>
          </div>
          <div className="rounded-xl border border-brand-ink/10 bg-white p-4 shadow-sm">
            <div className="text-xs text-brand-muted">累计客户线索</div>
            <div className="mt-1 font-display text-2xl font-bold text-brand-ink">{leads.length}</div>
          </div>
          <div className="rounded-xl border border-brand-ink/10 bg-white p-4 shadow-sm">
            <div className="text-xs text-brand-muted">在架供应链产品</div>
            <div className="mt-1 font-display text-2xl font-bold text-brand-ink">{products.length}</div>
          </div>
          <div className="rounded-xl border border-brand-ink/10 bg-white p-4 shadow-sm">
            <div className="text-xs text-brand-muted">俏八妹展示门店</div>
            <div className="mt-1 font-display text-2xl font-bold text-brand-ink">{stores.length}</div>
          </div>

          {/* 企业微信推送状态卡（仅超级管理员可见） */}
          {isSuperAdmin && (
            <div className="col-span-2 lg:col-span-1 rounded-xl border border-brand-gold/40 bg-brand-ink p-4 text-white shadow-sm flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 text-brand-gold font-medium">
                  <BellRing className="h-3.5 w-3.5" />
                  企微推送
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    wecomStatus?.authenticated
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  {wecomStatus?.modeLabel || (wecomStatus?.authenticated ? '已就绪' : '未配置')}
                </span>
              </div>
              <div className="text-[11px] text-white/70 truncate">
                {wecomStatus?.hasWebhook
                  ? '群机器人 Webhook 已启用'
                  : `接收人：${wecomStatus?.subscribers?.length ? wecomStatus.subscribers.join(', ') : '未绑定'}`}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('notifications')}
                  className="rounded border border-white/25 py-1 text-[11px] font-medium text-white hover:bg-white/10"
                >
                  去配置
                </button>
                <button
                  type="button"
                  onClick={handleTestWeCom}
                  className="inline-flex items-center justify-center gap-1 rounded bg-brand-red/90 py-1 text-[11px] font-semibold text-white hover:bg-brand-red"
                >
                  <Send className="h-3 w-3" />
                  <span>发测试</span>
                </button>
              </div>
            </div>
          )}
        </div>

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
          <button
            type="button"
            onClick={() => setActiveTab('stores')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold ${
              activeTab === 'stores' ? 'bg-brand-red text-white' : 'bg-white text-brand-ink border border-brand-ink/10'
            }`}
          >
            <MapPin className="h-4 w-4" />
            <span>俏八妹门店 ({stores.length})</span>
          </button>
          {isSuperAdmin && (
            <>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold ${
                  activeTab === 'settings' ? 'bg-brand-red text-white' : 'bg-white text-brand-ink border border-brand-ink/10'
                }`}
              >
                <Settings className="h-4 w-4" />
                <span>站点设置 & FAQ</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('notifications')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold ${
                  activeTab === 'notifications' ? 'bg-brand-red text-white' : 'bg-white text-brand-ink border border-brand-ink/10'
                }`}
              >
                <BellRing className="h-4 w-4" />
                <span>企微通知配置</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setActiveTab('security')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold ${
              activeTab === 'security' ? 'bg-brand-red text-white' : 'bg-white text-brand-ink border border-brand-ink/10'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{isSuperAdmin ? '安全与登录日志' : '账号安全'}</span>
          </button>
        </div>

        {notice && (
          <div
            role="status"
            className="rounded-lg border border-brand-gold/40 bg-amber-50 px-4 py-2.5 text-xs font-medium text-brand-ink"
          >
            {notice}
          </div>
        )}

        {activeTab === 'leads' && (
          <LeadsPanel
            leads={leads}
            canDelete={isSuperAdmin}
            onLeadsChange={setLeads}
            onNotify={setNotice}
          />
        )}
        {activeTab === 'products' && (
          <ProductsPanel products={products} onProductsChange={setProducts} onNotify={setNotice} />
        )}
        {activeTab === 'news' && (
          <NewsPanel articles={articles} onArticlesChange={setArticles} onNotify={setNotice} />
        )}
        {activeTab === 'stores' && (
          <StoresPanel stores={stores} onStoresChange={setStores} onNotify={setNotice} />
        )}
        {isSuperAdmin && activeTab === 'settings' && (
          settings ? (
            <SettingsPanel settings={settings} onSettingsChange={setSettings} onNotify={setNotice} />
          ) : (
            <div className="rounded-xl border border-brand-ink/10 bg-white p-8 text-center text-sm text-brand-muted">
              正在加载站点设置...
            </div>
          )
        )}
        {isSuperAdmin && activeTab === 'notifications' && (
          <NotificationsPanel
            initialConfig={notifications}
            isVercel={wecomStatus?.isVercel}
            onSaved={(next) => {
              setNotifications(next);
              void refreshWeComStatus();
            }}
            onTestPush={handleTestWeCom}
            onNotify={setNotice}
          />
        )}
        {activeTab === 'security' && currentUser && (
          <SecurityPanel
            currentUserId={currentUser.userId}
            currentRole={currentUser.role}
            users={adminUsers}
            logs={loginLogs}
            onRefreshSecurityData={refreshSecurityData}
            onNotify={setNotice}
          />
        )}
      </div>
    </div>
    </>
  );
}
