import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // 加载环境变量
  const env = loadEnv(mode, process.cwd(), '');

  // 解析API基础URL，支持单一环境变量配置
  const apiBaseUrl = env.VITE_API_BASE_URL || 'http://localhost:3000';
  // 从API基础URL中提取主机和端口用于代理配置
  const proxyTarget = env.VITE_API_PROXY_TARGET || apiBaseUrl;

  return {
    plugins: [vue()],
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src'),
        '@/store': resolve(__dirname, 'src/store'),
        '@/stores': resolve(__dirname, 'src/stores.ts'),
        '@/apis': resolve(__dirname, 'src/apis.ts'),
        '@/api': resolve(__dirname, 'src/api'),
      },
    },
    server: {
      proxy: {
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
          rewrite: (path) => path,
          secure: false,
          cookieDomainRewrite: {
            '*': '',
          },
          onProxyReq: (
            proxyReq: { setHeader: (name: string, value: string) => void },
            req: { headers: { cookie?: string } },
          ) => {
            // 确保cookie被正确转发
            if (req.headers.cookie) {
              proxyReq.setHeader('cookie', req.headers.cookie);
            }
          },
          onProxyRes: (proxyRes: { headers: { 'set-cookie'?: string[] } }) => {
            // 确保响应中的cookie被正确设置
            if (proxyRes.headers['set-cookie']) {
              proxyRes.headers['set-cookie'] = proxyRes.headers['set-cookie'].map(
                (cookie: string) => {
                  return cookie.replace(/; secure/i, '');
                },
              );
            }
          },
        },
      },
    },
  };
});
