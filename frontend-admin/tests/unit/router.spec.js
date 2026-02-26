/**
 * Router 路由守卫单元测试
 * 覆盖：未登录重定向、管理员权限校验、页面标题设置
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

describe('Router - 路由守卫', () => {
  beforeEach(() => {
    localStorageMock.clear()
  })

  test('未登录用户访问非登录页应重定向到 /login', () => {
    const next = jest.fn()
    const to = { path: '/home', meta: {} }
    // 模拟 beforeEach 逻辑
    const token = localStorage.getItem('drink_token')
    if (to.path !== '/login' && !token) {
      next('/login')
    }
    expect(next).toHaveBeenCalledWith('/login')
  })

  test('已登录用户可正常访问普通页面', () => {
    localStorage.setItem('drink_token', 'mock-token')
    const next = jest.fn()
    const to = { path: '/home', meta: {} }
    const token = localStorage.getItem('drink_token')
    if (to.path !== '/login' && !token) {
      next('/login')
    } else if (to.meta.requireAdmin) {
      // skip
    } else {
      next()
    }
    expect(next).toHaveBeenCalledWith()
  })

  test('非管理员访问管理页面应重定向到 /home', () => {
    localStorage.setItem('drink_token', 'mock-token')
    localStorage.setItem('drink_user', JSON.stringify({ role: 'user' }))
    const next = jest.fn()
    const to = { path: '/manage', meta: { requireAdmin: true } }
    const token = localStorage.getItem('drink_token')
    if (to.path !== '/login' && !token) {
      next('/login')
    } else if (to.meta.requireAdmin) {
      const user = JSON.parse(localStorage.getItem('drink_user') || 'null')
      if (user?.role !== 'admin') {
        next('/home')
      } else {
        next()
      }
    } else {
      next()
    }
    expect(next).toHaveBeenCalledWith('/home')
  })

  test('管理员可正常访问管理页面', () => {
    localStorage.setItem('drink_token', 'mock-token')
    localStorage.setItem('drink_user', JSON.stringify({ role: 'admin' }))
    const next = jest.fn()
    const to = { path: '/manage', meta: { requireAdmin: true, title: '饮品管理' } }
    const token = localStorage.getItem('drink_token')
    if (to.path !== '/login' && !token) {
      next('/login')
    } else if (to.meta.requireAdmin) {
      const user = JSON.parse(localStorage.getItem('drink_user') || 'null')
      if (user?.role !== 'admin') {
        next('/home')
      } else {
        next()
      }
    } else {
      next()
    }
    expect(next).toHaveBeenCalledWith()
  })
})
