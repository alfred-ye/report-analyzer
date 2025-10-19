import { defineStore } from 'pinia';
import { login, getUserInfo, logout as logoutAPI } from '../api/userService';
import type { LoginRequest, LoginResponseData } from '../api/userService';
import { ref } from 'vue';

interface User {
  id: number;
  username: string;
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
    try {
      // 调用后端登出接口
      await logoutAPI();
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      // 无论API调用成功与否，都清除本地状态
      token.value = null;
      user.value = null;
      isAuthenticated.value = false;
      localStorage.removeItem('token');
    }
  };

  const fetchUserInfo = async () => {
    if (!token.value) return;

    try {
      const response = await getUserInfo();
      user.value = response.data.user;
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
