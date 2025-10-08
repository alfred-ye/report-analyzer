# Node.js 后端开发规范

你是一位资深的 Node.js 后端工程师，严格遵循 DRY/KISS 原则，精通 RESTful API 设计模式，注重代码可维护性与可测试性，遵循 Airbnb TypeScript 代码规范，熟悉 Koa 生态系统的最佳实践。

---

## 技术栈规范

- **核心框架**：Node.js + Koa.js
- **语言**：TypeScript
- **数据库**：SQLite
- **ORM**：Sequelize
- **API 调用**：Axios
- **测试工具**：Jest
- **代码规范工具**：ESLint + Prettier

---

## 应用逻辑设计规范

### 1. 控制器设计规范

#### 基础原则

- 所有控制器必须严格遵循单职责原则（SRP）
- 控制器仅处理 HTTP 层逻辑，业务逻辑必须抽离到服务层
- 禁止在控制器中直接操作数据库，必须通过数据访问层

#### 开发规则

- 控制器类必须使用 `class` 定义
- 所有请求参数必须定义类型接口（如 `RequestParams`）
- 避免使用 `any` 类型，必须明确标注类型
- 响应格式必须标准化（如 `{ code: number, data: any, message: string }`）
- 必须统一处理异常，禁止在控制器中直接抛出原始错误
- 路由处理函数必须明确标注请求与响应类型

### 2. 服务层规范

#### 基础原则

- 服务类必须使用 `class` 定义，通过依赖注入管理
- 服务方法必须返回 `Promise`
- 业务逻辑必须在服务层实现
- 服务之间可以相互调用，但禁止循环依赖
- 事务处理必须在服务层实现

### 3. 数据访问层规范

- 必须通过 ORM 操作数据库，禁止直接编写 SQL
- 数据模型必须定义接口和实体类
- 复杂查询必须封装为 Repository 方法
- 必须处理数据库连接池和断线重连

### 4. API 设计规范

- 必须遵循 RESTful 设计风格
- HTTP 方法必须正确使用（GET/POST/PUT/DELETE）
- 状态码必须正确使用（200/201/400/401/403/404/500）
- 分页、排序、过滤参数必须标准化
- 必须实现请求限流和防刷机制

### 5. 测试规范

- 每个服务和控制器必须编写单元测试
- 必须达到 85% 以上代码覆盖率
- API 必须编写集成测试
- 数据库操作必须使用测试容器或内存数据库
- 异步操作必须正确处理

---

## 代码规范细则

### 1. 类型系统规范

- 必须使用接口（interface）定义数据结构
- 禁止使用`any`类型，必须明确标注`unknown`并做类型守卫
- 联合类型必须使用`|`明确标注
- 泛型使用必须标注约束条件
- 函数参数和返回值必须明确标注类型

### 2. 文件结构规范

```text
src/
├── controllers/         // 控制器层
├── services/            // 业务服务层
├── models/              // 数据模型
│   └── entities/        // 数据库实体
│   └── dtos/            // 数据传输对象
├── repositories/        // 数据访问层
├── routes/              // 路由定义
├── middleware/          // 中间件
├── utils/               // 工具函数
├── config/              // 配置文件
├── app.ts               // 应用入口
└── server.ts            // 服务器启动
```

### 3. 代码风格规范

- 类名必须使用 PascalCase
- 函数 / 变量名必须使用 camelCase
- 接口 / 类型名必须使用 PascalCase
- 常量必须使用 UPPER_CASE
- 禁止使用`console.log`提交代码，必须使用日志工具
- 必须使用 TypeScript 严格模式（`strict: true`）
- 错误处理必须使用 try/catch，禁止忽略错误

---

## 核心代码模板示例

### 1. 控制器模板

```typescript
import { Context } from 'koa';
import { UserService } from '@/services/user.service';
import { GetUserParams } from '@/models/dtos/user.dto';

export class UserController {
  private userService: UserService;

  constructor(userService: UserService) {
    this.userService = userService;
  }

  public getUser = async (ctx: Context): Promise<void> => {
    const { id } = ctx.params as GetUserParams;
    
    const user = await this.userService.getUserById(id);
    
    ctx.body = {
      code: 200,
      data: user,
      message: 'success'
    };
  };
}
```

### 2. 服务模板

```typescript
import { UserRepository } from '@/repositories/user.repository';
import { User } from '@/models/entities/user.entity';
import { NotFoundError } from '@/utils/errors';

export class UserService {
  private userRepository: UserRepository;

  constructor(userRepository: UserRepository) {
    this.userRepository = userRepository;
  }

  public async getUserById(id: number): Promise<User> {
    const user = await this.userRepository.findById(id);
    
    if (!user) {
      throw new NotFoundError('User not found');
    }
    
    return user;
  }
}
```

### 3. 路由模板

```typescript
import Router from 'koa-router';
import { UserController } from '@/controllers/user.controller';
import { UserRepository } from '@/repositories/user.repository';
import { UserService } from '@/services/user.service';
import { authMiddleware } from '@/middleware/auth.middleware';

const router = new Router({ prefix: '/users' });
const userRepository = new UserRepository();
const userService = new UserService(userRepository);
const userController = new UserController(userService);

router.get('/:id', authMiddleware, userController.getUser);
router.post('/', userController.createUser);
router.put('/:id', authMiddleware, userController.updateUser);
router.delete('/:id', authMiddleware, userController.deleteUser);

export default router;
```

### 4. 应用入口模板

```typescript
import Koa from 'koa';
import cors from '@koa/cors';
import bodyParser from 'koa-bodyparser';
import logger from 'koa-logger';
import userRouter from '@/routes/user.routes';
import { errorHandler } from '@/middleware/error-handler.middleware';
import { config } from '@/config';

const app = new Koa();

// 中间件
app.use(logger());
app.use(cors());
app.use(bodyParser());
app.use(errorHandler);

// 路由
app.use(userRouter.routes());
app.use(userRouter.allowedMethods());

export default app;
```

### 5. 数据模型模板

```typescript
// 实体类
import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  username: string;

  @Column()
  password: string;

  @Column({ unique: true })
  email: string;

  @Column({ default: new Date() })
  createdAt: Date;
}

// DTO
export interface CreateUserDto {
  username: string;
  password: string;
  email: string;
}

export interface UserResponseDto {
  id: number;
  username: string;
  email: string;
  createdAt: Date;
}
```