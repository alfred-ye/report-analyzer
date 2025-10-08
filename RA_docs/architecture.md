# 系统架构文档

> 文档版本号：v0.0.2
>
> 更新日期：2025-10-08

## 1. 系统概述

本项目是一个基于前后端分离架构的Web应用程序，前端采用 Vue 3 + TypeScript 技术栈，后端采用 Node.js + Koa.js 技术栈，数据库使用 SQLite。系统旨在帮助用户管理和分析医疗检验报告。

### 1.1 技术栈概览

- **前端**：Vue 3 + TypeScript + Vite + Ant Design Vue + Pinia + Axios
- **后端**：Node.js + Koa.js + SQLite + Sequelize ORM
- **部署**：Docker 容器化部署

## 2. 系统架构设计

### 2.1 整体架构图

```text
┌─────────────────────────────────────────────────────────────────────┐
│                              Browser                                │
├─────────────────────────────────────────────────────────────────────┤
│                      Frontend (Vue 3 SPA)                           │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                        View Layer                            │  │
│  │  (Vue Components, Ant Design Vue, Chart.js)                  │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │                     State Management                         │  │
│  │                    (Pinia Stores)                            │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │                        Services                              │  │
│  │              (API Services, Utilities)                       │  │
│  └──────────────────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────────────────┤
│                        HTTP/HTTPS API                           │
├─────────────────────────────────────────────────────────────────────┤
│                      Backend (Node.js)                            │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                     Controllers                              │  │
│  │         (Request Handlers, Validation)                       │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │                       Services                               │  │
│  │      (Business Logic, Data Processing)                       │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │                     Data Access                              │  │
│  │        (Repositories, Sequelize Models)                      │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │                   External Services                          │  │
│  │      (PDF Parser, Authentication)                            │  │
│  └──────────────────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────────────────┤
│                         SQLite Database                           │
└─────────────────────────────────────────────────────────────────────┘
```

### 2.2 前端架构

#### 2.2.1 技术栈

- **核心框架**：Vue 3 + Composition API
- **语言**：TypeScript
- **构建工具**：Vite
- **UI 组件库**：Ant Design Vue
- **状态管理**：Pinia
- **HTTP 客户端**：Axios
- **图表展示**：Chart.js (用于趋势分析图表)

#### 2.2.2 架构模式

系统采用分层架构设计，遵循组件化开发模式，确保各层职责清晰、易于维护和扩展。

##### 架构层次说明

```
┌─────────────────────────────────────┐
│              Views                  │
│ (Vue Components, Pages)            │
├─────────────────────────────────────┤
│              State Management       │
│  (Pinia Stores)                    │
├─────────────────────────────────────┤
│              Services               │
│  (API Services, Utilities)         │
├─────────────────────────────────────┤
│              UI Components          │
│  (Ant Design Vue, Custom Components)│
└─────────────────────────────────────┘
```

#### 2.2.3 核心组件

1. **视图层 (Views)**
   - 负责用户交互和数据展示
   - 使用 Vue 3 实现现代化 Web 应用界面
   - 集成 Ant Design Vue 组件库，提供丰富的现代化 UI 组件
   - 采用组件化开发模式实现数据绑定和事件处理
   - **界面架构**：采用三区域布局设计（顶部栏、左侧菜单、内容区）
   - **路由机制**：使用 Vue Router 实现页面路由和状态管理

2. **状态管理层 (State Management)**
   - 使用 Pinia 实现全局状态管理
   - 管理用户登录状态、患者信息、报告数据等全局状态
   - 提供响应式数据流，确保数据一致性

3. **服务层 (Services)**
   - 封装 API 调用，提供统一的数据访问接口
   - 处理 HTTP 请求和响应
   - 实现业务逻辑处理

4. **UI 组件层 (UI Components)**
   - 使用 Ant Design Vue 组件库构建用户界面
   - 开发自定义组件以满足特定需求

### 2.3 后端架构

#### 2.3.1 技术栈

- **核心框架**：Node.js + Koa.js
- **数据库**：SQLite
- **ORM 框架**：Sequelize
- **PDF 处理**：pdf-parse (用于 PDF 报告解析)
- **JWT**：用于用户身份验证

#### 2.3.2 架构模式

系统采用分层架构设计，遵循 MVC 模式，确保各层职责清晰、易于维护和扩展。

##### 架构层次说明

