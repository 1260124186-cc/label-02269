/**
 * localStorage 缓存工具模块
 *
 * 在原生 localStorage 基础上增加：
 * 1. TTL 过期机制 - 数据自动过期，避免缓存永久占用
 * 2. 命名空间前缀 - 避免与其他应用的 key 冲突
 * 3. JSON 自动序列化/反序列化
 * 4. 容量溢出保护 - 写入失败时自动清理过期数据后重试
 * 5. 防抖写入 - 高频写入场景下合并为一次实际写入
 *
 * 使用示例：
 *   import cache from '@/utils/cache'
 *   cache.set('user', { name: 'admin' }, 3600)  // 缓存 1 小时
 *   cache.get('user')                            // 读取（过期返回 null）
 *   cache.remove('user')                         // 删除
 */

/** 缓存 key 前缀，避免与其他应用冲突 */
const PREFIX = 'drink_'

/** 防抖定时器映射表 */
const debounceTimers = {}

/**
 * 生成带前缀的完整 key
 * @param {string} key - 原始 key
 * @returns {string} 带前缀的 key
 */
function prefixKey(key) {
  return key.startsWith(PREFIX) ? key : PREFIX + key
}

/**
 * 设置缓存数据
 *
 * @param {string} key - 缓存键名
 * @param {*} value - 缓存值（会自动 JSON 序列化）
 * @param {number} [ttl=0] - 过期时间（秒），0 表示永不过期
 * @returns {boolean} 是否写入成功
 */
export function set(key, value, ttl = 0) {
  const fullKey = prefixKey(key)
  const item = {
    value,
    timestamp: Date.now(),
    ttl: ttl * 1000 // 转为毫秒
  }

  try {
    localStorage.setItem(fullKey, JSON.stringify(item))
    return true
  } catch (e) {
    // 可能是 QuotaExceededError，尝试清理过期数据后重试
    if (e.name === 'QuotaExceededError' || e.code === 22) {
      console.warn('[Cache] 存储空间不足，正在清理过期数据...')
      clearExpired()
      try {
        localStorage.setItem(fullKey, JSON.stringify(item))
        return true
      } catch {
        console.error('[Cache] 清理后仍无法写入，key:', key)
        return false
      }
    }
    console.error('[Cache] 写入失败:', e)
    return false
  }
}

/**
 * 读取缓存数据
 *
 * @param {string} key - 缓存键名
 * @param {*} [defaultValue=null] - 缓存不存在或已过期时的默认值
 * @returns {*} 缓存值或默认值
 */
export function get(key, defaultValue = null) {
  const fullKey = prefixKey(key)

  try {
    const raw = localStorage.getItem(fullKey)
    if (!raw) return defaultValue

    const item = JSON.parse(raw)

    // 兼容旧格式（没有 timestamp 字段的直接返回）
    if (!item.timestamp) return item

    // 检查是否过期
    if (item.ttl > 0 && Date.now() - item.timestamp > item.ttl) {
      localStorage.removeItem(fullKey)
      return defaultValue
    }

    return item.value
  } catch {
    return defaultValue
  }
}

/**
 * 删除指定缓存
 * @param {string} key - 缓存键名
 */
export function remove(key) {
  localStorage.removeItem(prefixKey(key))
}

/**
 * 检查缓存是否存在且未过期
 * @param {string} key - 缓存键名
 * @returns {boolean}
 */
export function has(key) {
  return get(key) !== null
}

/**
 * 清理所有已过期的缓存数据
 * 遍历所有带前缀的 key，删除已过期的条目
 * @returns {number} 清理的条目数
 */
export function clearExpired() {
  let count = 0
  const keys = Object.keys(localStorage)

  keys.forEach(fullKey => {
    if (!fullKey.startsWith(PREFIX)) return

    try {
      const raw = localStorage.getItem(fullKey)
      if (!raw) return

      const item = JSON.parse(raw)
      if (item.timestamp && item.ttl > 0 && Date.now() - item.timestamp > item.ttl) {
        localStorage.removeItem(fullKey)
        count++
      }
    } catch {
      // 解析失败的数据也清理掉
      localStorage.removeItem(fullKey)
      count++
    }
  })

  if (count > 0) {
    console.info(`[Cache] 已清理 ${count} 条过期数据`)
  }
  return count
}

/**
 * 清除所有本应用的缓存数据（带前缀的）
 * @returns {number} 清理的条目数
 */
export function clearAll() {
  let count = 0
  const keys = Object.keys(localStorage)

  keys.forEach(fullKey => {
    if (fullKey.startsWith(PREFIX)) {
      localStorage.removeItem(fullKey)
      count++
    }
  })

  return count
}

/**
 * 防抖写入 - 高频写入场景下合并为一次实际写入
 * 适用于购物车数量变更、表单实时保存等场景
 *
 * @param {string} key - 缓存键名
 * @param {*} value - 缓存值
 * @param {number} [ttl=0] - 过期时间（秒）
 * @param {number} [delay=300] - 防抖延迟（毫秒）
 */
export function debouncedSet(key, value, ttl = 0, delay = 300) {
  const fullKey = prefixKey(key)

  if (debounceTimers[fullKey]) {
    clearTimeout(debounceTimers[fullKey])
  }

  debounceTimers[fullKey] = setTimeout(() => {
    set(key, value, ttl)
    delete debounceTimers[fullKey]
  }, delay)
}

/**
 * 获取当前缓存使用情况
 * @returns {{ count: number, sizeKB: string }} 条目数和占用大小
 */
export function getStats() {
  let totalSize = 0
  let count = 0

  Object.keys(localStorage).forEach(key => {
    if (key.startsWith(PREFIX)) {
      totalSize += (localStorage.getItem(key) || '').length * 2 // UTF-16 每字符 2 字节
      count++
    }
  })

  return {
    count,
    sizeKB: (totalSize / 1024).toFixed(2)
  }
}

export default { set, get, remove, has, clearExpired, clearAll, debouncedSet, getStats }
