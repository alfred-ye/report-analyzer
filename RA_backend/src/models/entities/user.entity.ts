import { Table, Column, Model, DataType, HasMany, Unique } from 'sequelize-typescript';
import { Patient } from './patient.entity';
import { BaseEntity } from './base.entity';

@Table({
  tableName: 'users',
  timestamps: true,
  underscored: true,
})
export class User extends BaseEntity<User> {
  @Unique
  @Column({
    type: DataType.STRING(50),
    allowNull: false,
  })
  username!: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  passwordHash!: string;

  @HasMany(() => Patient, 'userId')
  patients!: Patient[];
}