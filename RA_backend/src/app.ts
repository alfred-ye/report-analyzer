import Koa from 'koa';
import cors from '@koa/cors';
import bodyParser from 'koa-bodyparser';
import logger from 'koa-logger';
import { sequelize } from './config/database.config';
import userRouter from './routes/user.routes';
import { errorHandler } from './middleware/error-handler.middleware';

const app = new Koa();

// 中间件
app.use(logger());
app.use(cors());
app.use(bodyParser());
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