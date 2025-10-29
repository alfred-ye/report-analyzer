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
import { getPasswordConfig } from '@/config';

// 定义组件名称
defineOptions({
  name: 'LoginPage',
});

const router = useRouter();
const userStore = useUserStore();
const loginFormRef = ref();
const loading = ref(false);

// 登录表单数据
const loginForm = reactive({
  username: '',
  password: '',
});

// 页面加载时初始化数据
onMounted(() => {
  // 初始化逻辑（如需要）
});

// 处理登录
const loginRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    {
      min: getPasswordConfig().minLength,
      message: `密码长度至少${getPasswordConfig().minLength}位`,
      trigger: 'blur',
    },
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

    message.success('登录成功');
    
    // 获取重定向路径，默认为首页
    const redirect = router.currentRoute.value.query.redirect as string;
    router.push(redirect || '/');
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
</style>
