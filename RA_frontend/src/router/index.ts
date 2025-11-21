import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import Login from '../views/auth/Login.vue';
import Register from '../views/auth/Register.vue';
import BasicLayout from '../layouts/BasicLayout.vue';
import { useUserStore } from '@/stores';

// 静态路由
export const constantRoutes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { title: '登录' },
  },
  {
    path: '/register',
    name: 'Register',
    component: Register,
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
        component: () => import('../views/Dashboard.vue'),
        meta: { title: '仪表板' },
      },
      {
        path: '/patients',
        name: 'PatientManagement',
        component: () => import('../views/patient-management/PatientList.vue'),
        meta: { title: '患者管理' },
      },
      {
        path: '/patients/:id',
        name: 'PatientDetail',
        component: () => import('../views/patient-management/PatientDetail.vue'),
        meta: { title: '患者详情' },
      },
      {
        path: '/hospitals',
        name: 'HospitalManagement',
        component: () => import('../views/hospital-management/index.vue'),
        meta: { title: '医院管理' },
      },
      {
        path: '/reports',
        name: 'ReportManagement',
        component: () => import('../views/report-management/index.vue'),
        meta: { title: '报告管理' },
      },
      {
        path: '/templates',
        name: 'TemplateManagement',
        component: () => import('../views/template-management/index.vue'),
        meta: { title: '模板管理' },
      },
      {
        path: '/templates/:id',
        name: 'TemplateDetail',
        component: () => import('../views/template-management/TemplateDetail.vue'),
        meta: { title: '模板详情' },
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
router.beforeEach(async (to, _from, next) => {
  // 获取用户store
  const userStore = useUserStore();

  // 如果访问的是需要认证的页面且没有token，则重定向到登录页
  if (to.path !== '/login' && to.path !== '/register' && !userStore.token) {
    next('/login');
    return;
  }

  // 如果有token但没有用户信息，尝试获取用户信息
  if (userStore.token && !userStore.user) {
    try {
      await userStore.fetchUserInfo();
    } catch (err) {
      // 获取用户信息失败，清除状态并重定向到登录页
      console.error('获取用户信息失败:', err);
      userStore.logout();
      next('/login');
      return;
    }
  }

  // 如果是从登录页跳转到首页，且用户信息已获取，则允许访问
  next();
});

export default router;
