import { Table, Column, DataType, ForeignKey, BelongsTo, HasMany } from 'sequelize-typescript';
import { Hospital } from './hospital.entity';
import { TemplateField } from './templateField.entity';
import { BaseEntity } from './base.entity';

@Table({
  tableName: 'report_templates',
  timestamps: true,
  underscored: true,
  paranoid: true,
})
export class ReportTemplate extends BaseEntity<ReportTemplate> {
  @ForeignKey(() => Hospital)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    field: 'hospital_id',
  })
  hospitalId!: number;

  @BelongsTo(() => Hospital)
  hospital!: Hospital;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
    field: 'template_name',
  })
  templateName!: string;

  @Column({
    type: DataType.ENUM('form', 'pdf'),
    allowNull: false,
    defaultValue: 'form',
    field: 'template_type',
  })
  templateType!: 'form' | 'pdf';

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
    field: 'report_type',
  })
  reportType!: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  description?: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
    field: 'is_active',
  })
  isActive!: boolean;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    field: 'common_template_id',
  })
  commonTemplateId?: number;

  @HasMany(() => TemplateField, 'templateId')
  templateFields!: TemplateField[];
}