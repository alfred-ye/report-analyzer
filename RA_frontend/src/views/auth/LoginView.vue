<template>
  <div class="login-container">
    <div class="login-form">
      <h2 class="login-title">用户登录</h2>
      <a-form :model="loginForm" :rules="loginRules" ref="loginFormRef" @finish="handleLogin">
        <a-form-item name="username">
          <a-input v-model:value="loginForm.username" placeholder="请输入用户名" size="large">
            <template #prefix>
              <UserOutlined />
            </template>
          </a-input>
        </a-form-item>

        <a-form-item name="password">
          <a-input-password
            v-model:value="loginForm.password"
            placeholder="请输入密码"
            size="large"
          >
            <template #prefix>
              <LockOutlined />
            </template>
          </a-input-password>
        </a-form-item>

        <a-form-item class="login-options">
          <a-checkbox v-model:checked="loginForm.rememberPassword"> 记住密码 </a-checkbox>
          <a-checkbox v-model:checked="loginForm.autoLogin"> 自动登录 </a-checkbox>
        </a-form-item>

        <a-form-item>
          <a-button type="primary" html-type="submit" size="large" block :loading="loading">
            登录
          </a-button>
        </a-form-item>

        <a-form-item>
          <div class="login-actions">
            <a @click="router.push('/register')">还没有账号？立即注册</a>
          </div>
        </a-form-item>
      </a-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import { UserOutlined, LockOutlined } from '@ant-design/icons-vue';
import { useUserStore } from '@/stores';

const router = useRouter();
const userStore = useUserStore();
const loginFormRef = ref();
const loading = ref(false);

// 登录表单数据
const loginForm = reactive({
  username: '',
  password: '',
  rememberPassword: false,
  autoLogin: false,
});

// 页面加载时初始化数据
onMounted(() => {
  // 从localStorage中恢复记住的用户名
  const rememberedUsername = localStorage.getItem('rememberedUsername');
  if (rememberedUsername) {
    loginForm.username = rememberedUsername;
    loginForm.rememberPassword = true;
  }

  // 检查是否需要自动登录
  const shouldAutoLogin = localStorage.getItem('autoLogin');
  if (shouldAutoLogin === 'true' && rememberedUsername) {
    loginForm.autoLogin = true;
    // 这里可以实现自动登录逻辑，比如直接调用handleLogin()
    // 但需要确保有保存的密码或其他认证信息
  }
});

// 处理登录
const loginRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少6位', trigger: 'blur' },
  ],
};

// 处理登录
const handleLogin = async () => {
  try {
    loading.value = true;
    // 调用API时只传递必要的参数
    await userStore.loginUser({
      username: loginForm.username,
      password: loginForm.password,
    });

    // 前端功能：记住密码和自动登录
    if (loginForm.rememberPassword) {
      // 实现记住密码逻辑
      localStorage.setItem('rememberedUsername', loginForm.username);
    } else {
      localStorage.removeItem('rememberedUsername');
    }

    if (loginForm.autoLogin) {
      // 实现自动登录逻辑
      localStorage.setItem('autoLogin', 'true');
    }

    message.success('登录成功');
    router.push('/');
  } catch (error: unknown) {
    console.error('登录失败:', error);
    message.error((error as Error).message || '登录失败，请稍后重试');
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.login-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  min-width: 100vw;
  background-color: #f0f2f5;
}

.login-form {
  width: 100%;
  max-width: 400px;
  padding: 40px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.login-title {
  text-align: center;
  margin-bottom: 30px;
  font-size: 24px;
  color: #333;
}

.login-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.login-options {
  display: flex;
  justify-content: space-between;
}
</style>
