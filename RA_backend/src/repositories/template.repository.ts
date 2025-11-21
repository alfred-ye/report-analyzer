import { Op } from 'sequelize';
import { Hospital } from '../models/entities/hospital.entity';
import { ReportTemplate } from '../models/entities/reportTemplate.entity';
import { TemplateField } from '../models/entities/templateField.entity';
import type {
  CreateHospitalRequest,
  UpdateHospitalRequest,
  CreateReportTemplateRequest,
  UpdateReportTemplateRequest,
  GetTemplatesRequest,
  TemplateExportData,
  TemplateFieldData,
} from '../models/dts/template.dto';

export class TemplateRepository {
  // 医院相关操作
  async createHospital(hospitalData: CreateHospitalRequest): Promise<Hospital> {
    return await Hospital.create(hospitalData as any);
  }

  async getHospitalById(id: number): Promise<Hospital | null> {
    return await Hospital.findByPk(id);
  }

  async getAllHospitals(): Promise<Hospital[]> {
    try {
      // 最简单的查询，返回原始数据
      const query = `
        SELECT * FROM hospitals
      `;

      const [results] = await Hospital.sequelize!.query(query);
      return results as any;
    } catch (error) {
      console.error('Error in getAllHospitals:', error);
      // 返回空数组而不是抛出错误
      return [];
    }
  }

  async updateHospital(id: number, hospitalData: UpdateHospitalRequest): Promise<[number, Hospital[]]> {
    return await Hospital.update(hospitalData, {
      where: { id },
      returning: true,
    });
  }

  async deleteHospital(id: number): Promise<number> {
    return await Hospital.destroy({
      where: { id },
    });
  }

  // 报告模板相关操作
  async createTemplate(templateData: CreateReportTemplateRequest): Promise<ReportTemplate> {
    const result = await ReportTemplate.sequelize?.transaction(async (t) => {
      const template = await ReportTemplate.create({
          hospitalId: templateData.hospitalId,
          templateName: templateData.templateName,
          templateType: templateData.templateType,
          reportType: templateData.reportType,
          description: templateData.description,
          isActive: templateData.isActive ?? true,
          commonTemplateId: templateData.commonTemplateId,
        } as any,
        { transaction: t });

      if (templateData.templateFields && templateData.templateFields.length > 0) {
        const fieldsData = templateData.templateFields.map((field, index) => ({
          ...field,
          templateId: template.id,
          displayOrder: field.displayOrder ?? (index + 1) * 10,
        }));

        await TemplateField.bulkCreate(fieldsData as any, { transaction: t });
      }

      // 返回包含关联字段的模板数据
      return await ReportTemplate.findByPk(template.id, {
        include: [
          {
            model: TemplateField,
            as: 'templateFields',
            order: [['displayOrder', 'ASC']],
          },
          {
            model: Hospital,
            as: 'hospital',
          },
        ],
        transaction: t,
      });
    });

    if (!result) {
      throw new Error('Failed to create template');
    }

    return result;
  }

  async getTemplateById(id: number): Promise<ReportTemplate | null> {
    return await ReportTemplate.findByPk(id, {
      include: [
        {
          model: TemplateField,
          as: 'templateFields',
          order: [['displayOrder', 'ASC']],
        },
        {
          model: Hospital,
          as: 'hospital',
        },
      ],
    });
  }

