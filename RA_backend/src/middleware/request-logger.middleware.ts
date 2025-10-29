import { Context, Next } from 'koa';
import fs from 'fs';
import path from 'path';
import { TimezoneUtil } from '../utils/timezone.utils';

// 获取当前日期字符串 (yyyy-mm-dd)
function getCurrentDate(): string {
  const now = new Date();
  return now.toISOString().split('T')[0]; // yyyy-mm-dd
}

// 确保日志目录存在
const logDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

// 获取当前日期目录路径
function getCurrentDateDir(): string {
  const currentDate = getCurrentDate();
  const dateDir = path.join(logDir, currentDate);
  if (!fs.existsSync(dateDir)) {
    fs.mkdirSync(dateDir, { recursive: true });
  }
  return dateDir;
}

// 创建日志写入流
let currentDate = getCurrentDate();
let currentDateDir = getCurrentDateDir();
let accessLogStream = fs.createWriteStream(path.join(currentDateDir, 'access.log'), {
  flags: 'a',
  encoding: 'utf8',
});
let errorLogStream = fs.createWriteStream(path.join(currentDateDir, 'error.log'), {
  flags: 'a',
  encoding: 'utf8',
});

// 更新日志流函数（用于日期变更时）
async function updateLogStreams(): Promise<void> {
  const newDate = getCurrentDate();
  if (newDate !== currentDate) {
    // 关闭旧的流
    accessLogStream.end();
    errorLogStream.end();

    // 更新日期和目录
    currentDate = newDate;
    currentDateDir = getCurrentDateDir();

    // 创建新的流
    accessLogStream = fs.createWriteStream(path.join(currentDateDir, 'access.log'), {
      flags: 'a',
      encoding: 'utf8',
    });
    errorLogStream = fs.createWriteStream(path.join(currentDateDir, 'error.log'), {
      flags: 'a',
      encoding: 'utf8',
    });

    // 同步更新顶层日志文件
    await syncLatestLogFiles();
  }
}

// 同步更新顶层日志文件
async function syncLatestLogFiles(): Promise<void> {
  const dateDir = getCurrentDateDir();

  // 确保日期目录存在
  if (!fs.existsSync(dateDir)) {
    fs.mkdirSync(dateDir, { recursive: true });
  }

  // 获取顶层日志文件路径
  const topLevelAccessLogPath = path.join(logDir, 'access.log');
  const topLevelErrorLogPath = path.join(logDir, 'error.log');

  // 获取日期目录日志文件路径
  const dateDirAccessLogPath = path.join(dateDir, 'access.log');
  const dateDirErrorLogPath = path.join(dateDir, 'error.log');

  // 使用同步文件读写确保数据一致性
  try {
    // 将日期目录的访问日志内容追加到顶层访问日志
    if (fs.existsSync(dateDirAccessLogPath)) {
      const accessData = fs.readFileSync(dateDirAccessLogPath, 'utf8');
      fs.appendFileSync(topLevelAccessLogPath, accessData, 'utf8');
    }

    // 将日期目录的错误日志内容追加到顶层错误日志
    if (fs.existsSync(dateDirErrorLogPath)) {
      const errorData = fs.readFileSync(dateDirErrorLogPath, 'utf8');
      fs.appendFileSync(topLevelErrorLogPath, errorData, 'utf8');
    }
  } catch (error) {
    console.error('Error syncing log files:', error);
  }
}

/**
 * 格式化时间戳
 * @returns 格式化后的时间字符串
 */
