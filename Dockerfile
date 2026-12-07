# ============================================================
# 四川聚鑫华睿食品有限公司官网 - 精简生产级 Docker 镜像
# 支持：Next.js 15 全栈 + Prisma SQLite + 企业微信长连接机器人
# ============================================================

FROM node:20-slim AS base
WORKDIR /app

# Prisma 在 Debian/Linux 环境下需要 openssl 与 ca-certificates（企微 WSS 握手）
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*

# ---- 1. 安装完整依赖（用于构建） ----
FROM base AS deps
COPY package.json package-lock.json* ./
RUN npm ci

# ---- 2. 构建 Next.js 与生成 Prisma Client ----
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV DATABASE_URL="file:./dev.db"
ENV NEXT_TELEMETRY_DISABLED=1

RUN npx prisma generate
RUN npm run build

# ---- 3. 精简生产依赖（剥离 playwright、vitest、sharp、typescript 等测试/构建期重型包） ----
FROM base AS prod-deps
COPY package.json package-lock.json* ./
COPY prisma ./prisma
RUN npm ci --omit=dev && npm install --no-save prisma@6.4.1 tsx@4.19.3 && npx prisma generate

# ---- 4. 最终生产运行镜像 ----
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
ENV DATA_DIR="/app/data"

COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/next.config.ts ./next.config.ts
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/prisma ./prisma
COPY --from=prod-deps /app/node_modules ./node_modules
COPY docker-entrypoint.sh ./docker-entrypoint.sh

RUN sed -i 's/\r$//' /app/docker-entrypoint.sh && chmod +x /app/docker-entrypoint.sh && mkdir -p /app/data

EXPOSE 3000

ENTRYPOINT ["/app/docker-entrypoint.sh"]
