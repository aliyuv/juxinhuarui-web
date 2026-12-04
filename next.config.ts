import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // 允许直接使用本地静态图片，生产环境可开启 Next.js 图片优化
  images: {
    unoptimized: true,
  },
  // 让企业微信 WebSocket SDK 直接由 Node.js 原生加载，避免 webpack 打包 ws 导致 bufferUtil.mask 报错
  serverExternalPackages: ['@wecom/aibot-node-sdk', 'ws'],
};

export default nextConfig;
