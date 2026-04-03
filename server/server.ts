// ABOUTME: Express server with Vite integration
// ABOUTME: Handles API routes and serves frontend in dev/prod modes

import { createServer, type Server } from 'http';
import express from 'express';
import router from './routes/index';
import { setupVite } from './vite';
import { workflowScheduler } from './scheduler';
import { getSupabaseClient } from './src/storage/database/supabase-client';

const isDev = process.env.COZE_PROJECT_ENV !== 'PROD';
const port = parseInt(process.env.PORT || '5000', 10);
const hostname = process.env.HOSTNAME || 'localhost';
const app = express();
// 使用 http.createServer 包装 Express app，以便支持 WebSocket 等协议升级
const server = createServer(app);

async function startServer(): Promise<Server> {
  // 请求日志（仅开发环境）
  if (isDev) {
    app.use((req, res, next) => {
      const start = Date.now();
      res.on('finish', () => {
        const ms = Date.now() - start;
        console.log(`${req.method} ${req.url} - ${ms}ms`);
      });
      next();
    });
  }

  // 添加请求体解析
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // 注册 API 路由
  app.use(router);

  // 集成 Vite（开发模式）或静态文件服务（生产模式）
  await setupVite(app);

  // 全局错误处理
  app.use((err: Error, req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('Server error:', err);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const status = 'status' in err ? (err as any).status || 500 : 500;
    res.status(status).json({
      error: err.message || 'Internal server error',
    });
  });

  server.once('error', err => {
    console.error('Server error:', err);
    process.exit(1);
  });

  server.listen(port, () => {
    console.log(`\n✨ Server running at http://${hostname}:${port}`);
    console.log(`📝 Environment: ${isDev ? 'development' : 'production'}\n`);

    // 初始化定时任务
    initScheduler();
  });

  return server;
}

/**
 * 初始化定时任务调度器
 */
async function initScheduler() {
  console.log('[Scheduler] ===== 开始初始化定时任务 =====');
  console.log('[Scheduler] 当前环境:', process.env.COZE_PROJECT_ENV);
  
  try {
    console.log('[Scheduler] 正在连接数据库...');
    const client = getSupabaseClient();
    
    console.log('[Scheduler] 正在查询工作流配置...');
    const { data: configs, error } = await client
      .from('workflow_configs')
      .select('*')
      .eq('is_active', true)
      .limit(1);

    if (error) {
      console.error('[Scheduler] 查询配置失败:', error);
      return;
    }

    if (!configs || configs.length === 0) {
      console.log('[Scheduler] 未找到有效的工作流配置，跳过定时任务初始化');
      return;
    }

    console.log('[Scheduler] 找到工作流配置, id:', configs[0].id);
    const config = configs[0];
    const baseUrl = process.env.COZE_PROJECT_DOMAIN_DEFAULT 
      ? `https://${process.env.COZE_PROJECT_DOMAIN_DEFAULT.replace('https://', '').replace('http://', '')}`
      : `http://localhost:${port}`;

    console.log('[Scheduler] 初始化调度器, workflowUrl:', baseUrl);
    workflowScheduler.init({
      workflowUrl: baseUrl,
      apiKey: config.api_key,
      webhookUrl: config.webhook_url || undefined,
      workflowId: config.workflow_id || undefined,
    });

    console.log('[Scheduler] ===== 定时任务初始化成功 =====');
  } catch (error) {
    console.error('[Scheduler] 初始化失败:', error);
    console.error('[Scheduler] 错误堆栈:', error instanceof Error ? error.stack : 'Unknown error');
  }
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
