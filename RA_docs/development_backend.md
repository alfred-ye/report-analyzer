# 后端开发流程文档

> 文档版本号：v0.0.4
>
> 更新日期：2025-11-18

## 1. 项目概述

本项目是一个基于 Node.js + Koa.js + SQLite 的医疗检验报告管理分析 Web 应用后端部分。系统旨在提供用户管理、患者管理、报告管理、模板管理、检验项目标准化、预存数据管理和趋势分析等功能的 API 服务。

## 2. 技术栈

- **核心框架**：Node.js + Koa.js
- **语言**：TypeScript
- **数据库**：SQLite
- **ORM**：Sequelize
- **认证**：JWT (JSON Web Token)
- **API 文档**：Swagger/OpenAPI
- **日志**：Winston
- **容器化**：Docker
- **测试**：Jest

## 3. 目录结构

```text
├── src/
│   ├── config/            # 配置文件
│   ├── controllers/       # 控制器
│   ├── middlewares/       # 中间件
│   ├── models/            # 数据模型
│   ├── routes/            # 路由配置
│   ├── services/          # 业务服务
│   ├── utils/             # 工具函数
│   ├── validations/       # 数据验证
│   ├── app.ts             # Koa.js 应用配置
│   └── server.ts          # 服务器入口文件
├── database/
│   ├── migrations/        # 数据库迁移
│   └── seeders/           # 数据库种子数据
├── tests/
│   ├── unit/              # 单元测试
│   └── integration/       # 集成测试
├── Dockerfile             # Docker 构建文件
├── docker-compose.yml     # Docker Compose 配置 (可选，SQLite 可直接运行)
├── tsconfig.json          # TypeScript 配置
└── package.json           # 项目依赖
```

## 4. 开发流程

### 4.1 环境搭建

**任务ID**: BE-001

**需求**: 搭建后端开发环境

**输入**: 需求文档、架构文档

**输出**: 初始化的项目结构、安装必要依赖

**状态**: ✅ 已完成

**步骤**: 
- [x] 初始化 Node.js + TypeScript 项目
- [x] 安装 Koa.js、Sequelize、SQLite 驱动等核心依赖
- [x] 配置 TypeScript、ESLint 等开发工具
- [x] 创建基本的目录结构
- [x] 配置数据库连接

**约束**: 遵循 Node.js 最佳实践和 TypeScript 类型安全

### 4.2 基础架构开发

**任务ID**: BE-002

**需求**: 开发后端基础架构

**输入**: 架构文档

**输出**: Koa.js 应用、中间件、错误处理、认证系统

**状态**: ✅ 已完成

**步骤**: 
- [x] 配置 Koa.js 应用（中间件、路由）
- [x] 实现 JWT 认证系统（双 Token 机制）
- [x] 开发错误处理中间件
- [x] 配置日志系统
- [x] 实现 CSRF 防护机制
- [x] 实现全局异常捕获机制

**约束**: 遵循 RESTful API 设计规范；确保认证安全

## 5. 功能模块开发

### 5.1 用户管理模块

**任务ID**: BE-010

**需求**: 实现用户注册、登录、认证相关功能

**输入**: requirements.md 中的 2.1 节

**输出**: 用户认证 API、用户管理服务

**状态**: ✅ 已完成

**当前进度**:
- [x] 用户实体模型定义 (src/models/entities/user.entity.ts)
- [x] 用户 DTO 定义 (src/models/dtos/user.dto.ts)
- [x] 用户数据访问层 (src/repositories/user.repository.ts)
- [x] 用户业务服务层 (src/services/user.service.ts)
- [x] 用户控制器层 (src/controllers/user.controller.ts)
- [x] 用户路由配置 (src/routes/user.routes.ts)
- [x] JWT 工具函数实现 (src/utils/jwt.utils.ts)
- [x] 时区工具函数 (src/utils/timezone.utils.ts)
- [x] 认证中间件 (src/middleware/auth.middleware.ts)
- [x] CSRF 中间件 (src/middleware/csrf.middleware.ts)

