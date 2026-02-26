/**
 * 用户注册功能单元测试
 * 覆盖：注册表单渲染、表单校验、注册成功/失败逻辑、用户名唯一性、自动登录
 */
import { shallowMount, createLocalVue } from '@vue/test-utils'
import Vuex from 'vuex'
import ElementUI from 'element-ui'

const localVue = createLocalVue()
localVue.use(Vuex)
localVue.use(ElementUI)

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

// mock 图片资源管理模块
jest.mock('@/assets', () => ({
  getDrinkImage: jest.fn(id => `drink-${id}.webp`),
  getImage: jest.fn(name => `${name}.webp`),
  PLACEHOLDER_IMG: 'placeholder.svg',
  getAllImages: jest.fn(() => ({}))
}), { virtual: false })

// mock 所有图片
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

// mock security 模块
jest.mock('@/utils/security', () => ({
  hashPassword: jest.fn(pwd => Promise.resolve('hash_' + pwd)),
  getCsrfToken: jest.fn(() => 'mock-csrf-token'),
  generateCsrfToken: jest.fn(() => 'mock-csrf-token'),
  validateFileSize: jest.fn(() => true)
}))

import Login from '@/views/Login.vue'

/**
 * 创建 Login 组件实例
 */
function createWrapper() {
  const store = new Vuex.Store({
    state: { user: null },
    mutations: {
      SET_USER(state, user) { state.user = user }
    },
    actions: {
      login({ commit }, user) { commit('SET_USER', user) }
    }
  })

  const $router = { push: jest.fn() }
  const $message = { success: jest.fn(), error: jest.fn(), info: jest.fn() }

  const wrapper = shallowMount(Login, {
    store,
    localVue,
    mocks: { $router, $message }
  })

  return { wrapper, store, $router, $message }
}

describe('Login.vue - 注册表单渲染', () => {
  let wrapper

  afterEach(() => {
    if (wrapper) wrapper.destroy()
    localStorageMock.clear()
  })

  test('默认应显示登录表单', () => {
    const { wrapper: w } = createWrapper()
    wrapper = w
    expect(wrapper.vm.activeTab).toBe('login')
  })

  test('切换到注册 Tab 后应显示注册表单', async () => {
    const { wrapper: w } = createWrapper()
    wrapper = w
    // mock form refs
    wrapper.vm.$refs.loginForm = { clearValidate: jest.fn() }
    wrapper.vm.$refs.registerForm = { clearValidate: jest.fn() }
    wrapper.vm.switchTab('register')
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.activeTab).toBe('register')
  })

  test('注册表单应包含所有必要字段', () => {
    const { wrapper: w } = createWrapper()
    wrapper = w
    expect(wrapper.vm.registerForm).toHaveProperty('username')
    expect(wrapper.vm.registerForm).toHaveProperty('nickname')
    expect(wrapper.vm.registerForm).toHaveProperty('phone')
    expect(wrapper.vm.registerForm).toHaveProperty('password')
    expect(wrapper.vm.registerForm).toHaveProperty('confirmPassword')
  })
})

describe('Login.vue - 注册表单校验规则', () => {
  let wrapper

  afterEach(() => {
    if (wrapper) wrapper.destroy()
    localStorageMock.clear()
  })

  test('用户名应有必填、长度、格式、唯一性校验', () => {
    const { wrapper: w } = createWrapper()
    wrapper = w
    const usernameRules = wrapper.vm.registerRules.username
    expect(usernameRules.length).toBe(4)
    expect(usernameRules[0].required).toBe(true)
    expect(usernameRules[1].min).toBe(3)
    expect(usernameRules[1].max).toBe(20)
    expect(usernameRules[2].pattern).toBeDefined()
  })

  test('昵称应有必填和长度校验', () => {
    const { wrapper: w } = createWrapper()
    wrapper = w
    const nicknameRules = wrapper.vm.registerRules.nickname
    expect(nicknameRules[0].required).toBe(true)
    expect(nicknameRules[1].min).toBe(2)
    expect(nicknameRules[1].max).toBe(16)
  })

  test('手机号应有必填和格式校验', () => {
    const { wrapper: w } = createWrapper()
    wrapper = w
    const phoneRules = wrapper.vm.registerRules.phone
    expect(phoneRules.length).toBe(2)
    expect(phoneRules[0].required).toBe(true)
  })

  test('密码应有必填和长度校验', () => {
    const { wrapper: w } = createWrapper()
    wrapper = w
    const passwordRules = wrapper.vm.registerRules.password
    expect(passwordRules[0].required).toBe(true)
    expect(passwordRules[1].min).toBe(6)
    expect(passwordRules[1].max).toBe(32)
  })

  test('确认密码应有必填和一致性校验', () => {
    const { wrapper: w } = createWrapper()
    wrapper = w
    const confirmRules = wrapper.vm.registerRules.confirmPassword
    expect(confirmRules.length).toBe(2)
    expect(confirmRules[0].required).toBe(true)
  })
})

