// 创建患者请求DTO
export interface CreatePatientDto {
  name: string;
  medicalRecordNumber: string;
  primaryIssue?: string;
}

// 更新患者请求DTO
export interface UpdatePatientDto {
  name?: string;
  medicalRecordNumber?: string;
  primaryIssue?: string;
}

// 患者响应DTO
export interface PatientResponseDto {
  id: number;
  name: string;
  medicalRecordNumber: string;
  primaryIssue?: string;
  createdAt: Date;
  updatedAt: Date;
}

// 患者列表响应DTO
export interface PatientListResponseDto {
  data: PatientResponseDto[];
  total: number;
  page: number;
  pageSize: number;
}

// 患者查询参数DTO
export interface PatientQueryDto {
  page?: number;
  pageSize?: number;
  search?: string;
}

// 患者ID参数DTO
export interface PatientParamsDto {
  id: number;
}