**功能点**:
- [x] **BE-010-01**: 用户注册（包含密码加盐哈希存储）
- [x] **BE-010-02**: 用户登录（返回 JWT Token）
- [x] **BE-010-03**: 密码复杂度验证（至少包含小写英文、大写英文、数字、特殊字符中的三种）
- [x] **BE-010-04**: 会话管理（JWT Token 验证）
- [x] **BE-010-05**: 用户信息管理
- [x] **BE-010-06**: JWT 双 Token 机制（Access Token + Refresh Token）
- [x] **BE-010-07**: CSRF Token 防护机制
- [x] **BE-010-08**: 用户登出功能

**数据模型**: 
```typescript
// User 模型
@Table({ tableName: 'users' })
export class User extends Model<User> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  username: string;

  @Column
  password: string;

  @Column
  salt: string;

  @Column
  isDeleted: boolean;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}
```

**API 接口**: 
- POST /api/auth/register: 用户注册
  - 输入: { username, password, confirmPassword, patientInfo }
  - 输出: { userId, message }
- POST /api/auth/login: 用户登录
  - 输入: { username, password }
  - 输出: { accessToken, refreshToken, userInfo }
- POST /api/auth/refresh: 刷新 Access Token
  - 输入: { refreshToken }
  - 输出: { accessToken, refreshToken }
- POST /api/auth/logout: 用户登出
  - 输入: 无
  - 输出: { message }
- GET /api/users/csrf-token: 获取 CSRF Token
  - 输入: 无
  - 输出: { csrfToken }
- GET /api/users/profile: 获取当前用户信息
  - 输入: 无（需 JWT Token）
  - 输出: { userInfo }
- GET /api/users/:id: 获取用户信息
  - 输入: 用户 ID
  - 输出: 用户信息

**中间件**: 
- authMiddleware: JWT Token 验证
- passwordComplexityValidator: 密码复杂度验证
- csrfMiddleware: CSRF Token 验证
- errorHandler: 全局错误处理

### 5.2 患者管理模块

**任务ID**: BE-020

**需求**: 实现患者信息的增删改查功能

**输入**: requirements.md 中的 2.2 节

**输出**: 患者管理 API、患者服务

**状态**: ✅ 已完成

**当前进度**:
- [x] 患者实体模型定义 (src/models/entities/patient.entity.ts)
- [x] 患者 DTO 定义 (src/models/dtos/patient.dto.ts)
- [x] 患者数据访问层 (src/repositories/patient.repository.ts)
- [x] 患者业务服务层 (src/services/patient.service.ts)
- [x] 患者控制器层 (src/controllers/patient.controller.ts)
- [x] 患者路由配置 (src/routes/patient.routes.ts)
- [x] 患者与用户关联模型实现

**功能点**:
- [x] **BE-020-01**: 患者信息新增
- [x] **BE-020-02**: 患者信息查询（分页、搜索）
- [x] **BE-020-03**: 患者信息更新
- [x] **BE-020-04**: 患者信息软删除
- [x] **BE-020-05**: 用户与患者的关联管理

**实现架构**:
- **模型层**: 使用 Sequelize ORM 定义患者实体，支持软删除和用户关联
- **数据访问层**: 实现患者数据的 CRUD 操作和查询逻辑
- **服务层**: 处理患者业务逻辑，包括数据验证、权限控制
- **控制器层**: 处理 HTTP 请求和响应，参数验证
- **路由层**: 配置 RESTful API 路由，集成认证和 CSRF 防护

**数据模型**: 
```typescript
// Patient 模型
@Table({ tableName: 'patients' })
export class Patient extends Model<Patient> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

  @Column
  medicalRecordNumber: string;

  @Column
  primaryIssue: string;

  @Column
  isDeleted: boolean;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

// UserPatient 模型
@Table({ tableName: 'user_patients' })
export class UserPatient extends Model<UserPatient> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => User)
  @Column
  userId: number;

  @ForeignKey(() => Patient)
  @Column
  patientId: number;

  @Column
  isPrimary: boolean;

  @CreatedAt
  createdAt: Date;
}
```

