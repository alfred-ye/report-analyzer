# 前端开发流程文档

> 文档版本号：v0.0.5
>
> 更新日期：2025-11-27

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
src/
├── api/                  # API 接口定义
│   ├── index.ts          # API 入口文件
│   └── userService.ts    # 用户相关 API
├── assets/               # 静态资源文件
├── components/           # 公共组件
├── layouts/              # 页面布局组件
│   └── BasicLayout.vue   # 基础布局
├── router/               # 路由配置
│   └── index.ts          # 路由入口文件
├── store/                # 状态管理
│   ├── index.ts          # Store 入口文件
│   └── userStore.ts      # 用户状态管理
├── views/                # 页面视图
│   ├── auth/             # 认证相关页面
│   │   ├── LoginView.vue     # 登录页面
│   │   └── RegisterView.vue  # 注册页面
│   ├── DashboardView.vue     # 仪表盘页面
│   ├── PatientManagement.vue # 患者管理页面
│   ├── ReportManagement.vue  # 报告管理页面
│   └── UserManagement.vue    # 用户管理页面
├── App.vue               # 根组件
├── main.ts               # 应用入口文件
├── menu.d.ts             # 菜单类型定义
└── style.css             # 全局样式文件
```

其他重要文件：
- `index.html`: HTML 模板文件
- `vite.config.ts`: Vite 配置文件
- `.env.*`: 环境配置文件

## 4. 开发流程

### 4.1 环境搭建

**任务ID**: FE-001

**需求**: 搭建前端开发环境

**输入**: 技术栈规范

**输出**: 可运行的开发环境

**步骤**: 
1. 安装 Node.js (版本 >= 16.0.0)
2. 全局安装 npm (版本 >= 8.0.0)
3. 克隆项目代码
4. 安装项目依赖: `npm install`
5. 启动开发服务器: `npm run dev`
6. 访问 http://localhost:5173 验证环境

**约束**: 确保所有团队成员使用相同的 Node.js 和 npm 版本

### 4.2 基础架构开发

**任务ID**: FE-002

**需求**: 实现前端基础架构

**输入**: 技术栈规范

**输出**: 基础架构代码

**步骤**: 
1. 使用 Vite 创建 Vue 3 + TypeScript 项目
2. 配置 Vue Router 实现路由管理
3. 配置 Pinia 实现状态管理
4. 配置 Axios 实现 API 调用
5. 配置 Ant Design Vue 实现 UI 组件库
6. 配置 ESLint 和 Prettier 实现代码规范
7. 配置 Jest 和 Vue Test Utils 实现单元测试

**约束**: 遵循技术栈规范，确保各组件版本兼容

### 4.3 用户认证功能实现

**任务ID**: FE-020

**需求**: 实现用户注册、登录、权限管理功能

**输入**: requirements.md 中的 2.2 节

**输出**: 完整的用户认证功能

**状态**: ✅ 已完成

**步骤**: 
- [x] 创建用户相关的 API 接口定义 (src/api/userService.ts)
   - [x] 实现登录、注册、获取用户信息、退出登录等接口
- [x] 创建用户状态管理 (src/store/userStore.ts)
   - [x] 使用 Pinia 管理用户认证状态
   - [x] 实现登录、注册、退出登录等操作
- [x] 开发登录页面 (src/views/auth/LoginView.vue)
   - [x] 实现登录表单和验证逻辑
   - [x] 添加记住密码和自动登录功能
- [x] 开发注册页面 (src/views/auth/RegisterView.vue)
   - [x] 实现注册表单和验证逻辑
   - [x] 添加密码复杂度验证
- [x] 实现基础布局 (src/layouts/BasicLayout.vue)
   - [x] 在顶部导航栏显示用户名
   - [x] 添加退出登录功能
- [x] 配置路由守卫
   - [x] 实现未登录用户访问受限页面时重定向到登录页面
   - [x] 实现已登录用户访问登录页面时重定向到主页

**验证**: 
- [x] 用户可以成功注册账号
- [x] 用户可以使用注册的账号登录系统
- [x] 登录后页面顶部显示用户名
- [x] 用户可以退出登录
- [x] 未登录用户无法访问受保护的页面

## 5. 功能模块开发

### 5.1 用户管理模块

**任务ID**: FE-010

**需求**: 实现用户注册、登录、权限管理功能

**输入**: requirements.md 中的 2.1 节和 2.7 节

**输出**: 登录页面、注册页面、认证状态管理

**状态**: ✅ 已完成

**功能点**: 
- [x] **FE-010-01**: 用户注册表单（包含用户名、密码、确认密码、首个患者信息绑定）
- [x] **FE-010-02**: 用户登录表单（包含用户名、密码、记住密码、自动登录选项）
- [x] **FE-010-03**: 密码复杂度验证（至少包含小写英文、大写英文、数字、特殊字符中的三种）
- [x] **FE-010-04**: 登录状态持久化存储
- [x] **FE-010-05**: 自动登录功能实现（依赖记住密码选项）
- [x] **FE-010-06**: 密码过期处理（24小时有效期）
- [x] **FE-010-07**: 登录状态安全管理（Token存储、加密等）
- [x] **FE-010-08**: 权限控制（基于角色）
- [x] **FE-010-09**: 记住密码功能
- [x] **FE-010-10**: 自动登录功能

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
  role: 'admin' | 'user';
}

// 登录响应
export interface LoginResponseData {
  accessToken: string;
  user: {
    id: number;
    username: string;
  };
}
```

