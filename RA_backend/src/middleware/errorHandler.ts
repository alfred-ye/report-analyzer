import { Context } from 'koa';

// 错误信息翻译映射
const errorTranslations: Record<string, string> = {
  // 通用错误
  'Validation failed': '验证失败',
  'Unauthorized': '未授权访问',
  'Forbidden': '禁止访问',
  'Not found': '资源未找到',
  'Internal server error': '服务器内部错误',
  'Bad request': '请求参数错误',

  // 医院相关错误
  'Hospital not found': '医院未找到',
  'Hospital already exists': '医院已存在',
  'Cannot delete hospital with associated templates': '无法删除关联了模板的医院',
  'Hospital name already exists': '医院名称已存在',

  // 模板相关错误
  'Template not found': '模板未找到',
  'Template name already exists in this hospital': '该医院下已存在同名的模板',
  'Failed to create template': '创建模板失败',
  'Failed to update template': '更新模板失败',
  'Failed to delete template': '删除模板失败',
  'Invalid export data: missing template information': '无效的导出数据：缺少模板信息',
  'Invalid export data: missing or invalid template fields': '无效的导出数据：缺少或无效的模板字段',
  'Field name and type are required': '字段名称和类型为必填项',
  'Duplicate field name': '字段名称重复',
  'Invalid field type': '无效的字段类型',
  'Field type select requires form options': '选择类型字段需要配置选项',

  // 验证相关错误
  'Field name cannot be empty': '字段名称不能为空',
  'Please add at least one field': '请至少添加一个字段',
  'Field name cannot be repeated': '字段名称不能重复',
  'Required field cannot be empty': '必填字段不能为空',
  'Please select hospital': '请选择医院',
  'Please enter template name': '请输入模板名称',
  'Please enter report type': '请输入报告类型',
  'Please select template type': '请选择模板类型',

  // 用户相关错误
  'User not found': '用户未找到',
  'User already exists': '用户已存在',
  'Invalid credentials': '用户名或密码错误',
  'Token expired': '令牌已过期',
  'Invalid token': '无效的令牌',
  'Username and password are required': '用户名和密码为必填项',
  'Username must be at least 3 characters': '用户名至少需要3个字符',
  'Password must be at least 8 characters': '密码至少需要8个字符',
  'Password must contain at least 3 of lowercase letters, uppercase letters, numbers, and special characters': '密码必须包含小写字母、大写字母、数字、特殊字符中的至少3种',

  // 数据库相关错误
  'Database connection failed': '数据库连接失败',
  'Database synchronization failed': '数据库同步失败',
  'Record not found': '记录未找到',
  'Duplicate record': '记录重复',

  // 文件相关错误
  'File not found': '文件未找到',
  'File upload failed': '文件上传失败',
  'Invalid file format': '无效的文件格式',
  'File size exceeds limit': '文件大小超出限制',
};

// 翻译错误信息
export const translateError = (error: string): string => {
  return errorTranslations[error] || error;
};

// 处理错误响应的中间件
export const errorHandler = async (ctx: Context, next: () => Promise<void>) => {
  try {
    await next();
  } catch (error: any) {
    console.error('Error occurred:', error);

    // 如果已经有响应，则不再处理
    if (ctx.body) {
      return;
    }

    let status = 500;
    let message = '服务器内部错误';

    // 根据错误类型设置状态码和消息
    if (error.name === 'ValidationError') {
      status = 400;
      message = error.message || '验证失败';
    } else if (error.name === 'UnauthorizedError') {
      status = 401;
      message = '未授权访问';
    } else if (error.name === 'ForbiddenError') {
      status = 403;
      message = '禁止访问';
    } else if (error.name === 'NotFoundError') {
      status = 404;
      message = '资源未找到';
    } else if (error.message) {
      // 使用自定义错误消息
      message = error.message;

      // 根据错误消息判断状态码
      if (error.message.includes('not found')) {
        status = 404;
      } else if (error.message.includes('already exists') || error.message.includes('duplicate')) {
        status = 409;
      } else if (error.message.includes('Unauthorized') || error.message.includes('Authentication failed')) {
        status = 401;
      } else if (error.message.includes('Forbidden') || error.message.includes('Permission denied')) {
        status = 403;
      } else if (error.message.includes('Validation') || error.message.includes('required') || error.message.includes('Invalid')) {
        status = 400;
      }
    }

    // 翻译错误消息
    const translatedMessage = translateError(message);

    ctx.status = status;
    ctx.body = {
      success: false,
      message: translatedMessage,
      data: null,
    };
  }
};