<template>
  <div class="dashboard-container">
    <a-row :gutter="[16, 16]">
      <a-col :span="24">
        <a-card title="欢迎使用报告分析系统" style="margin-bottom: 16px">
          <p>这是一个基于Vue 3 + TypeScript + Ant Design Vue构建的现代化报告分析系统。</p>
          <p>您可以在这里管理患者信息、生成分析报告、查看数据趋势等。</p>
        </a-card>
      </a-col>

      <a-col :span="24">
        <a-card title="系统功能概览">
          <a-row :gutter="[16, 16]">
            <a-col :span="8">
              <a-card hoverable @click="goToUsers">
                <template #title> <UserOutlined /> 用户管理 </template>
                <p>管理系统用户，包括添加、编辑、删除用户等操作。</p>
              </a-card>
            </a-col>

            <a-col :span="8">
              <a-card hoverable @click="goToPatients">
                <template #title> <TeamOutlined /> 患者管理 </template>
                <p>管理患者信息，包括患者资料录入、编辑、查询等。</p>
              </a-card>
            </a-col>

            <a-col :span="8">
              <a-card hoverable @click="goToReports">
                <template #title> <FileTextOutlined /> 报告管理 </template>
                <p>生成、编辑、查看和导出各类分析报告。</p>
              </a-card>
            </a-col>
          </a-row>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import { useUserStore } from '@/stores';
import { UserOutlined, TeamOutlined, FileTextOutlined } from '@ant-design/icons-vue';

const router = useRouter();
const userStore = useUserStore();

// 页面加载时校验用户信息
onMounted(() => {
  if (!userStore.isAuthenticated) {
    message.warning('请先登录');
    router.push('/login');
  }
});

// 跳转到用户管理页面
const goToUsers = () => {
  router.push('/users');
};

// 跳转到患者管理页面
const goToPatients = () => {
  router.push('/patients');
};

// 跳转到报告管理页面
const goToReports = () => {
  router.push('/reports');
};
</script>

<style scoped>
.dashboard-container {
  padding: 16px;
}

.dashboard-container :deep(.ant-card) {
  border-radius: 8px;
}
</style>
