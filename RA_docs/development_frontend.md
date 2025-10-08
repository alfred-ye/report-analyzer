# 前端开发流程文档

> 文档版本号：v0.0.1
> 
> 更新日期：2025-10-08

## 1. 项目概述

本项目是一个基于 Vue 3 + TypeScript 的医疗检验报告管理分析 Web 应用前端部分。系统旨在帮助用户管理和分析医疗检验报告，支持用户注册登录、患者信息管理、检验报告上传解析、检验数据趋势分析等功能。

## 2. 技术栈

- **核心框架**：Vue 3 + Composition API
- **语言**：TypeScript
- **构建工具**：Vite
- **UI 组件库**：Ant Design Vue
- **状态管理**：Pinia
- **HTTP 客户端**：Axios
- **图表展示**：Chart.js
- **路由**：Vue Router

## 3. 目录结构

```text
├── src/
│   ├── assets/            # 静态资源
│   ├── components/        # 公共组件
│   ├── layouts/           # 布局组件
│   ├── modules/           # 业务模块
│   │   ├── user-management/   # 用户管理
│   │   ├── patient-management/ # 患者管理
│   │   ├── report-management/ # 报告管理
│   │   ├── template-management/ # 模板管理
│   │   ├── test-item-standardization/ # 检验项目标准化
│   │   └── trend-analysis/    # 趋势分析
│   ├── router/            # 路由配置
│   ├── services/          # API 服务
│   ├── stores/            # Pinia 状态管理
│   ├── utils/             # 工具函数
│   ├── App.vue            # 根组件
│   └── main.ts            # 入口文件
├── public/
│   └── index.html         # HTML 模板
├── vite.config.ts         # Vite 配置
├── tsconfig.json          # TypeScript 配置
└── package.json           # 项目依赖
```

## 4. 开发流程

### 4.1 环境搭建

**任务ID**: FE-001

**需求**: 搭建前端开发环境

**输入**: 需求文档、架构文档

**输出**: 初始化的项目结构、安装必要依赖

**步骤**: 
1. 使用 Vite 创建 Vue 3 + TypeScript 项目
2. 安装 Ant Design Vue、Pinia、Axios、Chart.js 等依赖
3. 配置 TypeScript、ESLint 等开发工具
4. 创建基本的目录结构

**约束**: 遵循 Vue 3 Composition API 最佳实践

### 4.2 基础架构开发

**任务ID**: FE-002

**需求**: 开发前端基础架构

**输入**: 架构文档

**输出**: 基础布局、路由配置、状态管理、API 服务封装

**步骤**: 
1. 配置 Vue Router 路由系统
2. 开发基础布局组件（顶部栏、左侧菜单、内容区）
3. 创建 Pinia stores 进行状态管理
4. 封装 Axios 进行 API 调用
5. 实现登录状态管理

**约束**: 遵循三区域布局设计；路由配置符合业务需求

## 5. 功能模块开发

### 5.1 用户管理模块

**任务ID**: FE-010

**需求**: 实现用户注册、登录功能

**输入**: requirements.md 中的 2.1 节和 2.7 节

**输出**: 登录页面、注册页面、认证状态管理

**功能点**: 
- **FE-010-01**: 用户注册表单（包含用户名、密码、确认密码、首个患者信息绑定）
- **FE-010-02**: 用户登录表单（包含用户名、密码、记住密码、自动登录选项）
- **FE-010-03**: 密码复杂度验证（至少包含小写英文、大写英文、数字、特殊字符中的三种）
- **FE-010-04**: 登录状态持久化存储
- **FE-010-05**: 自动登录功能实现（依赖记住密码选项）
- **FE-010-06**: 密码过期处理（24小时有效期）
- **FE-010-07**: 登录状态安全管理（Token存储、加密等）

**数据结构**: 
```typescript
// 用户登录请求
export interface LoginRequest {
  username: string;
  password: string;
  rememberPassword: boolean;
  autoLogin: boolean;
}

// 用户注册请求
export interface RegisterRequest {
  username: string;
  password: string;
  confirmPassword: string;
  patientInfo: PatientInfo;
}

// 患者信息
export interface PatientInfo {
  name: string;
  medicalRecordNumber: string;
  primaryIssue?: string;
}

// 登录状态信息
export interface LoginState {
  isLoggedIn: boolean;
  userInfo: UserInfo | null;
  token: string | null;
  tokenExpiry: number | null;
  autoLoginEnabled: boolean;
}

// 用户信息
export interface UserInfo {
  id: number;
  username: string;
  lastLoginTime: string;
}
```

**API 接口**: 
- POST /api/auth/login: 用户登录
- POST /api/auth/register: 用户注册
- POST /api/auth/logout: 用户登出
- GET /api/auth/validate: 验证登录状态

