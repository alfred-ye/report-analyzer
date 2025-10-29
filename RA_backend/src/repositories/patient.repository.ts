import { Patient } from '../models/entities/patient.entity';
import { Op } from 'sequelize';

export interface PatientQueryOptions {
  page: number;
  pageSize: number;
  search?: string;
}

export interface PatientQueryResult {
  patients: Patient[];
  total: number;
}

export class PatientRepository {
  /**
   * 根据用户ID获取患者列表（分页、搜索）
   * @param userId 用户ID
   * @param options 查询选项
   * @returns Promise<PatientQueryResult>
   */
  public async findByUserId(
    userId: number,
    options: PatientQueryOptions,
  ): Promise<PatientQueryResult> {
    const { page, pageSize, search } = options;
    const offset = (page - 1) * pageSize;

    // 构建查询条件
    const whereCondition: {
      userId: number;
      deletedAt: null;
      [Op.or]?: Array<{ [key: string]: { [Op.like]: string } }>;
    } = { userId, deletedAt: null };

    if (search) {
      whereCondition[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { medicalRecordNumber: { [Op.like]: `%${search}%` } },
        { primaryIssue: { [Op.like]: `%${search}%` } },
      ];
    }

    // 执行分页查询
    const result = await Patient.findAndCountAll({
      where: whereCondition,
      limit: pageSize,
      offset,
      order: [['createdAt', 'DESC']],
    });

    return {
      patients: result.rows,
      total: result.count,
    };
  }

  /**
   * 根据患者ID和用户ID查找患者（权限验证）
   * @param patientId 患者ID
   * @param userId 用户ID
   * @returns Promise<Patient | null>
   */
  public async findByIdAndUserId(patientId: number, userId: number): Promise<Patient | null> {
    return await Patient.findOne({
      where: {
        id: patientId,
        userId,
        deletedAt: null,
      },
    });
  }

  /**
   * 根据病历号和用户ID查找患者（检查重复）
   * @param medicalRecordNumber 病历号
   * @param userId 用户ID
   * @returns Promise<Patient | null>
   */
  public async findByMedicalRecordNumberAndUserId(
    medicalRecordNumber: string,
    userId: number,
  ): Promise<Patient | null> {
    return await Patient.findOne({
      where: {
        medicalRecordNumber,
        userId,
        deletedAt: null,
      },
    });
  }

  /**
   * 根据ID查找患者
   * @param id 患者ID
   * @returns Promise<Patient | null>
   */
  public async findById(id: number): Promise<Patient | null> {
    return await Patient.findByPk(id);
  }

  /**
   * 创建患者
   * @param patientData 患者数据
   * @returns Promise<Patient>
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public async create(patientData: any): Promise<Patient> {
    return (await Patient.create(patientData)) as Patient;
  }

  /**
   * 更新患者信息
   * @param id 患者ID
   * @param updateData 更新数据
   * @returns Promise<Patient | null>
   */
  public async update(id: number, updateData: Partial<Patient>): Promise<Patient | null> {
    const patient = await Patient.findByPk(id);

    if (!patient) {
      return null;
    }

    await patient.update(updateData);
    return patient;
  }

  /**
   * 软删除患者
   * @param id 患者ID
   * @returns Promise<void>
   */
  public async softDelete(id: number): Promise<void> {
    const patient = await Patient.findByPk(id);

    if (patient) {
      await patient.destroy();
    }
  }

  /**
   * 获取用户的患者总数
   * @param userId 用户ID
   * @returns Promise<number>
   */
  public async countByUserId(userId: number): Promise<number> {
    return await Patient.count({
      where: {
        userId,
        deletedAt: null,
      },
    });
  }
}
