import { User } from '../models/entities/user.entity';
import { Patient } from '../models/entities/patient.entity';

export class UserRepository {
  /**
   * 根据用户名查找用户
   * @param username 用户名
   * @returns Promise<User | null>
   */
  public async findByUsername(username: string): Promise<User | null> {
    return await User.findOne({ where: { username } });
  }

  /**
   * 根据ID查找用户
   * @param id 用户ID
   * @returns Promise<User | null>
   */
  public async findById(id: number): Promise<User | null> {
    return await User.findByPk(id);
  }

  /**
   * 创建用户
   * @param user 用户数据
   * @returns Promise<User>
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public async createUser(user: any): Promise<User> {
    return (await User.create(user)) as User;
  }

  /**
   * 创建用户并关联首个患者
   * @param userData 用户数据
   * @param patientData 患者数据
   * @returns Promise<{user: User, patient: Patient}>
   */
  public async createUserWithPatient(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    userData: any,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    patientData: any,
  ): Promise<{ user: User; patient: Patient }> {
    // 使用事务确保数据一致性
    const transaction = await User.sequelize!.transaction();

    try {
      // 创建用户
      const user = await User.create(userData, { transaction });

      // 创建患者并关联用户
      const patient = await Patient.create(
        {
          ...patientData,
          userId: user.id,
        },
        { transaction },
      );

      // 提交事务
      await transaction.commit();

      return { user, patient };
    } catch (error) {
      // 回滚事务
      await transaction.rollback();
      throw error;
    }
  }
}
