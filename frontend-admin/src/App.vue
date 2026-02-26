<template>
  <div id="app">
    <!-- 全局页面加载进度条 -->
    <transition name="fade">
      <div v-if="loading" class="global-loading-bar">
        <div class="loading-progress"></div>
      </div>
    </transition>
    <!-- 路由切换过渡动画 -->
    <transition name="page-fade" mode="out-in">
      <router-view :key="$route.path" />
    </transition>
  </div>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      loading: false
    }
  },
  created() {
    // 路由切换时显示加载进度条
    this.$router.beforeEach((to, from, next) => {
      this.loading = true
      next()
    })
    this.$router.afterEach(() => {
      setTimeout(() => {
        this.loading = false
      }, 300)
    })
  }
}
</script>

<style lang="scss">
/* 页面切换过渡 */
.page-fade-enter-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.page-fade-leave-active {
  transition: opacity 0.15s ease;
}
.page-fade-enter {
  opacity: 0;
  transform: translateY(8px);
}
.page-fade-leave-to {
  opacity: 0;
}

/* 全局加载进度条 */
.global-loading-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  z-index: 9999;
  background: transparent;
}
.loading-progress {
  height: 100%;
  background: linear-gradient(90deg, #e74c3c, #f39c12, #e74c3c);
  background-size: 200% 100%;
  animation: loading-slide 1.2s ease-in-out infinite;
  border-radius: 0 2px 2px 0;
}
@keyframes loading-slide {
  0% { width: 0%; background-position: 0% 0%; }
  50% { width: 70%; background-position: 100% 0%; }
  100% { width: 100%; background-position: 0% 0%; }
}
</style>
