import { Context } from 'koa';
import { TemplateService } from '../services/template.service';
import type {
  CreateHospitalRequest,
  UpdateHospitalRequest,
  CreateReportTemplateRequest,
  UpdateReportTemplateRequest,
  GetTemplatesRequest,
  TemplateExportData,
} from '../models/dts/template.dto';

export class TemplateController {
  constructor(private templateService: TemplateService) {}

  // 医院管理相关接口
  async createHospital(ctx: Context) {
    try {
      const hospitalData: CreateHospitalRequest = ctx.request.body as CreateHospitalRequest;
      const hospital = await this.templateService.createHospital(hospitalData);

      ctx.status = 201;
      ctx.body = {
        success: true,
        data: hospital,
        message: 'Hospital created successfully',
      };
    } catch (error) {
      ctx.status = 400;
      ctx.body = {
        success: false,
        message: (error as Error).message,
      };
    }
  }

  async getHospitals(ctx: Context) {
    try {
      const hospitals = await this.templateService.getAllHospitals();

      ctx.status = 200;
      ctx.body = {
        success: true,
        data: hospitals,
        total: hospitals.length,
        page: 1,
        pageSize: 10,
        message: 'Hospitals retrieved successfully',
      };
    } catch (error) {
      ctx.status = 500;
      ctx.body = {
        success: false,
        message: (error as Error).message,
      };
    }
  }

  async getHospitalById(ctx: Context) {
    try {
      const id = parseInt(ctx.params.id);
      const hospital = await this.templateService.getHospitalById(id);

      if (!hospital) {
        ctx.status = 404;
        ctx.body = {
          success: false,
          message: 'Hospital not found',
        };
        return;
      }

      ctx.status = 200;
      ctx.body = {
        success: true,
        data: hospital,
        message: 'Hospital retrieved successfully',
      };
    } catch (error) {
      ctx.status = 500;
      ctx.body = {
        success: false,
        message: (error as Error).message,
      };
    }
  }

  async updateHospital(ctx: Context) {
    try {
      const id = parseInt(ctx.params.id);
      const hospitalData: UpdateHospitalRequest = ctx.request.body as UpdateHospitalRequest;
      const hospital = await this.templateService.updateHospital(id, hospitalData);

      if (!hospital) {
        ctx.status = 404;
        ctx.body = {
          success: false,
          message: 'Hospital not found',
        };
        return;
      }

      ctx.status = 200;
      ctx.body = {
        success: true,
        data: hospital,
        message: 'Hospital updated successfully',
      };
    } catch (error) {
      ctx.status = 400;
      ctx.body = {
        success: false,
        message: (error as Error).message,
      };
    }
  }

  async deleteHospital(ctx: Context) {
    try {
      const id = parseInt(ctx.params.id);
      await this.templateService.deleteHospital(id);

      ctx.status = 200;
      ctx.body = {
        success: true,
        message: 'Hospital deleted successfully',
      };
    } catch (error) {
      ctx.status = 400;
      ctx.body = {
        success: false,
        message: (error as Error).message,
      };
    }
  }

  // 模板管理相关接口
  async createTemplate(ctx: Context) {
    try {
      const templateData: CreateReportTemplateRequest = ctx.request.body as CreateReportTemplateRequest;
      const template = await this.templateService.createTemplate(templateData);

      ctx.status = 201;
      ctx.body = {
        success: true,
        data: template,
        message: 'Template created successfully',
      };
    } catch (error) {
      ctx.status = 400;
      ctx.body = {
        success: false,
        message: (error as Error).message,
      };
    }
  }

  async getTemplates(ctx: Context) {
    try {
      const params: GetTemplatesRequest = {
        hospitalId: ctx.query.hospitalId ? parseInt(ctx.query.hospitalId as string) : undefined,
        reportType: ctx.query.reportType as string,
        templateType: ctx.query.templateType as 'form' | 'pdf',
        isActive: ctx.query.isActive ? ctx.query.isActive === 'true' : undefined,
        search: ctx.query.search as string,
        page: ctx.query.page ? parseInt(ctx.query.page as string) : 1,
        pageSize: ctx.query.pageSize ? parseInt(ctx.query.pageSize as string) : 10,
      };

      const result = await this.templateService.getTemplates(params);

      ctx.status = 200;
      ctx.body = {
        success: true,
        data: result.data,
        total: result.total,
        page: result.page,
        pageSize: result.pageSize,
        message: 'Templates retrieved successfully',
      };
    } catch (error) {
      ctx.status = 500;
      ctx.body = {
        success: false,
        message: (error as Error).message,
      };
    }
  }

