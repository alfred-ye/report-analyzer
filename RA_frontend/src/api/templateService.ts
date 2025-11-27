import api from './index';
import type {
  Hospital,
  ReportTemplate,
  GetTemplatesRequest,
  TemplateListResponse,
  HospitalListResponse,
  CreateHospitalRequest,
  UpdateHospitalRequest,
  CreateTemplateRequest,
  UpdateTemplateRequest,
  TemplateExportData,
} from './templateTypes';

// 医院管理相关 API
export const getHospitals = async (): Promise<HospitalListResponse> => {
  const response = await api.get('/hospitals');
  return {
    data: response.data || response || [],
    total: response.total || 0,
    page: response.page || 1,
    pageSize: response.pageSize || 10,
  };
};

export const getHospitalById = async (id: number): Promise<Hospital> => {
  const response = await api.get(`/hospitals/${id}`);
  return response.data; // response 已经是响应拦截器处理过的 response.data
};

export const createHospital = async (hospitalData: CreateHospitalRequest): Promise<Hospital> => {
  const response = await api.post('/hospitals', hospitalData);
  return response.data; // response 已经是响应拦截器处理过的 response.data
};

export const updateHospital = async (
  id: number,
  hospitalData: UpdateHospitalRequest,
): Promise<Hospital> => {
  const response = await api.put(`/hospitals/${id}`, hospitalData);
  return response.data; // response 已经是响应拦截器处理过的 response.data
};

export const deleteHospital = async (id: number): Promise<void> => {
  await api.delete(`/hospitals/${id}`);
};

// 模板管理相关 API
export const getTemplates = async (params?: GetTemplatesRequest): Promise<TemplateListResponse> => {
  const response = await api.get('/templates', { params });
  return {
    data: response.data || response || [],
    total: response.total || 0,
    page: response.page || 1,
    pageSize: response.pageSize || 10,
  };
};

export const getTemplateById = async (id: number): Promise<ReportTemplate> => {
  const response = await api.get(`/templates/${id}`);
  return response.data;
};

export const createTemplate = async (
  templateData: CreateTemplateRequest,
): Promise<ReportTemplate> => {
  // 转换表单数据为后端格式
  const backendData = {
    ...templateData,
    templateFields: templateData.templateFields.map((field) => ({
      ...field,
      formOptions:
        field.formOptions && field.formOptions.length > 0
          ? JSON.stringify(field.formOptions)
          : null,
      conditionRule:
        field.conditionRule && field.conditionRule.length > 0
          ? JSON.stringify(field.conditionRule)
          : null,
    })),
  };

  const response = await api.post('/templates', backendData);
  return response.data;
};

export const updateTemplate = async (
  id: number,
  templateData: UpdateTemplateRequest,
): Promise<ReportTemplate> => {
  // 转换表单数据为后端格式
  const backendData = {
    ...templateData,
    templateFields: templateData.templateFields?.map((field) => ({
      ...field,
      formOptions:
        field.formOptions && field.formOptions.length > 0
          ? JSON.stringify(field.formOptions)
          : null,
      conditionRule:
        field.conditionRule && field.conditionRule.length > 0
          ? JSON.stringify(field.conditionRule)
          : null,
    })),
  };

  const response = await api.put(`/templates/${id}`, backendData);
  return response.data;
};

export const deleteTemplate = async (id: number): Promise<void> => {
  await api.delete(`/templates/${id}`);
};

export const softDeleteTemplate = async (id: number): Promise<void> => {
  await api.patch(`/templates/${id}/soft-delete`);
};

export const restoreTemplate = async (id: number): Promise<ReportTemplate> => {
  const response = await api.patch(`/templates/${id}/restore`);
  return response.data;
};

// 导入导出相关 API
export const exportTemplate = async (id: number): Promise<TemplateExportData> => {
  const response = await api.get(`/templates/${id}/export`);

  // 转换后端数据为前端格式
  const exportData = response.data;
  return {
    template: exportData.template,
    templateFields: exportData.templateFields.map((field: any) => ({
      ...field,
      formOptions: field.formOptions ? JSON.parse(field.formOptions) : undefined,
      conditionRule: field.conditionRule ? JSON.parse(field.conditionRule) : undefined,
    })),
  };
};

export const importTemplate = async (
  hospitalId: number,
  exportData: TemplateExportData,
): Promise<ReportTemplate> => {
  // 转换前端数据为后端格式
  const backendData = {
    ...exportData,
    templateFields: exportData.templateFields.map((field) => ({
      ...field,
      formOptions: field.formOptions ? JSON.stringify(field.formOptions) : undefined,
      conditionRule:
        field.conditionRule && field.conditionRule.length > 0
          ? JSON.stringify(field.conditionRule)
          : undefined,
    })),
  };

  const response = await api.post(`/templates/import/${hospitalId}`, backendData);
  return response.data;
};

// 工具函数
export const templateService = {
  // 医院管理
  getHospitals,
  getHospitalById,
  createHospital,
  updateHospital,
  deleteHospital,

  // 模板管理
  getTemplates,
  getTemplateById,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  softDeleteTemplate,
  restoreTemplate,

  // 导入导出
  exportTemplate,
  importTemplate,
};

export default templateService;
