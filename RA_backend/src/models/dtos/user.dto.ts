// 用户注册请求DTO
export interface RegisterUserDto {
  username: string;
  password: string;
  patientName: string;
  medicalRecordNumber: string;
  primaryIssue?: string;
}

// 用户登录请求DTO
export interface LoginUserDto {
  username: string;
  password: string;
}

// 用户注册响应DTO
export interface RegisterUserResponseDto {
  id: number;
  username: string;
}

// 用户登录响应DTO
export interface LoginUserResponseDto {
  id: number;
  username: string;
}

// 用户登录响应DTO（包含token）
export interface LoginResponseWithTokenDto {
  token: string;
  user: LoginUserResponseDto;
}

// 登出响应DTO
export interface LogoutResponseDto {
  message: string;
}

// 用户信息响应DTO
export interface UserInfoResponseDto {
  id: number;
  username: string;
  createdAt: Date;
}

// 患者信息DTO
export interface PatientInfoDto {
  name: string;
  medicalRecordNumber: string;
  primaryIssue?: string;
}
