import {
  Model,
  Column,
  DataType,
  CreatedAt,
  UpdatedAt,
  DeletedAt,
  PrimaryKey,
  AutoIncrement,
  BeforeCreate,
  BeforeUpdate,
} from 'sequelize-typescript';
import { TimezoneUtil } from '../../utils/timezone.utils';

/**
 * 基础实体类
 * 提供通用的ID和时间字段处理
 * 所有实体都应该继承此类
 */
export abstract class BaseEntity<T extends object> extends Model<T> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  id!: number;

  @CreatedAt
  @Column({
    type: DataType.DATE,
    field: 'created_at',
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  createdAt!: Date;

  @UpdatedAt
  @Column({
    type: DataType.DATE,
    field: 'updated_at',
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  updatedAt!: Date;

  @DeletedAt
  @Column({
    type: DataType.DATE,
    field: 'deleted_at',
    allowNull: true,
  })
  deletedAt?: Date;

  @BeforeCreate
  static setCreatedAt(instance: BaseEntity<object>) {
    instance.createdAt = TimezoneUtil.getChinaTime();
    instance.updatedAt = TimezoneUtil.getChinaTime();
  }

  @BeforeUpdate
  static setUpdatedAt(instance: BaseEntity<object>) {
    instance.updatedAt = TimezoneUtil.getChinaTime();
  }

  /**
   * 获取格式化的中国时间
   * @param format 时间格式，默认为 'YYYY-MM-DD HH:mm:ss'
   * @returns 格式化的时间字符串
   */
  public getFormattedChinaTime(format: string = 'YYYY-MM-DD HH:mm:ss'): string {
    return TimezoneUtil.formatChinaTime(this.createdAt, format);
  }

  /**
   * 获取创建时间的中国时间字符串
   * @returns 中国时间字符串
   */
  public getCreatedAtChinaString(): string {
    return TimezoneUtil.formatChinaTime(this.createdAt);
  }

  /**
   * 获取更新时间的中国时间字符串
   * @returns 中国时间字符串
   */
  public getUpdatedAtChinaString(): string {
    return TimezoneUtil.formatChinaTime(this.updatedAt);
  }
}
