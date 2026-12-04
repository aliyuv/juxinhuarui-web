# 四川聚鑫华睿食品有限公司官网（全栈重构版）

基于 **Next.js 15 (App Router) + TypeScript + Tailwind CSS + Prisma (SQLite/PostgreSQL)** 构建的现代化新中式川味企业官网与轻量内容管理后台。

## 架构分层说明（高内聚、低耦合）

```text
website/
├── prisma/
│   ├── schema.prisma          # 数据库模型（产品、新闻、门店、客户留资线索）
│   └── seed.ts                # 数据库初始化种子脚本
├── public/images/             # 爬取并归类整理的 Logo、锅底海报、产品实拍、门店与二维码素材
├── src/
│   ├── app/                   # 路由层（页面 & 轻量 API Route Handlers，不直接写底层查询）
│   │   ├── api/               # REST API（health / leads / products / news / admin）
│   │   ├── products/          # B2B 供应链产品列表与详情页
│   │   ├── brand/             # 旗下自营品牌「俏八妹第三代地摊火锅」专题页
│   │   ├── franchise/         # 招商加盟专题页
│   │   ├── news/              # 新闻动态与行业洞察
│   │   ├── contact/           # 联系我们 & 常见问题 FAQ
│   │   └── admin/             # 轻量内容与线索管理后台
│   ├── components/            # 模块化 UI 组件层（按 layout / shared / home / products / contact / admin 拆分）
│   ├── data/site-config.ts    # 静态品牌文案、电话、地址、工序、FAQ 集中配置
│   ├── lib/                   # 基础设施工具层（Prisma 单例、Zod 校验、限流器、JWT 鉴权）
│   ├── repositories/          # 数据访问层（隔离 Prisma 查询，方便未来切换数据库或加缓存）
│   └── services/              # 业务逻辑层（协调校验、落库、Webhook 实时通知）
└── tests/
    ├── unit/                  # Vitest 单元与服务层测试
    └── e2e/                   # Playwright 端到端全链路测试（AI-Ready 语义化定位器）
```

## 快速启动

```bash
# 1. 安装依赖
npm install

# 2. 初始化数据库与默认数据
npm run db:generate
npm run db:push
npm run db:seed

# 3. 启动本地开发服务器
npm run dev
```

- 官网前台地址：`http://localhost:3000`
- 管理后台地址：`http://localhost:3000/admin`（默认账号/密码配置在 `.env` 中，生产上线前请务必修改）

## 自动化测试

```bash
# 运行 Vitest 单元测试与服务层测试
npm test

# 构建生产版本并运行 Playwright 端到端全链路测试
npm run build
npm run test:e2e
```
