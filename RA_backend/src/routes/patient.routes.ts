import Router from '@koa/router';
import { PatientController } from '../controllers/patient.controller';
import { PatientRepository } from '../repositories/patient.repository';
import { PatientService } from '../services/patient.service';
import { authMiddleware } from '../middleware/auth.middleware';
import { csrfValidationMiddleware } from '../middleware/csrf.middleware';

// 初始化依赖
const patientRepository = new PatientRepository();
const patientService = new PatientService(patientRepository);
const patientController = new PatientController(patientService);

// 创建路由实例
const router = new Router({
  prefix: '/api/patients'
});

// 患者管理路由（需要认证和CSRF保护）
router.get('/', authMiddleware, csrfValidationMiddleware, patientController.getPatients);           // 获取患者列表
router.get('/:id', authMiddleware, csrfValidationMiddleware, patientController.getPatient);         // 获取患者详情
router.post('/', authMiddleware, csrfValidationMiddleware, patientController.createPatient);        // 创建患者
router.put('/:id', authMiddleware, csrfValidationMiddleware, patientController.updatePatient);      // 更新患者
router.delete('/:id', authMiddleware, csrfValidationMiddleware, patientController.deletePatient); // 删除患者

export default router;