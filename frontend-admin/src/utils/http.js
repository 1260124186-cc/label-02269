/**
 * Axios HTTP 请求封装
 *
 * 功能：
 * 1. CSRF 防护 - 每个请求自动携带 X-CSRF-Token 头
 * 2. 身份认证 - 自动附加 Authorization Bearer token
 * 3. 统一错误处理 - 401 自动跳转登录页
 * 4. 请求/响应拦截器 - 统一处理 loading、错误提示等
 */
import axios from 'axios'
import { getCsrfToken } from '@/utils/security'

// 创建 axios 实例
const http = axios.create({
  baseURL: process.env.VUE_APP_API_BASE || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
})

/**
 * 请求拦截器
 * - 自动附加 CSRF Token（防止跨站请求伪造）
 * - 自动附加 Authorization Token（身份认证）
 */
http.interceptors.request.use(
  config => {
    // CSRF 防护：在请求头中附加 CSRF token
    const csrfToken = getCsrfToken()
    if (csrfToken) {
      config.headers['X-CSRF-Token'] = csrfToken
    }

    // 身份认证：附加 Bearer token
    const authToken = localStorage.getItem('drink_token')
    if (authToken) {
      config.headers['Authorization'] = `Bearer ${authToken}`
    }

    return config
  },
  error => {
    return Promise.reject(error)
  }
)

/**
 * 响应拦截器
 * - 401: token 过期或无效，清除本地状态并跳转登录页
 * - 403: CSRF token 无效，刷新 token 并提示重试
 * - 其他错误: 统一提示
 */
http.interceptors.response.use(
  response => {
    return response.data
  },
  error => {
    if (error.response) {
      const { status } = error.response

      if (status === 401) {
        // Token 过期，清除登录状态
        localStorage.removeItem('drink_token')
        localStorage.removeItem('drink_user')
        // 跳转登录页（避免循环跳转）
        if (window.location.hash !== '#/login') {
          window.location.hash = '#/login'
        }
      }

      if (status === 403) {
        // CSRF token 可能过期，重新生成
        sessionStorage.removeItem('csrf_token')
        getCsrfToken()
      }
    }

    return Promise.reject(error)
  }
)

export default http
