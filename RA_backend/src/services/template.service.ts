import { TemplateRepository } from '../repositories/template.repository';
import type {
  CreateHospitalRequest,
  UpdateHospitalRequest,
  CreateReportTemplateRequest,
  UpdateReportTemplateRequest,
  GetTemplatesRequest,
  HospitalResponse,
  ReportTemplateResponse,
  TemplateListResponse,
  HospitalListResponse,
  TemplateExportData,
} from '../models/dts/template.dto';

export class TemplateService {
  constructor(private templateRepository: TemplateRepository) {}

  // 医院管理服务
  async createHospital(hospitalData: CreateHospitalRequest): Promise<HospitalResponse> {
    const hospital = await this.templateRepository.createHospital(hospitalData);
    return this.formatHospitalResponse(hospital);
  }

  async getHospitalById(id: number): Promise<HospitalResponse | null> {
    const hospital = await this.templateRepository.getHospitalById(id);
    return hospital ? this.formatHospitalResponse(hospital) : null;
  }

  async getAllHospitals(): Promise<HospitalResponse[]> {
    const hospitals = await this.templateRepository.getAllHospitals();
    return hospitals.map(hospital => this.formatHospitalResponse(hospital));
  }

  async updateHospital(id: number, hospitalData: UpdateHospitalRequest): Promise<HospitalResponse | null> {
    const [, [updatedHospital]] = await this.templateRepository.updateHospital(id, hospitalData);
    return updatedHospital ? this.formatHospitalResponse(updatedHospital) : null;
  }

  async deleteHospital(id: number): Promise<void> {
    const hospital = await this.templateRepository.getHospitalById(id);
    if (!hospital) {
      throw new Error('Hospital not found');
    }

    // 检查是否有关联的模板
    const { templates } = await this.templateRepository.getTemplates({ hospitalId: id, page: 1, pageSize: 1 });
    if (templates.length > 0) {
      throw new Error('Cannot delete hospital with associated templates');
    }

    await this.templateRepository.deleteHospital(id);
  }

  // 模板管理服务
  async createTemplate(templateData: CreateReportTemplateRequest): Promise<ReportTemplateResponse> {
    // 验证医院是否存在
    const hospital = await this.templateRepository.getHospitalById(templateData.hospitalId);
    if (!hospital) {
      throw new Error('Hospital not found');
    }

    // 验证模板名称在同一个医院内的唯一性
    const { templates } = await this.templateRepository.getTemplates({
      hospitalId: templateData.hospitalId,
      search: templateData.templateName,
      page: 1,
      pageSize: 1,
    });

    const existingTemplate = templates.find(
      t => t.templateName.toLowerCase() === templateData.templateName.toLowerCase()
    );

    if (existingTemplate) {
      throw new Error('Template name already exists in this hospital');
    }

    // 验证字段数据
    this.validateTemplateFields(templateData.templateFields);

    const template = await this.templateRepository.createTemplate(templateData);
    return this.formatTemplateResponse(template);
  }

  async getTemplateById(id: number): Promise<ReportTemplateResponse | null> {
    const template = await this.templateRepository.getTemplateById(id);
    return template ? this.formatTemplateResponse(template) : null;
  }

  async getTemplates(params: GetTemplatesRequest): Promise<TemplateListResponse> {
    const { templates, total } = await this.templateRepository.getTemplates(params);

    return {
      data: templates.map(template => this.formatTemplateResponse(template)),
      total,
      page: params.page || 1,
      pageSize: params.pageSize || 10,
    };
  }

  async updateTemplate(id: number, templateData: UpdateReportTemplateRequest): Promise<ReportTemplateResponse | null> {
    const existingTemplate = await this.templateRepository.getTemplateById(id);
    if (!existingTemplate) {
      throw new Error('Template not found');
    }

    // 如果更新了医院ID，验证新医院是否存在
    if (templateData.hospitalId && templateData.hospitalId !== existingTemplate.hospitalId) {
      const hospital = await this.templateRepository.getHospitalById(templateData.hospitalId);
      if (!hospital) {
        throw new Error('Hospital not found');
      }
    }

    // 如果更新了模板名称，验证唯一性
    if (templateData.templateName && templateData.templateName !== existingTemplate.templateName) {
      const hospitalId = templateData.hospitalId || existingTemplate.hospitalId;
      const { templates } = await this.templateRepository.getTemplates({
        hospitalId,
        search: templateData.templateName,
        page: 1,
        pageSize: 1,
      });

      const duplicateTemplate = templates.find(
        t => t.templateName.toLowerCase() === templateData.templateName!.toLowerCase() && t.id !== id
      );

      if (duplicateTemplate) {
        throw new Error('Template name already exists in this hospital');
      }
    }

    // 验证字段数据（如果提供）
    if (templateData.templateFields) {
      this.validateTemplateFields(templateData.templateFields);
    }

    const updatedTemplate = await this.templateRepository.updateTemplate(id, templateData);
    return updatedTemplate ? this.formatTemplateResponse(updatedTemplate) : null;
  }

