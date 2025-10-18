// 前端示例代码：HttpOnly Cookie + CSRF Token 方案

// 1. 获取 CSRF Token（通常在页面加载时调用）
async function getCsrfToken() {
  try {
    const response = await fetch('http://localhost:3000/api/users/csrf-token', {
      method: 'GET',
      credentials: 'include' // 重要：允许携带 Cookie
    });
    
    const data = await response.json();
    if (data.code === 200) {
      // 存储 CSRF Token 到 localStorage 或内存中
      localStorage.setItem('csrfToken', data.data.csrfToken);
      return data.data.csrfToken;
    }
  } catch (error) {
    console.error('获取 CSRF Token 失败:', error);
  }
  return null;
}

// 2. 用户登录（使用 HttpOnly Cookie）
async function login(username: string, password: string) {
  try {
    const response = await fetch('http://localhost:3000/api/users/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': localStorage.getItem('csrfToken') || '' // 添加 CSRF Token
      },
      credentials: 'include', // 重要：允许设置和携带 Cookie
      body: JSON.stringify({ username, password })
    });
    
    const data = await response.json();
    if (data.code === 200) {
      // accessToken 可以直接使用，refreshToken 会自动存储在 HttpOnly Cookie 中
      localStorage.setItem('accessToken', data.data.accessToken);
      console.log('登录成功');
      return data.data;
    }
  } catch (error) {
    console.error('登录失败:', error);
  }
  return null;
}

// 3. 刷新 Access Token（当收到 401 响应时调用）
async function refreshAccessToken() {
  try {
    const response = await fetch('http://localhost:3000/api/users/refresh-token', {
      method: 'POST',
      headers: {
        'X-CSRF-Token': localStorage.getItem('csrfToken') || ''
      },
      credentials: 'include' // 重要：携带 refreshToken Cookie
    });
    
    const data = await response.json();
    if (data.code === 200) {
      localStorage.setItem('accessToken', data.data.accessToken);
      console.log('Token 刷新成功');
      return data.data.accessToken;
    } else {
      // 刷新失败，需要重新登录
      console.log('Token 刷新失败，需要重新登录');
      // 跳转到登录页面
      window.location.href = '/login';
    }
  } catch (error) {
    console.error('刷新 Token 失败:', error);
  }
  return null;
}

// 4. 发起需要认证的 API 请求（自动处理 Token 刷新）
async function authenticatedFetch(url: string, options: RequestInit = {}) {
  const accessToken = localStorage.getItem('accessToken');
  const csrfToken = localStorage.getItem('csrfToken');
  
  // 设置认证头
  const headers = {
    ...options.headers,
    'Authorization': `Bearer ${accessToken}`,
    'X-CSRF-Token': csrfToken || '',
    'Content-Type': 'application/json'
  };
  
  let response = await fetch(url, {
    ...options,
    credentials: 'include',
    headers
  });
  
  // 如果收到 401，尝试刷新 Token
  if (response.status === 401) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      // 使用新的 Token 重试请求
      headers['Authorization'] = `Bearer ${newToken}`;
      response = await fetch(url, {
        ...options,
        credentials: 'include',
        headers
      });
    }
  }
  
  return response;
}

// 5. 使用示例
async function main() {
  // 页面加载时获取 CSRF Token
  await getCsrfToken();
  
  // 登录
  const loginResult = await login('testuser', 'password123');
  if (loginResult) {
    // 调用需要认证的 API
    const response = await authenticatedFetch('http://localhost:3000/api/users/profile', {
      method: 'GET'
    });
    
    const userData = await response.json();
    console.log('用户信息:', userData);
  }
}

// 6. 退出登录
async function logout() {
  // 清除本地存储的 Token
  localStorage.removeItem('accessToken');
  localStorage.removeItem('csrfToken');
  
  // 可选：调用后端登出接口清除服务器端状态
  await fetch('http://localhost:3000/api/users/logout', {
    method: 'POST',
    credentials: 'include'
  });
  
  // 跳转到登录页面
  window.location.href = '/login';
}

// 7. 自动刷新 Token（可选：定时器）
let refreshTimer: number | null = null;

function startAutoRefresh() {
  // 每 14 分钟刷新一次 Token（accessToken 有效期 15 分钟）
  refreshTimer = window.setInterval(async () => {
    await refreshAccessToken();
  }, 14 * 60 * 1000);
}

function stopAutoRefresh() {
  if (refreshTimer) {
    clearInterval(refreshTimer);
    refreshTimer = null;
  }
}

// 页面加载时启动自动刷新
startAutoRefresh();

// 页面卸载时停止自动刷新
window.addEventListener('beforeunload', stopAutoRefresh);