**状态管理字段**:
```typescript
// Pinia 状态管理中的用户状态字段
const user = ref<User | null>(null);
const token = ref<string | null>(localStorage.getItem('token'));
const isuserenticated = ref<boolean>(!!token.value);
```

**API 接口**: 
- [x] POST /api/user/login: 用户登录
- [x] POST /api/user/register: 用户注册
- [x] POST /api/user/logout: 用户登出
- [x] GET /api/user/validate: 验证登录状态
- [x] GET /api/user/me: 获取当前用户信息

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

**实现细节**:
1. **用户认证状态管理**: 使用 Pinia 管理用户认证状态，包括用户信息、访问令牌和认证状态
2. **令牌存储**: 使用 localStorage 存储访问令牌，实现登录状态保持
3. **登录流程**: 
   - 用户提交登录表单
   - 调用登录 API 接口
   - 成功后存储访问令牌到 localStorage
   - 更新 Pinia 状态管理中的用户信息和认证状态
4. **退出登录流程**:
   - 调用后端退出登录 API 接口
   - 清除 localStorage 中的访问令牌
   - 重置 Pinia 状态管理中的用户信息和认证状态
5. **注册流程**:
   - 用户填写注册表单（包括用户名、密码、确认密码和首个患者信息）
   - 密码复杂度验证（至少包含小写英文、大写英文、数字、特殊字符中的三种）
   - 调用注册 API 接口
   - 成功后跳转到登录页面
6. **记住密码功能**: 使用 localStorage 存储用户名
7. **自动登录功能**: 检查 localStorage 中的自动登录标识

**状态管理字段说明**:
- `user`: 存储当前登录用户的信息，类型为 User 或 null
- `token`: 存储 JWT 访问令牌，从 localStorage 初始化
- `isAuthenticated`: 布尔值，表示用户是否已认证，根据 token 是否存在初始化

**UI/交互**: 
- 登录页面：表单验证、错误提示、加载状态、记住密码和自动登录选项
- 注册页面：表单验证、密码强度提示、患者信息绑定表单
- 自动登录：静默执行，显示加载提示，失败时引导用户重新登录
- 密码过期：明确提示用户登录状态已失效，引导用户重新输入密码
- 安全提示：在适当位置显示安全建议，增强用户安全意识
- 用户信息展示：在页面顶部导航栏显示用户名