  async deleteTemplate(id: number): Promise<void> {
    const template = await this.templateRepository.getTemplateById(id);
    if (!template) {
      throw new Error('Template not found');
    }

    await this.templateRepository.deleteTemplate(id);
  }

  async softDeleteTemplate(id: number): Promise<void> {
    const template = await this.templateRepository.getTemplateById(id);
    if (!template) {
      throw new Error('Template not found');
    }

    await this.templateRepository.softDeleteTemplate(id);
  }

  async restoreTemplate(id: number): Promise<ReportTemplateResponse | null> {
    const restoredTemplate = await this.templateRepository.restoreTemplate(id);
    return this.formatTemplateResponse(restoredTemplate);
  }

  // 导入导出服务
  async exportTemplate(id: number): Promise<TemplateExportData | null> {
    const exportData = await this.templateRepository.exportTemplateData(id);
    if (!exportData) {
      throw new Error('Template not found');
    }
    return exportData;
  }

  async importTemplate(hospitalId: number, exportData: TemplateExportData): Promise<ReportTemplateResponse> {
    // 验证医院是否存在
    const hospital = await this.templateRepository.getHospitalById(hospitalId);
    if (!hospital) {
      throw new Error('Hospital not found');
    }

    // 验证导入数据
    this.validateExportData(exportData);

    // 检查模板名称是否冲突
    const { templates } = await this.templateRepository.getTemplates({
      hospitalId,
      search: exportData.template.templateName,
      page: 1,
      pageSize: 1,
    });

    const existingTemplate = templates.find(
      t => t.templateName.toLowerCase() === exportData.template.templateName.toLowerCase()
    );

    if (existingTemplate) {
      throw new Error('Template name already exists in this hospital');
    }

    const template = await this.templateRepository.importTemplateData(hospitalId, exportData);
    return this.formatTemplateResponse(template);
  }

  // 私有方法
  private validateTemplateFields(fields: any[]): void {
    if (!fields || fields.length === 0) {
      return;
    }

    const fieldNames = new Set<string>();

    for (const field of fields) {
      // 验证必填字段
      if (!field.fieldName || !field.fieldType) {
        throw new Error('Field name and type are required');
      }

      // 验证字段名称唯一性
      if (fieldNames.has(field.fieldName)) {
        throw new Error(`Duplicate field name: ${field.fieldName}`);
      }
      fieldNames.add(field.fieldName);

      // 验证字段类型
      const validFieldTypes = ['text', 'number', 'date', 'datetime', 'select', 'textarea', 'checkbox', 'radio'];
      if (!validFieldTypes.includes(field.fieldType)) {
        throw new Error(`Invalid field type: ${field.fieldType}`);
      }

      // 验证选择类型字段的选项
      if (['select', 'radio'].includes(field.fieldType) && !field.formOptions) {
        throw new Error(`Field type ${field.fieldType} requires form options`);
      }
    }
  }

  private validateExportData(exportData: TemplateExportData): void {
    if (!exportData.template || !exportData.template.templateName || !exportData.template.reportType) {
      throw new Error('Invalid export data: missing template information');
    }

    if (!exportData.templateFields || !Array.isArray(exportData.templateFields)) {
      throw new Error('Invalid export data: missing or invalid template fields');
    }

    this.validateTemplateFields(exportData.templateFields);
  }

  private formatHospitalResponse(hospital: any): HospitalResponse {
    return {
      id: hospital.id,
      name: hospital.name,
      code: hospital.code,
      address: hospital.address || undefined,
      phone: hospital.phone || undefined,
      email: hospital.email || undefined,
      contactPerson: hospital.contact_person || hospital.contactPerson || undefined,
      status: hospital.status || 'active',
      description: hospital.description || undefined,
      createdAt: hospital.created_at || hospital.createdAt || new Date().toISOString(),
      updatedAt: hospital.updated_at || hospital.updatedAt,
    };
  }

  private formatTemplateResponse(template: any): ReportTemplateResponse {
    return {
      id: template.id,
      hospitalId: template.hospitalId,
      templateName: template.templateName,
      templateType: template.templateType,
      reportType: template.reportType,
      description: template.description || undefined,
      isActive: template.isActive,
      commonTemplateId: template.commonTemplateId || undefined,
      createdAt: template.createdAt.toISOString(),
      updatedAt: template.updatedAt?.toISOString(),
      templateFields: template.templateFields ? template.templateFields.map((field: any) => ({
        id: field.id,
        templateId: field.templateId,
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
        createdAt: field.createdAt.toISOString(),
        updatedAt: field.updatedAt?.toISOString(),
      })) : [],
    };
  }
}