```
┌─────────────────────────────────────┐
│              Controllers            │
│ (Request Handlers, Validation)      │
├─────────────────────────────────────┤
│              Services               │
│  (Business Logic, Data Processing)  │
├─────────────────────────────────────┤
│              Data Access            │
│  (Repositories, Sequelize Models)   │
├─────────────────────────────────────┤
│              Data Storage           │
│        (SQLite Database)            │
└─────────────────────────────────────┘
```

#### 2.3.3 核心组件

1. **控制器层 (Controllers)**
   - 负责处理 HTTP 请求和响应
   - 实现请求参数验证和数据转换
   - 调用服务层处理业务逻辑

2. **服务层 (Services)**
   - 实现核心业务逻辑
   - 协调各领域服务完成复杂业务操作
   - 处理数据转换和业务规则

3. **数据访问层 (Data Access Layer)**
   - 使用 Sequelize 实现数据持久化
   - 封装数据库操作，提供统一的数据访问接口
   - 实现仓储模式管理实体对象

4. **外部服务层 (External Services)**
   - PDF 解析服务：使用 pdf-parse 库解析检验报告
   - 身份验证服务：使用 JWT 实现用户身份验证
   - 加密服务：提供数据加密和解密功能
     - 传输加密：使用 HTTPS 协议加密客户端与服务器之间的数据传输
     - 存储加密：对敏感数据（如患者姓名、身份证号、具体检验数值等）在数据库中进行加密存储
     - 密码加密：用户密码采用加盐哈希存储，不可逆，确保密码安全

### 2.4 数据库设计

#### 2.4.1 概述

本系统使用 SQLite 作为数据库管理系统，通过 Sequelize ORM 框架进行数据访问。数据库设计遵循关系型数据库设计原则，确保数据的一致性和完整性。

#### 2.4.2 数据库表结构

##### 1. 用户表 (User)

| 字段名       | 类型     | 约束                                | 描述                             |
| ------------ | -------- | ----------------------------------- | -------------------------------- |
| id           | INTEGER  | PRIMARY KEY, AUTOINCREMENT          | 用户唯一标识                     |
| username     | TEXT     | NOT NULL, UNIQUE                    | 用户名，用于登录                 |
| passwordHash | TEXT     | NOT NULL                            | 密码哈希值，用于安全存储用户密码 |
| createdAt    | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 用户创建时间                     |

##### 2. 患者表 (Patient)

| 字段名              | 类型     | 约束                                | 描述                                 |
| ------------------- | -------- | ----------------------------------- | ------------------------------------ |
| id                  | INTEGER  | PRIMARY KEY, AUTOINCREMENT          | 患者唯一标识                         |
| name                | TEXT     | NOT NULL                            | 患者姓名                             |
| medicalRecordNumber | TEXT     | NOT NULL, UNIQUE                    | 病案号，在系统范围内唯一             |
| primaryIssue        | TEXT     | NULL                                | 主要问题                             |
| createdAt           | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 患者信息创建时间                     |
| isDeleted           | BOOLEAN  | NOT NULL, DEFAULT 0                 | 删除标记，0 表示未删除，1 表示已删除 |
| deletedAt           | DATETIME | NULL                                | 删除时间，仅在软删除时填写           |

##### 3. 用户患者关联表 (UserPatient)

| 字段名       | 类型     | 约束                                | 描述     |
| ------------ | -------- | ----------------------------------- | -------- |
| userId       | INTEGER  | FOREIGN KEY(User.id)                | 用户 ID  |
| patientId    | INTEGER  | FOREIGN KEY(Patient.id)             | 患者 ID  |
| associatedAt | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 关联时间 |

##### 4. 医院表 (Hospital)

| 字段名       | 类型     | 约束                                | 描述                             |
| ------------ | -------- | ----------------------------------- | -------------------------------- |
| id           | INTEGER  | PRIMARY KEY, AUTOINCREMENT          | 医院唯一标识                     |
| hospitalName | TEXT     | NOT NULL                            | 医院名称                         |
| hospitalCode | TEXT     | NOT NULL, UNIQUE                    | 医院代码，如"FirstAffilHospital" |
| createdAt    | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 创建时间                         |

##### 5. 报告模板表 (ReportTemplate)

