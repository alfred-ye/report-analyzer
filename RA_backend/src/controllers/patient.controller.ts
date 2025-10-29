import { Context } from 'koa';
import {
  PatientService,
  PatientNotFoundError,
  DuplicateMedicalRecordError,
} from '../services/patient.service';
import { CreatePatientDto, UpdatePatientDto, PatientQueryDto } from '../models/dtos/patient.dto';

// 统一响应格式
interface ApiResponse<T> {
  code: number;
  data?: T;
  message: string;
}

export class PatientController {
  private patientService: PatientService;

  constructor(patientService: PatientService) {
    this.patientService = patientService;
  }

  /**
   * 获取患者列表（分页、搜索）
   * @param ctx Koa上下文
   */
  public getPatients = async (ctx: Context): Promise<void> => {
    try {
      const userId = ctx.user?.userId;
      if (!userId) {
        ctx.status = 401;
        ctx.body = {
          code: 401,
          message: '未授权访问',
        } as ApiResponse<null>;
        return;
      }

      const query: PatientQueryDto = {
        page: parseInt(ctx.query.page as string) || 1,
        pageSize: parseInt(ctx.query.pageSize as string) || 9,
        search: ctx.query.search as string,
      };

      const result = await this.patientService.getPatientsByUser(userId, query);

      ctx.status = 200;
      ctx.body = {
        code: 200,
        data: result,
        message: '获取患者列表成功',
      } as ApiResponse<typeof result>;
    } catch (error) {
      console.error('获取患者列表失败:', error);
      ctx.status = 500;
      ctx.body = {
        code: 500,
        message: '服务器内部错误',
      } as ApiResponse<null>;
    }
  };

  /**
   * 获取患者详情
   * @param ctx Koa上下文
   */
  public getPatient = async (ctx: Context): Promise<void> => {
    try {
      const userId = ctx.user?.userId;
      if (!userId) {
        ctx.status = 401;
        ctx.body = {
          code: 401,
          message: '未授权访问',
        } as ApiResponse<null>;
        return;
      }

      const patientId = parseInt(ctx.params.id);
      if (isNaN(patientId)) {
        ctx.status = 400;
        ctx.body = {
          code: 400,
          message: '无效的患者ID',
        } as ApiResponse<null>;
        return;
      }

      const patient = await this.patientService.getPatientById(patientId, userId);

      ctx.status = 200;
      ctx.body = {
        code: 200,
        data: patient,
        message: '获取患者详情成功',
      } as ApiResponse<typeof patient>;
    } catch (_error) {
      if (_error instanceof PatientNotFoundError) {
        ctx.status = 404;
        ctx.body = {
          code: 404,
          message: _error.message,
        } as ApiResponse<null>;
      } else {
        ctx.status = 500;
        ctx.body = {
          code: 500,
          message: '服务器内部错误',
        } as ApiResponse<null>;
      }
    }
  };

  /**
   * 创建新患者
   * @param ctx Koa上下文
   */
  public createPatient = async (ctx: Context): Promise<void> => {
    try {
      const userId = ctx.user?.userId;
      if (!userId) {
        ctx.status = 401;
        ctx.body = {
          code: 401,
          message: '未授权访问',
        } as ApiResponse<null>;
        return;
      }

      const patientData: CreatePatientDto = ctx.request.body as CreatePatientDto;

      // 验证必需字段
      if (!patientData.name || !patientData.medicalRecordNumber) {
        ctx.status = 400;
        ctx.body = {
          code: 400,
          message: '患者姓名和病历号不能为空',
        } as ApiResponse<null>;
        return;
      }

      const patient = await this.patientService.createPatient(userId, patientData);

      ctx.status = 201;
      ctx.body = {
        code: 201,
        data: patient,
        message: '创建患者成功',
      } as ApiResponse<typeof patient>;
    } catch (_error) {
      if (_error instanceof DuplicateMedicalRecordError) {
        ctx.status = 409;
        ctx.body = {
          code: 409,
          message: _error.message,
        } as ApiResponse<null>;
      } else {
        ctx.status = 500;
        ctx.body = {
          code: 500,
          message: '服务器内部错误',
        } as ApiResponse<null>;
      }
    }
  };

  /**
   * 更新患者信息
   * @param ctx Koa上下文
   */
  public updatePatient = async (ctx: Context): Promise<void> => {
    try {
      const userId = ctx.user?.userId;
      if (!userId) {
        ctx.status = 401;
        ctx.body = {
          code: 401,
          message: '未授权访问',
        } as ApiResponse<null>;
        return;
      }

      const patientId = parseInt(ctx.params.id);
      if (isNaN(patientId)) {
        ctx.status = 400;
        ctx.body = {
          code: 400,
          message: '无效的患者ID',
        } as ApiResponse<null>;
        return;
      }

      const updateData: UpdatePatientDto = ctx.request.body as UpdatePatientDto;

      // 验证更新数据不为空
      if (!updateData.name && !updateData.medicalRecordNumber && !updateData.primaryIssue) {
        ctx.status = 400;
        ctx.body = {
          code: 400,
          message: '请提供要更新的字段',
        } as ApiResponse<null>;
        return;
      }

      const patient = await this.patientService.updatePatient(patientId, userId, updateData);

      ctx.status = 200;
      ctx.body = {
        code: 200,
        data: patient,
        message: '更新患者成功',
      } as ApiResponse<typeof patient>;
    } catch (_error) {
      if (_error instanceof PatientNotFoundError) {
        ctx.status = 404;
        ctx.body = {
          code: 404,
          message: _error.message,
        } as ApiResponse<null>;
      } else if (_error instanceof DuplicateMedicalRecordError) {
        ctx.status = 409;
        ctx.body = {
          code: 409,
          message: _error.message,
        } as ApiResponse<null>;
      } else {
        ctx.status = 500;
        ctx.body = {
          code: 500,
          message: '服务器内部错误',
        } as ApiResponse<null>;
      }
    }
  };

  /**
   * 软删除患者
   * @param ctx Koa上下文
   */
  public deletePatient = async (ctx: Context): Promise<void> => {
    try {
      const userId = ctx.user?.userId;
      if (!userId) {
        ctx.status = 401;
        ctx.body = {
          code: 401,
          message: '未授权访问',
        } as ApiResponse<null>;
        return;
      }

      const patientId = parseInt(ctx.params.id);
      if (isNaN(patientId)) {
        ctx.status = 400;
        ctx.body = {
          code: 400,
          message: '无效的患者ID',
        } as ApiResponse<null>;
        return;
      }

      await this.patientService.deletePatient(patientId, userId);

      ctx.status = 200;
      ctx.body = {
        code: 200,
        message: '删除患者成功',
      } as ApiResponse<null>;
    } catch (_error) {
      if (_error instanceof PatientNotFoundError) {
        ctx.status = 404;
        ctx.body = {
          code: 404,
          message: _error.message,
        } as ApiResponse<null>;
      } else {
        ctx.status = 500;
        ctx.body = {
          code: 500,
          message: '服务器内部错误',
        } as ApiResponse<null>;
      }
    }
  };
}
