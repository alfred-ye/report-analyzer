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

// 创建路由实例
const router = new Router({
  prefix: '/api/templates',
});

// 医院管理路由
const hospitalRouter = new Router({
  prefix: '/hospitals',
});

// 医院管理接口（需要认证，修改操作需要CSRF保护）
hospitalRouter.get('/', authMiddleware, templateController.getHospitals.bind(templateController));
hospitalRouter.get('/:id', authMiddleware, templateController.getHospitalById.bind(templateController));
hospitalRouter.post('/', authMiddleware, csrfValidationMiddleware, templateController.createHospital.bind(templateController));
hospitalRouter.put('/:id', authMiddleware, csrfValidationMiddleware, templateController.updateHospital.bind(templateController));
hospitalRouter.delete('/:id', authMiddleware, csrfValidationMiddleware, templateController.deleteHospital.bind(templateController));

// 模板管理路由（需要认证，修改操作需要CSRF保护）
// 把具体的路由放在动态路由前面
router.get('/', authMiddleware, templateController.getTemplates.bind(templateController));
router.get('/:id/export', authMiddleware, templateController.exportTemplate.bind(templateController));
router.post('/import/:hospitalId', authMiddleware, csrfValidationMiddleware, templateController.importTemplate.bind(templateController));

// 动态路由放在最后
router.get('/:id', authMiddleware, templateController.getTemplateById.bind(templateController));
router.post('/', authMiddleware, csrfValidationMiddleware, templateController.createTemplate.bind(templateController));
router.put('/:id', authMiddleware, csrfValidationMiddleware, templateController.updateTemplate.bind(templateController));
router.delete('/:id', authMiddleware, csrfValidationMiddleware, templateController.deleteTemplate.bind(templateController));
router.patch('/:id/soft-delete', authMiddleware, csrfValidationMiddleware, templateController.softDeleteTemplate.bind(templateController));
router.patch('/:id/restore', authMiddleware, csrfValidationMiddleware, templateController.restoreTemplate.bind(templateController));

// 挂载医院路由
router.use(hospitalRouter.routes());
router.use(hospitalRouter.allowedMethods());

export default router;