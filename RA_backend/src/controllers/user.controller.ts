import { Context } from 'koa';
import {
  UserService,
  UserNotFoundError,
  InvalidCredentialsError,
  UserAlreadyExistsError,
} from '../services/user.service';
import { RegisterUserDto, LoginUserDto } from '../models/dtos/user.dto';

// 统一响应格式
interface ApiResponse<T> {
  code: number;
  data?: T;
  message: string;
}

export class UserController {
  private userService: UserService;

  constructor(userService: UserService) {
    this.userService = userService;
  }

  /**
   * 用户注册
   * @param ctx Koa上下文
   */
  public register = async (ctx: Context): Promise<void> => {
    try {
      const registerData: RegisterUserDto = ctx.request.body as RegisterUserDto;

      // 验证必需字段
      if (
        !registerData.username ||
        !registerData.password ||
        !registerData.patientName ||
        !registerData.medicalRecordNumber
      ) {
        ctx.status = 400;
        ctx.body = {
          code: 400,
          message: '缺少必需字段',
        } as ApiResponse<null>;
        return;
      }

      const user = await this.userService.register(registerData);

      ctx.status = 201;
      ctx.body = {
        code: 201,
        data: user,
        message: '注册成功',
      } as ApiResponse<typeof user>;
    } catch (error) {
      if (error instanceof UserAlreadyExistsError) {
        ctx.status = 409;
        ctx.body = {
          code: 409,
          message: error.message,
        } as ApiResponse<null>;
      } else {
        ctx.status = 500;
        ctx.body = {
          code: 500,
          message: '服务器内部错误',
        } as ApiResponse<null>;
      }
    }
  };

  /**
   * 刷新访问 token
   * @param ctx Koa上下文
   */
  public refreshToken = async (ctx: Context): Promise<void> => {
    try {
      // 从 Cookie 获取刷新 token
      const refreshToken = ctx.cookies.get('refreshToken');

      if (!refreshToken) {
        ctx.status = 401;
        ctx.body = {
          code: 401,
          message: '缺少刷新 token',
        } as ApiResponse<null>;
        return;
      }

      const result = await this.userService.refreshAccessToken(refreshToken);

      ctx.status = 200;
      ctx.body = {
        code: 200,
        data: result,
        message: 'Token 刷新成功',
      } as ApiResponse<typeof result>;
    } catch (error) {
      if (error instanceof Error && error.message.includes('token')) {
        ctx.status = 401;
        ctx.body = {
          code: 401,
          message: error.message,
        } as ApiResponse<null>;
      } else {
        ctx.status = 500;
        ctx.body = {
          code: 500,
          message: '服务器内部错误',
        } as ApiResponse<null>;
      }
    }
  };

  /**
   * 获取 CSRF Token
   * @param ctx Koa上下文
   */
  public getCsrfToken = async (ctx: Context): Promise<void> => {
    const csrfToken = (ctx.session as { csrfToken?: string })?.csrfToken || '';

    ctx.status = 200;
    ctx.body = {
      code: 200,
      data: { csrfToken },
      message: 'CSRF token 获取成功',
    } as ApiResponse<{ csrfToken: string }>;
  };

  /**
   * 用户登录
   * @param ctx Koa上下文
   */
  public login = async (ctx: Context): Promise<void> => {
    try {
      const loginData: LoginUserDto = ctx.request.body as LoginUserDto;

      // 验证必需字段
      if (!loginData.username || !loginData.password) {
        ctx.status = 400;
        ctx.body = {
          code: 400,
          message: '用户名和密码不能为空',
        } as ApiResponse<null>;
        return;
      }

      const result = await this.userService.loginWithTokens(loginData);

      // 设置 HttpOnly Cookie 存储刷新 token
      ctx.cookies.set('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7天
        path: '/api/user',
      });

      // 返回访问 token 和用户信息
      ctx.status = 200;
      ctx.body = {
        code: 200,
        data: {
          accessToken: result.accessToken,
          user: result.user,
        },
        message: '登录成功',
      } as ApiResponse<typeof result>;
    } catch (error) {
      if (error instanceof UserNotFoundError || error instanceof InvalidCredentialsError) {
        ctx.status = 401;
        ctx.body = {
          code: 401,
          message: error.message,
        } as ApiResponse<null>;
      } else {
        ctx.status = 500;
        ctx.body = {
          code: 500,
          message: '服务器内部错误',
        } as ApiResponse<null>;
      }
    }
  };

  /**
   * 获取当前用户信息（需要认证）
   * @param ctx Koa上下文
   */
  public getInfo = async (ctx: Context): Promise<void> => {
    try {
      // 从认证中间件获取用户ID
      if (!ctx.user || !ctx.user.userId) {
        ctx.status = 401;
        ctx.body = {
          code: 401,
          message: '用户未认证',
        } as ApiResponse<null>;
        return;
      }

      const user = await this.userService.getUserById(ctx.user.userId);

      ctx.status = 200;
      ctx.body = {
        code: 200,
        data: user,
        message: '获取用户信息成功',
      } as ApiResponse<typeof user>;
    } catch (error) {
      if (error instanceof UserNotFoundError) {
        ctx.status = 404;
        ctx.body = {
          code: 404,
          message: error.message,
        } as ApiResponse<null>;
      } else {
        ctx.status = 500;
        ctx.body = {
          code: 500,
          message: '服务器内部错误',
        } as ApiResponse<null>;
      }
    }
  };

  /**
   * 获取用户信息（需要认证）
   * @param ctx Koa上下文
   */
  public getUser = async (ctx: Context): Promise<void> => {
    try {
      const userId = parseInt(ctx.params.id);

      if (isNaN(userId)) {
        ctx.status = 400;
        ctx.body = {
          code: 400,
          message: '无效的用户ID',
        } as ApiResponse<null>;
        return;
      }

      // 验证用户是否有权限访问该用户信息
      if (ctx.user && ctx.user.userId !== userId) {
        ctx.status = 403;
        ctx.body = {
          code: 403,
          message: '无权访问其他用户的信息',
        } as ApiResponse<null>;
        return;
      }

      const user = await this.userService.getUserById(userId);

      ctx.status = 200;
      ctx.body = {
        code: 200,
        data: user,
        message: '获取用户信息成功',
      } as ApiResponse<typeof user>;
    } catch (error) {
      if (error instanceof UserNotFoundError) {
        ctx.status = 404;
        ctx.body = {
          code: 404,
          message: error.message,
        } as ApiResponse<null>;
      } else {
        ctx.status = 500;
        ctx.body = {
          code: 500,
          message: '服务器内部错误',
        } as ApiResponse<null>;
      }
    }
  };
}
