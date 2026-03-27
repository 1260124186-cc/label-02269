import Vue from 'vue'
import Vuex from 'vuex'
import { drinks as defaultDrinks, coupons as defaultCoupons } from '@/mock/data'

Vue.use(Vuex)

// ============================================================
// localStorage 持久化 - 防抖写入
// ============================================================

/** 防抖定时器映射表 */
const persistTimers = {}

/**
 * 防抖写入 localStorage
 * 高频 mutation（如购物车数量变更）不会每次都触发 IO，
 * 而是合并为一次写入，减少序列化和磁盘写入开销。
 *
 * @param {string} key - localStorage 键名
 * @param {*} value - 要持久化的值
 * @param {number} [delay=300] - 防抖延迟（毫秒），0 表示立即写入
 */
function persistDebounced(key, value, delay = 300) {
  if (delay === 0) {
    localStorage.setItem(key, JSON.stringify(value))
    return
  }
  if (persistTimers[key]) clearTimeout(persistTimers[key])
  persistTimers[key] = setTimeout(() => {
    localStorage.setItem(key, JSON.stringify(value))
    delete persistTimers[key]
  }, delay)
}

// ============================================================
// 数据初始化（优先从 localStorage 读取）
// ============================================================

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

/** 初始化饮品数据（优先从 localStorage 读取） */
function initDrinks() {
  const saved = localStorage.getItem('drink_drinks')
  return saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(defaultDrinks))
}

/** 初始化优惠券数据（优先从 localStorage 读取领取状态） */
function initCoupons() {
  const saved = localStorage.getItem('drink_coupons')
  return saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(defaultCoupons))
}

