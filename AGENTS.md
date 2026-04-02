# 项目上下文

## 技术栈

- **核心**: Vite 7, TypeScript, Express
- **UI**: Tailwind CSS
- **数据库**: Supabase
- **定时任务**: node-cron

## 目录结构

```
├── scripts/            # 构建与启动脚本
│   ├── build.sh        # 构建脚本
│   ├── dev.sh          # 开发环境启动脚本
│   ├── prepare.sh      # 预处理脚本
│   └── start.sh        # 生产环境启动脚本
├── server/             # 服务端逻辑
│   ├── routes/         # API 路由
│   ├── utils/          # 工具函数
│   │   └── formatTime.ts  # 时间格式化（北京时间）
│   ├── server.ts       # Express 服务入口
│   ├── scheduler.ts    # 定时任务调度器
│   └── vite.ts         # Vite 中间件集成
├── src/                # 前端源码
│   ├── index.css       # 全局样式
│   ├── index.ts        # 客户端入口
│   ├── main.ts         # 主逻辑
│   └── admin.ts        # 管理后台逻辑
├── index.html          # 入口 HTML
├── package.json        # 项目依赖管理
├── tsconfig.json       # TypeScript 配置
└── vite.config.ts      # Vite 配置
```

## 时间处理规范

**所有时间统一由服务器端处理，使用北京时间（Asia/Shanghai）**

- 后端 API 返回 `xxx_formatted` 字段，包含已格式化的北京时间字符串
- 前端直接显示服务器返回的时间字符串，不做任何时区转换
- 工具函数位置：`server/utils/formatTime.ts`

## 包管理规范

**仅允许使用 pnpm** 作为包管理器，**严禁使用 npm 或 yarn**。
**常用命令**：
- 安装依赖：`pnpm add <package>`
- 安装开发依赖：`pnpm add -D <package>`
- 安装所有依赖：`pnpm install`
- 移除依赖：`pnpm remove <package>`

## 开发规范

- 使用 Tailwind CSS 进行样式开发
