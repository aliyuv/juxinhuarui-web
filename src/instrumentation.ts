/**
 * Next.js 服务端启动钩子（Instrumentation）
 * 在 Node.js 服务端启动时自动拉起企业微信智能机器人长连接，
 * 无需等待第一个 HTTP 请求到达，您随时在企业微信给机器人发“绑定”都能秒回。
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { initWeComAiBot } = await import('@/services/wecom-aibot.service');
    initWeComAiBot();
  }
}
