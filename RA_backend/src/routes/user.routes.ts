import Router from '@koa/router';
import { UserController } from '../controllers/user.controller';
import { UserRepository } from '../repositories/user.repository';
import { UserService } from '../services/user.service';

// 初始化依赖
const userRepository = new UserRepository();
const userService = new UserService(userRepository);
const userController = new UserController(userService);

// 创建路由实例
const router = new Router({
  prefix: '/api/users'
});

// 定义路由
router.post('/register', userController.register);
router.post('/login', userController.login);
router.get('/:id', userController.getUser);

export default router;