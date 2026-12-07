/**
 * Next.js 服务端启动钩子（Instrumentation）
 * 在常驻 Node.js 环境（本地/Docker/云服务器）自动拉起企业微信智能机器人长连接；
 * 在 Vercel 无服务器环境自动跳过长连接，由 webhook.service.ts 走 HTTP Webhook 实时推送。
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs' && process.env.VERCEL !== '1') {
    const { initWeComAiBot } = await import('@/services/wecom-aibot.service');
    initWeComAiBot();
  }
}
