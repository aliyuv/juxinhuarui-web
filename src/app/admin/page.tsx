/**
 * 管理后台入口页（/admin - Server Component）
 * 在服务端直接通过 JWE Cookie 完成鉴权并将初始登录态传给 AdminDashboard，
 * 刷新页面零闪屏，彻底消除“正在检查登录状态...”的过渡白屏。
 */
import type { Metadata } from 'next';
import { authService } from '@/services/auth.service';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '官网内容与线索管理后台',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const user = await authService.requireAdmin();
  const initialUser = user
    ? {
        userId: user.userId,
        username: user.username,
        displayName: user.displayName,
        role: user.role,
      }
    : null;

  return <AdminDashboard initialUser={initialUser} />;
}
