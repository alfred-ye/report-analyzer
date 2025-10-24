import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import LoginView from '../views/auth/LoginView.vue';
import RegisterView from '../views/auth/RegisterView.vue';
import BasicLayout from '../layouts/BasicLayout.vue';
import { useUserStore } from '@/stores';

// 静态路由
export const constantRoutes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: { title: '登录' },
  },
  {
    path: '/register',
    name: 'Register',
    component: RegisterView,
    meta: { title: '注册' },
  },
  {
    path: '/',
    component: BasicLayout,
    redirect: '/dashboard',
    children: [
      {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('../views/DashboardView.vue'),
        meta: { title: '仪表板' },
      },
      {
        path: '/users',
        name: 'UserManagement',
        component: () => import('../views/UserManagement.vue'),
        meta: { title: '用户管理' },
      },
      {
        path: '/patients',
        name: 'PatientManagement',
        component: () => import('../views/PatientManagement.vue'),
        meta: { title: '患者管理' },
      },
      {
        path: '/reports',
        name: 'ReportManagement',
        component: () => import('../views/ReportManagement.vue'),
        meta: { title: '报告管理' },
      },
    ],
  },
];

// 创建路由器实例
const router = createRouter({
  history: createWebHistory(),
  routes: constantRoutes,
  scrollBehavior: () => ({ left: 0, top: 0 }),
});

// 全局前置守卫
router.beforeEach((to, _from, next) => {
  // 获取用户store
  const userStore = useUserStore();
  
  // 如果访问的是需要认证的页面且没有token，则重定向到登录页
  if (to.path !== '/login' && to.path !== '/register' && !userStore.token) {
    next('/login');
  } else {
    next();
  }
});

export default router;
