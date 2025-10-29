import { Table, Column, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { User } from './user.entity';
import { BaseEntity } from './base.entity';

@Table({
  tableName: 'patients',
  timestamps: true,
  underscored: true,
  paranoid: true,
})
export class Patient extends BaseEntity<Patient> {
  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    field: 'user_id',
  })
  userId!: number;

  @BelongsTo(() => User)
  user!: User;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  name!: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: false,
  })
  medicalRecordNumber!: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  primaryIssue?: string;
}