### 5.2 患者管理模块

**任务ID**: FE-020

**需求**: 实现患者信息的增删改查功能

**输入**: requirements.md 中的 2.2 节

**输出**: 患者列表页面、患者详情页面、患者编辑表单

**状态**: ✅ 已完成

**当前进度**:
- [x] 患者管理基础页面结构搭建 (src/views/patient-management/index.vue)
- [x] 患者列表页面组件开发 (src/views/patient-management/PatientList.vue)
- [x] 患者表单模态框组件 (src/views/patient-management/PatientFormModal.vue)
- [x] 患者详情页面组件 (src/views/patient-management/PatientDetail.vue)
- [x] 患者 API 服务实现 (src/api/patientService.ts)
- [x] 患者类型定义 (src/api/patientTypes.ts)
- [x] 患者状态管理 (src/store/patientStore.ts)
- [x] 患者列表页面完善（添加搜索、分页、3×3宫格展示）
- [x] 患者表单验证和提交逻辑完善
- [x] 患者编辑和删除功能实现
- [x] 患者与用户关联逻辑完善
- [x] 患者详情页面数据缓存问题修复

**功能点**:
- [x] **FE-020-01**: 患者管理页面基础结构
- [x] **FE-020-02**: 患者列表展示组件
- [x] **FE-020-03**: 患者表单模态框组件
- [x] **FE-020-04**: 患者详情页面组件
- [x] **FE-020-05**: 患者 API 服务封装
- [x] **FE-020-06**: 患者状态管理
- [x] **FE-020-07**: 患者信息新增功能
- [x] **FE-020-08**: 患者信息编辑功能
- [x] **FE-020-09**: 患者信息删除（软删除）功能
- [x] **FE-020-10**: 患者搜索和分页功能
- [x] **FE-020-11**: 患者列表3×3宫格形式展示
- [x] **FE-020-12**: 患者详情页面路由监听和数据缓存修复

**数据结构**:
```typescript
// 患者信息
export interface Patient {
  id: number;
  userId: number;
  name: string;
  medicalRecordNumber: string;
  primaryIssue?: string;
  createdAt: string;
  updatedAt?: string;
  isDeleted: boolean;
  deletedAt?: string;
}

// 患者表单数据
export interface PatientFormData {
  name: string;
  medicalRecordNumber: string;
  primaryIssue?: string;
}

// 患者 API 响应
export interface PatientResponse {
  data: Patient[];
  total: number;
  page: number;
  pageSize: number;
}
```

**API 接口**:
- [x] GET /api/patients: 获取患者列表
- [x] POST /api/patients: 创建新患者
- [x] PUT /api/patients/:id: 更新患者信息
- [x] DELETE /api/patients/:id: 删除患者（软删除）
- [x] GET /api/patients/:id: 获取患者详情

**组件结构**:
- `patient-management/index.vue`: 患者管理主页面（当前为占位页面）
- `patient-management/PatientList.vue`: 患者列表页面
- `patient-management/PatientFormModal.vue`: 患者表单模态框
- `patient-management/PatientDetail.vue`: 患者详情页面

**状态管理**:
- `patientStore.ts`: 使用 Pinia 管理患者相关状态
  - `patients`: 患者列表数据
  - `currentPatient`: 当前选中的患者
  - `loading`: 加载状态
  - `total`: 数据总数

**验收完成**:
- [x] 患者列表页面：3×3宫格展示、搜索、分页功能正常
- [x] 患者表单：完整的验证规则、新增/编辑功能正常
- [x] 患者详情页面：完整信息展示、编辑删除功能正常
- [x] 数据缓存：路由切换时数据显示问题已修复
- [x] 前后端对接：所有API接口调用正常
- [x] 用户体验：加载状态、错误提示、操作反馈完善

### 5.3 模板管理模块

**任务ID**: FE-030

**需求**: 实现报告模板的管理功能

