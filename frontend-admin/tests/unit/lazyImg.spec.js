/**
 * 图片懒加载指令单元测试
 * 覆盖：parseBinding、LazyImgDirective（bind/update/unbind）
 */

// mock IntersectionObserver
const mockObserve = jest.fn()
const mockUnobserve = jest.fn()
const mockDisconnect = jest.fn()

let intersectionCallback = null

class MockIntersectionObserver {
  constructor(callback, options) {
    intersectionCallback = callback
    this.options = options
  }
  observe = mockObserve
  unobserve = mockUnobserve
  disconnect = mockDisconnect
}

global.IntersectionObserver = MockIntersectionObserver

// 需要在 require 之前设置 mock
const { LazyImgDirective } = require('@/utils/lazy-img')

describe('LazyImgDirective - bind', () => {
  beforeEach(() => {
    mockObserve.mockClear()
    mockUnobserve.mockClear()
  })

  test('字符串绑定值应设置占位图并开始观察', () => {
    const el = document.createElement('img')
    el.classList = { add: jest.fn(), remove: jest.fn() }

    LazyImgDirective.bind(el, { value: 'test.webp' })

    // 应设置占位图
    expect(el.src).toContain('data:image/svg+xml')
    // 应开始观察
    expect(mockObserve).toHaveBeenCalledWith(el)
  })

  test('对象绑定值应正确解析', () => {
    const el = document.createElement('img')
    el.classList = { add: jest.fn(), remove: jest.fn() }

    LazyImgDirective.bind(el, {
      value: {
        src: 'real.webp',
        placeholder: 'loading.svg',
        error: 'error.svg'
      }
    })

    expect(el.src).toContain('loading.svg')
    expect(mockObserve).toHaveBeenCalledWith(el)
  })
})

describe('LazyImgDirective - update', () => {
  beforeEach(() => {
    mockObserve.mockClear()
    mockUnobserve.mockClear()
  })

  test('src 变化时应重新注册观察', () => {
    const el = document.createElement('img')
    el.classList = {
      add: jest.fn(),
      remove: jest.fn()
    }

    // 先 bind
    LazyImgDirective.bind(el, { value: 'old.webp' })
    mockObserve.mockClear()

    // 再 update
    LazyImgDirective.update(el, {
      value: 'new.webp',
      oldValue: 'old.webp'
    })

    expect(mockUnobserve).toHaveBeenCalledWith(el)
    expect(mockObserve).toHaveBeenCalledWith(el)
  })

  test('src 未变化时不应重新注册', () => {
    const el = document.createElement('img')
    el.classList = { add: jest.fn(), remove: jest.fn() }

    LazyImgDirective.bind(el, { value: 'same.webp' })
    mockObserve.mockClear()
    mockUnobserve.mockClear()

    LazyImgDirective.update(el, {
      value: 'same.webp',
      oldValue: 'same.webp'
    })

    expect(mockUnobserve).not.toHaveBeenCalled()
    expect(mockObserve).not.toHaveBeenCalled()
  })
})

describe('LazyImgDirective - unbind', () => {
  test('unbind 应取消观察', () => {
    const el = document.createElement('img')
    el.classList = { add: jest.fn(), remove: jest.fn() }

    LazyImgDirective.bind(el, { value: 'test.webp' })
    mockUnobserve.mockClear()

    LazyImgDirective.unbind(el)
    expect(mockUnobserve).toHaveBeenCalledWith(el)
  })
})
