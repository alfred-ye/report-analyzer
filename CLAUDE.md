# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 📚 核心开发文档

### 系统设计文档（开发前必读）
- **[RA_docs/architecture.md](./RA_docs/architecture.md)** - 系统架构设计，包含技术栈选择、数据库设计、模块交互、部署方案
- **[RA_docs/requirements.md](./RA_docs/requirements.md)** - 功能需求文档，明确各模块的功能点和验收标准

### 开发实施文档
- **[RA_docs/development_backend.md](./RA_docs/development_backend.md)** - 后端开发详细指南，包含任务ID、API接口、数据模型
- **[RA_docs/development_frontend.md](./RA_docs/development_frontend.md)** - 前端开发详细指南，包含组件实现、状态管理、UI交互

## 项目概述

这是一个基于前后端分离架构的医疗检验报告管理和分析系统，前端使用 Vue 3 + TypeScript，后端使用 Node.js + Koa.js + SQLite。

## 常用命令

### 前端 (RA_frontend)
```bash
# 安装依赖
npm install

# 开发环境启动
npm run dev

# 构建生产版本
npm run build

# 代码检查和格式化
npm run lint
npm run lint:fix
npm run prettier
npm run prettier:fix
```

### 后端 (RA_backend)
```bash
# 安装依赖
npm install

# 开发环境启动
npm run dev

# 构建项目
npm run build

# 启动生产环境
npm run start

# 代码检查和格式化
npm run lint
npm run lint:fix
npm run prettier
npm run prettier:fix

# 运行测试
npm run test
```

## 高级架构

### 系统架构
- **前端**: Vue 3 + Composition API + TypeScript + Vite
- **状态管理**: Pinia
- **UI 组件库**: Ant Design Vue
- **HTTP 客户端**: Axios
- **路由**: Vue Router
- **图表**: Chart.js

- **后端**: Node.js + Koa.js + TypeScript
- **数据库**: SQLite + Sequelize ORM
- **认证**: JWT (双 Token 机制)
- **安全**: CSRF 防护、密码加盐哈希、数据加密

### 目录结构
```
RA_frontend/src/
├── api/                  # API 接口定义
├── components/           # 公共组件
├── layouts/              # 页面布局组件
├── router/               # 路由配置
├── store/                # Pinia 状态管理
├── views/                # 页面视图
│   ├── auth/             # 认证相关页面
│   ├── patient-management/  # 患者管理页面
│   └── report-management/   # 报告管理页面
├── utils/                # 工具函数
└── config/               # 配置文件

RA_backend/src/
├── config/               # 配置文件
├── controllers/          # 控制器层
├── middleware/           # 中间件
├── models/               # 数据模型 (Sequelize)
│   ├── entities/         # 实体模型
│   └── dtos/             # 数据传输对象
├── repositories/         # 数据访问层
├── routes/               # 路由配置
├── services/             # 业务服务层
└── utils/                # 工具函数
```

### 核心功能模块
1. **用户认证模块**: JWT 双 Token 机制，CSRF 防护
2. **患者管理模块**: 患者信息的 CRUD 操作，用户与患者关联
3. **报告管理模块**: 检验报告的管理，支持手动填写和 PDF 解析
4. **模板管理模块**: 动态表单模板，支持医院通用模板
5. **趋势分析模块**: 检验项目历史数据可视化展示

### 数据库设计要点
> 详细数据库设计请参考 **[RA_docs/architecture.md](./RA_docs/architecture.md)** 第 2.4 节

- **用户表 (User)**: 存储用户基本信息，密码使用加盐哈希
- **患者表 (Patient)**: 存储患者信息，支持软删除
- **用户患者关联表 (UserPatient)**: 管理用户与患者的关联关系
- **报告表 (Report)**: 存储报告基本信息，支持软删除
- **报告项目表 (ReportItem)**: 存储具体检验项目结果
- **模板相关表**: 支持动态表单模板和医院通用模板

### 安全机制
- JWT 双 Token (Access + Refresh) 机制
- CSRF Token 防护
- 密码复杂度验证（至少包含小写英文、大写英文、数字、特殊字符中的三种）
- 敏感数据加密存储
- 请求频率限制和权限控制

### 环境配置
前端支持通过环境变量配置 API 地址：
- `VITE_API_BASE_URL`: API 基础地址
- `VITE_API_PROXY_TARGET`: 开发环境代理目标地址

### 开发注意事项
> 详细的开发规范和流程请参考：
> - 前端：**[RA_docs/development_frontend.md](./RA_docs/development_frontend.md)**
> - 后端：**[RA_docs/development_backend.md](./RA_docs/development_backend.md)**

- 前端使用 Composition API 和 TypeScript，确保类型安全
- 后端遵循分层架构：Controller -> Service -> Repository
- 所有 API 接口都有请求参数验证和错误处理
- 数据库操作使用 Sequelize ORM，支持事务处理
- 前端状态管理使用 Pinia，避免直接操作 localStorage
- 路由守卫确保未登录用户无法访问受保护页面
- 这是一个全栈项目，当我说前端、“前端”、【前端】等内容时，你要查看、修改的目录为 RA_frontend，当我说后端、“后端”、【后端】等内容时，你要查看、修改的目录为 RA_backend，当我说文档、“文档”、【文档】时，你要查看、修改的目录为 RA_docs
- 我需要保持前后端开发进度的统一，在每一个模块开发完成后，告诉我开发情况、验收标准，待我验收完毕后，开发下一模块前，更新前后端各自的开发文档