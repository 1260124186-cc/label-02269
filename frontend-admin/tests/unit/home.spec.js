/**
 * Home.vue 组件单元测试
 * 覆盖：热门饮品展示、优惠券领取、管理员数据概览
 */
import { shallowMount, createLocalVue } from '@vue/test-utils'
import Vuex from 'vuex'
import ElementUI from 'element-ui'

const localVue = createLocalVue()
localVue.use(Vuex)
localVue.use(ElementUI)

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

import Home from '@/views/Home.vue'
import { drinks as defaultDrinks, coupons as defaultCoupons } from '@/mock/data'

function createStore(overrides = {}) {
  return new Vuex.Store({
    state: {
      user: overrides.user || { username: 'admin', nickname: '管理员', role: 'admin' },
      cart: [],
      drinks: JSON.parse(JSON.stringify(defaultDrinks)),
      coupons: JSON.parse(JSON.stringify(defaultCoupons)),
      orders: []
    },
    getters: {
      isAdmin: state => state.user?.role === 'admin',
      activeDrinks: state => state.drinks.filter(d => d.status === 1),
      cartCount: state => state.cart.reduce((sum, item) => sum + item.quantity, 0)
    },
    mutations: {
      CLAIM_COUPON(state, couponId) {
        const coupon = state.coupons.find(c => c.id === couponId)
        if (coupon) coupon.claimed = true
      },
      ADD_TO_CART(state, drink) {
        state.cart.push({ ...drink, quantity: drink.quantity || 1 })
      }
    },
    actions: {
      addToCart({ commit }, drink) {
        commit('ADD_TO_CART', drink)
      }
    }
  })
}

