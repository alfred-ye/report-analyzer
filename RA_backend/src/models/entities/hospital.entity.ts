import { Table, Column, DataType, HasMany } from 'sequelize-typescript';
import { ReportTemplate } from './reportTemplate.entity';
import { BaseEntity } from './base.entity';

@Table({
  tableName: 'hospitals',
  timestamps: true,
  underscored: true,
})
export class Hospital extends BaseEntity<Hospital> {
  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  name!: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: false,
    unique: true,
  })
  code!: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  address?: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: true,
  })
  phone?: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
  })
  email?: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
    field: 'contact_person',
  })
  contactPerson?: string;

  @Column({
    type: DataType.ENUM('active', 'inactive'),
    allowNull: false,
    defaultValue: 'active',
  })
  status!: 'active' | 'inactive';

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  description?: string;

  // @HasMany(() => ReportTemplate, 'hospitalId')
  // reportTemplates!: ReportTemplate[];
}