**输入**: requirements.md 中的 2.3 节

**输出**: 模板列表页面、模板创建/编辑页面

**状态**: ✅ 已完成

**当前进度**:
- [x] 模板列表页面组件开发 (src/views/template-management/TemplateList.vue)
- [x] 模板设计器组件开发 (src/views/template-management/TemplateDesigner.vue)
- [x] 模板预览组件开发 (src/views/template-management/TemplateDetail.vue)
- [x] 模板 API 服务实现 (src/api/templateService.ts)
- [x] 模板类型定义 (src/api/templateTypes.ts)
- [x] 模板状态管理 (src/store/templateStore.ts)
- [x] 模板管理问题修复和优化（按钮布局、错误处理、批量导入结果显示）

**功能点**:
- [x] **FE-030-01**: 模板列表展示和搜索
- [x] **FE-030-02**: 创建新模板（支持文本框、日期、下拉选择、DateTime 四种基础字段类型）
- [x] **FE-030-03**: 编辑现有模板
- [x] **FE-030-04**: 删除模板（软删除）
- [x] **FE-030-05**: 模板导入导出（JSON 格式）
- [x] **FE-030-06**: 通用模板支持和模板位置控制
- [x] **FE-030-07**: 检验项目列表特殊处理
- [x] **FE-030-08**: 模板管理用户体验优化（全选功能、批量操作、错误提示）

**高复杂度功能计划**:
- [ ] **FE-030-09**: 拖拽排序功能（字段可通过拖拽调整显示顺序）
- [ ] **FE-030-10**: 条件显示逻辑（基于其他字段值的条件显示）
- [ ] **FE-030-11**: 自定义验证规则（正则表达式和自定义验证函数）
- [ ] **FE-030-12**: 实时预览功能（设计时可实时预览表单效果）
- [ ] **FE-030-13**: 字段模板库（预设常用字段）

**开发计划**:
1. **第一阶段**: 基础页面和API对接（模板列表、基础CRUD）
2. **第二阶段**: 模板设计器核心功能（动态表单、字段类型）
3. **第三阶段**: 高复杂度功能实现（拖拽、条件显示、实时预览）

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

**验收完成**:
- [x] 模板列表页面：完整的模板展示、搜索筛选、分页功能正常
- [x] 模板设计器：支持多种字段类型、动态表单构建、字段配置功能正常
- [x] 模板详情页面：模板预览、编辑删除功能正常
- [x] 模板导入导出：单个和批量导入导出功能正常，错误处理完善
- [x] 用户体验优化：按钮布局合理、错误提示清晰、批量操作功能完善
- [x] 前后端对接：所有API接口调用正常，数据格式正确
- [x] 问题修复：批量导入结果显示、错误处理、Vue组件警告等问题已解决

### 5.4 报告管理模块

**任务ID**: FE-040

**需求**: 实现报告的创建、管理功能

**输入**: requirements.md 中的 2.4 节

**输出**: 报告列表页面、报告创建/编辑页面、报告详情页面

**状态**: ⏳ 未开始

**当前进度**:
- [x] 报告管理基础页面结构搭建 (src/views/report-management/index.vue)
- [ ] 报告列表页面组件开发
- [ ] 报告创建/编辑表单组件开发
- [ ] 报告详情页面组件开发
- [ ] 报告 API 服务实现
- [ ] 报告类型定义
- [ ] 报告状态管理

**功能点**:
- [ ] **FE-040-01**: 报告列表展示和搜索
- [ ] **FE-040-02**: 手动填写报告（基于预定义表单模板的动态表单）
- [ ] **FE-040-03**: 报告信息编辑
- [ ] **FE-040-04**: 报告删除（软删除）

**二期功能**:
- [ ] **FE-040-10**: 报告上传与解析（PDF 格式）
- [ ] **FE-040-11**: 定时任务下载报告配置
- [ ] **FE-040-12**: 本地批量解析配置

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