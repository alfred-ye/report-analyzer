<template>
  <a-layout class="layout-container">
    <a-layout-sider width="180" style="background: #fff">
      <div class="logo">
        <h2>报告分析系统</h2>
      </div>
      <a-menu v-model:selectedKeys="selectedKeys" mode="inline">
        <template v-for="menu in menuConfig" :key="menu.key">
          <a-sub-menu>
            <template #title>
              <span>
                <component v-if="menu.icon" :is="menu.icon" />
                {{ menu.title }}
              </span>
            </template>
            <template v-for="item in menu.children" :key="item.key">
              <a-menu-item @click="handleMenuClick(item.key)">
                <span>{{ item.title }}</span>
              </a-menu-item>
            </template>
          </a-sub-menu>
        </template>
      </a-menu>
    </a-layout-sider>
    <a-layout>
      <a-layout-header class="layout-header">
        <div class="header-content">
          <div class=""></div>
          <div class="user-actions">
            <a-dropdown>
              <a class="ant-dropdown-link" @click.prevent>
                <UserOutlined />
                {{ username }}
                <DownOutlined />
              </a>
              <template #overlay>
                <a-menu>
                  <a-menu-item>
                    <a @click="handleLogout">退出登录</a>
                  </a-menu-item>
                </a-menu>
              </template>
            </a-dropdown>
          </div>
        </div>
      </a-layout-header>
      <a-layout-content class="layout-content">
        <router-view />
      </a-layout-content>
      <a-layout-footer class="layout-footer">
        <div class="footer-content">
          <p>报告分析系统 ©2025 Created by YeJinzhou</p>
        </div>
      </a-layout-footer>
    </a-layout>
  </a-layout>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { message } from 'ant-design-vue';
import { UserOutlined, DownOutlined } from '@ant-design/icons-vue';
import menuConfig from '../menu.js';
import { useUserStore } from '@/stores';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();
const selectedKeys = ref<string[]>(['/dashboard']);

// 获取用户名
const username = computed(() => {
  return userStore.user?.username || '用户名';
});

// 监听路由变化，更新选中的菜单项
watch(
  () => route.path,
  (newPath) => {
    // 如果是根路径，重定向到仪表板
    if (newPath === '/') {
      selectedKeys.value = ['/dashboard'];
    } else {
      selectedKeys.value = [newPath];
    }
  },
  { immediate: true },
);

// 处理菜单点击
const handleMenuClick = (key: string) => {
  router.push(key);
};

// 处理退出登录
const handleLogout = async () => {
  try {
    await userStore.logout();
    message.success('已退出登录');
    router.push('/login');
  } catch (error) {
    console.error('Logout error:', error);
    message.error('退出登录失败');
  }
};
</script>

<style scoped>
.layout-container {
  min-height: 100vh;
  min-width: 100vw;
}

.layout-header {
  background: #fff;
  padding: 0;
  box-shadow: 0 2px 8px #f0f1f2;
  position: sticky;
  top: 0;
  z-index: 100;
  width: 100%;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  margin: 0 auto;
}

.logo h2 {
  color: #1890ff;
  margin: 0;
  height: 64px;
  line-height: 64px;
}

.user-actions {
  display: flex;
  align-items: center;
}

.layout-sider {
  background: #fff;
  box-shadow: 2px 0 8px #f0f1f2;
}

.layout-content {
  padding: 24px;
  margin: 0 auto;
  background: #f0f2f5;
  max-width: 1200px;
  width: 100%;
}

.layout-footer {
  text-align: center;
  background: #f5f5f5;
  padding: 16px 0;
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
}

.footer-content p {
  margin: 0;
  color: #8c8c8c;
}
</style>
