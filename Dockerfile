# ============================================================
# 四川聚鑫华睿食品有限公司官网 - 生产级 Docker 镜像
# 支持：Next.js 15 全栈 + Prisma SQLite + 企业微信长连接机器人
# ============================================================

FROM node:20-slim AS base
WORKDIR /app

# Prisma 在 Debian/Linux 环境下需要 openssl 与 ca-certificates（企微 WSS 握手）
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*

# ---- 1. 安装依赖 ----
FROM base AS deps
COPY package.json package-lock.json* ./
RUN npm ci

# ---- 2. 构建 Next.js 与生成 Prisma Client ----
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# 构建阶段使用临时本地 SQLite 路径生成 Prisma Client（真实路径在运行时由环境变量控制）
ENV DATABASE_URL="file:./dev.db"
ENV NEXT_TELEMETRY_DISABLED=1

RUN npx prisma generate
RUN npm run build

# ---- 3. 生产运行阶段 ----
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# 复制运行所需文件（包含 prisma 与 node_modules 以保证 SQLite 与企微 WebSocket SDK 原生运行）
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/next.config.ts ./next.config.ts
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules ./node_modules
COPY docker-entrypoint.sh ./docker-entrypoint.sh

# 修正 Windows 换行符并赋予执行权限，创建持久化数据目录
RUN sed -i 's/\r$//' /app/docker-entrypoint.sh && chmod +x /app/docker-entrypoint.sh && mkdir -p /app/data

EXPOSE 3000

ENTRYPOINT ["/app/docker-entrypoint.sh"]
