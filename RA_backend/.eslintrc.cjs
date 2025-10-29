module.exports = {
  // 忽略的文件和目录
  ignorePatterns: ['examples/**/*'],
  // 环境：指定代码运行的环境（浏览器、Node、ES6 等）
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  // 解析器：指定 ESLint 用 @typescript-eslint/parser 解析 TS 代码
  parser: '@typescript-eslint/parser',
  // 解析器选项：指定 TS 版本和模块化方案
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module', // 模块化方案（ES modules）
    project: './tsconfig.json', // 关联 TS 配置文件（用于类型检查）
  },
  // 插件：启用 TypeScript 专属规则插件
  plugins: ['@typescript-eslint', 'prettier'],
  // 扩展规则集：继承已有的规则配置
  extends: [
    'eslint:recommended', // ESLint 官方推荐规则
    'plugin:@typescript-eslint/recommended', // TS 推荐规则
    'plugin:@typescript-eslint/recommended-requiring-type-checking', // 基于类型检查的 TS 规则
    'plugin:prettier/recommended', // 整合 Prettier 到 ESLint（最后加载，覆盖冲突规则）
  ],
  // 自定义规则（覆盖或补充）
  rules: {
    // 关闭不必要的规则（示例）
    '@typescript-eslint/explicit-function-return-type': 'off', // 不强制函数返回类型
    // 开启 Prettier 作为 ESLint 规则（报错级别：error）
    'prettier/prettier': 'error',
  },
};
