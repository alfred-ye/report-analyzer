import Router from '@koa/router';
import { UserController } from '../controllers/user.controller';
import { UserRepository } from '../repositories/user.repository';
import { UserService } from '../services/user.service';
import { authMiddleware } from '../middleware/auth.middleware';

// 初始化依赖
const userRepository = new UserRepository();
const userService = new UserService(userRepository);
const userController = new UserController(userService);

// 创建路由实例
const router = new Router({
  prefix: '/api/users'
});

// 公开接口
router.post('/register', userController.register);
router.post('/login', userController.login);
router.post('/refresh-token', userController.refreshToken);
router.get('/csrf-token', userController.getCsrfToken);

// 定义路由（需要认证的接口）
router.get('/:id', authMiddleware, userController.getUser);

export default router;