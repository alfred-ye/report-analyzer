import apiClient from './index';
import type {
  CreatePatientRequest,
  UpdatePatientRequest,
  GetPatientsRequest,
  GetPatientsResponse,
  GetPatientResponse,
  CreatePatientResponse,
  UpdatePatientResponse,
  DeletePatientResponse,
} from './patientTypes';

// 获取患者列表
export const getPatients = (params?: GetPatientsRequest): Promise<GetPatientsResponse> => {
  const queryParams = new URLSearchParams();

  if (params) {
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.pageSize) queryParams.append('pageSize', params.pageSize.toString());
    if (params.search) queryParams.append('search', params.search);
  }

  const url = queryParams.toString() ? `/patients?${queryParams}` : '/patients';
  return apiClient.get(url);
};

// 获取患者详情
export const getPatient = (id: number): Promise<GetPatientResponse> => {
  return apiClient.get(`/patients/${id}`);
};

// 创建新患者
export const createPatient = (data: CreatePatientRequest): Promise<CreatePatientResponse> => {
  return apiClient.post('/patients', data);
};

// 更新患者信息
export const updatePatient = (
  id: number,
  data: UpdatePatientRequest,
): Promise<UpdatePatientResponse> => {
  return apiClient.put(`/patients/${id}`, data);
};

// 软删除患者
export const deletePatient = (id: number): Promise<DeletePatientResponse> => {
  return apiClient.delete(`/patients/${id}`);
};
