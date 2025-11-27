// 基础类型定义
export type FieldType =
  | 'text'
  | 'number'
  | 'date'
  | 'datetime'
  | 'select'
  | 'textarea'
  | 'checkbox'
  | 'radio';

export type TemplateType = 'form' | 'pdf';

export type SectionType = 'header' | 'footer' | 'body';

// 医院相关类型
export interface Hospital {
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

// 模板字段相关类型
export interface TemplateField {
  id?: number;
  templateId?: number;
  fieldName: string;
  fieldType: FieldType;
  displayName?: string;
  isRequired: boolean;
  displayOrder?: number;
  sectionType?: SectionType;
  validationRule?: string;
  formOptions?: string; // JSON string for select/radio options
  extractionMethod?: string;
  extractionParameters?: string;
  conditionRule?: string; // JSON string for conditional display
  placeholder?: string;
  helpText?: string;
  createdAt?: string;
  updatedAt?: string;
}

// 表单字段数据（用于创建/编辑）
export interface TemplateFieldFormData {
  id?: number;
  fieldName: string;
  fieldType: FieldType;
  displayName?: string;
  isRequired: boolean;
  displayOrder?: number;
  sectionType?: SectionType;
  validationRule?: string;
  formOptions?: FormOption[];
  extractionMethod?: string;
  extractionParameters?: string;
  conditionRule?: ConditionRule[];
  placeholder?: string;
  helpText?: string;
}

// 表单选项（用于 select/radio 类型）
export interface FormOption {
  label: string;
  value: string | number;
  disabled?: boolean;
}

// 条件规则（用于字段条件显示）
export interface ConditionRule {
  field: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'not_contains' | 'greater_than' | 'less_than';
  value: string | number | boolean;
  action: 'show' | 'hide';
}

// 验证规则
export interface ValidationRule {
  type: 'required' | 'pattern' | 'min' | 'max' | 'email' | 'phone' | 'url';
  value?: string | number;
  message: string;
}

// 报告模板相关类型
export interface ReportTemplate {
  id: number;
  hospitalId: number;
  templateName: string;
  templateType: TemplateType;
  reportType: string;
  description?: string;
  isActive: boolean;
  commonTemplateId?: number;
  createdAt: string;
  updatedAt?: string;
  templateFields?: TemplateField[];
}

// 表单数据（用于创建/编辑模板）
export interface TemplateFormData {
  hospitalId?: number;
  templateName: string;
  templateType: TemplateType;
  reportType: string;
  description?: string;
  isActive?: boolean;
  commonTemplateId?: number;
  templateFields: TemplateFieldFormData[];
}

// 请求参数类型
export interface GetTemplatesRequest {
  hospitalId?: number;
  reportType?: string;
  templateType?: TemplateType;
  isActive?: boolean;
  search?: string;
  page?: number;
  pageSize?: number;
}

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

export interface CreateTemplateRequest extends TemplateFormData {
  hospitalId: number;
}

export interface UpdateTemplateRequest {
  hospitalId?: number;
  templateName?: string;
  templateType?: TemplateType;
  reportType?: string;
  description?: string;
  isActive?: boolean;
  commonTemplateId?: number;
  templateFields?: TemplateFieldFormData[];
}

// 响应数据类型
export interface TemplateListResponse {
  data: ReportTemplate[];
  total: number;
  page: number;
  pageSize: number;
}

export interface HospitalListResponse {
  data: Hospital[];
  total: number;
  page: number;
  pageSize: number;
}

// 导入导出相关类型
export interface TemplateExportData {
  template: {
    templateName: string;
    templateType: TemplateType;
    reportType: string;
    description?: string;
  };
  templateFields: TemplateFieldFormData[];
}

// 批量导入数据类型
export interface BatchTemplateImportData {
  batch: true;
  templates: TemplateExportData[];
}

// 模板设计器相关类型
export interface DragItem {
  id: string;
  type: 'field';
  data: TemplateFieldFormData;
}

export interface DropResult {
  removedIndex?: number;
  addedIndex?: number;
  payload?: DragItem;
}

// 表单验证相关类型
export interface FormValidationError {
  field: string;
  message: string;
}

export interface FormValidationState {
  isValid: boolean;
  errors: FormValidationError[];
}

// 组件 Props 类型
export interface TemplateListProps {
  loading?: boolean;
  templates?: ReportTemplate[];
  hospitals?: Hospital[];
  pagination?: {
    total: number;
    page: number;
    pageSize: number;
  };
}

export interface TemplateDesignerProps {
  template?: ReportTemplate;
  hospitals?: Hospital[];
  loading?: boolean;
  onSave?: (template: TemplateFormData) => void;
  onCancel?: () => void;
}

export interface TemplatePreviewProps {
  templateFields: TemplateFieldFormData[];
  data?: Record<string, unknown>;
  readonly?: boolean;
}

// 工具函数类型
export type FieldTypeConfig = {
  label: string;
  icon: string; // 使用字符串类型的图标名称
  hasOptions: boolean;
  supportsValidation: boolean;
  supportsCondition: boolean;
  defaultValidation?: ValidationRule[];
};

// 模板字段类型配置
export const FIELD_TYPE_CONFIGS: Record<FieldType, FieldTypeConfig> = {
  text: {
    label: '文本框',
    icon: 'FontSizeOutlined',
    hasOptions: false,
    supportsValidation: true,
    supportsCondition: true,
  },
  number: {
    label: '数字框',
    icon: 'NumberOutlined',
    hasOptions: false,
    supportsValidation: true,
    supportsCondition: true,
  },
  textarea: {
    label: '多行文本',
    icon: 'AlignLeftOutlined',
    hasOptions: false,
    supportsValidation: true,
    supportsCondition: true,
  },
  date: {
    label: '日期',
    icon: 'CalendarOutlined',
    hasOptions: false,
    supportsValidation: false,
    supportsCondition: true,
  },
  datetime: {
    label: '日期时间',
    icon: 'FieldTimeOutlined',
    hasOptions: false,
    supportsValidation: false,
    supportsCondition: true,
  },
  select: {
    label: '下拉选择',
    icon: 'SelectOutlined',
    hasOptions: true,
    supportsValidation: true,
    supportsCondition: true,
  },
  radio: {
    label: '单选框',
    icon: 'RadioButtonOutlined',
    hasOptions: true,
    supportsValidation: true,
    supportsCondition: true,
  },
  checkbox: {
    label: '复选框',
    icon: 'CheckSquareOutlined',
    hasOptions: false,
    supportsValidation: true,
    supportsCondition: true,
  },
};
