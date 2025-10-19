import Router from '@koa/router';
import { UserController } from '../controllers/user.controller';
import { UserRepository } from '../repositories/user.repository';
import { UserService } from '../services/user.service';
import { authMiddleware } from '../middleware/auth.middleware';
import { optionalCsrfMiddleware, csrfValidationMiddleware } from '../middleware/csrf.middleware';

// 初始化依赖
const userRepository = new UserRepository();
const userService = new UserService(userRepository);
const userController = new UserController(userService);

// 创建路由实例
const router = new Router({
  prefix: '/api/user'
});

// 公开接口 - 不需要CSRF验证
router.post('/register', userController.register);
router.post('/login', userController.login);
router.post('/refresh-token', userController.refreshToken);
router.get('/csrf-token', userController.getCsrfToken);

// 定义路由（需要认证的接口）- 需要CSRF验证
router.post('/logout', authMiddleware, csrfValidationMiddleware, userController.logout);
router.get('/:id', authMiddleware, csrfValidationMiddleware, userController.getUser);

export default router;