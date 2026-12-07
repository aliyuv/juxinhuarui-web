#!/usr/bin/env bash
# ============================================================
# 聚鑫华睿官网 - Linux 服务器一键自动拉取与部署脚本
# 适用系统：Ubuntu / Debian（含 Google Cloud / 阿里云 / 腾讯云）
# 提示：数据库存于独立 Docker 卷 juxinhuarui_persistent_data，重复更新代码不会丢数据！
# ============================================================
set -e

REPO_URL="${REPO_URL:?请先传入 Git 仓库地址 REPO_URL}"
APP_DIR="${APP_DIR:-$HOME/juxinhuarui-web}"
PORT="${PORT:-3000}"

echo ">>> [1/4] 检查并安装 Git 与 Docker..."
if ! command -v git >/dev/null 2>&1; then
  sudo apt-get update -y && sudo apt-get install -y git
fi
if ! command -v docker >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sudo sh
  sudo usermod -aG docker "$USER" || true
fi

echo ">>> [2/4] 拉取最新官网代码到 ${APP_DIR}..."
if [ -d "$APP_DIR/.git" ]; then
  cd "$APP_DIR"
  git fetch origin main && git reset --hard origin/main
else
  git clone "$REPO_URL" "$APP_DIR"
  cd "$APP_DIR"
fi

echo ">>> [3/4] 生成生产环境 .env 配置..."
cat > .env <<EOF
DATABASE_URL="file:/app/data/dev.db"
DATA_DIR="/app/data"
SITE_URL="${SITE_URL:-https://www.juxinhuarui.com}"
COOKIE_SECURE="${COOKIE_SECURE:-false}"
ADMIN_USERNAME="${ADMIN_USERNAME:-admin}"
ADMIN_PASSWORD="${ADMIN_PASSWORD:-jxhr2025!ChangeMe}"
JWT_SECRET="${JWT_SECRET:-$(openssl rand -hex 24)}"
WECOM_BOT_ID="${WECOM_BOT_ID:-}"
WECOM_BOT_SECRET="${WECOM_BOT_SECRET:-}"
WECOM_TARGET_ID="${WECOM_TARGET_ID:-YuZhanYu}"
WEBHOOK_URL="${WEBHOOK_URL:-}"
EOF

echo ">>> [4/4] 使用 Docker Compose 构建并启动服务..."
sudo docker compose up -d --build

echo ""
echo "============================================================"
echo "✅ 部署完成！查看实时日志请运行：cd ${APP_DIR} && sudo docker compose logs -f"
echo "🌐 访问地址：http://$(curl -s ifconfig.me || echo '你的服务器公网IP'):${PORT}"
echo "============================================================"
