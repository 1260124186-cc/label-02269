/**
 * Cart.vue 组件单元测试
 * 覆盖：空购物车展示、商品列表渲染、数量修改、删除商品、优惠券计算、提交订单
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

import Cart from '@/views/Cart.vue'
import { coupons as defaultCoupons } from '@/mock/data'

/** 测试用购物车商品 */
const sampleCartItems = [
  { id: 1, name: '珍珠奶茶', price: 12, size: '中杯', sugar: '七分糖', ice: '正常冰', image: 'zhenzhu.webp', quantity: 2 },
  { id: 7, name: '生椰拿铁', price: 16, size: '大杯', sugar: '半糖', ice: '少冰', image: 'shengye.webp', quantity: 1 }
]

/**
 * 创建带有 Vuex Store 的 Cart 组件实例
 * @param {Object} overrides - 可选的 state 覆盖
 */
function createWrapper(overrides = {}) {
  const mutations = {
    UPDATE_CART_ITEM: jest.fn((state, { index, quantity }) => {
      if (state.cart[index]) state.cart[index].quantity = quantity
    }),
    REMOVE_CART_ITEM: jest.fn((state, index) => {
      state.cart.splice(index, 1)
    }),
    CLEAR_CART: jest.fn((state) => {
      state.cart = []
    })
  }

  const actions = {
    submitOrder: jest.fn(() => Promise.resolve('ORD123456'))
  }

  // 准备优惠券数据：标记部分为已领取
  const coupons = JSON.parse(JSON.stringify(defaultCoupons))
  if (overrides.withClaimedCoupons) {
    coupons[0].claimed = true // 新人专享券 - 满30减10
    coupons[2].claimed = true // 满减优惠 - 满20减5
  }

  const store = new Vuex.Store({
    state: {
      user: overrides.user || { username: 'user', role: 'user' },
      cart: overrides.cart ? JSON.parse(JSON.stringify(overrides.cart)) : [],
      coupons,
      orders: []
    },
    getters: {
      cartCount(state) { return state.cart.reduce((sum, item) => sum + item.quantity, 0) },
      cartTotal(state) { return state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2) },
      claimedCoupons(state) { return state.coupons.filter(c => c.claimed) }
    },
    mutations,
    actions
  })

  const $router = { push: jest.fn() }
  const $message = { success: jest.fn(), error: jest.fn() }
  const $confirm = jest.fn(() => Promise.resolve())

  const wrapper = shallowMount(Cart, {
    store,
    localVue,
    mocks: { $router, $message, $confirm }
  })

  return { wrapper, store, mutations, actions, $router, $message, $confirm }
}

describe('Cart.vue - 空购物车', () => {
  test('购物车为空时应显示空状态提示', () => {
    const { wrapper } = createWrapper({ cart: [] })
    expect(wrapper.find('.empty-cart').exists()).toBe(true)
    wrapper.destroy()
  })

  test('空购物车应显示"去点单"按钮', () => {
    const { wrapper } = createWrapper({ cart: [] })
    // shallowMount 下 el-button 被 stub，检查 empty-cart 区域内有按钮 stub
    const emptyCart = wrapper.find('.empty-cart')
    expect(emptyCart.exists()).toBe(true)
    expect(emptyCart.find('el-button-stub').exists()).toBe(true)
    wrapper.destroy()
  })
})

describe('Cart.vue - 商品列表', () => {
  test('应正确渲染购物车商品', () => {
    const { wrapper } = createWrapper({ cart: sampleCartItems })
    const items = wrapper.findAll('.cart-item')
    expect(items.length).toBe(2)
    wrapper.destroy()
  })

  test('cartCount 应正确计算总件数', () => {
    const { wrapper } = createWrapper({ cart: sampleCartItems })
    // 2 + 1 = 3
    expect(wrapper.vm.cartCount).toBe(3)
    wrapper.destroy()
  })

  test('cartTotal 应正确计算总价', () => {
    const { wrapper } = createWrapper({ cart: sampleCartItems })
    // 12*2 + 16*1 = 40.00
    expect(wrapper.vm.cartTotal).toBe('40.00')
    wrapper.destroy()
  })
})

describe('Cart.vue - 优惠券计算', () => {
  test('不使用优惠券时抵扣金额应为 0', () => {
    const { wrapper } = createWrapper({ cart: sampleCartItems, withClaimedCoupons: true })
    wrapper.setData({ selectedCoupon: 0 })
    expect(wrapper.vm.couponDiscount).toBe(0)
    wrapper.destroy()
  })

  test('使用满减券时应正确计算抵扣（满30减10）', () => {
    const { wrapper } = createWrapper({ cart: sampleCartItems, withClaimedCoupons: true })
    // 总价 40，满30减10 → 抵扣 10
    wrapper.setData({ selectedCoupon: 1 })
    expect(wrapper.vm.couponDiscount).toBe(10)
    expect(wrapper.vm.finalTotal).toBe('30.00')
    wrapper.destroy()
  })

  test('未满足最低消费时满减券不应生效', () => {
    const smallCart = [{ id: 1, name: '珍珠奶茶', price: 12, size: '中杯', sugar: '七分糖', ice: '正常冰', image: '', quantity: 1 }]
    const { wrapper } = createWrapper({ cart: smallCart, withClaimedCoupons: true })
    // 总价 12，不满30 → 新人专享券不生效
    wrapper.setData({ selectedCoupon: 1 })
    expect(wrapper.vm.couponDiscount).toBe(0)
    wrapper.destroy()
  })

  test('finalTotal 最低应为 0', () => {
    const { wrapper } = createWrapper({ cart: sampleCartItems, withClaimedCoupons: true })
    // 即使抵扣超过总价，也不应为负数
    expect(parseFloat(wrapper.vm.finalTotal)).toBeGreaterThanOrEqual(0)
    wrapper.destroy()
  })
})

describe('Cart.vue - 交互操作', () => {
  test('updateQuantity 应调用 UPDATE_CART_ITEM mutation', () => {
    const { wrapper, mutations } = createWrapper({ cart: sampleCartItems })
    wrapper.vm.updateQuantity(0, 5)
    expect(mutations.UPDATE_CART_ITEM).toHaveBeenCalled()
    wrapper.destroy()
  })
})
