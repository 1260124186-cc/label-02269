/**
 * Coupons.vue 组件单元测试
 * 覆盖：优惠券统计数据、列表渲染、领取功能、已领取状态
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

import Coupons from '@/views/Coupons.vue'
import { coupons as defaultCoupons } from '@/mock/data'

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

function createWrapper(customCoupons = null) {
  const coupons = customCoupons || JSON.parse(JSON.stringify(defaultCoupons))

  const store = new Vuex.Store({
    state: { coupons },
    getters: {
      isCouponExpired: () => (coupon) => {
        return isCouponExpired(coupon)
      }
    },
    mutations: {
      CLAIM_COUPON(state, couponId) {
        const coupon = state.coupons.find(c => c.id === couponId)
        if (coupon) coupon.claimed = true
      }
    }
  })

  const $message = { success: jest.fn(), error: jest.fn() }

  const wrapper = shallowMount(Coupons, {
    store,
    localVue,
    mocks: { $message }
  })

  return { wrapper, store, $message }
}

describe('Coupons.vue - 统计数据', () => {
  test('应正确计算可领取数量（排除过期优惠券）', () => {
    const { wrapper } = createWrapper()
    const unclaimed = defaultCoupons.filter(c => !c.claimed && !isCouponExpired(c)).length
    expect(wrapper.vm.availableCount).toBe(unclaimed)
    wrapper.destroy()
  })

  test('应正确计算已领取数量（排除过期优惠券）', () => {
    const { wrapper } = createWrapper()
    const claimed = defaultCoupons.filter(c => c.claimed && !isCouponExpired(c)).length
    expect(wrapper.vm.claimedCount).toBe(claimed)
    wrapper.destroy()
  })

  test('过期优惠券不应计入可领取和已领取数量', () => {
    const couponsWithExpired = [
      ...JSON.parse(JSON.stringify(defaultCoupons)),
      { id: 999, name: '过期券', expiry: '2020-01-01', claimed: false },
      { id: 998, name: '已领取过期券', expiry: '2020-01-01', claimed: true }
    ]
    const { wrapper } = createWrapper(couponsWithExpired)
    const availableCount = wrapper.vm.availableCount
    const claimedCount = wrapper.vm.claimedCount
    expect(availableCount + claimedCount).toBe(defaultCoupons.filter(c => !isCouponExpired(c)).length)
    wrapper.destroy()
  })
})

describe('Coupons.vue - 列表渲染', () => {
  test('应渲染所有优惠券卡片', () => {
    const { wrapper } = createWrapper()
    const cards = wrapper.findAll('.coupon-grid-item')
    expect(cards.length).toBe(defaultCoupons.length)
    wrapper.destroy()
  })

  test('已领取的优惠券应有 claimed 样式类', () => {
    const { wrapper } = createWrapper()
    const claimedCards = wrapper.findAll('.coupon-card-lg.claimed')
    const claimedCount = defaultCoupons.filter(c => c.claimed).length
    expect(claimedCards.length).toBe(claimedCount)
    wrapper.destroy()
  })

  test('过期的优惠券应有 expired 样式类', () => {
    const couponsWithExpired = [
      ...JSON.parse(JSON.stringify(defaultCoupons)),
      { id: 999, name: '过期券', expiry: '2020-01-01', claimed: false }
    ]
    const { wrapper } = createWrapper(couponsWithExpired)
    const expiredCards = wrapper.findAll('.coupon-card-lg.expired')
    const expiredCount = couponsWithExpired.filter(c => isCouponExpired(c)).length
    expect(expiredCards.length).toBe(expiredCount)
    wrapper.destroy()
  })
})

describe('Coupons.vue - 领取功能', () => {
  test('领取优惠券后 claimed 应变为 true', () => {
    const { wrapper, store, $message } = createWrapper()
    const coupon = store.state.coupons.find(c => !c.claimed && !isCouponExpired(c))
    wrapper.vm.claimCoupon(coupon)
    expect(store.state.coupons.find(c => c.id === coupon.id).claimed).toBe(true)
    wrapper.destroy()
  })

  test('领取后应显示成功提示', () => {
    const { wrapper, store, $message } = createWrapper()
    const coupon = store.state.coupons.find(c => !c.claimed && !isCouponExpired(c))
    wrapper.vm.claimCoupon(coupon)
    expect($message.success).toHaveBeenCalledWith(expect.stringContaining(coupon.name))
    wrapper.destroy()
  })

  test('领取后可领取数量应减少 1', () => {
    const { wrapper, store } = createWrapper()
    const beforeCount = wrapper.vm.availableCount
    const coupon = store.state.coupons.find(c => !c.claimed && !isCouponExpired(c))
    wrapper.vm.claimCoupon(coupon)
    expect(wrapper.vm.availableCount).toBe(beforeCount - 1)
    wrapper.destroy()
  })

  test('过期优惠券无法领取，应显示错误提示', () => {
    const couponsWithExpired = [
      ...JSON.parse(JSON.stringify(defaultCoupons)),
      { id: 999, name: '过期券', expiry: '2020-01-01', claimed: false }
    ]
    const { wrapper, store, $message } = createWrapper(couponsWithExpired)
    const expiredCoupon = store.state.coupons.find(c => c.id === 999)
    wrapper.vm.claimCoupon(expiredCoupon)
    expect(expiredCoupon.claimed).toBe(false)
    expect($message.error).toHaveBeenCalledWith('该优惠券已过期，无法领取')
    expect($message.success).not.toHaveBeenCalled()
    wrapper.destroy()
  })
})
