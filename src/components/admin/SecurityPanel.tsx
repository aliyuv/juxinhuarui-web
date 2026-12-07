'use client';

/**
 * 账号安全、角色管理与登录审计日志面板（SecurityPanel）
 * - 所有角色（超级管理员 & 编辑员）：可修改自己的强密码（修改后其他旧设备会话立即失效）
 * - 仅超级管理员（SUPER_ADMIN）：可管理编辑员/管理员账号（新增/禁用/解锁/重置密码）并查看完整登录审计日志
 */
import { useState, type FormEvent } from 'react';
import { CheckCircle2, KeyRound, Lock, ShieldAlert, Trash2, Unlock, UserPlus, XCircle } from 'lucide-react';
import type { AdminRole } from '@/repositories/admin-user.repository';

export interface AdminUserItem {
  id: number;
  username: string;
  displayName: string;
  role: string;
  isActive: boolean;
  failedAttempts: number;
  lockedUntil: string | null;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface LoginLogItem {
  id: number;
  username: string;
  role: string | null;
  success: boolean;
  reason: string | null;
  ip: string;
  userAgent: string | null;
  createdAt: string;
}

interface SecurityPanelProps {
  currentUserId: number;
  currentRole: AdminRole;
  users: AdminUserItem[];
  logs: LoginLogItem[];
  onRefreshSecurityData: () => Promise<void>;
  onNotify: (msg: string) => void;
}

const ROLE_LABEL: Record<string, string> = {
  SUPER_ADMIN: '超级管理员',
  EDITOR: '编辑员',
};

export function SecurityPanel({
  currentUserId,
  currentRole,
  users,
  logs,
  onRefreshSecurityData,
  onNotify,
}: SecurityPanelProps) {
  const isSuperAdmin = currentRole === 'SUPER_ADMIN';

  // 修改本人密码表单
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  // 超级管理员创建新账号表单
  const [newUser, setNewUser] = useState({
    username: '',
    displayName: '',
    role: 'EDITOR' as AdminRole,
    password: '',
  });
  const [resetPassMap, setResetPassMap] = useState<Record<number, string>>({});

  async function handleChangeOwnPassword(e: FormEvent) {
    e.preventDefault();
    setChangingPass(true);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify(`改密失败：${json.error}`);
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      onNotify(json.message || '密码修改成功！');
    } finally {
      setChangingPass(false);
    }
  }