**API 接口**: 
- GET /api/patients: 获取患者列表
  - 输入: { page, pageSize, search }
  - 输出: { data: [患者列表], total, page, pageSize }
- POST /api/patients: 创建新患者
  - 输入: 患者信息
  - 输出: 创建的患者信息
- PUT /api/patients/:id: 更新患者信息
  - 输入: 患者 ID, 更新的患者信息
  - 输出: 更新后的患者信息
- DELETE /api/patients/:id: 软删除患者
  - 输入: 患者 ID
  - 输出: { message }
- GET /api/patients/:id: 获取患者详情
  - 输入: 患者 ID
  - 输出: 患者详情

### 5.3 模板管理模块

**任务ID**: BE-030

**需求**: 实现报告模板的管理功能

**输入**: requirements.md 中的 2.3 节

**输出**: 模板管理 API、模板服务

**状态**: ✅ 已完成

**当前进度**:
- [x] 医院实体模型设计 (src/models/entities/hospital.entity.ts)
- [x] 报告模板实体模型设计 (src/models/entities/reportTemplate.entity.ts)
- [x] 模板字段实体模型设计 (src/models/entities/templateField.entity.ts)
- [x] 模板 DTO 定义 (src/models/dtos/template.dto.ts)
- [x] 模板数据访问层 (src/repositories/template.repository.ts)
- [x] 模板业务服务层 (src/services/template.service.ts)
- [x] 模板控制器层 (src/controllers/template.controller.ts)
- [x] 模板路由配置 (src/routes/template.routes.ts)

**功能点**:
- [x] **BE-030-01**: 模板的增删改查
- [x] **BE-030-02**: 模板字段的管理
- [x] **BE-030-03**: 模板的导入导出（JSON 格式）
- [x] **BE-030-04**: 通用模板支持
- [x] **BE-030-05**: 医院与模板的关联管理

**开发计划**:
1. **第一阶段**: 数据模型设计和基础CRUD
2. **第二阶段**: 高级功能（导入导出、通用模板）
3. **第三阶段**: 检验项目列表特殊处理

**数据模型**: 
```typescript
// Hospital 模型
@Table({ tableName: 'hospitals' })
export class Hospital extends Model<Hospital> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

  @Column
  address?: string;

  @CreatedAt
  createdAt: Date;
}

// ReportTemplate 模型
@Table({ tableName: 'report_templates' })
export class ReportTemplate extends Model<ReportTemplate> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Hospital)
  @Column
  hospitalId: number;

  @Column
  templateName: string;

  @Column
  templateType: string;

  @Column
  reportType: string;

  @Column
  description?: string;

  @Column
  isActive: boolean;

  @Column
  commonTemplateId?: number;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

// TemplateField 模型
@Table({ tableName: 'template_fields' })
export class TemplateField extends Model<TemplateField> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => ReportTemplate)
  @Column
  templateId: number;

  @Column
  fieldName: string;

  @Column
  fieldType: string;

  @Column
  displayName?: string;

  @Column
  isRequired: boolean;

  @Column
  displayOrder?: number;

  @Column
  sectionType?: string;

  @Column
  validationRule?: string;

  @Column
  formOptions?: string;

  @Column
  extractionMethod?: string;

  @Column
  extractionParameters?: string;
}
```

**API 接口**: 
- GET /api/templates: 获取模板列表
  - 输入: { hospitalId, reportType, search }
  - 输出: { data: [模板列表], total }
- POST /api/templates: 创建新模板
  - 输入: 模板信息及字段列表
  - 输出: 创建的模板信息
- PUT /api/templates/:id: 更新模板
  - 输入: 模板 ID, 更新的模板信息
  - 输出: 更新后的模板信息
- DELETE /api/templates/:id: 软删除模板
  - 输入: 模板 ID
  - 输出: { message }
