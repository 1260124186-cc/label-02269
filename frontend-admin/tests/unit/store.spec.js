/**
 * Vuex Store 单元测试
 * 覆盖：用户登录/登出、购物车增删改查、饮品管理 CRUD、优惠券领取、订单提交
 */
import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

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

// mock 所有图片（兼容直接 require 的场景）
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

import { drinks as defaultDrinks, coupons as defaultCoupons } from '@/mock/data'

/**
 * 判断优惠券是否过期
 * @param {Object} coupon - 优惠券对象
 * @returns {boolean} true 表示已过期，false 表示未过期
 */
function isCouponExpired(coupon) {
  if (!coupon || !coupon.expiry) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const expiryDate = new Date(coupon.expiry)
  expiryDate.setHours(0, 0, 0, 0)
  return expiryDate < today
}

// 定义 store 配置（与 src/store/index.js 保持一致的逻辑）
const getters = {
  cartCount(state) {
    return state.cart.reduce((sum, item) => sum + item.quantity, 0)
  },
  cartTotal(state) {
    return state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
  },
  isLoggedIn(state) {
    return !!state.user
  },
  isAdmin(state) {
    return state.user?.role === 'admin'
  },
  activeDrinks(state) {
    return state.drinks.filter(d => d.status === 1)
  },
  claimedCoupons(state) {
    return state.coupons.filter(c => c.claimed && !isCouponExpired(c))
  },
  validCoupons(state) {
    return state.coupons.filter(c => !isCouponExpired(c))
  },
  isCouponExpired: () => (coupon) => {
    return isCouponExpired(coupon)
  }
}

const mutations = {
  SET_USER(state, user) {
    state.user = user
    localStorage.setItem('drink_user', JSON.stringify(user))
    if (user) {
      localStorage.setItem('drink_token', 'mock-token-' + Date.now())
    } else {
      localStorage.removeItem('drink_token')
    }
  },
  ADD_TO_CART(state, drink) {
    const existing = state.cart.find(item =>
      item.id === drink.id && item.size === drink.size && item.sugar === drink.sugar && item.ice === drink.ice
    )
    if (existing) {
      existing.quantity += drink.quantity || 1
    } else {
      state.cart.push({ ...drink, quantity: drink.quantity || 1 })
    }
    localStorage.setItem('drink_cart', JSON.stringify(state.cart))
  },
  UPDATE_CART_ITEM(state, { index, quantity }) {
    if (state.cart[index]) {
      state.cart[index].quantity = quantity
      localStorage.setItem('drink_cart', JSON.stringify(state.cart))
    }
  },
  REMOVE_CART_ITEM(state, index) {
    state.cart.splice(index, 1)
    localStorage.setItem('drink_cart', JSON.stringify(state.cart))
  },
  CLEAR_CART(state) {
    state.cart = []
    localStorage.setItem('drink_cart', JSON.stringify(state.cart))
  },
  SET_DRINKS(state, drinks) {
    state.drinks = drinks
    localStorage.setItem('drink_drinks', JSON.stringify(drinks))
  },
  ADD_DRINK(state, drink) {
    state.drinks.unshift(drink)
    localStorage.setItem('drink_drinks', JSON.stringify(state.drinks))
  },
  UPDATE_DRINK(state, drink) {
    const idx = state.drinks.findIndex(d => d.id === drink.id)
    if (idx !== -1) {
      Vue.set(state.drinks, idx, drink)
      localStorage.setItem('drink_drinks', JSON.stringify(state.drinks))
    }
  },
  DELETE_DRINK(state, id) {
    state.drinks = state.drinks.filter(d => d.id !== id)
    localStorage.setItem('drink_drinks', JSON.stringify(state.drinks))
  },
  BATCH_DELETE_DRINKS(state, ids) {
    state.drinks = state.drinks.filter(d => !ids.includes(d.id))
    localStorage.setItem('drink_drinks', JSON.stringify(state.drinks))
  },
  CLAIM_COUPON(state, couponId) {
    const coupon = state.coupons.find(c => c.id === couponId)
    if (coupon) {
      coupon.claimed = true
      localStorage.setItem('drink_coupons', JSON.stringify(state.coupons))
    }
  },
  ADD_ORDER(state, order) {
    state.orders.unshift(order)
    localStorage.setItem('drink_orders', JSON.stringify(state.orders))
  },
  UPDATE_ORDER_STATUS(state, { orderId, status }) {
    const order = state.orders.find(o => o.id === orderId)
    if (order) {
      order.status = status
      localStorage.setItem('drink_orders', JSON.stringify(state.orders))
    }
  }
}