describe('Home.vue', () => {
  let wrapper, store

  afterEach(() => {
    if (wrapper) wrapper.destroy()
  })

  test('应正确渲染首页标题', () => {
    store = createStore()
    wrapper = shallowMount(Home, {
      store,
      localVue,
      stubs: ['el-carousel', 'el-carousel-item', 'el-card', 'el-tag', 'el-rate', 'el-button', 'el-row', 'el-col', 'el-timeline', 'el-timeline-item', 'el-dialog', 'el-form', 'el-form-item', 'el-radio-group', 'el-radio-button', 'el-input-number', 'el-input', 'el-badge', 'el-dropdown', 'el-dropdown-menu', 'el-dropdown-item', 'el-avatar', 'el-menu', 'el-menu-item'],
      directives: { 'lazy-img': {} }
    })
    expect(wrapper.find('.section-title').text()).toContain('饮品分类')
  })

  test('管理员应能看到数据概览', () => {
    store = createStore({ user: { username: 'admin', role: 'admin', nickname: '管理员' } })
    wrapper = shallowMount(Home, {
      store,
      localVue,
      stubs: ['el-carousel', 'el-carousel-item', 'el-card', 'el-tag', 'el-rate', 'el-button', 'el-row', 'el-col', 'el-timeline', 'el-timeline-item', 'el-dialog', 'el-form', 'el-form-item', 'el-radio-group', 'el-radio-button', 'el-input-number', 'el-input', 'el-badge', 'el-dropdown', 'el-dropdown-menu', 'el-dropdown-item', 'el-avatar', 'el-menu', 'el-menu-item'],
      directives: { 'lazy-img': {} }
    })
    expect(wrapper.find('.stats-overview').exists()).toBe(true)
  })

  test('普通用户不应看到数据概览', () => {
    store = createStore({ user: { username: 'user', role: 'user', nickname: '用户' } })
    wrapper = shallowMount(Home, {
      store,
      localVue,
      stubs: ['el-carousel', 'el-carousel-item', 'el-card', 'el-tag', 'el-rate', 'el-button', 'el-row', 'el-col', 'el-timeline', 'el-timeline-item', 'el-dialog', 'el-form', 'el-form-item', 'el-radio-group', 'el-radio-button', 'el-input-number', 'el-input', 'el-badge', 'el-dropdown', 'el-dropdown-menu', 'el-dropdown-item', 'el-avatar', 'el-menu', 'el-menu-item'],
      directives: { 'lazy-img': {} }
    })
    expect(wrapper.find('.stats-overview').exists()).toBe(false)
  })

  test('hotDrinks 应只包含热门或新品饮品', () => {
    store = createStore()
    wrapper = shallowMount(Home, {
      store,
      localVue,
      stubs: ['el-carousel', 'el-carousel-item', 'el-card', 'el-tag', 'el-rate', 'el-button', 'el-row', 'el-col', 'el-timeline', 'el-timeline-item', 'el-dialog', 'el-form', 'el-form-item', 'el-radio-group', 'el-radio-button', 'el-input-number', 'el-input', 'el-badge', 'el-dropdown', 'el-dropdown-menu', 'el-dropdown-item', 'el-avatar', 'el-menu', 'el-menu-item'],
      directives: { 'lazy-img': {} }
    })
    const hotDrinks = wrapper.vm.hotDrinks
    expect(hotDrinks.length).toBeLessThanOrEqual(4)
    hotDrinks.forEach(d => {
      expect(d.isHot || d.isNew).toBe(true)
    })
  })

  test('displayCoupons 应在 created 时初始化', () => {
    store = createStore()
    wrapper = shallowMount(Home, {
      store,
      localVue,
      stubs: ['el-carousel', 'el-carousel-item', 'el-card', 'el-tag', 'el-rate', 'el-button', 'el-row', 'el-col', 'el-timeline', 'el-timeline-item', 'el-dialog', 'el-form', 'el-form-item', 'el-radio-group', 'el-radio-button', 'el-input-number', 'el-input', 'el-badge', 'el-dropdown', 'el-dropdown-menu', 'el-dropdown-item', 'el-avatar', 'el-menu', 'el-menu-item'],
      directives: { 'lazy-img': {} }
    })
    expect(wrapper.vm.displayCoupons.length).toBe(6)
  })

  test('claimCoupon 应标记优惠券为已领取', () => {
    store = createStore()
    wrapper = shallowMount(Home, {
      store,
      localVue,
      stubs: ['el-carousel', 'el-carousel-item', 'el-card', 'el-tag', 'el-rate', 'el-button', 'el-row', 'el-col', 'el-timeline', 'el-timeline-item', 'el-dialog', 'el-form', 'el-form-item', 'el-radio-group', 'el-radio-button', 'el-input-number', 'el-input', 'el-badge', 'el-dropdown', 'el-dropdown-menu', 'el-dropdown-item', 'el-avatar', 'el-menu', 'el-menu-item'],
      directives: { 'lazy-img': {} }
    })
    const unclaimed = store.state.coupons.find(c => !c.claimed)
    wrapper.vm.claimCoupon(unclaimed)
    expect(store.state.coupons.find(c => c.id === unclaimed.id).claimed).toBe(true)
  })

  test('quickAdd 应将饮品添加到购物车', () => {
    store = createStore()
    wrapper = shallowMount(Home, {
      store,
      localVue,
      stubs: ['el-carousel', 'el-carousel-item', 'el-card', 'el-tag', 'el-rate', 'el-button', 'el-row', 'el-col', 'el-timeline', 'el-timeline-item', 'el-dialog', 'el-form', 'el-form-item', 'el-radio-group', 'el-radio-button', 'el-input-number', 'el-input', 'el-badge', 'el-dropdown', 'el-dropdown-menu', 'el-dropdown-item', 'el-avatar', 'el-menu', 'el-menu-item'],
      directives: { 'lazy-img': {} }
    })
    const drink = defaultDrinks[0]
    wrapper.vm.quickAdd(drink)
    expect(store.state.cart.length).toBe(1)
    expect(store.state.cart[0].name).toBe(drink.name)
  })

  test('getDrinkBg 应返回渐变背景', () => {
    store = createStore()
    wrapper = shallowMount(Home, {
      store,
      localVue,
      stubs: ['el-carousel', 'el-carousel-item', 'el-card', 'el-tag', 'el-rate', 'el-button', 'el-row', 'el-col', 'el-timeline', 'el-timeline-item', 'el-dialog', 'el-form', 'el-form-item', 'el-radio-group', 'el-radio-button', 'el-input-number', 'el-input', 'el-badge', 'el-dropdown', 'el-dropdown-menu', 'el-dropdown-item', 'el-avatar', 'el-menu', 'el-menu-item'],
      directives: { 'lazy-img': {} }
    })
    expect(wrapper.vm.getDrinkBg(1)).toContain('linear-gradient')
    expect(wrapper.vm.getDrinkBg(999)).toContain('linear-gradient')
  })

  test('orderTotal 应正确计算', () => {
    store = createStore()
    wrapper = shallowMount(Home, {
      store,
      localVue,
      stubs: ['el-carousel', 'el-carousel-item', 'el-card', 'el-tag', 'el-rate', 'el-button', 'el-row', 'el-col', 'el-timeline', 'el-timeline-item', 'el-dialog', 'el-form', 'el-form-item', 'el-radio-group', 'el-radio-button', 'el-input-number', 'el-input', 'el-badge', 'el-dropdown', 'el-dropdown-menu', 'el-dropdown-item', 'el-avatar', 'el-menu', 'el-menu-item'],
      directives: { 'lazy-img': {} }
    })
    // 无选中饮品时应为 0
    expect(wrapper.vm.orderTotal).toBe(0)

    // 设置选中饮品
    wrapper.setData({
      orderDrink: { price: 12, category: 1 },
      orderForm: { size: 'medium', sugar: 'seventy', ice: 'normal', quantity: 2, remark: '' }
    })
    // medium 加价 2，(12+2)*2 = 28
    expect(wrapper.vm.orderTotal).toBe('28.00')
  })
})
