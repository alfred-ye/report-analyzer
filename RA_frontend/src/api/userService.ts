import apiClient from './index';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponseData {
  accessToken: string;
  user: {
    id: number;
    username: string;
  };
}

export interface LoginResponse {
  code: number;
  data: LoginResponseData;
  message: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  confirmPassword: string;
  patientName: string;
  medicalRecordNumber: string;
  primaryIssue?: string;
}

export interface RegisterResponse {
  id: number;
  username: string;
  email: string;
}

// 用户登录
export const login = (data: LoginRequest): Promise<LoginResponse> => {
  return apiClient.post('/user/login', data);
};

// 用户注册
export const register = (data: RegisterRequest): Promise<RegisterResponse> => {
  return apiClient.post('/user/register', data);
};

export interface GetInfoResponse {
  code: number;
  data: {
    id: number;
    username: string;
    createdAt: string;
  };
  message: string;
}

// 获取用户信息
export const getUserInfo = (): Promise<GetInfoResponse> => {
  return apiClient.get('/user/getInfo');
};
