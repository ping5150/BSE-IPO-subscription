// ABOUTME: Vite integration for Express server
// ABOUTME: Handles dev middleware and production static file serving

import type { Application, Request, Response } from 'express';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import viteConfig from '../vite.config';

const isDev = process.env.COZE_PROJECT_ENV !== 'PROD';

/**
 * 集成 Vite 开发服务器（中间件模式）
 */
export async function setupViteMiddleware(app: Application) {
  const vite = await createViteServer({
    ...viteConfig,
    server: {
      ...viteConfig.server,
      middlewareMode: true,
    },
    appType: 'custom',
  });

  // 使用 Vite middleware
  app.use(vite.middlewares);

  // 自定义路由处理
  app.use(async (req: Request, res: Response, next) => {
    const url = req.originalUrl;

    // 根据路径决定使用哪个 HTML 文件
    if (url === '/' || url.startsWith('/?')) {
      const html = await vite.transformIndexHtml(url, fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8'));
      res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      return;
    }

    // 处理 /admin 和 /admin.html
    if (url === '/admin' || url === '/admin.html' || url.startsWith('/admin?') || url.startsWith('/admin.html?')) {
      const html = await vite.transformIndexHtml(url, fs.readFileSync(path.resolve(process.cwd(), 'admin.html'), 'utf-8'));
      res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      return;
    }

    next();
  });

  console.log('🚀 Vite dev server initialized');
}

/**
 * 设置生产环境静态文件服务
 */
export function setupStaticServer(app: Application) {
  const distPath = path.resolve(process.cwd(), 'dist');

  if (!fs.existsSync(distPath)) {
    console.error('❌ dist folder not found. Please run "pnpm build" first.');
    process.exit(1);
  }

  // 1. 服务静态文件（如果存在对应文件则直接返回）
  app.use(express.static(distPath));

  // 2. 处理根路径请求
  app.get('/', (_req: Request, res: Response) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });

  // 3. 处理 /admin 请求，返回 admin.html
  app.get('/admin', (_req: Request, res: Response) => {
    res.sendFile(path.join(distPath, 'admin.html'));
  });

  console.log('📦 Serving static files from dist/');
}

/**
 * 根据环境设置 Vite
 */
export async function setupVite(app: Application) {
  if (isDev) {
    await setupViteMiddleware(app);
  } else {
    setupStaticServer(app);
  }
}
