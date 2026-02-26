/**
 * HTTP 请求模块单元测试
 * 覆盖：请求拦截器（CSRF/Auth）、响应拦截器（401/403）
 */

// mock localStorage
const localStorageMock = (() => {
  let store = {}
  return {
    getItem: jest.fn(key => store[key] || null),
    setItem: jest.fn((key, value) => { store[key] = value }),
    removeItem: jest.fn(key => { delete store[key] }),
    clear: jest.fn(() => { store = {} })
  }
})()
Object.defineProperty(window, 'localStorage', { value: localStorageMock })

// mock sessionStorage
const sessionStorageMock = (() => {
  let store = {}
  return {
    getItem: jest.fn(key => store[key] || null),
    setItem: jest.fn((key, value) => { store[key] = value }),
    removeItem: jest.fn(key => { delete store[key] }),
    clear: jest.fn(() => { store = {} })
  }
})()
Object.defineProperty(window, 'sessionStorage', { value: sessionStorageMock })

// mock crypto
Object.defineProperty(global, 'crypto', {
  value: {
    getRandomValues: jest.fn(arr => {
      for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256)
      return arr
    })
  }
})

// mock 图片资源
jest.mock('@/assets', () => ({
  getDrinkImage: jest.fn(id => `drink-${id}.webp`),
  getImage: jest.fn(name => `${name}.webp`),
  PLACEHOLDER_IMG: 'placeholder.svg',
  getAllImages: jest.fn(() => ({}))
}), { virtual: false })

jest.mock('@/img/zhenzhu.webp', () => 'zhenzhu.webp', { virtual: true })
jest.mock('@/img/yuni.webp', () => 'yuni.webp', { virtual: true })
jest.mock('@/img/heitang.webp', () => 'heitang.webp', { virtual: true })
jest.mock('@/img/yangzhiganlu.webp', () => 'yangzhiganlu.webp', { virtual: true })
jest.mock('@/img/baixiangguo.webp', () => 'baixiangguo.webp', { virtual: true })
jest.mock('@/img/meimeimei.webp', () => 'meimeimei.webp', { virtual: true })
jest.mock('@/img/shengye.webp', () => 'shengye.webp', { virtual: true })
jest.mock('@/img/meishi.webp', () => 'meishi.webp', { virtual: true })
jest.mock('@/img/jiaotang.webp', () => 'jiaotang.webp', { virtual: true })
jest.mock('@/img/mangguo.webp', () => 'mangguo.webp', { virtual: true })
jest.mock('@/img/aoliao.webp', () => 'aoliao.webp', { virtual: true })
jest.mock('@/img/chengzhi.webp', () => 'chengzhi.webp', { virtual: true })
jest.mock('@/img/xigua.webp', () => 'xigua.webp', { virtual: true })
jest.mock('@/img/riluo.webp', () => 'riluo.webp', { virtual: true })
jest.mock('@/img/guihua.webp', () => 'guihua.webp', { virtual: true })

const http = require('@/utils/http').default

describe('HTTP - Axios 实例配置', () => {
  test('应有正确的 baseURL', () => {
    expect(http.defaults.baseURL).toBe('/api')
  })

  test('应有 15 秒超时', () => {
    expect(http.defaults.timeout).toBe(15000)
  })

  test('Content-Type 应为 application/json', () => {
    expect(http.defaults.headers['Content-Type']).toBe('application/json')
  })
})

describe('HTTP - 请求拦截器', () => {
  test('应注册了请求拦截器', () => {
    // axios 实例的 interceptors.request.handlers 应有内容
    expect(http.interceptors.request.handlers.length).toBeGreaterThan(0)
  })

  test('请求拦截器应附加 CSRF Token', () => {
    const handler = http.interceptors.request.handlers[0]
    const config = { headers: {} }
    const result = handler.fulfilled(config)
    expect(result.headers['X-CSRF-Token']).toBeDefined()
    expect(result.headers['X-CSRF-Token'].length).toBe(64)
  })

  test('有 auth token 时应附加 Authorization 头', () => {
    localStorageMock.setItem('drink_token', 'test-token-123')
    const handler = http.interceptors.request.handlers[0]
    const config = { headers: {} }
    const result = handler.fulfilled(config)
    expect(result.headers['Authorization']).toBe('Bearer test-token-123')
    localStorageMock.clear()
  })

  test('无 auth token 时不应附加 Authorization 头', () => {
    localStorageMock.clear()
    const handler = http.interceptors.request.handlers[0]
    const config = { headers: {} }
    const result = handler.fulfilled(config)
    expect(result.headers['Authorization']).toBeUndefined()
  })
})

describe('HTTP - 响应拦截器', () => {
  test('应注册了响应拦截器', () => {
    expect(http.interceptors.response.handlers.length).toBeGreaterThan(0)
  })

  test('成功响应应返回 response.data', () => {
    const handler = http.interceptors.response.handlers[0]
    const response = { data: { code: 200, message: 'ok' } }
    const result = handler.fulfilled(response)
    expect(result).toEqual({ code: 200, message: 'ok' })
  })

  test('401 错误应清除 token', async () => {
    localStorageMock.setItem('drink_token', 'old-token')
    const handler = http.interceptors.response.handlers[0]
    const error = { response: { status: 401 } }

    try {
      await handler.rejected(error)
    } catch (e) {
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('drink_token')
    }
  })

  test('403 错误应重新生成 CSRF token', async () => {
    const handler = http.interceptors.response.handlers[0]
    const error = { response: { status: 403 } }

    try {
      await handler.rejected(error)
    } catch (e) {
      expect(sessionStorageMock.removeItem).toHaveBeenCalledWith('csrf_token')
    }
  })
})
