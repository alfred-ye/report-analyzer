import { Context, Next } from 'koa';
import { JwtUtil, JwtPayload } from '../utils/jwt.utils';

// 扩展 Koa 上下文类型，添加用户属性
declare module 'koa' {
  interface Context {
    user?: JwtPayload;
  }
}

/**
 * JWT 认证中间件
 * 验证请求中的 JWT token，并将用户信息添加到上下文中
 */
export const authMiddleware = async (ctx: Context, next: Next): Promise<void> => {
  try {
    // 从请求头中获取 Authorization
    const authorization = ctx.headers.authorization;
    
    if (!authorization) {
      ctx.status = 401;
      ctx.body = {
        code: 401,
        message: '缺少认证信息'
      };
      return;
    }

    // 提取 token
    const token = JwtUtil.extractTokenFromHeader(authorization);
    
    if (!token) {
      ctx.status = 401;
      ctx.body = {
        code: 401,
        message: 'Token 格式错误，请使用 Bearer token'
      };
      return;
    }

    // 验证 token
    const payload = JwtUtil.verifyToken(token);
    
    // 将用户信息添加到上下文中
    ctx.user = payload;
    
    // 继续执行后续中间件
    await next();
  } catch (error) {
    if (error instanceof Error) {
      ctx.status = 401;
      ctx.body = {
        code: 401,
        message: error.message
      };
    } else {
      ctx.status = 401;
      ctx.body = {
        code: 401,
        message: '认证失败'
      };
    }
  }
};

/**
 * 可选认证中间件
 * 验证 token 如果存在，但不强制要求认证
 */
export const optionalAuthMiddleware = async (ctx: Context, next: Next): Promise<void> => {
  try {
    const authorization = ctx.headers.authorization;
    
    if (authorization) {
      const token = JwtUtil.extractTokenFromHeader(authorization);
      
      if (token) {
        const payload = JwtUtil.verifyToken(token);
        ctx.user = payload;
      }
    }
    
    await next();
  } catch (error) {
    // 可选认证失败时不阻止请求，只是不设置用户信息
    await next();
  }
};