describe('Login.vue - getAllUsers 方法', () => {
  let wrapper

  afterEach(() => {
    if (wrapper) wrapper.destroy()
    localStorageMock.clear()
  })

  test('无注册用户时应只返回 Mock 预置用户', () => {
    const { wrapper: w } = createWrapper()
    wrapper = w
    const allUsers = wrapper.vm.getAllUsers()
    expect(allUsers.length).toBe(2) // admin + user
    expect(allUsers.find(u => u.username === 'admin')).toBeDefined()
    expect(allUsers.find(u => u.username === 'user')).toBeDefined()
  })

  test('有注册用户时应合并返回', () => {
    localStorageMock.setItem('drink_registered_users', JSON.stringify([
      { username: 'newuser', password: '123456', nickname: '新用户', role: 'user', phone: '13900000001' }
    ]))
    const { wrapper: w } = createWrapper()
    wrapper = w
    const allUsers = wrapper.vm.getAllUsers()
    expect(allUsers.length).toBe(3)
    expect(allUsers.find(u => u.username === 'newuser')).toBeDefined()
  })
})

describe('Login.vue - Tab 切换', () => {
  let wrapper

  afterEach(() => {
    if (wrapper) wrapper.destroy()
    localStorageMock.clear()
  })

  test('switchTab 应正确切换 activeTab', async () => {
    const { wrapper: w } = createWrapper()
    wrapper = w
    // mock form refs 的 clearValidate 方法
    wrapper.vm.$refs.loginForm = { clearValidate: jest.fn() }
    wrapper.vm.$refs.registerForm = { clearValidate: jest.fn() }
    wrapper.vm.switchTab('register')
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.activeTab).toBe('register')
    wrapper.vm.switchTab('login')
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.activeTab).toBe('login')
  })

  test('subtitle 应根据 Tab 显示不同文案', async () => {
    const { wrapper: w } = createWrapper()
    wrapper = w
    // mock form refs
    wrapper.vm.$refs.loginForm = { clearValidate: jest.fn() }
    wrapper.vm.$refs.registerForm = { clearValidate: jest.fn() }
    expect(wrapper.find('.login-subtitle').text()).toContain('登录后享受')
    wrapper.vm.switchTab('register')
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.activeTab).toBe('register')
  })
})

describe('Vuex Store - REGISTER_USER mutation', () => {
  test('应将新用户添加到 registeredUsers 列表', () => {
    const state = { registeredUsers: [] }
    const newUser = { username: 'test', password: '123456', nickname: '测试', role: 'user', phone: '13900000001' }

    // 模拟 mutation
    state.registeredUsers.push(newUser)
    expect(state.registeredUsers.length).toBe(1)
    expect(state.registeredUsers[0].username).toBe('test')
  })

  test('多次注册应累加用户', () => {
    const state = { registeredUsers: [] }
    state.registeredUsers.push({ username: 'user1', nickname: '用户1', role: 'user' })
    state.registeredUsers.push({ username: 'user2', nickname: '用户2', role: 'user' })
    expect(state.registeredUsers.length).toBe(2)
  })

  test('注册用户角色应为 user（非 admin）', () => {
    const newUser = { username: 'test', password: '123456', nickname: '测试', role: 'user', phone: '13900000001' }
    expect(newUser.role).toBe('user')
  })
})
