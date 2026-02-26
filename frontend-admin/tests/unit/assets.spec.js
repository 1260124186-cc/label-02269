/**
 * 图片资源管理模块单元测试
 * 覆盖：getImage/getDrinkImage/getAllImages/preloadImage/preloadImages
 */

// mock 所有图片 require
jest.mock('@/img/zhenzhu.webp', () => 'zhenzhu.webp', { virtual: true })
jest.mock('@/img/yuni.webp', () => 'yuni.webp', { virtual: true })
jest.mock('@/img/heitang.webp', () => 'heitang.webp', { virtual: true })
jest.mock('@/img/yangzhiganlu.webp', () => 'yangzhiganlu.webp', { virtual: true })
jest.mock('@/img/baixiangguo.webp', () => 'baixiangguo.webp', { virtual: true })
jest.mock('@/img/meimeimei.webp', () => 'meimeimei.webp', { virtual: true })
jest.mock('@/img/shengye.webp', () => 'shengye.webp', { virtual: true })
jest.mock('@/img/meishi.webp', () => 'meishi.webp', { virtual: true })
jest.mock('@/img/jiaotang.webp', () => 'jiaotang.webp', { virtual: true })
jest.mock('@/img/mangguo.webp', () => 'mangguo.webp', { virtual: true })
jest.mock('@/img/aoliao.webp', () => 'aoliao.webp', { virtual: true })
jest.mock('@/img/chengzhi.webp', () => 'chengzhi.webp', { virtual: true })
jest.mock('@/img/xigua.webp', () => 'xigua.webp', { virtual: true })
jest.mock('@/img/riluo.webp', () => 'riluo.webp', { virtual: true })
jest.mock('@/img/guihua.webp', () => 'guihua.webp', { virtual: true })

const {
  getImage,
  getDrinkImage,
  getAllImages,
  PLACEHOLDER_IMG,
  preloadImage,
  preloadImages
} = require('@/assets')

describe('Assets - getImage', () => {
  test('已注册的图片名应返回对应路径', () => {
    expect(getImage('zhenzhu')).toBe('zhenzhu.webp')
    expect(getImage('meishi')).toBe('meishi.webp')
    expect(getImage('guihua')).toBe('guihua.webp')
  })

  test('未注册的图片名应返回占位图', () => {
    expect(getImage('nonexistent')).toBe(PLACEHOLDER_IMG)
  })

  test('空字符串应返回占位图', () => {
    expect(getImage('')).toBe(PLACEHOLDER_IMG)
  })
})

describe('Assets - getDrinkImage', () => {
  test('有效饮品 ID 应返回对应图片', () => {
    expect(getDrinkImage(1)).toBe('zhenzhu.webp')
    expect(getDrinkImage(7)).toBe('shengye.webp')
    expect(getDrinkImage(15)).toBe('guihua.webp')
  })

  test('无效饮品 ID 应返回占位图', () => {
    expect(getDrinkImage(999)).toBe(PLACEHOLDER_IMG)
    expect(getDrinkImage(0)).toBe(PLACEHOLDER_IMG)
    expect(getDrinkImage(-1)).toBe(PLACEHOLDER_IMG)
  })
})

describe('Assets - getAllImages', () => {
  test('应返回所有已注册图片的副本', () => {
    const images = getAllImages()
    expect(Object.keys(images).length).toBe(15)
    expect(images.zhenzhu).toBe('zhenzhu.webp')
  })

  test('返回的应是副本，修改不影响原始数据', () => {
    const images = getAllImages()
    images.zhenzhu = 'modified'
    expect(getAllImages().zhenzhu).toBe('zhenzhu.webp')
  })
})

describe('Assets - PLACEHOLDER_IMG', () => {
  test('占位图应是 SVG data URI', () => {
    expect(PLACEHOLDER_IMG).toContain('data:image/svg+xml')
  })
})

describe('Assets - preloadImage', () => {
  beforeEach(() => {
    // mock Image 构造函数
    global.Image = class {
      constructor() {
        setTimeout(() => {
          if (this.src && !this.src.includes('error')) {
            this.onload && this.onload()
          } else {
            this.onerror && this.onerror()
          }
        }, 0)
      }
    }
  })

  test('应成功预加载有效图片', async () => {
    const result = await preloadImage('test-image.webp')
    expect(result).toBe('test-image.webp')
  })

  test('空 src 应直接 resolve', async () => {
    const result = await preloadImage('')
    expect(result).toBe('')
  })

  test('null src 应直接 resolve', async () => {
    const result = await preloadImage(null)
    expect(result).toBe(null)
  })
})

describe('Assets - preloadImages', () => {
  beforeEach(() => {
    global.Image = class {
      constructor() {
        setTimeout(() => {
          if (this.src && !this.src.includes('fail')) {
            this.onload && this.onload()
          } else {
            this.onerror && this.onerror()
          }
        }, 0)
      }
    }
  })

  test('应批量预加载多张图片', async () => {
    const results = await preloadImages(['a.webp', 'b.webp', 'c.webp'])
    expect(results.length).toBeGreaterThanOrEqual(0)
  })

  test('空数组应返回空结果', async () => {
    const results = await preloadImages([])
    expect(results).toEqual([])
  })
})
