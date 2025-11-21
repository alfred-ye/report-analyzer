// 医院相关 DTO
export interface CreateHospitalRequest {
  name: string;
  code: string;
  address?: string;
  phone?: string;
  email?: string;
  contactPerson?: string;
  status: 'active' | 'inactive';
  description?: string;
}

export interface UpdateHospitalRequest {
  name?: string;
  code?: string;
  address?: string;
  phone?: string;
  email?: string;
  contactPerson?: string;
  status?: 'active' | 'inactive';
  description?: string;
}

// 模板字段相关 DTO
export interface TemplateFieldData {
  id?: number;
  fieldName: string;
  fieldType: 'text' | 'number' | 'date' | 'datetime' | 'select' | 'textarea' | 'checkbox' | 'radio';
  displayName?: string;
  isRequired: boolean;
  displayOrder?: number;
  sectionType?: 'header' | 'footer' | 'body';
  validationRule?: string;
  formOptions?: string;
  extractionMethod?: string;
  extractionParameters?: string;
  conditionRule?: string;
  placeholder?: string;
  helpText?: string;
}

// 报告模板相关 DTO
export interface CreateReportTemplateRequest {
  hospitalId: number;
  templateName: string;
  templateType: 'form' | 'pdf';
  reportType: string;
  description?: string;
  isActive?: boolean;
  commonTemplateId?: number;
  templateFields: TemplateFieldData[];
}

export interface UpdateReportTemplateRequest {
  hospitalId?: number;
  templateName?: string;
  templateType?: 'form' | 'pdf';
  reportType?: string;
  description?: string;
  isActive?: boolean;
  commonTemplateId?: number;
  templateFields?: TemplateFieldData[];
}

export interface GetTemplatesRequest {
  hospitalId?: number;
  reportType?: string;
  templateType?: 'form' | 'pdf';
  isActive?: boolean;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface TemplateExportData {
  template: {
    templateName: string;
    templateType: 'form' | 'pdf';
    reportType: string;
    description?: string;
  };
  templateFields: TemplateFieldData[];
}

// 响应相关 DTO
export interface TemplateFieldResponse {
  id: number;
  templateId: number;
  fieldName: string;
  fieldType: string;
  displayName?: string;
  isRequired: boolean;
  displayOrder?: number;
  sectionType: string;
  validationRule?: string;
  formOptions?: string;
  extractionMethod?: string;
  extractionParameters?: string;
  conditionRule?: string;
  placeholder?: string;
  helpText?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ReportTemplateResponse {
  id: number;
  hospitalId: number;
  templateName: string;
  templateType: string;
  reportType: string;
  description?: string;
  isActive: boolean;
  commonTemplateId?: number;
  createdAt: string;
  updatedAt?: string;
  templateFields?: TemplateFieldResponse[];
}

export interface HospitalResponse {
  id: number;
  name: string;
  code: string;
  address?: string;
  phone?: string;
  email?: string;
  contactPerson?: string;
  status: 'active' | 'inactive';
  description?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface TemplateListResponse {
  data: ReportTemplateResponse[];
  total: number;
  page: number;
  pageSize: number;
}

export interface HospitalListResponse {
  data: HospitalResponse[];
  total: number;
  page: number;
  pageSize: number;
}

// 模板验证相关 DTO
export interface TemplateValidationRule {
  field: string;
  rule: 'required' | 'pattern' | 'min' | 'max' | 'email' | 'phone';
  value?: string | number;
  message: string;
}

export interface TemplateValidationSchema {
  fields: TemplateValidationRule[];
}

// 条件显示相关 DTO
export interface ConditionRule {
  field: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'not_contains' | 'greater_than' | 'less_than';
  value: string | number | boolean;
  action: 'show' | 'hide';
}

export interface FieldCondition {
  fieldName: string;
  conditions: ConditionRule[];
}