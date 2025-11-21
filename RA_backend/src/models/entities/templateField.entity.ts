import { Table, Column, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { ReportTemplate } from './reportTemplate.entity';
import { BaseEntity } from './base.entity';

@Table({
  tableName: 'template_fields',
  timestamps: true,
  underscored: true,
})
export class TemplateField extends BaseEntity<TemplateField> {
  @ForeignKey(() => ReportTemplate)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    field: 'template_id',
  })
  templateId!: number;

  @BelongsTo(() => ReportTemplate)
  template!: ReportTemplate;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
    field: 'field_name',
  })
  fieldName!: string;

  @Column({
    type: DataType.ENUM('text', 'number', 'date', 'datetime', 'select', 'textarea', 'checkbox', 'radio'),
    allowNull: false,
    field: 'field_type',
  })
  fieldType!: 'text' | 'number' | 'date' | 'datetime' | 'select' | 'textarea' | 'checkbox' | 'radio';

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
    field: 'display_name',
  })
  displayName?: string;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    field: 'is_required',
  })
  isRequired!: boolean;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    field: 'display_order',
  })
  displayOrder?: number;

  @Column({
    type: DataType.ENUM('header', 'footer', 'body'),
    allowNull: false,
    defaultValue: 'body',
    field: 'section_type',
  })
  sectionType!: 'header' | 'footer' | 'body';

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    field: 'validation_rule',
  })
  validationRule?: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    field: 'form_options',
  })
  formOptions?: string; // JSON string for select/radio options

  @Column({
    type: DataType.STRING(100),
    allowNull: true,
    field: 'extraction_method',
  })
  extractionMethod?: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    field: 'extraction_parameters',
  })
  extractionParameters?: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
    field: 'condition_rule',
  })
  conditionRule?: string; // JSON string for conditional display

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
    field: 'placeholder',
  })
  placeholder?: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  helpText?: string;
}