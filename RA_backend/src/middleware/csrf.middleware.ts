import { Context, Next } from 'koa';
import crypto from 'crypto';

// 定义 Session 接口
export interface Session {
  csrfToken?: string;
  [key: string]: unknown;
}

// 定义可能包含 CSRF token 的请求体接口
interface CsrfRequest {
  _csrf?: string;
}

// 扩展 Koa Context 类型以包含 session
declare module 'koa' {
  interface Context {
    session?: Session | null;
  }
}

const CSRF_TOKEN_HEADER = 'x-csrf-token';
const CSRF_TOKEN_COOKIE = 'csrf-token';

/**
 * 生成 CSRF Token 并设置到 Cookie
 */
export const csrfTokenMiddleware = async (ctx: Context, next: Next) => {
  // 初始化 session
  if (!ctx.session) {
    ctx.session = {} as Session;
  }

  // 如果 session 中没有 CSRF token，生成一个新的
  if (!ctx.session.csrfToken) {
    ctx.session.csrfToken = crypto.randomBytes(32).toString('hex');
  }

  // 设置 CSRF token 到 Cookie（非 HttpOnly，前端可以读取）
  ctx.cookies.set(CSRF_TOKEN_COOKIE, ctx.session.csrfToken, {
    httpOnly: false, // 前端需要读取
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000, // 24小时
  });

  await next();
};

/**
 * CSRF Token 验证中间件
 * 对非 GET/HEAD/OPTIONS 请求进行验证
 */
export const csrfValidationMiddleware = async (ctx: Context, next: Next) => {
  // 跳过 GET/HEAD/OPTIONS 请求
  if (['GET', 'HEAD', 'OPTIONS'].includes(ctx.method)) {
    await next();
    return;
  }

  // 获取 token（优先从 header，其次从 body）
  const tokenFromHeader = ctx.get(CSRF_TOKEN_HEADER);
  const tokenFromBody = (ctx.request.body as CsrfRequest)?._csrf;
  const token = tokenFromHeader || tokenFromBody;

  if (!token) {
    ctx.status = 403;
    ctx.body = {
      code: 403,
      message: 'CSRF token missing',
      data: null,
    };
    return;
  }

  // 确保 session 存在
  if (!ctx.session) {
    ctx.status = 403;
    ctx.body = {
      code: 403,
      message: 'Session not initialized',
      data: null,
    };
    return;
  }

  if (!ctx.session.csrfToken || token !== ctx.session.csrfToken) {
    ctx.status = 403;
    ctx.body = {
      code: 403,
      message: 'Invalid CSRF token',
      data: null,
    };
    return;
  }

  await next();
};

/**
 * 可选的 CSRF 验证中间件
 * 用于某些需要 CSRF 保护但不是强制的场景
 */
export const optionalCsrfMiddleware = async (ctx: Context, next: Next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(ctx.method)) {
    await next();
    return;
  }

  const tokenFromHeader = ctx.get(CSRF_TOKEN_HEADER);
  const tokenFromBody = (ctx.request.body as CsrfRequest)?._csrf;
  const token = tokenFromHeader || tokenFromBody;

  // 确保 session 存在
  if (!ctx.session) {
    await next();
    return;
  }

  // 如果提供了 token 就验证，否则跳过
  if (token && ctx.session.csrfToken && token === ctx.session.csrfToken) {
    await next();
  } else if (!token) {
    // 没有提供 token，继续执行
    await next();
  } else {
    // 提供了错误的 token
    ctx.status = 403;
    ctx.body = {
      code: 403,
      message: 'Invalid CSRF token',
      data: null,
    };
  }
};
