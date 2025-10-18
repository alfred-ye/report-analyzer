import { Context, Next } from 'koa';

// 统一错误响应格式
interface ErrorResponse {
  code: number;
  message: string;
  stack?: string;
}

/**
 * 错误处理中间件
 * @param ctx Koa上下文
 * @param next 下一个中间件
 */
export const errorHandler = async (ctx: Context, next: Next): Promise<void> => {
  try {
    await next();
  } catch (error) {
    // 默认错误信息
    let code = 500;
    let message = '服务器内部错误';

    // 根据错误类型设置相应的状态码和消息
    if (error instanceof Error) {
      message = error.message;
      
      // 可以根据具体的错误类型设置不同的状态码
      if (error.name === 'ValidationError') {
        code = 400;
      } else if (error.name === 'UnauthorizedError') {
        code = 401;
      } else if (error.name === 'ForbiddenError') {
        code = 403;
      } else if (error.name === 'NotFoundError') {
        code = 404;
      }
    }

    // 设置HTTP状态码
    ctx.status = code;
    
    // 构造错误响应
    const errorResponse: ErrorResponse = {
      code,
      message
    };

    // 在开发环境中返回错误堆栈
    if (process.env.NODE_ENV === 'development') {
      errorResponse.stack = error instanceof Error ? error.stack : undefined;
    }

    // 确保响应体是可序列化的
    ctx.body = {
      code: errorResponse.code,
      message: errorResponse.message,
      ...(errorResponse.stack ? { stack: errorResponse.stack } : {})
    };

    // 记录错误日志
    console.error('Error occurred:', error);
  }
};