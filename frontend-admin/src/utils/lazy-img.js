/**
 * 图片懒加载指令 v-lazy-img
 *
 * 基于 IntersectionObserver 实现，当图片进入视口时才加载真实图片。
 * 支持占位图、加载失败回退、自定义 rootMargin 提前加载。
 *
 * 使用方式：
 *   <img v-lazy-img="imageUrl" />
 *   <img v-lazy-img="{ src: imageUrl, placeholder: placeholderUrl, error: errorUrl }" />
 *
 * 配置项（对象形式）：
 *   - src: 真实图片 URL（必填）
 *   - placeholder: 加载中的占位图 URL（可选，默认使用内置 SVG）
 *   - error: 加载失败的回退图 URL（可选，默认使用内置 SVG）
 *
 * 全局配置（注册时传入）：
 *   Vue.use(LazyImgPlugin, { rootMargin: '200px', threshold: 0.01 })
 */

/** 内置占位图 - 加载中 */
const DEFAULT_PLACEHOLDER = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect width="200" height="200" fill="%23faf7f4"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23bdc3c7" font-size="14"%3E加载中...%3C/text%3E%3C/svg%3E'

/** 内置错误图 - 加载失败 */
const DEFAULT_ERROR_IMG = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect width="200" height="200" fill="%23faf7f4"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23e74c3c" font-size="14"%3E加载失败%3C/text%3E%3C/svg%3E'

/**
 * 解析指令绑定值，统一为对象格式
 * @param {string|Object} binding - 指令绑定值
 * @returns {{ src: string, placeholder: string, error: string }}
 */
function parseBinding(binding) {
  if (typeof binding === 'string') {
    return { src: binding, placeholder: DEFAULT_PLACEHOLDER, error: DEFAULT_ERROR_IMG }
  }
  return {
    src: binding.src || '',
    placeholder: binding.placeholder || DEFAULT_PLACEHOLDER,
    error: binding.error || DEFAULT_ERROR_IMG
  }
}

/**
 * 创建全局共享的 IntersectionObserver 实例
 * 所有懒加载图片共用一个 observer，减少内存开销
 */
let observer = null
/** 存储 el → 回调 的映射，供 observer 回调时查找 */
const observerCallbackMap = new WeakMap()

function getObserver(options = {}) {
  if (observer) return observer

  observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target
        const callback = observerCallbackMap.get(el)
        if (callback) {
          callback()
          observer.unobserve(el)
          observerCallbackMap.delete(el)
        }
      }
    })
  }, {
    rootMargin: options.rootMargin || '200px',
    threshold: options.threshold || 0.01
  })

  return observer
}

/**
 * 加载图片并设置到 el.src
 * @param {HTMLImageElement} el - img 元素
 * @param {string} src - 真实图片 URL
 * @param {string} errorImg - 加载失败回退图
 */
function loadImage(el, src, errorImg) {
  if (!src) {
    el.src = errorImg
    return
  }

  // 通过临时 Image 对象预加载，避免闪烁
  const img = new Image()
  img.onload = () => {
    el.src = src
    el.classList.add('lazy-loaded')
    el.classList.remove('lazy-loading')
  }
  img.onerror = () => {
    el.src = errorImg
    el.classList.add('lazy-error')
    el.classList.remove('lazy-loading')
  }
  img.src = src
}

/**
 * Vue 自定义指令定义
 */
const LazyImgDirective = {
  /**
   * 指令首次绑定到元素时调用
   * 设置占位图，注册 IntersectionObserver 监听
   */
  bind(el, binding) {
    const { src, placeholder, error } = parseBinding(binding.value)

    // 设置占位图
    el.src = placeholder
    el.classList.add('lazy-loading')

    // 注册 observer 回调
    const obs = getObserver()
    observerCallbackMap.set(el, () => loadImage(el, src, error))
    obs.observe(el)
  },

  /**
   * 指令绑定值更新时调用（如 v-for 列表更新）
   * 如果 src 变化，重新触发懒加载
   */
  update(el, binding) {
    const oldConfig = parseBinding(binding.oldValue)
    const newConfig = parseBinding(binding.value)

    if (oldConfig.src !== newConfig.src) {
      // src 变化，重新设置
      el.classList.remove('lazy-loaded', 'lazy-error')
      el.classList.add('lazy-loading')
      el.src = newConfig.placeholder

      const obs = getObserver()
      // 先取消旧的观察
      obs.unobserve(el)
      observerCallbackMap.delete(el)

      // 重新注册
      observerCallbackMap.set(el, () => loadImage(el, newConfig.src, newConfig.error))
      obs.observe(el)
    }
  },

  /**
   * 指令与元素解绑时调用
   * 清理 observer 监听，防止内存泄漏
   */
  unbind(el) {
    if (observer) {
      observer.unobserve(el)
    }
    observerCallbackMap.delete(el)
  }
}

/**
 * Vue 插件形式导出，支持全局配置
 *
 * @example
 * import LazyImgPlugin from '@/utils/lazy-img'
 * Vue.use(LazyImgPlugin, { rootMargin: '300px' })
 */
const LazyImgPlugin = {
  install(Vue, options = {}) {
    // 用配置初始化 observer
    getObserver(options)
    Vue.directive('lazy-img', LazyImgDirective)
  }
}

export default LazyImgPlugin
export { LazyImgDirective }
