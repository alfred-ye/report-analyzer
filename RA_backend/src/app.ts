import Koa from 'koa';
import cors from '@koa/cors';
import bodyParser from 'koa-bodyparser';
import logger from 'koa-logger';
import session from 'koa-session';
import { sequelize } from './config/database.config';
import userRouter from './routes/user.routes';
import { errorHandler } from './middleware/error-handler.middleware';
import { csrfTokenMiddleware, csrfValidationMiddleware } from './middleware/csrf.middleware';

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
app.use(logger());
app.use(cors({
  credentials: true, // 允许携带 Cookie
  origin: process.env.NODE_ENV === 'production' 
    ? process.env.FRONTEND_URL || 'https://your-domain.com'
    : 'http://localhost:3001' // 前端开发地址
}));
app.use(bodyParser());
app.use(session(sessionConfig, app));
app.use(csrfTokenMiddleware); // CSRF Token 生成
app.use(csrfValidationMiddleware); // CSRF 验证
app.use(errorHandler);

// 路由
app.use(userRouter.routes());
app.use(userRouter.allowedMethods());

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
  .sync({ alter: true })
  .then(() => {
    console.log('数据库模型同步成功');
  })
  .catch((error) => {
    console.error('数据库模型同步失败:', error);
  });

export default app;