  async getTemplateById(ctx: Context) {
    try {
      const id = parseInt(ctx.params.id);
      const template = await this.templateService.getTemplateById(id);

      if (!template) {
        ctx.status = 404;
        ctx.body = {
          success: false,
          message: 'Template not found',
        };
        return;
      }

      ctx.status = 200;
      ctx.body = {
        success: true,
        data: template,
        message: 'Template retrieved successfully',
      };
    } catch (error) {
      ctx.status = 500;
      ctx.body = {
        success: false,
        message: (error as Error).message,
      };
    }
  }

  async updateTemplate(ctx: Context) {
    try {
      const id = parseInt(ctx.params.id);
      const templateData: UpdateReportTemplateRequest = ctx.request.body as UpdateReportTemplateRequest;
      const template = await this.templateService.updateTemplate(id, templateData);

      if (!template) {
        ctx.status = 404;
        ctx.body = {
          success: false,
          message: 'Template not found',
        };
        return;
      }

      ctx.status = 200;
      ctx.body = {
        success: true,
        data: template,
        message: 'Template updated successfully',
      };
    } catch (error) {
      ctx.status = 400;
      ctx.body = {
        success: false,
        message: (error as Error).message,
      };
    }
  }

  async deleteTemplate(ctx: Context) {
    try {
      const id = parseInt(ctx.params.id);
      await this.templateService.deleteTemplate(id);

      ctx.status = 200;
      ctx.body = {
        success: true,
        message: 'Template deleted successfully',
      };
    } catch (error) {
      ctx.status = 400;
      ctx.body = {
        success: false,
        message: (error as Error).message,
      };
    }
  }

  async softDeleteTemplate(ctx: Context) {
    try {
      const id = parseInt(ctx.params.id);
      await this.templateService.softDeleteTemplate(id);

      ctx.status = 200;
      ctx.body = {
        success: true,
        message: 'Template soft deleted successfully',
      };
    } catch (error) {
      ctx.status = 400;
      ctx.body = {
        success: false,
        message: (error as Error).message,
      };
    }
  }

  async restoreTemplate(ctx: Context) {
    try {
      const id = parseInt(ctx.params.id);
      const template = await this.templateService.restoreTemplate(id);

      if (!template) {
        ctx.status = 404;
        ctx.body = {
          success: false,
          message: 'Template not found',
        };
        return;
      }

      ctx.status = 200;
      ctx.body = {
        success: true,
        data: template,
        message: 'Template restored successfully',
      };
    } catch (error) {
      ctx.status = 400;
      ctx.body = {
        success: false,
        message: (error as Error).message,
      };
    }
  }

  // 导入导出相关接口
  async exportTemplate(ctx: Context) {
    try {
      const id = parseInt(ctx.params.id);
      const exportData = await this.templateService.exportTemplate(id);

      if (!exportData) {
        ctx.status = 404;
        ctx.body = {
          success: false,
          message: 'Template not found',
        };
        return;
      }

      ctx.status = 200;
      ctx.body = {
        success: true,
        data: exportData,
        message: 'Template exported successfully',
      };
    } catch (error) {
      ctx.status = 400;
      ctx.body = {
        success: false,
        message: (error as Error).message,
      };
    }
  }

  async importTemplate(ctx: Context) {
    try {
      const hospitalId = parseInt(ctx.params.hospitalId);
      const exportData = ctx.request.body as TemplateExportData;
      const template = await this.templateService.importTemplate(hospitalId, exportData);

      ctx.status = 201;
      ctx.body = {
        success: true,
        data: template,
        message: 'Template imported successfully',
      };
    } catch (error) {
      ctx.status = 400;
      ctx.body = {
        success: false,
        message: (error as Error).message,
      };
    }
  }
}