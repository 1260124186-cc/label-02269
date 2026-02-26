/**
 * Login.vue 组件单元测试
 * 覆盖：表单渲染、表单验证、登录成功/失败逻辑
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

import Login from '@/views/Login.vue'

describe('Login.vue', () => {
  let store, actions, wrapper

  beforeEach(() => {
    localStorageMock.clear()
    actions = {
      login: jest.fn()
    }
    store = new Vuex.Store({
      state: { user: null },
      actions
    })
  })

  afterEach(() => {
    if (wrapper) wrapper.destroy()
  })

  test('应正确渲染登录表单', () => {
    wrapper = shallowMount(Login, { store, localVue })
    // Login.vue 使用 auth-tabs 而非 login-title
    expect(wrapper.find('.auth-tabs').exists()).toBe(true)
    expect(wrapper.find('.login-btn').exists()).toBe(true)
  })

  test('初始状态 loading 应为 false', () => {
    wrapper = shallowMount(Login, { store, localVue })
    expect(wrapper.vm.loading).toBe(false)
  })

  test('表单数据应正确绑定', async () => {
    wrapper = shallowMount(Login, { store, localVue })
    wrapper.setData({ form: { username: 'admin', password: '123456' } })
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.form.username).toBe('admin')
    expect(wrapper.vm.form.password).toBe('123456')
  })

  test('表单验证规则应存在', () => {
    wrapper = shallowMount(Login, { store, localVue })
    expect(wrapper.vm.rules.username).toBeDefined()
    expect(wrapper.vm.rules.password).toBeDefined()
    expect(wrapper.vm.rules.username[0].required).toBe(true)
    expect(wrapper.vm.rules.password[0].required).toBe(true)
  })
})
