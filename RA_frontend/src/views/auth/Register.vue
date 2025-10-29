<template>
  <div class="register-container">
    <div class="register-form">
      <h2 class="register-title">用户注册</h2>
      <a-form
        :model="registerForm"
        :rules="registerRules"
        ref="registerFormRef"
        @finish="handleRegister"
      >
        <a-form-item name="username">
          <a-input v-model:value="registerForm.username" placeholder="请输入用户名" size="large">
            <template #prefix>
              <UserOutlined />
            </template>
          </a-input>
        </a-form-item>

        <a-form-item name="password">
          <a-input-password
            v-model:value="registerForm.password"
            placeholder="请输入密码"
            size="large"
          >
            <template #prefix>
              <LockOutlined />
            </template>
          </a-input-password>
        </a-form-item>

        <a-form-item name="confirmPassword">
          <a-input-password
            v-model:value="registerForm.confirmPassword"
            placeholder="请确认密码"
            size="large"
          >
            <template #prefix>
              <LockOutlined />
            </template>
          </a-input-password>
        </a-form-item>

        <div class="patient-info-title">首个患者信息</div>

        <a-form-item name="patientName">
          <a-input
            v-model:value="registerForm.patientName"
            placeholder="请输入患者姓名"
            size="large"
          >
            <template #prefix>
              <UserOutlined />
            </template>
          </a-input>
        </a-form-item>

        <a-form-item name="medicalRecordNumber">
          <a-input
            v-model:value="registerForm.medicalRecordNumber"
            placeholder="请输入病历号"
            size="large"
          >
            <template #prefix>
              <IdcardOutlined />
            </template>
          </a-input>
        </a-form-item>

        <a-form-item name="primaryIssue">
          <a-input
            v-model:value="registerForm.primaryIssue"
            placeholder="请输入主要问题（可选）"
            size="large"
          >
            <template #prefix>
              <FileTextOutlined />
            </template>
          </a-input>
        </a-form-item>

        <a-form-item>
          <a-button type="primary" html-type="submit" size="large" block :loading="loading">
            注册
          </a-button>
        </a-form-item>

        <a-form-item>
          <div class="register-actions">
            <a @click="router.push('/login')">已有账号？立即登录</a>
          </div>
        </a-form-item>
      </a-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import {
  UserOutlined,
  LockOutlined,
  IdcardOutlined,
  FileTextOutlined,
} from '@ant-design/icons-vue';
import { register, type RegisterRequest } from '@/apis';
import { getPasswordConfig } from '@/config';

// 定义组件名称
defineOptions({
  name: 'RegisterPage',
});

const router = useRouter();
const registerFormRef = ref();
const loading = ref(false);

// 注册表单数据
const registerForm = reactive({
  username: '',
  password: '',
  confirmPassword: '',
  patientName: '',
  medicalRecordNumber: '',
  primaryIssue: '',
});

// 密码复杂度验证函数
const validatePasswordComplexity = (_: unknown, value: string) => {
  if (!value) {
    return Promise.reject('请输入密码');
  }

  // 获取当前环境的密码配置
  const config = getPasswordConfig();

  // 检查密码长度
  if (value.length < config.minLength) {
    return Promise.reject(`密码长度至少${config.minLength}位`);
  }

  // 如果需要复杂度检查，则验证复杂度
  if (config.requireComplexity) {
    // 检查密码复杂度（至少包含小写英文、大写英文、数字、特殊字符中的指定种类）
    let complexityCount = 0;
    if (/[a-z]/.test(value)) complexityCount++; // 小写英文
    if (/[A-Z]/.test(value)) complexityCount++; // 大写英文
    if (/\d/.test(value)) complexityCount++; // 数字
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value)) complexityCount++; // 特殊字符

    if (complexityCount < config.complexityTypes) {
      return Promise.reject(
        `密码必须包含小写英文、大写英文、数字、特殊字符中的至少${config.complexityTypes}种`,
      );
    }
  }

  return Promise.resolve();
};

// 注册表单验证规则
const registerRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, validator: validatePasswordComplexity, trigger: 'blur' }],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (_: unknown, value: string) => {
        if (value && value !== registerForm.password) {
          return Promise.reject('两次输入的密码不一致');
        }
        return Promise.resolve();
      },
      trigger: 'blur',
    },
  ],
  patientName: [{ required: true, message: '请输入患者姓名', trigger: 'blur' }],
  medicalRecordNumber: [{ required: true, message: '请输入病历号', trigger: 'blur' }],
};

// 处理注册
const handleRegister = async () => {
  try {
    loading.value = true;
    // 调用注册API
    const registerData: RegisterRequest = {
      username: registerForm.username,
      password: registerForm.password,
      confirmPassword: registerForm.confirmPassword,
      patientName: registerForm.patientName,
      medicalRecordNumber: registerForm.medicalRecordNumber,
      primaryIssue: registerForm.primaryIssue,
    };
    await register(registerData);
    message.success('注册成功');
    // 注册成功后跳转到登录页
    router.push('/login');
  } catch (error: unknown) {
    console.error('注册失败:', error);
    message.error((error as Error).message || '注册失败，请稍后重试');
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.register-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  min-width: 100vw;
  background-color: #f0f2f5;
}

.register-form {
  width: 100%;
  max-width: 400px;
  padding: 40px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.register-title {
  text-align: center;
  margin-bottom: 30px;
  font-size: 24px;
  color: #333;
}

.patient-info-title {
  margin: 20px 0 10px;
  font-size: 16px;
  font-weight: 500;
  color: #666;
  border-bottom: 1px solid #eee;
  padding-bottom: 8px;
}

.register-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.password-hint {
  margin-top: 8px;
  font-size: 12px;
  color: #999;
  line-height: 1.5;
}
</style>