function formatTimestamp(): string {
  // 使用中国时区时间（东八区）
  const now = TimezoneUtil.getChinaTime();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

/**
 * 格式化请求日志
 * @param ctx Koa上下文
 * @param duration 请求处理时长
 * @returns 格式化后的日志字符串
 */
function formatRequestLog(ctx: Context, duration: number): string {
  const timestamp = formatTimestamp();
  const method = ctx.method;
  const url = ctx.url;
  const status = ctx.status;
  const contentLength = ctx.response.length || 0;
  const userAgent = ctx.headers['user-agent'] || '-';
  const ip = ctx.ip || ctx.ips.length > 0 ? ctx.ips.join(',') : ctx.get('X-Forwarded-For') || '-';

  return `[${timestamp}] ${ip} "${method} ${url}" ${status} ${contentLength} "${userAgent}" ${duration}ms`;
}

/**
 * 格式化请求参数日志
 * @param ctx Koa上下文
 * @returns 格式化后的参数日志字符串
 */
function formatRequestParams(ctx: Context): string {
  const params = ctx.params || {};
  const query = ctx.query || {};
  let body = ctx.request.body || {};

  // 获取请求头信息
  const headers = ctx.headers || {};

  // 安全地序列化请求体，避免JSON解析错误
  try {
    if (body && typeof body === 'object') {
      body = JSON.stringify(body);
    } else if (body === undefined || body === null) {
      body = '{}';
    } else {
      body = String(body);
    }
  } catch (error) {
    body = `[Error serializing body: ${error instanceof Error ? error.message : String(error)}]`;
  }

  return `Params: ${JSON.stringify(params)} | Query: ${JSON.stringify(query)} | Body: ${body} | Headers: ${JSON.stringify(headers)}`;
}

/**
 * 格式化响应数据日志
 * @param ctx Koa上下文
 * @returns 格式化后的响应日志字符串
 */
function formatResponseData(ctx: Context): string {
  // 确保获取到响应体，即使在中间件执行完毕后
  let responseBody = ctx.body;

  // 如果响应体是流或Buffer，不尝试序列化
  if (responseBody instanceof Buffer) {
    try {
      // 尝试将Buffer转换为字符串
      responseBody = responseBody.toString('utf8');
    } catch {
      // 如果转换失败，记录类型信息
      responseBody = `[Buffer response body of length: ${(responseBody as Buffer).length}]`;
    }
  } else if (typeof responseBody === 'object' && responseBody !== null) {
    try {
      // 尝试序列化响应体，确保使用UTF-8编码
      responseBody = JSON.stringify(responseBody, null, 0);
    } catch (error) {
      // 如果序列化失败，记录类型信息和错误原因
      responseBody = `[Error serializing response: ${error instanceof Error ? error.message : String(error)}]`;
    }
  } else if (responseBody === undefined) {
    responseBody = '[No response body]';
  } else if (typeof responseBody !== 'string') {
    // 确保其他类型的响应体转换为字符串
    try {
      responseBody = String(responseBody);
    } catch (error) {
      responseBody = `[Error converting response to string: ${error instanceof Error ? error.message : String(error)}]`;
    }
  }

  const status = ctx.status;
  const responseHeaders = ctx.response.headers || {};

  return `Status: ${status} | Headers: ${JSON.stringify(responseHeaders)} | Response: ${responseBody}`;
}

/**
 * 请求日志中间件
 * 记录请求信息、参数、响应结果到日志文件
 */
export const requestLogger = async (ctx: Context, next: Next): Promise<void> => {
  // 检查是否需要更新日志流（日期变更）
  await updateLogStreams();

  const startTime = Date.now();

  // 重写 ctx.body 的 setter 以捕获响应数据
  const originalBody = ctx.body;
  let responseBody: unknown = originalBody;

  Object.defineProperty(ctx, 'body', {
    get() {
      return responseBody;
    },
    set(value) {
      responseBody = value;
    },
    configurable: true,
  });

  try {
    await next();
  } catch (error) {
    // 记录错误日志
    const duration = Date.now() - startTime;
    const requestLog = formatRequestLog(ctx, duration);
    const errorDetails = formatRequestParams(ctx);

    errorLogStream.write(
      `[${formatTimestamp()}] EXCEPTION ${requestLog}\n${errorDetails}\nError: ${error instanceof Error ? error.stack : String(error)}\n`,
      'utf8',
    );

    // 同步更新顶层日志文件
    await syncLatestLogFiles();

    // 重新抛出错误，让错误处理中间件处理
    throw error;
  } finally {
    // 无论是否发生错误，都记录请求和响应日志
    const duration = Date.now() - startTime;

    // 记录请求参数（在next()调用后，bodyParser中间件已经解析了请求体）
    const requestParams = formatRequestParams(ctx);
    accessLogStream.write(
      `[${formatTimestamp()}] [REQUEST] ${ctx.method} ${ctx.url}\n${requestParams}\n`,
      'utf8',
    );

    const requestLog = formatRequestLog(ctx, duration);

    // 写入访问日志
    accessLogStream.write(`${requestLog}\n`, 'utf8');

    // 记录响应体（在所有环境中）
    // 即使在错误情况下也要记录响应体
    // 添加调试信息以确保响应体被记录
    const responseLog = formatResponseData(ctx);
    accessLogStream.write(`[RESPONSE BODY] ${responseLog}\n`, 'utf8');

    // 确保日志被刷新到文件
    accessLogStream.write('', 'utf8', () => {
      // 同步更新顶层日志文件
      syncLatestLogFiles().catch(console.error);
    });

    // 如果是错误状态码，写入错误日志
    if (ctx.status >= 400) {
      const errorDetails = formatRequestParams(ctx);
      errorLogStream.write(`[${formatTimestamp()}] ERROR ${requestLog}\n${errorDetails}\n`, 'utf8');
      // 确保错误日志被刷新到文件
      errorLogStream.write('', 'utf8', () => {
        // 同步更新顶层错误日志文件
        syncLatestLogFiles().catch(console.error);
      });
    }
  }
};

/**
 * 数据库查询日志配置
 * 用于 Sequelize 配置中的 logging 参数
 */
export const databaseLogger = async (msg: string): Promise<void> => {
  // 检查是否需要更新日志流（日期变更）
  await updateLogStreams();

  const timestamp = formatTimestamp();
  const logMessage = `[${timestamp}] DB: ${msg}`;

  // 写入访问日志
  accessLogStream.write(`${logMessage}\n`, 'utf8');

  // 同步更新顶层日志文件
  await syncLatestLogFiles();

  // 在开发环境中同时输出到控制台
  if (process.env.NODE_ENV === 'development') {
    console.log(logMessage);
  }
};