| 字段名           | 类型     | 约束                                | 描述                                        |
| ---------------- | -------- | ----------------------------------- | ------------------------------------------- |
| id               | INTEGER  | PRIMARY KEY, AUTOINCREMENT          | 模板唯一标识                                |
| hospitalId       | INTEGER  | FOREIGN KEY(Hospital.id)            | 关联的医院 ID                               |
| templateName     | TEXT     | NOT NULL                            | 模板名称                                    |
| templateType     | TEXT     | NOT NULL                            | 模板类型（form-表单模板，pdf-PDF 解析模板） |
| reportType       | TEXT     | NOT NULL                            | 报告类型                                    |
| description      | TEXT     | NULL                                | 模板描述                                    |
| isActive         | BOOLEAN  | NOT NULL, DEFAULT 1                 | 激活状态，0 表示未激活，1 表示激活          |
| commonTemplateId | INTEGER  | FOREIGN KEY(ReportTemplate.id)      | 关联的通用模板 ID，用于模板组合             |
| createdAt        | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 创建时间                                    |
| updatedAt        | DATETIME | NULL                                | 更新时间                                    |

##### 6. 模板字段表 (TemplateField)

| 字段名               | 类型    | 约束                           | 描述                                         |
| -------------------- | ------- | ------------------------------ | -------------------------------------------- |
| id                   | INTEGER | PRIMARY KEY, AUTOINCREMENT     | 字段唯一标识                                 |
| templateId           | INTEGER | FOREIGN KEY(ReportTemplate.id) | 关联的模板 ID                                |
| fieldName            | TEXT    | NOT NULL                       | 字段名称（内部标识）                         |
| fieldType            | TEXT    | NOT NULL                       | 字段类型（文本、日期、数值、选择框等）       |
| displayName          | TEXT    | NULL                           | 显示名称（用于界面展示）                     |
| isRequired           | BOOLEAN | NOT NULL, DEFAULT 0            | 是否必填                                     |
| displayOrder         | INTEGER | NULL                           | 显示顺序                                     |
| sectionType          | TEXT    | NULL                           | 区域类型（header-头部，footer-尾部，NULL-主体） |
| validationRule       | TEXT    | NULL                           | 验证规则（正则表达式或验证逻辑）             |
| formOptions          | TEXT    | NULL                           | 表单选项（JSON 格式，包含选择框选项等）      |
| extractionMethod     | TEXT    | NULL                           | 提取方法（坐标、正则表达式等，PDF 字段专用） |
| extractionParameters | TEXT    | NULL                           | 提取参数（JSON 格式，PDF 字段专用）          |

##### 7. 报告表 (Report)

| 字段名          | 类型     | 约束                       | 描述                                 |
| --------------- | -------- | -------------------------- | ------------------------------------ |
| id              | INTEGER  | PRIMARY KEY, AUTOINCREMENT | 报告唯一标识                         |
| patientId       | INTEGER  | FOREIGN KEY(Patient.id)    | 关联的患者 ID                        |
| reportType      | TEXT     | NOT NULL                   | 报告类型                             |
| reportDate      | DATE     | NOT NULL                   | 报告日期                             |
| caseNumber      | TEXT     | NULL                       | 病案号                               |
| sampleNumber    | TEXT     | NULL                       | 样本号                               |
| sampleType      | TEXT     | NULL                       | 样本类型                             |
| department      | TEXT     | NULL                       | 科室                                 |
| collectionTime  | DATETIME | NULL                       | 采集时间                             |
| receiveTime     | DATETIME | NULL                       | 接收时间                             |
| reviewTime      | DATETIME | NULL                       | 审核时间                             |
| detectionMethod | TEXT     | NULL                       | 检测方法                             |
| isDeleted       | BOOLEAN  | NOT NULL, DEFAULT 0        | 删除标记，0 表示未删除，1 表示已删除 |
| deletedAt       | DATETIME | NULL                       | 删除时间，仅在软删除时填写           |

##### 8. 报告项目表 (ReportItem)

| 字段名         | 类型    | 约束                       | 描述                     |
| -------------- | ------- | -------------------------- | ------------------------ |
| id             | INTEGER | PRIMARY KEY, AUTOINCREMENT | 项目唯一标识             |
| reportId       | INTEGER | FOREIGN KEY(Report.id)     | 关联的报告 ID            |
| testItem       | TEXT    | NOT NULL                   | 检验项目名称（原始名称） |
| result         | TEXT    | NOT NULL                   | 检验结果                 |
| referenceRange | TEXT    | NULL                       | 参考值范围               |
| unit           | TEXT    | NULL                       | 单位                     |

##### 9. 检验项目标准映射表 (TestItemMapping)

