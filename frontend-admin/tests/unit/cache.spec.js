/**
 * Cache 缓存工具模块单元测试
 * 覆盖：set/get/remove/has/clearExpired/clearAll/debouncedSet/getStats
 */

// mock localStorage
const localStorageMock = (() => {
  let store = {}
  return {
    getItem: jest.fn(key => store[key] || null),
    setItem: jest.fn((key, value) => { store[key] = value }),
    removeItem: jest.fn(key => { delete store[key] }),
    clear: jest.fn(() => { store = {} }),
    get length() { return Object.keys(store).length },
    key: jest.fn(i => Object.keys(store)[i] || null),
    // 暴露内部 store 供测试检查
    _getStore: () => store
  }
})()

// 需要让 Object.keys(localStorage) 正常工作
Object.defineProperty(window, 'localStorage', { value: localStorageMock })

// 重写 Object.keys 对 localStorage 的行为
const originalKeys = Object.keys
Object.keys = function (obj) {
  if (obj === localStorage) {
    return originalKeys.call(Object, localStorageMock._getStore())
  }
  return originalKeys.call(Object, obj)
}

const cache = require('@/utils/cache')

describe('Cache - set 和 get', () => {
  beforeEach(() => {
    localStorageMock.clear()
    jest.clearAllMocks()
  })

  test('set 应写入数据，get 应读取数据', () => {
    cache.set('testKey', { name: '测试' })
    const result = cache.get('testKey')
    expect(result).toEqual({ name: '测试' })
  })

  test('set 应返回 true 表示写入成功', () => {
    const result = cache.set('key1', 'value1')
    expect(result).toBe(true)
  })

  test('get 不存在的 key 应返回默认值 null', () => {
    expect(cache.get('nonexistent')).toBeNull()
  })

  test('get 不存在的 key 应返回自定义默认值', () => {
    expect(cache.get('nonexistent', '默认')).toBe('默认')
  })

  test('set 带 TTL 的数据应在过期后返回默认值', () => {
    // 设置 TTL 为 1 秒
    cache.set('expiring', 'data', 1)

    // 未过期时应能读取
    const before = cache.get('expiring')
    expect(before).toBe('data')

    // 模拟时间流逝（修改 Date.now）
    const originalNow = Date.now
    Date.now = () => originalNow() + 2000 // 2秒后

    const after = cache.get('expiring')
    expect(after).toBeNull()

    Date.now = originalNow
  })

  test('set TTL 为 0 表示永不过期', () => {
    cache.set('permanent', 'data', 0)

    const originalNow = Date.now
    Date.now = () => originalNow() + 999999999

    expect(cache.get('permanent')).toBe('data')

    Date.now = originalNow
  })

  test('set 应自动添加前缀', () => {
    cache.set('mykey', 'myvalue')
    expect(localStorageMock.setItem).toHaveBeenCalledWith(
      'drink_mykey',
      expect.any(String)
    )
  })

  test('已有前缀的 key 不应重复添加', () => {
    cache.set('drink_existing', 'value')
    expect(localStorageMock.setItem).toHaveBeenCalledWith(
      'drink_existing',
      expect.any(String)
    )
  })
})

describe('Cache - remove', () => {
  beforeEach(() => {
    localStorageMock.clear()
    jest.clearAllMocks()
  })

  test('remove 应删除指定缓存', () => {
    cache.set('toRemove', 'data')
    cache.remove('toRemove')
    expect(localStorageMock.removeItem).toHaveBeenCalledWith('drink_toRemove')
  })
})

describe('Cache - has', () => {
  beforeEach(() => {
    localStorageMock.clear()
    jest.clearAllMocks()
  })

  test('has 存在的 key 应返回 true', () => {
    cache.set('exists', 'data')
    expect(cache.has('exists')).toBe(true)
  })

  test('has 不存在的 key 应返回 false', () => {
    expect(cache.has('notExists')).toBe(false)
  })
})

describe('Cache - clearExpired', () => {
  beforeEach(() => {
    localStorageMock.clear()
    jest.clearAllMocks()
  })

  test('clearExpired 应清理过期数据', () => {
    // 写入一条带 TTL 的数据
    cache.set('willExpire', 'data', 1)

    // 模拟时间流逝
    const originalNow = Date.now
    Date.now = () => originalNow() + 2000

    const count = cache.clearExpired()
    expect(count).toBe(1)

    Date.now = originalNow
  })

  test('clearExpired 不应清理未过期数据', () => {
    cache.set('fresh', 'data', 3600)
    const count = cache.clearExpired()
    expect(count).toBe(0)
  })
})

describe('Cache - clearAll', () => {
  beforeEach(() => {
    localStorageMock.clear()
    jest.clearAllMocks()
  })

  test('clearAll 应清除所有带前缀的缓存', () => {
    cache.set('key1', 'v1')
    cache.set('key2', 'v2')
    const count = cache.clearAll()
    expect(count).toBe(2)
  })
})

describe('Cache - getStats', () => {
  beforeEach(() => {
    localStorageMock.clear()
    jest.clearAllMocks()
  })

  test('getStats 应返回正确的统计信息', () => {
    cache.set('s1', 'value1')
    cache.set('s2', 'value2')
    const stats = cache.getStats()
    expect(stats.count).toBe(2)
    expect(typeof stats.sizeKB).toBe('string')
    expect(parseFloat(stats.sizeKB)).toBeGreaterThan(0)
  })
})

describe('Cache - debouncedSet', () => {
  beforeEach(() => {
    localStorageMock.clear()
    jest.clearAllMocks()
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  test('debouncedSet 应在延迟后写入', () => {
    cache.debouncedSet('debounced', 'value', 0, 300)

    // 延迟前不应写入
    expect(cache.get('debounced')).toBeNull()

    // 推进时间
    jest.advanceTimersByTime(300)

    expect(cache.get('debounced')).toBe('value')
  })

  test('debouncedSet 多次调用应只写入最后一次', () => {
    cache.debouncedSet('multi', 'first', 0, 300)
    cache.debouncedSet('multi', 'second', 0, 300)
    cache.debouncedSet('multi', 'third', 0, 300)

    jest.advanceTimersByTime(300)

    expect(cache.get('multi')).toBe('third')
  })
})
