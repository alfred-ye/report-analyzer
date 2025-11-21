import Router from '@koa/router';
import { TemplateController } from '../controllers/template.controller';
import { TemplateRepository } from '../repositories/template.repository';
import { TemplateService } from '../services/template.service';
import { authMiddleware } from '../middleware/auth.middleware';
import { csrfValidationMiddleware } from '../middleware/csrf.middleware';

// 初始化依赖
const templateRepository = new TemplateRepository();
const templateService = new TemplateService(templateRepository);
const templateController = new TemplateController(templateService);

// 创建独立的医院路由实例
const router = new Router({
  prefix: '/api/hospitals',
});

// 医院管理接口（需要认证，修改操作需要CSRF保护）
router.get('/', authMiddleware, templateController.getHospitals.bind(templateController));
router.get('/:id', authMiddleware, templateController.getHospitalById.bind(templateController));
router.post('/', authMiddleware, csrfValidationMiddleware, templateController.createHospital.bind(templateController));
router.put('/:id', authMiddleware, csrfValidationMiddleware, templateController.updateHospital.bind(templateController));
router.delete('/:id', authMiddleware, csrfValidationMiddleware, templateController.deleteHospital.bind(templateController));

export default router;