/** 初始化订单数据 */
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
    orders: initOrders(),
    /** 已注册用户列表（不含 Mock 预置用户） */
    registeredUsers: JSON.parse(localStorage.getItem('drink_registered_users') || '[]')
  },
  getters: {
    /** 购物车商品总件数（累加每项的 quantity） */
    cartCount(state) {
      return state.cart.reduce((sum, item) => sum + item.quantity, 0)
    },
    /** 购物车商品总价，保留两位小数 */
    cartTotal(state) {
      return state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
    },
    /** 是否已登录（user 不为 null 即视为已登录） */
    isLoggedIn(state) {
      return !!state.user
    },
    /** 是否为管理员角色 */
    isAdmin(state) {
      return state.user?.role === 'admin'
    },
    /** 上架中的饮品（status === 1），供菜单页展示 */
    activeDrinks(state) {
      return state.drinks.filter(d => d.status === 1)
    },
    /** 已领取且未过期的优惠券列表，供购物车结算时选择 */
    claimedCoupons(state) {
      return state.coupons.filter(c => c.claimed && !isCouponExpired(c))
    },
    /** 未过期的优惠券列表 */
    validCoupons(state) {
      return state.coupons.filter(c => !isCouponExpired(c))
    },
    /** 是否已过期的优惠券 */
    isCouponExpired: () => (coupon) => {
      return isCouponExpired(coupon)
    }
  },
  mutations: {
    /**
     * 设置当前登录用户信息
     * 同时将用户信息和 token 持久化到 localStorage
     * @param {Object|null} user - 用户对象，null 表示登出
     */
    SET_USER(state, user) {
      state.user = user
      // 用户信息立即写入（登录/登出是低频操作）
      persistDebounced('drink_user', user, 0)
      if (user) {
        localStorage.setItem('drink_token', 'mock-token-' + Date.now())
      } else {
        localStorage.removeItem('drink_token')
      }
    },
    /**
     * 添加商品到购物车
     * 如果已存在相同 id + 规格（杯型/甜度/温度）的商品，则合并数量
     * 否则作为新条目添加
     * @param {Object} drink - 饮品对象，包含 id/name/price/size/sugar/ice/quantity
     */
    ADD_TO_CART(state, drink) {
      const existing = state.cart.find(item =>
        item.id === drink.id && item.size === drink.size && item.sugar === drink.sugar && item.ice === drink.ice
      )
      if (existing) {
        existing.quantity += drink.quantity || 1
      } else {
        state.cart.push({ ...drink, quantity: drink.quantity || 1 })
      }
      // 购物车高频操作，防抖 300ms 写入
      persistDebounced('drink_cart', state.cart)
    },
    /**
     * 更新购物车中指定位置商品的数量
     * @param {number} index - 购物车数组索引
     * @param {number} quantity - 新数量
     */
    UPDATE_CART_ITEM(state, { index, quantity }) {
      if (state.cart[index]) {
        state.cart[index].quantity = quantity
        // 数量变更是最高频操作，防抖写入
        persistDebounced('drink_cart', state.cart)
      }
    },
    /** 从购物车中移除指定位置的商品，并同步到 localStorage */
    REMOVE_CART_ITEM(state, index) {
      state.cart.splice(index, 1)
      persistDebounced('drink_cart', state.cart)
    },
    /** 清空购物车所有商品，并同步到 localStorage */
    CLEAR_CART(state) {
      state.cart = []
      // 清空操作立即写入，确保数据一致性
      persistDebounced('drink_cart', state.cart, 0)
    },
    // 饮品管理 —— 以下 mutation 操作饮品列表并同步到 localStorage
    /** 覆盖整个饮品列表 */
    SET_DRINKS(state, drinks) {
      state.drinks = drinks
      persistDebounced('drink_drinks', state.drinks, 0)
    },
    /** 新增饮品，插入到列表头部（最新的排最前） */
    ADD_DRINK(state, drink) {
      state.drinks.unshift(drink)
      persistDebounced('drink_drinks', state.drinks, 0)
    },
    /** 更新饮品信息，通过 Vue.set 确保响应式更新 */
    UPDATE_DRINK(state, drink) {
      const idx = state.drinks.findIndex(d => d.id === drink.id)
      if (idx !== -1) {
        Vue.set(state.drinks, idx, drink)
        persistDebounced('drink_drinks', state.drinks, 0)
      }
    },
    /** 删除单个饮品，通过 ID 过滤 */
    DELETE_DRINK(state, id) {
      state.drinks = state.drinks.filter(d => d.id !== id)
      persistDebounced('drink_drinks', state.drinks, 0)
    },
    /** 批量删除饮品，传入 ID 数组进行过滤 */
    BATCH_DELETE_DRINKS(state, ids) {
      state.drinks = state.drinks.filter(d => !ids.includes(d.id))
      persistDebounced('drink_drinks', state.drinks, 0)
    },
    /**
     * 注册新用户 - 将用户信息添加到已注册用户列表
     * @param {Object} user - 用户对象（含密码，用于后续登录验证）
     */
    REGISTER_USER(state, user) {
      state.registeredUsers.push(user)
      persistDebounced('drink_registered_users', state.registeredUsers, 0)
    },
    // 优惠券 —— 领取后标记 claimed 为 true
    CLAIM_COUPON(state, couponId) {
      const coupon = state.coupons.find(c => c.id === couponId)
      if (coupon) {
        coupon.claimed = true
        persistDebounced('drink_coupons', state.coupons, 0)
      }
    },
    // 订单 —— 新增订单到列表头部
    ADD_ORDER(state, order) {
      state.orders.unshift(order)
      persistDebounced('drink_orders', state.orders, 0)
    },
    /**
     * 更新订单状态
     * @param {string} orderId - 订单 ID
     * @param {string} status - 新状态（pending / delivering / completed）
     */
    UPDATE_ORDER_STATUS(state, { orderId, status }) {
      const order = state.orders.find(o => o.id === orderId)
      if (order) {
        order.status = status
        // 订单状态自动推进是连续操作，防抖写入
        persistDebounced('drink_orders', state.orders)
      }
    }
  },
  actions: {
    /** 用户登录 - 将用户信息存入 state 和 localStorage */
    login({ commit }, user) {
      commit('SET_USER', user)
    },
    /**
     * 用户登出 - 清除用户信息、购物车和 token
     * 同时清理 localStorage 中的持久化数据
     */
    logout({ commit }) {
      commit('SET_USER', null)
      commit('CLEAR_CART')
      localStorage.removeItem('drink_token')
      localStorage.removeItem('drink_user')
      localStorage.removeItem('drink_cart')
    },
    /**
     * 用户注册 - 将新用户写入已注册用户列表并自动登录
     * @param {Object} userInfo - 注册信息 { username, password, nickname, phone }
     * @returns {Object} 注册成功的用户对象（不含密码）
     */
    register({ commit, state }, userInfo) {
      const newUser = {
        username: userInfo.username,
        password: userInfo.password,
        nickname: userInfo.nickname,
        phone: userInfo.phone || '',
        role: 'user',
        registerTime: new Date().toLocaleString('zh-CN', { hour12: false })
      }

      // 写入已注册用户列表
      commit('REGISTER_USER', newUser)

      // 自动登录（不含密码）
      const loginInfo = {
        username: newUser.username,
        nickname: newUser.nickname,
        role: newUser.role,
        phone: newUser.phone,
        registerTime: newUser.registerTime
      }
      commit('SET_USER', loginInfo)

      return loginInfo
    },
    /** 添加商品到购物车（委托给 ADD_TO_CART mutation） */
    addToCart({ commit }, drink) {
      commit('ADD_TO_CART', drink)
    },
    /**
     * 提交订单：创建订单记录 → 清空购物车 → 自动推进订单状态
     * 状态流转：pending(下单) → delivering(配送中, 5秒后) → completed(已完成, 10秒后)
     * @param {Array} items - 购物车商品列表
     * @param {string} total - 应付总金额
     * @param {number} couponId - 使用的优惠券 ID，0 表示不使用
     * @returns {string} orderId - 生成的订单号
     */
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