- POST /api/templates/import: 导入模板
  - 输入: JSON 格式的模板数据
  - 输出: 导入的模板信息
- GET /api/templates/export/:id: 导出模板
  - 输入: 模板 ID
  - 输出: JSON 格式的模板数据

### 5.4 报告管理模块

**任务ID**: BE-040

**需求**: 实现报告的创建、管理功能

**输入**: requirements.md 中的 2.4 节

**输出**: 报告管理 API、报告服务

**状态**: ⏳ 未开始

**功能点**: 
- [ ] **BE-040-01**: 报告的增删改查
- [ ] **BE-040-02**: 报告项目的管理
- [ ] **BE-040-03**: 报告搜索和分页

**二期功能**: 
- [ ] **BE-040-10**: PDF 报告解析服务
- [ ] **BE-040-11**: 医院报告下载服务
- [ ] **BE-040-12**: 本地报告扫描服务
- [ ] **BE-040-13**: 定时任务管理服务

**数据模型**: 
```typescript
// Report 模型
@Table({ tableName: 'reports' })
export class Report extends Model<Report> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Patient)
  @Column
  patientId: number;

  @ForeignKey(() => ReportTemplate)
  @Column
  templateId?: number;

  @Column
  reportType: string;

  @Column
  reportDate: Date;

  @Column
  caseNumber?: string;

  @Column
  sampleNumber?: string;

  @Column
  sampleType?: string;

  @Column
  department?: string;

  @Column
  collectionTime?: Date;

  @Column
  receiveTime?: Date;

  @Column
  reviewTime?: Date;

  @Column
  detectionMethod?: string;

  @Column
  isDeleted: boolean;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

// ReportItem 模型
@Table({ tableName: 'report_items' })
export class ReportItem extends Model<ReportItem> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Report)
  @Column
  reportId: number;

  @Column
  testItem: string;

  @Column
  result: string;

  @Column
  referenceRange?: string;

  @Column
  unit?: string;
}
```

**API 接口**: 
- GET /api/reports: 获取报告列表
  - 输入: { patientId, reportType, page, pageSize, search }
  - 输出: { data: [报告列表], total, page, pageSize }
- POST /api/reports: 创建新报告
  - 输入: 报告信息及报告项目列表
  - 输出: 创建的报告信息
- PUT /api/reports/:id: 更新报告
  - 输入: 报告 ID, 更新的报告信息
  - 输出: 更新后的报告信息
- DELETE /api/reports/:id: 软删除报告
  - 输入: 报告 ID
  - 输出: { message }
- GET /api/reports/:id: 获取报告详情
  - 输入: 报告 ID
  - 输出: 报告详情（包含报告项目）

### 5.5 检验项目标准化模块

**任务ID**: BE-050

**需求**: 实现检验项目的标准化管理

**输入**: requirements.md 中的 2.5 节

**输出**: 检验项目标准化 API、映射服务

**状态**: ⏳ 未开始

**功能点**: 
- [ ] **BE-050-01**: 标准检验项目管理
- [ ] **BE-050-02**: 检验项目映射关系管理
- [ ] **BE-050-03**: 映射规则管理
- [ ] **BE-050-04**: 自动映射功能

**数据模型**: 
```typescript
// TestItemStandard 模型
@Table({ tableName: 'test_item_standards' })
export class TestItemStandard extends Model<TestItemStandard> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  standardName: string;

  @Column
  description?: string;

  @Column
  unit?: string;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

// TestItemMapping 模型
@Table({ tableName: 'test_item_mappings' })
export class TestItemMapping extends Model<TestItemMapping> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => TestItemStandard)
  @Column
  standardItemId: number;

  @Column
  originalName: string;

  @Column
  hospitalId?: number;

  @Column
  similarityScore?: number;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}
```

**API 接口**: 
- GET /api/test-items/standards: 获取标准检验项目列表
  - 输入: { page, pageSize, search }
  - 输出: { data: [标准检验项目列表], total, page, pageSize }
