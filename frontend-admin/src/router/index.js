import Vue from 'vue'
import VueRouter from 'vue-router'

Vue.use(VueRouter)

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录', hideLayout: true }
  },
  {
    path: '/',
    component: () => import('@/layout/MainLayout.vue'),
    redirect: '/home',
    children: [
      {
        path: 'home',
        name: 'Home',
        component: () => import('@/views/Home.vue'),
        meta: { title: '首页' }
      },
      {
        path: 'menu',
        name: 'Menu',
        component: () => import('@/views/Menu.vue'),
        meta: { title: '饮品菜单' }
      },
      {
        path: 'manage',
        name: 'Manage',
        component: () => import('@/views/Manage.vue'),
        meta: { title: '饮品管理', requireAdmin: true }
      },
      {
        path: 'statistics',
        name: 'Statistics',
        component: () => import('@/views/Statistics.vue'),
        meta: { title: '数据统计', requireAdmin: true }
      },
      {
        path: 'cart',
        name: 'Cart',
        component: () => import('@/views/Cart.vue'),
        meta: { title: '购物车' }
      },
      {
        path: 'orders',
        name: 'Orders',
        component: () => import('@/views/Orders.vue'),
        meta: { title: '我的订单' }
      },
      {
        path: 'coupons',
        name: 'Coupons',
        component: () => import('@/views/Coupons.vue'),
        meta: { title: '优惠券中心' }
      }
    ]
  }
]

const router = new VueRouter({
  mode: 'hash',
  routes
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('drink_token')
  if (to.path !== '/login' && !token) {
    next('/login')
  } else if (to.meta.requireAdmin) {
    const user = JSON.parse(localStorage.getItem('drink_user') || 'null')
    if (user?.role !== 'admin') {
      next('/home')
    } else {
      document.title = to.meta.title ? `${to.meta.title} - 冰乐茶饮` : '冰乐茶饮'
      next()
    }
  } else {
    document.title = to.meta.title ? `${to.meta.title} - 冰乐茶饮` : '冰乐茶饮'
    next()
  }
})

export default router