  async function handleCreateUser(e: FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUser),
    });
    const json = await res.json();
    if (!res.ok) {
      onNotify(`创建账号失败：${json.error}`);
      return;
    }
    setNewUser({ username: '', displayName: '', role: 'EDITOR', password: '' });
    onNotify(json.message || '新账号创建成功！');
    await onRefreshSecurityData();
  }

  async function handlePatchUser(id: number, body: Record<string, unknown>, msg: string) {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (!res.ok) {
      onNotify(`操作失败：${json.error}`);
      return;
    }
    onNotify(msg);
    await onRefreshSecurityData();
  }

  async function handleDeleteUser(id: number) {
    const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (!res.ok) {
      onNotify(`删除失败：${json.error}`);
      return;
    }
    onNotify('账号已删除');
    await onRefreshSecurityData();
  }

  return (
    <div className="space-y-8">
      {/* 1. 修改本人密码（所有角色可用） */}
      <form
        onSubmit={handleChangeOwnPassword}
        className="max-w-xl rounded-xl border border-brand-ink/10 bg-white p-6 shadow-card space-y-4"
      >
        <h2 className="font-display text-lg font-bold text-brand-ink flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-brand-red" />
          <span>修改当前账号密码</span>
        </h2>
        <p className="text-xs text-brand-muted">
          密码采用 scrypt 随机盐不可逆加密存储；要求至少 10 位且同时包含字母和数字。修改后所有其他设备的旧登录会话会立即作废。
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="password"
            required
            placeholder="输入当前旧密码"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="rounded border border-brand-ink/15 px-3 py-2 text-xs"
          />
          <input
            type="password"
            required
            placeholder="输入新强密码（≥10位含字母+数字）"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="rounded border border-brand-ink/15 px-3 py-2 text-xs"
          />
        </div>
        <button
          type="submit"
          disabled={changingPass}
          className="rounded bg-brand-red px-5 py-2 text-xs font-semibold text-white hover:bg-brand-redDark disabled:opacity-60"
        >
          {changingPass ? '正在保存...' : '确认修改密码'}
        </button>
      </form>

      {/* 2. 超级管理员专属：账号与角色管理 */}
      {isSuperAdmin && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateUser}
            className="lg:col-span-4 rounded-xl border border-brand-ink/10 bg-white p-6 shadow-card space-y-3"
          >
            <h2 className="font-display text-lg font-bold flex items-center gap-1.5">
              <UserPlus className="h-4 w-4 text-brand-red" />
              <span>新增后台账号</span>
            </h2>
            <p className="text-[11px] text-brand-muted leading-relaxed">
              <strong>编辑员</strong>：仅可管理产品、新闻、门店与跟进线索（不可删除线索，不可看登录日志，不可改站点设置和企微密钥）。
            </p>
            <input
              required
              placeholder="登录用户名（英文/数字，如 editor01）"
              value={newUser.username}
              onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
              className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="显示姓名（如：运营小王）"
              value={newUser.displayName}
              onChange={(e) => setNewUser({ ...newUser, displayName: e.target.value })}
              className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
            />
            <select
              aria-label="选择角色"
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value as AdminRole })}
              className="w-full rounded border border-brand-ink/15 bg-white px-3 py-2 text-xs"
            >
              <option value="EDITOR">编辑员（内容与跟进，无系统高危权限）</option>
              <option value="SUPER_ADMIN">超级管理员（全部权限）</option>
            </select>
            <input
              type="password"
              required
              placeholder="初始强密码（≥10位含字母+数字）"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              className="w-full rounded border border-brand-ink/15 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="w-full rounded bg-brand-red py-2 text-xs font-semibold text-white hover:bg-brand-redDark"
            >
              创建账号
            </button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            <h2 className="font-display text-lg font-bold text-brand-ink">
              现有后台账号（{users.length}）
            </h2>
            {users.map((u) => {
              const isSelf = u.id === currentUserId;
              const isLocked = u.lockedUntil ? new Date(u.lockedUntil) > new Date() : false;
              return (
                <div
                  key={u.id}
                  className="rounded-xl border border-brand-ink/10 bg-white p-4 shadow-sm space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-brand-ink">{u.displayName}</span>
                      <span className="font-mono text-xs text-brand-muted">@{u.username}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          u.role === 'SUPER_ADMIN'
                            ? 'bg-brand-red/10 text-brand-red'
                            : 'bg-blue-50 text-blue-700'
                        }`}
                      >
                        {ROLE_LABEL[u.role] || u.role}
                      </span>
                      {!u.isActive && (
                        <span className="rounded bg-gray-200 px-2 py-0.5 text-[10px] font-semibold text-gray-600">
                          已禁用
                        </span>
                      )}
                      {isLocked && (
                        <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                          锁定中
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {isLocked && (
                        <button
                          type="button"
                          onClick={() => handlePatchUser(u.id, { unlock: true }, '已解除账号锁定')}
                          className="inline-flex items-center gap-1 rounded border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs text-amber-800"
                        >
                          <Unlock className="h-3 w-3" />
                          解锁
                        </button>
                      )}
                      {!isSelf && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              handlePatchUser(
                                u.id,
                                { isActive: !u.isActive },
                                u.isActive ? '已禁用该账号并强制下线' : '已重新启用该账号'
                              )
                            }
                            className="inline-flex items-center gap-1 rounded border border-brand-ink/15 px-2.5 py-1 text-xs text-brand-ink hover:bg-brand-paper"
                          >
                            <Lock className="h-3 w-3" />
                            {u.isActive ? '禁用' : '启用'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u.id)}
                            aria-label={`删除账号 ${u.username}`}
                            className="text-brand-muted hover:text-brand-red p-1"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* 快捷重置密码 */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-brand-ink/5 pt-2.5 text-xs">
                    <span className="text-brand-muted">
                      最近登录：{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString('zh-CN') : '从未登录'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="password"
                        placeholder="输入新密码重置（≥10位）"
                        value={resetPassMap[u.id] || ''}
                        onChange={(e) =>
                          setResetPassMap((prev) => ({ ...prev, [u.id]: e.target.value }))
                        }
                        className="w-44 rounded border border-brand-ink/15 px-2.5 py-1 text-xs"
                      />
                      <button
                        type="button"
                        disabled={!resetPassMap[u.id]}
                        onClick={async () => {
                          await handlePatchUser(
                            u.id,
                            { newPassword: resetPassMap[u.id] },
                            `已重置 @${u.username} 的密码并强制旧会话下线`
                          );
                          setResetPassMap((prev) => ({ ...prev, [u.id]: '' }));
                        }}
                        className="rounded bg-brand-ink px-2.5 py-1 text-xs font-medium text-white hover:bg-brand-red disabled:opacity-40"
                      >
                        重置密码
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. 超级管理员专属：登录审计日志 */}
      {isSuperAdmin && (
        <div className="space-y-3">
          <h2 className="font-display text-lg font-bold text-brand-ink flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-brand-red" />
            <span>最近 100 条后台登录审计日志</span>
          </h2>
          <div className="overflow-x-auto rounded-xl border border-brand-ink/10 bg-white shadow-card">
            <table className="min-w-full divide-y divide-brand-ink/10 text-xs">
              <thead className="bg-brand-cream text-left font-semibold text-brand-ink">
                <tr>
                  <th className="px-4 py-3">时间</th>
                  <th className="px-4 py-3">登录账号 / 角色</th>
                  <th className="px-4 py-3">结果</th>
                  <th className="px-4 py-3">详情原因</th>
                  <th className="px-4 py-3">来源 IP</th>
                  <th className="px-4 py-3">设备 / 浏览器</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-ink/10">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-brand-muted">
                      暂无登录日志
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-brand-paper/50">
                      <td className="px-4 py-2.5 whitespace-nowrap text-brand-muted">
                        {new Date(log.createdAt).toLocaleString('zh-CN')}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <span className="font-mono font-semibold text-brand-ink">{log.username}</span>
                        {log.role && (
                          <span className="ml-1.5 text-[10px] text-brand-muted">
                            ({ROLE_LABEL[log.role] || log.role})
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        {log.success ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            成功
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 font-semibold text-brand-red">
                            <XCircle className="h-3 w-3" />
                            失败
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-brand-ink">{log.reason || '-'}</td>
                      <td className="px-4 py-2.5 font-mono text-brand-muted">{log.ip}</td>
                      <td className="px-4 py-2.5 max-w-[220px] truncate text-brand-muted">
                        {log.userAgent || '-'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