- POST /api/test-items/mappings: 创建映射关系
  - 输入: 映射关系信息
  - 输出: 创建的映射关系
- GET /api/test-items/mappings: 获取映射关系列表
  - 输入: { hospitalId, search }
  - 输出: { data: [映射关系列表], total }
- PUT /api/test-items/mappings/:id: 更新映射关系
  - 输入: 映射关系 ID, 更新的映射关系信息
  - 输出: 更新后的映射关系
- POST /api/test-items/auto-map: 自动映射检验项目
  - 输入: { hospitalId, testItems: [] }
  - 输出: { mappings: [] }

### 5.6 趋势分析模块

**任务ID**: BE-060

**需求**: 实现检验项目历史数据的趋势分析功能

**输入**: requirements.md 中的 2.7 节

**输出**: 趋势分析 API、分析服务

**状态**: ⏳ 未开始

**功能点**: 
- [ ] **BE-060-01**: 历史数据查询
- [ ] **BE-060-02**: 趋势数据计算
- [ ] **BE-060-03**: 异常数据识别
- [ ] **BE-060-04**: 趋势预测（线性回归）
- [ ] **BE-060-05**: 时间维度数据聚合

**API 接口**: 
- GET /api/analysis/trend: 获取趋势分析数据
  - 输入: { patientId, testItemId, timeDimension, startDate, endDate }
  - 输出: { data: [趋势数据点], metadata }
- GET /api/analysis/prediction: 获取趋势预测数据
  - 输入: { patientId, testItemId, predictionDays }
  - 输出: { data: [预测数据点] }
- GET /api/analysis/compare: 对比分析
  - 输入: { patientIds: [], testItemIds: [], timeRange }
  - 输出: { comparisonResults }

## 6. 安全设计

**任务ID**: BE-SEC

**需求**: 实现系统安全机制

**输入**: requirements.md 中的非功能性需求部分

**输出**: 安全机制实现

**状态**: ✅ 已完成

**功能点**: 
- [x] **BE-SEC-01**: HTTPS 传输加密
- [x] **BE-SEC-02**: 敏感数据存储加密（如患者身份证号、手机号等）
- [x] **BE-SEC-03**: JWT Token 认证加密
- [x] **BE-SEC-04**: 密码加盐哈希存储
- [x] **BE-SEC-05**: 防 SQL 注入
- [x] **BE-SEC-06**: 防 XSS 攻击
- [x] **BE-SEC-07**: 接口权限控制
- [x] **BE-SEC-08**: 请求频率限制

## 7. 部署流程

**任务ID**: BE-999

**需求**: 后端项目构建和部署

**输入**: 完成的后端代码

**输出**: 可执行的应用包或 Docker 容器

**状态**: ✅ 已完成

**步骤**: 
- [x] 构建项目（`npm run build`）
- [x] （可选）构建 Docker 镜像
- [x] （可选）配置 Docker Compose 文件并运行容器化服务
- [x] 配置 Nginx 反向代理
- [x] 确保 SQLite 数据库文件有正确的读写权限

**约束**: 确保容器化环境符合生产要求

## 8. 开发规范

**状态**: ✅ 已完成

1. [x] **代码规范**：遵循 Node.js 最佳实践和 TypeScript 类型安全
2. [x] **命名规范**：使用清晰、语义化的命名
3. [x] **提交规范**：使用语义化提交信息
4. [x] **文档规范**：为 API 接口和核心功能提供文档
5. [x] **测试规范**：编写单元测试和集成测试，覆盖率不低于 80%
6. [x] **日志规范**：记录关键操作和错误日志

## 9. 风险与应对

**状态**: ✅ 已完成

1. [x] **数据安全风险**：实现数据加密、访问控制等安全机制
2. [x] **性能风险**：优化数据库查询、实现缓存机制
3. [x] **可扩展性风险**：采用模块化设计，便于未来功能扩展
4. [x] **可靠性风险**：实现数据备份和恢复机制
5. [x] **合规性风险**：确保系统符合医疗数据隐私相关法规