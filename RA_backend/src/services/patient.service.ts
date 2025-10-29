import { PatientRepository } from '../repositories/patient.repository';
import {
  CreatePatientDto,
  UpdatePatientDto,
  PatientResponseDto,
  PatientListResponseDto,
  PatientQueryDto,
} from '../models/dtos/patient.dto';
import { Patient } from '../models/entities/patient.entity';

// 自定义错误类
export class PatientNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PatientNotFoundError';
  }
}

export class DuplicateMedicalRecordError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DuplicateMedicalRecordError';
  }
}

export class PatientService {
  private patientRepository: PatientRepository;

  constructor(patientRepository: PatientRepository) {
    this.patientRepository = patientRepository;
  }

  /**
   * 获取用户的患者列表（分页、搜索）
   * @param userId 用户ID
   * @param query 查询参数
   * @returns Promise<PatientListResponseDto>
   */
  public async getPatientsByUser(
    userId: number,
    query: PatientQueryDto,
  ): Promise<PatientListResponseDto> {
    const { page = 1, pageSize = 9, search } = query;

    const result = await this.patientRepository.findByUserId(userId, {
      page,
      pageSize,
      search,
    });

    return {
      data: result.patients.map((patient) => this.mapToResponseDto(patient)),
      total: result.total,
      page,
      pageSize,
    };
  }

  /**
   * 根据ID获取患者详情
   * @param patientId 患者ID
   * @param userId 用户ID（用于权限验证）
   * @returns Promise<PatientResponseDto>
   */
  public async getPatientById(patientId: number, userId: number): Promise<PatientResponseDto> {
    const patient = await this.patientRepository.findByIdAndUserId(patientId, userId);

    if (!patient) {
      throw new PatientNotFoundError('患者不存在或无访问权限');
    }

    return this.mapToResponseDto(patient);
  }

  /**
   * 创建新患者
   * @param userId 用户ID
   * @param patientData 患者数据
   * @returns Promise<PatientResponseDto>
   */
  public async createPatient(
    userId: number,
    patientData: CreatePatientDto,
  ): Promise<PatientResponseDto> {
    // 检查病历号是否已存在（同一用户下）
    const existingPatient = await this.patientRepository.findByMedicalRecordNumberAndUserId(
      patientData.medicalRecordNumber,
      userId,
    );

    if (existingPatient) {
      throw new DuplicateMedicalRecordError('该病历号已存在');
    }

    const patient = await this.patientRepository.create({
      userId,
      name: patientData.name,
      medicalRecordNumber: patientData.medicalRecordNumber,
      primaryIssue: patientData.primaryIssue,
    });

    return this.mapToResponseDto(patient);
  }

  /**
   * 更新患者信息
   * @param patientId 患者ID
   * @param userId 用户ID（用于权限验证）
   * @param updateData 更新数据
   * @returns Promise<PatientResponseDto>
   */
  public async updatePatient(
    patientId: number,
    userId: number,
    updateData: UpdatePatientDto,
  ): Promise<PatientResponseDto> {
    // 检查患者是否存在且有权限访问
    const existingPatient = await this.patientRepository.findByIdAndUserId(patientId, userId);
    if (!existingPatient) {
      throw new PatientNotFoundError('患者不存在或无访问权限');
    }

    // 如果更新病历号，检查是否与其他患者冲突
    if (
      updateData.medicalRecordNumber &&
      updateData.medicalRecordNumber !== existingPatient.medicalRecordNumber
    ) {
      const duplicatePatient = await this.patientRepository.findByMedicalRecordNumberAndUserId(
        updateData.medicalRecordNumber,
        userId,
      );

      if (duplicatePatient && duplicatePatient.id !== patientId) {
        throw new DuplicateMedicalRecordError('该病历号已存在');
      }
    }

    const updatedPatient = await this.patientRepository.update(patientId, updateData);

    if (!updatedPatient) {
      throw new PatientNotFoundError('患者不存在');
    }

    return this.mapToResponseDto(updatedPatient);
  }

  /**
   * 软删除患者
   * @param patientId 患者ID
   * @param userId 用户ID（用于权限验证）
   */
  public async deletePatient(patientId: number, userId: number): Promise<void> {
    // 检查患者是否存在且有权限访问
    const existingPatient = await this.patientRepository.findByIdAndUserId(patientId, userId);
    if (!existingPatient) {
      throw new PatientNotFoundError('患者不存在或无访问权限');
    }

    await this.patientRepository.softDelete(patientId);
  }

  /**
   * 将患者实体映射为响应DTO
   * @param patient 患者实体
   * @returns PatientResponseDto
   */
  private mapToResponseDto(patient: Patient): PatientResponseDto {
    return {
      id: patient.id,
      name: patient.name,
      medicalRecordNumber: patient.medicalRecordNumber,
      primaryIssue: patient.primaryIssue,
      createdAt: patient.createdAt,
      updatedAt: patient.updatedAt,
    };
  }
}
