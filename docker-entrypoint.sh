#!/bin/sh
set -e

echo "[Entrypoint] 正在同步 SQLite 数据库表结构..."
npx prisma db push --skip-generate

echo "[Entrypoint] 正在初始化默认官网数据（已存在则自动跳过）..."
npx tsx prisma/seed.ts

echo "[Entrypoint] 启动聚鑫华睿官网服务（监听 0.0.0.0:${PORT:-3000}）..."
exec npx next start -H 0.0.0.0 -p "${PORT:-3000}"
