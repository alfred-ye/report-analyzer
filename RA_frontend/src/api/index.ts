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

// 创建一个不带认证的axios实例，用于刷新token
const refreshClient = axios.create({
  baseURL: getBaseURL(),
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 获取CSRF token的辅助函数
const getCsrfToken = (): string | null => {
  // 从cookie中获取CSRF token
  const match = document.cookie.match(/(^|;)\s*csrf-token\s*=\s*([^;]+)/);
  return match ? (match[2] ?? null) : null;
};

// 刷新token的状态标记，防止并发刷新
let isRefreshing = false;
// 存储等待刷新的请求
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}> = [];

// 处理等待队列
const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) {
      reject(error);
    } else {
      resolve(token!);
    }
  });

  failedQueue = [];
};

// 刷新token的函数
const refreshToken = async (): Promise<string> => {
  try {
    // 使用refreshClient发送刷新请求，不需要认证头
    const response = await refreshClient.post('/user/refresh-token');
    const newToken = response.data.data.accessToken;

    // 更新localStorage中的token
    localStorage.setItem('token', newToken);

    return newToken;
  } catch (error) {
    // 刷新失败，清除token并抛出错误
    localStorage.removeItem('token');
    throw error;
  }
};

// 请求拦截器
apiClient.interceptors.request.use(
  (config) => {
    // 添加认证token
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // 添加CSRF token（对于非GET请求）
    if (config.method !== 'get') {
      const csrfToken = getCsrfToken();
      if (csrfToken) {
        config.headers['X-CSRF-Token'] = csrfToken;
      }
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
  async (error) => {
    const originalRequest = error.config;

    // 如果是401错误且不是刷新token的请求和登录请求，尝试刷新token
    // 登录请求的401是正常的认证失败，不应该触发token刷新
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/refresh-token') &&
      !originalRequest.url?.includes('/login')
    ) {
      if (isRefreshing) {
        // 如果正在刷新token，将请求加入等待队列
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const newToken = await refreshToken();
        processQueue(null, newToken);

        // 重新发送原始请求
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);

        // 刷新token失败，清除token但不要直接跳转，让store处理
        localStorage.removeItem('token');

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error.response?.data || error.message);
  },
);

// 导出refreshClient供userStore使用
export { refreshClient };

export default apiClient;
