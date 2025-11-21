import { defineStore } from 'pinia';
import { login, getUserInfo } from '../api/userService';
import type { LoginRequest, LoginResponseData } from '../api/userService';
import { ref, onUnmounted } from 'vue';

interface User {
  id: number;
  username: string;
  createdAt?: string;
}

export const useUserStore = defineStore('user', () => {
  // 状态
  const user = ref<User | null>(null);
  const token = ref<string | null>(localStorage.getItem('token'));
  const isAuthenticated = ref<boolean>(!!token.value);

  // Token刷新定时器
  let refreshTimer: number | null = null;

  // Token有效期（14分钟，比15分钟提前1分钟刷新）
  const TOKEN_REFRESH_INTERVAL = 14 * 60 * 1000;

  // 清除刷新定时器
  const clearRefreshTimer = () => {
    if (refreshTimer) {
      clearInterval(refreshTimer);
      refreshTimer = null;
    }
  };

  // 设置刷新定时器
  const setRefreshTimer = () => {
    clearRefreshTimer();

    // 只有在有token时才设置定时器
    if (token.value) {
      refreshTimer = setInterval(async () => {
        try {
          await refreshToken();
        } catch (error) {
          console.error('自动刷新token失败:', error);
          // 刷新失败，清除认证状态
          logout();
        }
      }, TOKEN_REFRESH_INTERVAL);
    }
  };

  // 刷新token的函数
  const refreshToken = async (): Promise<void> => {
    // 导入 apiClient 的 refreshClient 来避免循环调用
    const { refreshClient } = await import('../api/index');

    try {
      // 使用专用的刷新客户端发送请求，避免拦截器的循环调用
      const response = await refreshClient.post('/user/refresh-token');
      const newToken = response.data.data.accessToken;

      // 更新token
      token.value = newToken;
      localStorage.setItem('token', newToken);

      console.log('Token自动刷新成功');
    } catch (error) {
      console.error('刷新token失败:', error);
      // 刷新失败，清除认证状态
      logout();
      throw error;
    }
  };

  // 动作
  const loginUser = async (credentials: LoginRequest): Promise<LoginResponseData> => {
    try {
      const response = await login(credentials);

      // 根据实际响应结构获取accessToken和用户信息
      const { accessToken, user: userData } = response.data;
      token.value = accessToken;
      user.value = userData;
      isAuthenticated.value = true;

      // 保存token到localStorage
      localStorage.setItem('token', accessToken);

      // 延迟设置自动刷新定时器，给登录响应一些时间来设置cookies
      setTimeout(() => {
        setRefreshTimer();
      }, 1000);

      // 返回data部分以保持接口一致性
      return response.data;
    } catch (error) {
      // 清除认证状态
      token.value = null;
      user.value = null;
      isAuthenticated.value = false;
      localStorage.removeItem('token');
      clearRefreshTimer();
      throw error;
    }
  };

  const logout = async () => {
    // 清除客户端状态
    token.value = null;
    user.value = null;
    isAuthenticated.value = false;
    localStorage.removeItem('token');
    clearRefreshTimer();
  };

  const fetchUserInfo = async () => {
    if (!token.value) return;

    try {
      const response = await getUserInfo();
      user.value = response.data;
      isAuthenticated.value = true;

      // 设置自动刷新定时器
      setRefreshTimer();
    } catch (error) {
      logout();
      throw error;
    }
  };

  // 组件卸载时清除定时器
  onUnmounted(() => {
    clearRefreshTimer();
  });

  // 初始化时，如果有token，设置刷新定时器
  if (token.value) {
    setRefreshTimer();
  }

  return {
    user,
    token,
    isAuthenticated,
    loginUser,
    logout,
    fetchUserInfo,
    refreshToken,
  };
});
