import { Sequelize, SequelizeOptions } from 'sequelize-typescript';
import { User } from '../models/entities/user.entity';
import { Patient } from '../models/entities/patient.entity';
import { Hospital } from '../models/entities/hospital.entity';
import { ReportTemplate } from '../models/entities/reportTemplate.entity';
import { TemplateField } from '../models/entities/templateField.entity';
import * as path from 'path';
import { databaseLogger } from '../middleware/request-logger.middleware';

// 创建Sequelize实例
export const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '../../database.sqlite'),
  logging: databaseLogger,
  models: [User, Patient, Hospital, ReportTemplate, TemplateField],
  sync: { force: false, alter: true }, // 不强制同步模型，但允许修改表结构
} as SequelizeOptions);
