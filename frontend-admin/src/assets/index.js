/**
 * 图片资源统一管理模块
 *
 * 集中管理所有饮品图片资源，方便后续切换到 CDN 或其他静态资源服务。
 * 切换方式：
 *   - 本地开发：使用 webpack require 加载本地图片（当前模式）
 *   - CDN 模式：将 getImage 函数改为返回 CDN URL 即可全局切换
 *
 * 使用示例：
 *   import { getImage, PLACEHOLDER_IMG } from '@/assets'
 *   const img = getImage('zhenzhu')  // 获取珍珠奶茶图片
 */

// 占位图 - 当饮品没有图片时使用的 SVG 占位符
export const PLACEHOLDER_IMG = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200" fill="%23e74c3c"%3E%3Crect width="200" height="200" fill="%23faf7f4"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-size="60"%3E🧋%3C/text%3E%3C/svg%3E'

/**
 * 图片资源注册表
 * key: 图片标识名（与文件名一致，不含扩展名）
 * value: webpack 处理后的图片路径
 *
 * 如需切换到 CDN，只需将 require 改为 CDN URL：
 *   zhenzhu: 'https://cdn.example.com/drinks/zhenzhu.webp'
 */
const imageRegistry = {
  zhenzhu: require('@/img/zhenzhu.webp'),
  yuni: require('@/img/yuni.webp'),
  heitang: require('@/img/heitang.webp'),
  yangzhiganlu: require('@/img/yangzhiganlu.webp'),
  baixiangguo: require('@/img/baixiangguo.webp'),
  meimeimei: require('@/img/meimeimei.webp'),
  shengye: require('@/img/shengye.webp'),
  meishi: require('@/img/meishi.webp'),
  jiaotang: require('@/img/jiaotang.webp'),
  mangguo: require('@/img/mangguo.webp'),
  aoliao: require('@/img/aoliao.webp'),
  chengzhi: require('@/img/chengzhi.webp'),
  xigua: require('@/img/xigua.webp'),
  riluo: require('@/img/riluo.webp'),
  guihua: require('@/img/guihua.webp')
}

/**
 * 饮品 ID 与图片标识名的映射关系
 * 新增饮品时在此添加映射即可
 */
const drinkImageMap = {
  1: 'zhenzhu',
  2: 'yuni',
  3: 'heitang',
  4: 'yangzhiganlu',
  5: 'baixiangguo',
  6: 'meimeimei',
  7: 'shengye',
  8: 'meishi',
  9: 'jiaotang',
  10: 'mangguo',
  11: 'aoliao',
  12: 'chengzhi',
  13: 'xigua',
  14: 'riluo',
  15: 'guihua'
}

/**
 * 根据图片标识名获取图片路径
 * @param {string} name - 图片标识名（如 'zhenzhu'）
 * @returns {string} 图片路径，未找到时返回占位图
 */
export function getImage(name) {
  return imageRegistry[name] || PLACEHOLDER_IMG
}

/**
 * 根据饮品 ID 获取对应图片路径
 * @param {number} drinkId - 饮品 ID
 * @returns {string} 图片路径，未找到时返回占位图
 */
export function getDrinkImage(drinkId) {
  const name = drinkImageMap[drinkId]
  return name ? getImage(name) : PLACEHOLDER_IMG
}

/**
 * 获取所有已注册的图片（用于预加载等场景）
 * @returns {Object} 图片注册表的副本
 */
export function getAllImages() {
  return { ...imageRegistry }
}

// ============================================================
// 图片预加载
// ============================================================

/** 已预加载的图片 URL 集合，避免重复加载 */
const preloadedSet = new Set()

/**
 * 预加载单张图片
 * 通过创建 Image 对象触发浏览器下载并缓存图片，
 * 后续使用时直接从浏览器缓存读取，无需再次请求。
 *
 * @param {string} src - 图片 URL
 * @returns {Promise<string>} 加载成功返回 URL，失败返回空字符串
 */
export function preloadImage(src) {
  if (!src || preloadedSet.has(src)) return Promise.resolve(src)

  return new Promise(resolve => {
    const img = new Image()
    img.onload = () => {
      preloadedSet.add(src)
      resolve(src)
    }
    img.onerror = () => resolve('')
    img.src = src
  })
}

/**
 * 批量预加载图片
 * 使用 Promise.allSettled 确保单张失败不影响其他图片
 *
 * @param {string[]} srcList - 图片 URL 数组
 * @returns {Promise<string[]>} 成功加载的 URL 列表
 */
export function preloadImages(srcList) {
  const tasks = srcList
    .filter(src => src && !preloadedSet.has(src))
    .map(src => preloadImage(src))

  return Promise.allSettled(tasks).then(results =>
    results
      .filter(r => r.status === 'fulfilled' && r.value)
      .map(r => r.value)
  )
}

/**
 * 预加载所有已注册的饮品图片
 * 适合在首页加载完成后、空闲时段调用，
 * 使用 requestIdleCallback 避免阻塞主线程。
 *
 * @returns {Promise<string[]>} 成功加载的 URL 列表
 */
export function preloadAllDrinkImages() {
  const allSrcs = Object.values(imageRegistry)

  // 优先使用 requestIdleCallback，浏览器空闲时加载
  if (typeof requestIdleCallback === 'function') {
    return new Promise(resolve => {
      requestIdleCallback(() => {
        preloadImages(allSrcs).then(resolve)
      }, { timeout: 3000 }) // 最多等 3 秒
    })
  }

  // 降级：延迟 1 秒后加载，避免与首屏渲染竞争
  return new Promise(resolve => {
    setTimeout(() => {
      preloadImages(allSrcs).then(resolve)
    }, 1000)
  })
}
