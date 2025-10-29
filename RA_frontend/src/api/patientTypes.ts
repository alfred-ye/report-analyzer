// 患者实体类型
export interface Patient {
  id: number;
  name: string;
  medicalRecordNumber: string;
  primaryIssue?: string;
  createdAt: Date;
  updatedAt: Date;
}

// 创建患者请求
export interface CreatePatientRequest {
  name: string;
  medicalRecordNumber: string;
  primaryIssue?: string;
}

// 更新患者请求
export interface UpdatePatientRequest {
  name?: string;
  medicalRecordNumber?: string;
  primaryIssue?: string;
}

// 获取患者列表请求参数
export interface GetPatientsRequest {
  page?: number;
  pageSize?: number;
  search?: string;
}

// 获取患者列表响应
export interface GetPatientsResponse {
  code: number;
  data: {
    data: Patient[];
    total: number;
    page: number;
    pageSize: number;
  };
  message: string;
}

// 获取患者详情响应
export interface GetPatientResponse {
  code: number;
  data: Patient;
  message: string;
}

// 创建患者响应
export interface CreatePatientResponse {
  code: number;
  data: Patient;
  message: string;
}

// 更新患者响应
export interface UpdatePatientResponse {
  code: number;
  data: Patient;
  message: string;
}

// 删除患者响应
export interface DeletePatientResponse {
  code: number;
  message: string;
}
