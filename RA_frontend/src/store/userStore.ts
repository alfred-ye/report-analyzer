import { defineStore } from 'pinia';
import { login, getUserInfo } from '../api/userService';
import type { LoginRequest, LoginResponseData } from '../api/userService';
import { ref } from 'vue';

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

      // 返回data部分以保持接口一致性
      return response.data;
    } catch (error) {
      // 清除认证状态
      token.value = null;
      user.value = null;
      isAuthenticated.value = false;
      localStorage.removeItem('token');
      throw error;
    }
  };

  const logout = async () => {
    // 简单实现：只清除客户端状态
    token.value = '';
    user.value = null;
    localStorage.removeItem('token');
  };

  const fetchUserInfo = async () => {
    if (!token.value) return;

    try {
      const response = await getUserInfo();
      user.value = response.data;
      isAuthenticated.value = true;
    } catch (error) {
      logout();
      throw error;
    }
  };

  return {
    user,
    token,
    isAuthenticated,
    loginUser,
    logout,
    fetchUserInfo,
  };
});