const actions = {
  login({ commit }, user) {
    commit('SET_USER', user)
  },
  logout({ commit }) {
    commit('SET_USER', null)
    commit('CLEAR_CART')
    localStorage.removeItem('drink_token')
    localStorage.removeItem('drink_user')
    localStorage.removeItem('drink_cart')
  },
  addToCart({ commit }, drink) {
    commit('ADD_TO_CART', drink)
  },
  submitOrder({ commit }, { items, total, couponId }) {
    const orderId = 'ORD' + Date.now()
    const order = {
      id: orderId,
      items: JSON.parse(JSON.stringify(items)),
      total,
      couponId: couponId || 0,
      status: 'pending',
      createTime: new Date().toLocaleString('zh-CN', { hour12: false }),
      address: '在线下单'
    }
    commit('ADD_ORDER', order)
    commit('CLEAR_CART')
    setTimeout(() => {
      commit('UPDATE_ORDER_STATUS', { orderId, status: 'delivering' })
    }, 5000)
    setTimeout(() => {
      commit('UPDATE_ORDER_STATUS', { orderId, status: 'completed' })
    }, 10000)
    return orderId
  }
}

/**
 * 创建干净的 store 实例
 */
function createStore() {
  return new Vuex.Store({
    state: {
      user: null,
      cart: [],
      drinks: JSON.parse(JSON.stringify(defaultDrinks)),
      coupons: JSON.parse(JSON.stringify(defaultCoupons)),
      orders: []
    },
    getters,
    mutations,
    actions
  })
}

let store
beforeEach(() => {
  localStorageMock.clear()
  store = createStore()
})

describe('Store - 用户模块', () => {
  test('登录后 state.user 应被正确设置', () => {
    const user = { username: 'admin', nickname: '管理员', role: 'admin' }
    store.commit('SET_USER', user)
    expect(store.state.user).toEqual(user)
    expect(store.getters.isLoggedIn).toBe(true)
    expect(store.getters.isAdmin).toBe(true)
  })

  test('登出后 state.user 应为 null，购物车应清空', () => {
    store.commit('SET_USER', { username: 'admin', role: 'admin' })
    store.commit('ADD_TO_CART', { id: 1, name: '珍珠奶茶', price: 12, size: '中杯', sugar: '七分糖', ice: '正常冰' })
    store.dispatch('logout')
    expect(store.state.user).toBeNull()
    expect(store.state.cart).toHaveLength(0)
    expect(store.getters.isLoggedIn).toBe(false)
  })

  test('普通用户 isAdmin 应为 false', () => {
    store.commit('SET_USER', { username: 'user', role: 'user' })
    expect(store.getters.isAdmin).toBe(false)
  })
})

describe('Store - 购物车模块', () => {
  const drink1 = { id: 1, name: '珍珠奶茶', price: 12, size: '中杯', sugar: '七分糖', ice: '正常冰', quantity: 1 }
  const drink2 = { id: 2, name: '生椰拿铁', price: 16, size: '大杯', sugar: '半糖', ice: '少冰', quantity: 2 }

  test('添加商品到购物车', () => {
    store.commit('ADD_TO_CART', drink1)
    expect(store.state.cart).toHaveLength(1)
    expect(store.state.cart[0].name).toBe('珍珠奶茶')
    expect(store.getters.cartCount).toBe(1)
  })

  test('相同规格商品应合并数量', () => {
    store.commit('ADD_TO_CART', drink1)
    store.commit('ADD_TO_CART', { ...drink1, quantity: 2 })
    expect(store.state.cart).toHaveLength(1)
    expect(store.state.cart[0].quantity).toBe(3)
    expect(store.getters.cartCount).toBe(3)
  })

  test('不同规格商品应分开存储', () => {
    store.commit('ADD_TO_CART', drink1)
    store.commit('ADD_TO_CART', drink2)
    expect(store.state.cart).toHaveLength(2)
  })

  test('cartTotal 应正确计算总价', () => {
    store.commit('ADD_TO_CART', drink1)
    store.commit('ADD_TO_CART', drink2)
    expect(store.getters.cartTotal).toBe('44.00')
  })

  test('更新购物车商品数量', () => {
    store.commit('ADD_TO_CART', drink1)
    store.commit('UPDATE_CART_ITEM', { index: 0, quantity: 5 })
    expect(store.state.cart[0].quantity).toBe(5)
  })

  test('删除购物车商品', () => {
    store.commit('ADD_TO_CART', drink1)
    store.commit('ADD_TO_CART', drink2)
    store.commit('REMOVE_CART_ITEM', 0)
    expect(store.state.cart).toHaveLength(1)
    expect(store.state.cart[0].name).toBe('生椰拿铁')
  })

  test('清空购物车', () => {
    store.commit('ADD_TO_CART', drink1)
    store.commit('ADD_TO_CART', drink2)
    store.commit('CLEAR_CART')
    expect(store.state.cart).toHaveLength(0)
    expect(store.getters.cartCount).toBe(0)
  })
})

