import Vue from 'vue'
import Vuex from 'vuex'
import { drinks as defaultDrinks, coupons as defaultCoupons } from '@/mock/data'

Vue.use(Vuex)

// 初始化饮品数据（优先从 localStorage 读取）
function initDrinks() {
  const saved = localStorage.getItem('drink_drinks')
  return saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(defaultDrinks))
}

// 初始化优惠券数据（优先从 localStorage 读取领取状态）
function initCoupons() {
  const saved = localStorage.getItem('drink_coupons')
  return saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(defaultCoupons))
}

// 初始化订单数据
function initOrders() {
  const saved = localStorage.getItem('drink_orders')
  return saved ? JSON.parse(saved) : []
}

export default new Vuex.Store({
  state: {
    user: JSON.parse(localStorage.getItem('drink_user') || 'null'),
    cart: JSON.parse(localStorage.getItem('drink_cart') || '[]'),
    drinks: initDrinks(),
    coupons: initCoupons(),
    orders: initOrders()
  },
  getters: {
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
    // 上架中的饮品（供菜单页使用）
    activeDrinks(state) {
      return state.drinks.filter(d => d.status === 1)
    },
    // 已领取的优惠券
    claimedCoupons(state) {
      return state.coupons.filter(c => c.claimed)
    }
  },
  mutations: {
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
    // 饮品管理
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
    // 优惠券
    CLAIM_COUPON(state, couponId) {
      const coupon = state.coupons.find(c => c.id === couponId)
      if (coupon) {
        coupon.claimed = true
        localStorage.setItem('drink_coupons', JSON.stringify(state.coupons))
      }
    },
    // 订单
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
  },
  actions: {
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
    // 提交订单并逐步推进状态
    submitOrder({ commit, state }, { items, total, couponId }) {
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

      // 状态逐步推进：pending -> delivering -> completed，每5秒一步
      setTimeout(() => {
        commit('UPDATE_ORDER_STATUS', { orderId, status: 'delivering' })
      }, 5000)
      setTimeout(() => {
        commit('UPDATE_ORDER_STATUS', { orderId, status: 'completed' })
      }, 10000)

      return orderId
    }
  }
})
