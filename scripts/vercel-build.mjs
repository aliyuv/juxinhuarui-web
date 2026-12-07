/**
 * Vercel 智能构建脚本（scripts/vercel-build.mjs）
 * 1. 自动生成 Prisma Client（PostgreSQL）
 * 2. 若已配置 PostgreSQL DATABASE_URL，自动同步表结构并幂等写入初始数据（不覆盖已有修改）
 * 3. 执行 next build 构建生产版本
 */
import { execSync } from 'node:child_process';

function run(cmd) {
  console.log(`[vercel-build] Running: ${cmd}`);
  execSync(cmd, { stdio: 'inherit' });
}

run('npx prisma generate');

const dbUrl = process.env.DATABASE_URL || '';
if (dbUrl.startsWith('postgres://') || dbUrl.startsWith('postgresql://')) {
  run('npx prisma db push');
  run('npx tsx prisma/seed.ts');
} else {
  console.warn(
    '[vercel-build] 未检测到 PostgreSQL DATABASE_URL，已跳过自动建表与初始化。请在 Vercel Storage 绑定 Neon Postgres 后重新触发部署！'
  );
}

run('npx next build');