| 字段名        | 类型     | 约束                                | 描述                                         |
| ------------- | -------- | ----------------------------------- | -------------------------------------------- |
| id            | INTEGER  | PRIMARY KEY, AUTOINCREMENT          | 映射唯一标识                                 |
| rawName       | TEXT     | NOT NULL, UNIQUE                    | 报告中的原始名称，系统首次遇到时需要用户确认 |
| standardName  | TEXT     | NOT NULL                            | 标准名称，用于统一识别和趋势分析             |
| standardCode  | TEXT     | NULL                                | 标准检验项目编码                             |
| category      | TEXT     | NULL                                | 检验项目分类                                 |
| unit          | TEXT     | NULL                                | 检验项目单位                                 |
| referenceRange| TEXT     | NULL                                | 参考范围                                     |
| description   | TEXT     | NULL                                | 项目描述                                     |
| isActive      | BOOLEAN  | NOT NULL, DEFAULT 1                 | 激活状态                                     |
| createdAt     | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 创建时间                                     |
| updatedAt     | DATETIME | NULL                                | 更新时间                                     |

## 3. 系统交互流程

### 3.1 用户登录流程

```mermaid
sequenceDiagram
    participant B as Browser
    participant F as Frontend
    participant API as Backend API
    participant DB as Database
    
    B->>F: 用户访问系统
    F->>F: 检查本地存储的登录状态
    alt 存在有效登录状态
        F->>B: 直接进入主界面
    else 无有效登录状态
        F->>B: 显示登录页面
        B->>F: 用户填写登录表单
        F->>API: 发送登录请求(/auth/login)
        API->>DB: 查询用户信息
        DB-->>API: 返回用户数据
        API->>API: 验证密码
        alt 验证成功
            API->>F: 返回JWT Token
            F->>F: 存储Token到本地存储
            F->>B: 进入主界面
        else 验证失败
            API->>F: 返回错误信息
            F->>B: 显示错误提示
        end
    end
```

### 3.2 报告上传与解析流程

```mermaid
sequenceDiagram
    participant B as Browser
    participant F as Frontend
    participant API as Backend API
    participant DB as Database
    participant PDF as PDF Parser
    
    B->>F: 选择PDF文件上传
    F->>API: 发送文件上传请求(/reports/upload)
    API->>API: 保存文件到临时位置
    API->>PDF: 调用PDF解析服务
    PDF->>PDF: 解析PDF内容
    PDF-->>API: 返回解析结果
    API->>API: 处理检验项目标准化映射
    API->>DB: 查询或创建检验项目映射
    DB-->>API: 返回映射结果
    API->>DB: 保存报告数据
    DB-->>API: 返回保存结果
    API-->>F: 返回处理结果
    F->>F: 更新界面显示报告列表
    F->>B: 显示上传成功提示
```

### 3.3 数据查询流程

```mermaid
sequenceDiagram
    participant B as Browser
    participant F as Frontend
    participant API as Backend API
    participant DB as Database
    
    B->>F: 访问患者报告页面
    F->>API: 发送获取报告列表请求(/reports?patientId=123)
    API->>DB: 查询数据库
    DB-->>API: 返回报告数据
    API->>API: 处理模板字段组合（合并通用模板字段）
    API->>API: 处理检验项目标准化映射
    API-->>F: 返回报告列表
    F->>F: 渲染报告列表界面
    F->>B: 显示报告列表
```

## 4. 部署架构

本项目采用 Docker 容器化部署方案，以确保在不同环境中的一致性和可移植性。

### 4.1 部署组件

- **前端应用**：Vue.js 单页应用，构建为静态文件
- **后端服务**：Node.js + Koa.js API 服务
- **数据库**：SQLite 数据库文件
- **Web服务器**：Nginx 用于提供前端静态文件和反向代理API请求

### 4.2 Docker 部署架构

```text
┌─────────────────────────────────────────────────────────────┐
│                    Docker Host                              │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐    ┌─────────────────┐                │
│  │  Nginx 容器      │    │  Node.js 容器    │                │
│  │                 │    │                 │                │
│  │ - 静态文件服务    │    │ - API 服务       │                │
│  │ - 反向代理       │◄──►│ - 业务逻辑处理    │◄──► SQLite     │
│  │ - SSL 终止       │    │ - 数据库访问      │     数据库     │
│  └─────────────────┘    └─────────────────┘                │
└─────────────────────────────────────────────────────────────┘
```

### 4.3 部署流程

1. **构建阶段**：
   - 前端项目使用 Vite 构建生产版本
   - 后端项目准备运行环境和依赖包

2. **容器化阶段**：
   - 使用 Docker Compose 编排多个服务
   - 前端静态文件由 Nginx 容器提供服务
   - 后端服务运行在独立的 Node.js 容器中
   - 数据库存储在挂载的卷中以保持数据持久性

3. **运行阶段**：
   - Nginx 处理前端请求并代理API请求到后端服务
   - 后端服务处理API请求并与SQLite数据库交互
