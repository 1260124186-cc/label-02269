import Vue from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
import '@/styles/global.scss'
import http from '@/utils/http'
import { getCsrfToken } from '@/utils/security'
import LazyImgPlugin from '@/utils/lazy-img'
import { preloadAllDrinkImages } from '@/assets'

Vue.use(ElementUI, { size: 'medium' })

// 注册图片懒加载指令 v-lazy-img
// rootMargin: 提前 200px 开始加载（用户滚动到图片前就开始下载）
Vue.use(LazyImgPlugin, { rootMargin: '200px', threshold: 0.01 })

Vue.config.productionTip = false

// 挂载 axios 实例到 Vue 原型，组件中可通过 this.$http 调用
Vue.prototype.$http = http

// 应用启动时初始化 CSRF Token
getCsrfToken()

new Vue({
  router,
  store,
  render: h => h(App),
  mounted() {
    // 首屏渲染完成后，利用浏览器空闲时间预加载所有饮品图片
    // 这样用户浏览菜单页时图片已在缓存中，无需等待
    preloadAllDrinkImages()
  }
}).$mount('#app')
