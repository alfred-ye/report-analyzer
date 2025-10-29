import axios from 'axios';

// 获取API基础URL，优先使用环境变量，否则使用默认值
const getBaseURL = () => {
  // 如果环境变量存在，使用环境变量配置的URL
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }

  // 开发环境使用/api作为基础URL，让Vite代理处理
  if (import.meta.env.DEV) {
    return '/api';
  }

  // 生产环境默认值（需要根据实际情况修改）
  return 'https://your-production-api.com/api';
};

// 创建axios实例
const apiClient = axios.create({
  baseURL: getBaseURL(),
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
apiClient.interceptors.request.use(
  (config) => {
    // 添加认证token
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// 响应拦截器
apiClient.interceptors.response.use(
  (response) => {
    // 可以在这里统一处理响应数据
    return response.data;
  },
  (error) => {
    // 统一错误处理
    if (error.response?.status === 401) {
      // 处理未授权错误，只清除token，不直接重定向
      localStorage.removeItem('token');
    }
    return Promise.reject(error.response?.data || error.message);
  },
);

export default apiClient;
