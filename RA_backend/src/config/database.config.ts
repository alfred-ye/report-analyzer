import { Sequelize } from 'sequelize-typescript';
import { User } from '../models/entities/user.entity';
import { Patient } from '../models/entities/patient.entity';
import * as path from 'path';

// 数据库配置接口
export interface DatabaseConfig {
  dialect: 'sqlite';
  storage: string;
  logging?: boolean;
  timezone?: string;
}

// 创建数据库配置
export const databaseConfig: DatabaseConfig = {
  dialect: 'sqlite',
  storage: path.join(__dirname, '../../database.sqlite'),
  logging: process.env.NODE_ENV === 'development',
};

// 创建Sequelize实例
export const sequelize = new Sequelize({
  ...databaseConfig,
  models: [User, Patient],
  sync: { force: true }, // 在开发环境中强制同步模型
});