**自动登录实现**: 
1. 用户首次进入系统时，检查 localStorage 中是否存在有效的登录凭据和自动登录标记
2. 若存在且未过期，自动调用登录API执行登录操作
3. 登录过程中显示"正在登录中 ..."加载提示，持续时间不少于0.5秒
4. 登录成功后跳转至主页面，失败则清除本地存储并显示登录页面

**密码过期处理**: 
1. 记住密码有效期为24小时，存储时记录过期时间
2. 每次加载页面时检查密码是否已过期
3. 密码过期后自动清空本地存储中的密码信息，并提示用户重新输入
4. 密码过期提示应友好且明确，告知用户登录状态已失效的原因

**本地存储策略**: 
1. 使用 localStorage 存储用户名（默认记住，无需用户选择）和自动登录标记
2. 若用户勾选"记住密码"，将加密后的密码存储在 localStorage 中，有效期24小时
3. JWT Token 存储在 sessionStorage 中，防止跨标签页访问
4. 敏感数据在存储前进行加密处理，使用 AES 加密算法

**安全措施**: 
1. 实现 CSRF Token 机制，防范跨站请求伪造攻击
2. 定期验证 Token 有效性，发现异常立即清除登录状态
3. 处理多设备登录冲突，新设备登录时提示用户并可选下线其他设备
4. 退出登录时彻底清除所有本地存储的认证信息

**UI/交互**: 
- 登录页面：表单验证、错误提示、加载状态、记住密码和自动登录选项
- 注册页面：表单验证、密码强度提示、患者信息绑定表单
- 自动登录：静默执行，显示加载提示，失败时引导用户重新登录
- 密码过期：明确提示用户登录状态已失效，引导用户重新输入密码
- 安全提示：在适当位置显示安全建议，增强用户安全意识

### 5.2 患者管理模块

**任务ID**: FE-020

**需求**: 实现患者信息的增删改查功能

**输入**: requirements.md 中的 2.2 节

**输出**: 患者列表页面、患者详情页面、患者编辑表单

**功能点**: 
- **FE-020-01**: 患者列表展示（3×3 宫格形式）
- **FE-020-02**: 患者信息新增
- **FE-020-03**: 患者信息编辑
- **FE-020-04**: 患者信息删除（软删除）
- **FE-020-05**: 患者搜索和分页

**数据结构**: 
```typescript
// 患者信息
export interface Patient {
  id: number;
  name: string;
  medicalRecordNumber: string;
  primaryIssue?: string;
  createdAt: string;
  isDeleted: boolean;
  deletedAt?: string;
}
```

**API 接口**: 
- GET /api/patients: 获取患者列表
- POST /api/patients: 创建新患者
- PUT /api/patients/:id: 更新患者信息
- DELETE /api/patients/:id: 删除患者（软删除）

**UI/交互**: 
- 患者列表：宫格展示、分页控件、搜索框
- 患者编辑：模态框表单、表单验证、确认对话框

### 5.3 模板管理模块

**任务ID**: FE-030

**需求**: 实现报告模板的管理功能

**输入**: requirements.md 中的 2.3 节

**输出**: 模板列表页面、模板创建/编辑页面

**功能点**: 
- **FE-030-01**: 模板列表展示和搜索
- **FE-030-02**: 创建新模板（支持文本框、日期、下拉选择、DateTime 四种基础字段类型）
- **FE-030-03**: 编辑现有模板
- **FE-030-04**: 删除模板（软删除）
- **FE-030-05**: 模板导入导出（JSON 格式）
- **FE-030-06**: 通用模板支持和模板位置控制
- **FE-030-07**: 检验项目列表特殊处理

**数据结构**: 
```typescript
// 报告模板
export interface ReportTemplate {
  id: number;
  hospitalId: number;
  templateName: string;
  templateType: 'form' | 'pdf';
  reportType: string;
  description?: string;
  isActive: boolean;
  commonTemplateId?: number;
  createdAt: string;
  updatedAt?: string;
}

// 模板字段
export interface TemplateField {
  id?: number;
  templateId: number;
  fieldName: string;
  fieldType: string;
  displayName?: string;
  isRequired: boolean;
  displayOrder?: number;
  sectionType?: 'header' | 'footer';
  validationRule?: string;
  formOptions?: string;
  extractionMethod?: string;
  extractionParameters?: string;
}
```

**API 接口**: 
- GET /api/templates: 获取模板列表
- POST /api/templates: 创建新模板
- PUT /api/templates/:id: 更新模板
- DELETE /api/templates/:id: 删除模板
- POST /api/templates/import: 导入模板
- GET /api/templates/export/:id: 导出模板

