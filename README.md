# 聊天应用前端项目

基于 Vue 3 + TypeScript + Vite + Element Plus 开发的即时通讯Web应用。

## 技术栈

- **框架**: Vue 3 (Composition API)
- **语言**: TypeScript
- **构建工具**: Vite
- **UI组件库**: Element Plus
- **状态管理**: Pinia
- **路由**: Vue Router
- **HTTP客户端**: Axios
- **样式**: SCSS

## 项目结构

```
chat-app/
├── src/
│   ├── api/          # API接口
│   ├── assets/       # 静态资源
│   │   └── styles/   # 全局样式
│   ├── components/   # 公共组件
│   ├── router/       # 路由配置
│   ├── stores/       # Pinia状态管理
│   ├── types/        # TypeScript类型定义
│   ├── utils/        # 工具函数
│   ├── views/        # 页面组件
│   ├── App.vue       # 根组件
│   └── main.ts       # 入口文件
├── .env.development  # 开发环境变量
├── .env.production   # 生产环境变量
└── vite.config.ts    # Vite配置
```

## 功能模块

### 已完成
- ✅ 项目初始化
- ✅ 路由配置（登录、注册、首页）
- ✅ 状态管理（用户、WebSocket）
- ✅ HTTP请求封装
- ✅ 登录页面
- ✅ 注册页面
- ✅ 首页框架

### 待开发
- ⏳ 好友管理
- ⏳ 群组管理
- ⏳ 聊天功能
- ⏳ 文件传输
- ⏳ 消息通知

## 开发指南

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

### 构建生产版本

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## 环境变量

### 开发环境 (.env.development)
- `VITE_API_BASE_URL`: 后端API地址
- `VITE_WS_URL`: WebSocket服务地址

### 生产环境 (.env.production)
- `VITE_API_BASE_URL`: 生产环境API地址
- `VITE_WS_URL`: 生产环境WebSocket地址

## 代码规范

- 使用 TypeScript 严格模式
- 使用 Composition API (script setup)
- 组件命名使用 PascalCase
- 文件命名使用 kebab-case
- 使用 SCSS 编写样式

## 注意事项

1. 确保后端服务已启动（默认端口8080）
2. WebSocket连接需要后端支持
3. 路径别名 `@` 指向 `src` 目录
4. 所有API请求会自动添加Token认证

## 开发进度

参考根目录的 `任务文档.md` 查看详细开发计划。