describe('Store - 饮品管理模块', () => {
  test('新增饮品应添加到列表头部', () => {
    const initialLen = store.state.drinks.length
    store.commit('ADD_DRINK', { id: 100, name: '测试饮品', category: 1, price: 10, status: 1 })
    expect(store.state.drinks).toHaveLength(initialLen + 1)
    expect(store.state.drinks[0].name).toBe('测试饮品')
  })

  test('更新饮品信息', () => {
    const drink = store.state.drinks[0]
    store.commit('UPDATE_DRINK', { ...drink, name: '改名饮品', price: 99 })
    expect(store.state.drinks[0].name).toBe('改名饮品')
    expect(store.state.drinks[0].price).toBe(99)
  })

  test('删除单个饮品', () => {
    const initialLen = store.state.drinks.length
    const targetId = store.state.drinks[0].id
    store.commit('DELETE_DRINK', targetId)
    expect(store.state.drinks).toHaveLength(initialLen - 1)
  })

  test('批量删除饮品', () => {
    const ids = store.state.drinks.slice(0, 3).map(d => d.id)
    const initialLen = store.state.drinks.length
    store.commit('BATCH_DELETE_DRINKS', ids)
    expect(store.state.drinks).toHaveLength(initialLen - 3)
  })

  test('activeDrinks 只返回上架饮品', () => {
    const drink = store.state.drinks[0]
    store.commit('UPDATE_DRINK', { ...drink, status: 0 })
    const active = store.getters.activeDrinks
    expect(active.every(d => d.status === 1)).toBe(true)
  })
})

describe('Store - 优惠券模块', () => {
  test('领取优惠券后 claimed 应为 true', () => {
    const coupon = store.state.coupons.find(c => !c.claimed)
    store.commit('CLAIM_COUPON', coupon.id)
    expect(store.state.coupons.find(c => c.id === coupon.id).claimed).toBe(true)
  })

  test('claimedCoupons 只返回已领取且未过期的优惠券', () => {
    expect(store.getters.claimedCoupons.every(c => c.claimed && !isCouponExpired(c))).toBe(true)
  })

  test('isCouponExpired 应正确判断过期状态', () => {
    const expiredCoupon = { id: 999, name: '过期券', expiry: '2020-01-01', claimed: false }
    const validCoupon = { id: 998, name: '有效券', expiry: '2099-12-31', claimed: false }
    expect(store.getters.isCouponExpired(expiredCoupon)).toBe(true)
    expect(store.getters.isCouponExpired(validCoupon)).toBe(false)
  })

  test('validCoupons 只返回未过期的优惠券', () => {
    const expiredCoupon = { id: 999, name: '过期券', expiry: '2020-01-01', claimed: false }
    store.state.coupons.push(expiredCoupon)
    expect(store.getters.validCoupons.every(c => !isCouponExpired(c))).toBe(true)
    expect(store.getters.validCoupons.find(c => c.id === 999)).toBeUndefined()
  })

  test('过期的已领取优惠券不应出现在 claimedCoupons 中', () => {
    const expiredCoupon = { id: 999, name: '过期券', expiry: '2020-01-01', claimed: true }
    store.state.coupons.push(expiredCoupon)
    expect(store.getters.claimedCoupons.find(c => c.id === 999)).toBeUndefined()
  })
})

describe('Store - 订单模块', () => {
  test('提交订单后应创建订单并清空购物车', async () => {
    jest.useFakeTimers()
    store.commit('ADD_TO_CART', { id: 1, name: '珍珠奶茶', price: 12, size: '中杯', sugar: '七分糖', ice: '正常冰', quantity: 1 })
    const orderId = await store.dispatch('submitOrder', {
      items: store.state.cart,
      total: '12.00',
      couponId: 0
    })
    expect(orderId).toMatch(/^ORD/)
    expect(store.state.orders).toHaveLength(1)
    expect(store.state.orders[0].status).toBe('pending')
    expect(store.state.cart).toHaveLength(0)

    // 验证订单状态自动推进
    jest.advanceTimersByTime(5000)
    expect(store.state.orders[0].status).toBe('delivering')
    jest.advanceTimersByTime(5000)
    expect(store.state.orders[0].status).toBe('completed')
    jest.useRealTimers()
  })
})