**UI/交互**: 
- 模板列表：表格展示、搜索筛选、导入导出按钮
- 模板编辑：动态表单设计器、字段类型选择、拖拽排序

### 5.4 报告管理模块

**任务ID**: FE-040

**需求**: 实现报告的创建、管理功能

**输入**: requirements.md 中的 2.4 节

**输出**: 报告列表页面、报告创建/编辑页面、报告详情页面

**功能点**: 
- **FE-040-01**: 报告列表展示和搜索
- **FE-040-02**: 手动填写报告（基于预定义表单模板的动态表单）
- **FE-040-03**: 报告信息编辑
- **FE-040-04**: 报告删除（软删除）

**二期功能**: 
- **FE-040-10**: 报告上传与解析（PDF 格式）
- **FE-040-11**: 定时任务下载报告配置
- **FE-040-12**: 本地批量解析配置

**数据结构**: 
```typescript
// 报告信息
export interface Report {
  id: number;
  patientId: number;
  reportType: string;
  reportDate: string;
  caseNumber?: string;
  sampleNumber?: string;
  sampleType?: string;
  department?: string;
  collectionTime?: string;
  receiveTime?: string;
  reviewTime?: string;
  detectionMethod?: string;
  isDeleted: boolean;
  deletedAt?: string;
}

// 报告项目
export interface ReportItem {
  id?: number;
  reportId: number;
  testItem: string;
  result: string;
  referenceRange?: string;
  unit?: string;
}
```

**API 接口**: 
- GET /api/reports: 获取报告列表
- POST /api/reports: 创建新报告
- PUT /api/reports/:id: 更新报告
- DELETE /api/reports/:id: 删除报告
- GET /api/reports/:id: 获取报告详情

**UI/交互**: 
- 报告列表：表格展示、搜索筛选、分页
- 报告创建/编辑：动态表单、模板选择、检验项目列表动态增减
- 报告详情：展示完整报告内容、检验项目列表

### 5.5 趋势分析模块

**任务ID**: FE-050

**需求**: 实现检验项目历史数据的可视化展示功能

**输入**: requirements.md 中的 2.7 节

**输出**: 趋势分析页面、图表组件

**功能点**: 
- **FE-050-01**: 趋势图表展示（折线图）
- **FE-050-02**: 异常数据标识（红色标识上限异常，蓝色标识下限异常）
- **FE-050-03**: 时间维度选择（日/周/月/年）
- **FE-050-04**: 单患者多报告纵向对比
- **FE-050-05**: 趋势预测功能（线性回归）
- **FE-050-06**: 图表交互功能（悬停显示、缩放、拖拽）
- **FE-050-07**: 图表导出功能（PNG、PDF）
- **FE-050-08**: 自定义分析功能

**数据结构**: 
```typescript
// 趋势分析数据
export interface TrendData {
  reportDate: string;
  value: number;
  referenceRange?: string;
  isAbnormal?: boolean;
  abnormalType?: 'high' | 'low';
}

// 分析配置
export interface AnalysisConfig {
  patientId: number;
  testItemId: number;
  timeDimension: 'day' | 'week' | 'month' | 'year';
  startDate?: string;
  endDate?: string;
}
```

**API 接口**: 
- GET /api/analysis/trend: 获取趋势分析数据
- GET /api/analysis/prediction: 获取趋势预测数据

**UI/交互**: 
- 分析配置面板：患者选择、检验项目选择、时间维度选择
- 趋势图表：Chart.js 折线图、异常数据颜色标识、交互功能
- 导出按钮：支持导出图表为图片或 PDF

## 6. 部署流程

**任务ID**: FE-999

**需求**: 前端项目构建和部署

**输入**: 完成的前端代码

**输出**: 构建后的静态文件

**步骤**: 
1. 执行 `npm run build` 构建生产版本
2. 生成的静态文件位于 `dist` 目录
3. 将静态文件部署到 Nginx 服务器

**约束**: 确保构建产物符合生产环境要求

## 7. 开发规范

1. **代码规范**：遵循 Vue 3 官方风格指南和 TypeScript 最佳实践
2. **命名规范**：组件、变量、函数使用清晰、语义化的命名
3. **提交规范**：使用语义化提交信息
4. **文档规范**：为公共组件和核心功能提供文档说明
5. **测试规范**：对关键功能进行单元测试和集成测试

## 8. 风险与应对

1. **依赖风险**：第三方库更新可能导致兼容性问题，定期更新并测试
2. **性能风险**：大量数据处理可能影响页面响应速度，实现懒加载和分页
3. **安全风险**：确保数据传输加密、存储加密和用户认证安全