  async getTemplates(params: GetTemplatesRequest): Promise<{
    templates: ReportTemplate[];
    total: number;
  }> {
    const {
      hospitalId,
      reportType,
      templateType,
      isActive,
      search,
      page = 1,
      pageSize = 10,
    } = params;

    const whereClause: any = {};

    if (hospitalId) {
      whereClause.hospitalId = hospitalId;
    }

    if (reportType) {
      whereClause.reportType = {
        [Op.like]: `%${reportType}%`,
      };
    }

    if (templateType) {
      whereClause.templateType = templateType;
    }

    if (isActive !== undefined) {
      whereClause.isActive = isActive;
    }

    if (search) {
      whereClause[Op.or] = [
        {
          templateName: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          reportType: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          description: {
            [Op.like]: `%${search}%`,
          },
        },
      ];
    }

    const offset = (page - 1) * pageSize;

    const { count, rows } = await ReportTemplate.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: TemplateField,
          as: 'templateFields',
          order: [['displayOrder', 'ASC']],
        },
        {
          model: Hospital,
          as: 'hospital',
        },
      ],
      limit: pageSize,
      offset,
      order: [['createdAt', 'DESC']],
    });

    return {
      templates: rows,
      total: count,
    };
  }

  async updateTemplate(id: number, templateData: UpdateReportTemplateRequest): Promise<ReportTemplate | null> {
    const result = await ReportTemplate.sequelize?.transaction(async (t) => {
      // 更新模板基本信息
      const [updatedCount] = await ReportTemplate.update(templateData as any, {
        where: { id },
        transaction: t,
      });

      if (updatedCount === 0) {
        throw new Error('Template not found');
      }

      // 如果提供了字段数据，更新字段
      if (templateData.templateFields) {
        // 删除现有字段
        await TemplateField.destroy({
          where: { templateId: id },
          transaction: t,
        });

        // 创建新字段
        if (templateData.templateFields.length > 0) {
          const fieldsData = templateData.templateFields.map((field, index) => ({
            ...field,
            templateId: id,
            displayOrder: field.displayOrder ?? (index + 1) * 10,
          }));

          await TemplateField.bulkCreate(fieldsData as any, { transaction: t });
        }
      }

      // 返回更新后的模板
      return await ReportTemplate.findByPk(id, {
        include: [
          {
            model: TemplateField,
            as: 'templateFields',
            order: [['displayOrder', 'ASC']],
          },
          {
            model: Hospital,
            as: 'hospital',
          },
        ],
        transaction: t,
      });
    });

    if (!result) {
      throw new Error('Failed to update template');
    }

    return result;
  }

  async deleteTemplate(id: number): Promise<number> {
    return await ReportTemplate.destroy({
      where: { id },
    });
  }

  async softDeleteTemplate(id: number): Promise<number> {
    const template = await ReportTemplate.findByPk(id);
    if (!template) {
      throw new Error('Template not found');
    }
    await template.destroy(); // 软删除
    return 1;
  }

  async restoreTemplate(id: number): Promise<ReportTemplate> {
    const template = await ReportTemplate.findByPk(id, { paranoid: false });
    if (!template) {
      throw new Error('Template not found');
    }
    await template.restore(); // 恢复软删除的记录
    return template;
  }

  // 模板字段相关操作
  async getTemplateFieldsByTemplateId(templateId: number): Promise<TemplateField[]> {
    return await TemplateField.findAll({
      where: { templateId },
      order: [['displayOrder', 'ASC']],
    });
  }

  async createTemplateField(fieldData: TemplateFieldData & { templateId: number }): Promise<TemplateField> {
    return await TemplateField.create(fieldData as any);
  }

  async updateTemplateField(id: number, fieldData: Partial<TemplateFieldData>): Promise<[number, TemplateField[]]> {
    return await TemplateField.update(fieldData as any, {
      where: { id },
      returning: true,
    });
  }

  async deleteTemplateField(id: number): Promise<number> {
    return await TemplateField.destroy({
      where: { id },
    });
  }

  // 导入导出相关操作
  async exportTemplateData(id: number): Promise<TemplateExportData | null> {
    const template = await this.getTemplateById(id);
    if (!template) {
      return null;
    }

    const templateFields = template.templateFields || [];

    return {
      template: {
        templateName: template.templateName,
        templateType: template.templateType,
        reportType: template.reportType,
        description: template.description || undefined,
      },
      templateFields: templateFields.map(field => ({
        fieldName: field.fieldName,
        fieldType: field.fieldType,
        displayName: field.displayName || undefined,
        isRequired: field.isRequired,
        displayOrder: field.displayOrder || undefined,
        sectionType: field.sectionType,
        validationRule: field.validationRule || undefined,
        formOptions: field.formOptions || undefined,
        extractionMethod: field.extractionMethod || undefined,
        extractionParameters: field.extractionParameters || undefined,
        conditionRule: field.conditionRule || undefined,
        placeholder: field.placeholder || undefined,
        helpText: field.helpText || undefined,
      })),
    };
  }

  async importTemplateData(hospitalId: number, exportData: TemplateExportData): Promise<ReportTemplate> {
    const { template, templateFields } = exportData;

    return await this.createTemplate({
      hospitalId,
      templateName: template.templateName,
      templateType: template.templateType,
      reportType: template.reportType,
      description: template.description,
      isActive: true,
      templateFields,
    });
  }
}