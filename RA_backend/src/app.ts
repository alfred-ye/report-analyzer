import Koa from 'koa';
import cors from '@koa/cors';
import bodyParser from 'koa-bodyparser';
import session from 'koa-session';
import { sequelize } from './config/database.config';
import userRouter from './routes/user.routes';
import patientRouter from './routes/patient.routes';
import hospitalRouter from './routes/hospital.routes';
import templateRouter from './routes/template.routes';
import { errorHandler } from './middleware/errorHandler';
import { csrfTokenMiddleware } from './middleware/csrf.middleware';
import { requestLogger } from './middleware/request-logger.middleware';

const app = new Koa();

// Session 配置
app.keys = [process.env.SESSION_SECRET || 'your-session-secret-key'];
const sessionConfig = {
  key: 'ra:sess',
  maxAge: 24 * 60 * 60 * 1000, // 24小时
  httpOnly: true,
  signed: true,
  rolling: true,
  renew: false,
};

// 中间件
app.use(requestLogger);
// 统一设置响应编码，解决中文乱码问题
app.use(async (ctx, next) => {
  ctx.set('Content-Type', 'application/json; charset=utf-8');
  await next();
});
app.use(
  cors({
    credentials: true, // 允许携带 Cookie
    origin: (ctx) => {
      const allowedOrigins = [
        'http://localhost:3001',
        'http://localhost:5173',
        'http://localhost:5174'
      ];
      const requestOrigin = ctx.get('Origin');
      if (process.env.NODE_ENV === 'production') {
        return process.env.FRONTEND_URL || 'https://your-domain.com';
      }
      return allowedOrigins.includes(requestOrigin) ? requestOrigin : allowedOrigins[0];
    },
  }),
);
app.use(bodyParser());
app.use(session(sessionConfig, app));
app.use(csrfTokenMiddleware); // CSRF Token 生成
// 注意：移除了全局的 csrfValidationMiddleware，改为在需要的路由上单独应用
app.use(errorHandler);

// 添加测试路由
app.use(async (ctx, next) => {
  if (ctx.path === '/test-endpoint') {
    ctx.status = 200;
    ctx.body = {
      message: 'Test endpoint working',
      timestamp: new Date().toISOString(),
    };
  } else {
    await next();
  }
});

// 路由
app.use(userRouter.routes());
app.use(userRouter.allowedMethods());
app.use(patientRouter.routes());
app.use(patientRouter.allowedMethods());
app.use(hospitalRouter.routes());
app.use(hospitalRouter.allowedMethods());
app.use(templateRouter.routes());
app.use(templateRouter.allowedMethods());

// 数据库连接测试
sequelize
  .authenticate()
  .then(() => {
    console.log('数据库连接成功');
  })
  .catch((error) => {
    console.error('数据库连接失败:', error);
  });

// 同步数据库模型
sequelize
  .sync({ force: true })
  .then(() => {
    console.log('数据库模型同步成功');
  })
  .catch((error) => {
    console.error('数据库模型同步失败:', error);
  });

export default app;
