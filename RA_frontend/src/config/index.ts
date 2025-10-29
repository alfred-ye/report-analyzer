// src/config/index.ts
// 配置入口文件，导出所有配置
import config from './config.json';

// 定义配置类型
export interface PasswordConfig {
  minLength: number;
  requireComplexity: boolean;
  complexityTypes: number;
  description: string;
}

export interface Config {
  security: {
    password: PasswordConfig;
  };
}

// 获取配置
export function getConfig(): Config {
  return config as Config;
}

// 获取密码配置
export function getPasswordConfig(): PasswordConfig {
  const config = getConfig();
  return config.security.password;
}

// 获取密码规则描述
export function getPasswordRuleDescription(): string {
  const config = getConfig();
  return config.security.password.description;
}
