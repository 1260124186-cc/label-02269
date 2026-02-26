/**
 * Mock 数据完整性测试
 * 确保 mock 数据结构正确、字段完整、数据关联一致
 */

// mock 图片资源管理模块
jest.mock('@/assets', () => ({
  getDrinkImage: jest.fn(id => `drink-${id}.webp`),
  getImage: jest.fn(name => `${name}.webp`),
  PLACEHOLDER_IMG: 'placeholder.svg',
  getAllImages: jest.fn(() => ({}))
}), { virtual: false })

// mock 图片 require（兼容直接 require 的场景）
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
  categories, drinks, banners, coupons,
  salesData, dailySales, users, timeline,
  sizeOptions, sugarOptions, iceOptions
} = require('@/mock/data')

describe('Mock 数据 - 分类', () => {
  test('应有 6 个分类', () => {
    expect(categories).toHaveLength(6)
  })

  test('每个分类应有 id、name、icon 字段', () => {
    categories.forEach(cat => {
      expect(cat).toHaveProperty('id')
      expect(cat).toHaveProperty('name')
      expect(cat).toHaveProperty('icon')
    })
  })
})

describe('Mock 数据 - 饮品', () => {
  test('应有 15 款饮品', () => {
    expect(drinks).toHaveLength(15)
  })

  test('每款饮品应有完整字段', () => {
    const requiredFields = ['id', 'name', 'category', 'price', 'originalPrice', 'image', 'description', 'sales', 'rating', 'status']
    drinks.forEach(drink => {
      requiredFields.forEach(field => {
        expect(drink).toHaveProperty(field)
      })
    })
  })

  test('饮品价格应为正数且不超过原价', () => {
    drinks.forEach(drink => {
      expect(drink.price).toBeGreaterThan(0)
      expect(drink.price).toBeLessThanOrEqual(drink.originalPrice)
    })
  })

  test('饮品分类 ID 应在有效范围内', () => {
    const validCatIds = categories.map(c => c.id)
    drinks.forEach(drink => {
      expect(validCatIds).toContain(drink.category)
    })
  })

  test('饮品评分应在 0-5 之间', () => {
    drinks.forEach(drink => {
      expect(drink.rating).toBeGreaterThanOrEqual(0)
      expect(drink.rating).toBeLessThanOrEqual(5)
    })
  })
})

describe('Mock 数据 - 轮播图', () => {
  test('应有 4 个轮播项', () => {
    expect(banners).toHaveLength(4)
  })

  test('轮播图关联的饮品 ID 应有效', () => {
    const drinkIds = drinks.map(d => d.id)
    banners.forEach(b => {
      expect(drinkIds).toContain(b.drinkId)
    })
  })
})

describe('Mock 数据 - 优惠券', () => {
  test('应有 6 张优惠券', () => {
    expect(coupons).toHaveLength(6)
  })

  test('优惠券类型应为 amount/percent/bogo 之一', () => {
    coupons.forEach(c => {
      expect(['amount', 'percent', 'bogo']).toContain(c.type)
    })
  })
})

describe('Mock 数据 - 销量统计', () => {
  test('应有 8 周数据', () => {
    expect(salesData.weeks).toHaveLength(8)
  })

  test('每个品类应有 8 个数据点', () => {
    salesData.series.forEach(s => {
      expect(s.data).toHaveLength(8)
    })
  })

  test('每日销量应有 7 天数据', () => {
    expect(dailySales.days).toHaveLength(7)
    expect(dailySales.data).toHaveLength(7)
  })
})

describe('Mock 数据 - 规格选项', () => {
  test('杯型应有 3 个选项', () => {
    expect(sizeOptions).toHaveLength(3)
  })

  test('甜度应有 5 个选项', () => {
    expect(sugarOptions).toHaveLength(5)
  })

  test('温度应有 4 个选项', () => {
    expect(iceOptions).toHaveLength(4)
  })
})

describe('Mock 数据 - 用户', () => {
  test('应有 admin 和 user 两个测试账号', () => {
    expect(users).toHaveLength(2)
    expect(users.find(u => u.role === 'admin')).toBeDefined()
    expect(users.find(u => u.role === 'user')).toBeDefined()
  })
})
