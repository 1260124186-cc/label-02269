// 占位图 - 使用 SVG data URI 确保可正确加载
const PLACEHOLDER_IMG = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200" fill="%23e74c3c"%3E%3Crect width="200" height="200" fill="%23faf7f4"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-size="60"%3E🧋%3C/text%3E%3C/svg%3E'

// Mock 数据 - 饮品分类
export const categories = [
  { id: 1, name: '经典奶茶', icon: '🧋' },
  { id: 2, name: '果茶系列', icon: '🍊' },
  { id: 3, name: '咖啡系列', icon: '☕' },
  { id: 4, name: '冰沙系列', icon: '🧊' },
  { id: 5, name: '鲜榨果汁', icon: '🥤' },
  { id: 6, name: '特调系列', icon: '🍹' }
]

// 饮品图片映射
const drinkImages = {
  1: require('@/img/zhenzhu.webp'),
  2: require('@/img/yuni.webp'),
  3: require('@/img/heitang.webp'),
  4: require('@/img/yangzhiganlu.webp'),
  5: require('@/img/baixiangguo.webp'),
  6: require('@/img/meimeimei.webp'),
  7: require('@/img/shengye.webp'),
  8: require('@/img/meishi.webp'),
  9: require('@/img/jiaotang.webp'),
  10: require('@/img/mangguo.webp'),
  11: require('@/img/aoliao.webp'),
  12: require('@/img/chengzhi.webp'),
  13: require('@/img/xigua.webp'),
  14: require('@/img/riluo.webp'),
  15: require('@/img/guihua.webp')
}

// Mock 数据 - 饮品列表
export const drinks = [
  { id: 1, name: '珍珠奶茶', category: 1, categoryName: '经典奶茶', price: 12, originalPrice: 15, image: drinkImages[1], description: '经典珍珠搭配醇香奶茶', sales: 2580, rating: 4.8, isHot: true, isNew: false, status: 1 },
  { id: 2, name: '芋泥波波奶茶', category: 1, categoryName: '经典奶茶', price: 16, originalPrice: 18, image: drinkImages[2], description: '香浓芋泥搭配Q弹波波', sales: 1890, rating: 4.9, isHot: true, isNew: false, status: 1 },
  { id: 3, name: '黑糖鹿丸鲜奶', category: 1, categoryName: '经典奶茶', price: 14, originalPrice: 16, image: drinkImages[3], description: '手炒黑糖搭配鲜牛奶', sales: 2100, rating: 4.7, isHot: true, isNew: false, status: 1 },
  { id: 4, name: '杨枝甘露', category: 2, categoryName: '果茶系列', price: 18, originalPrice: 22, image: drinkImages[4], description: '芒果西柚椰浆完美融合', sales: 1650, rating: 4.9, isHot: true, isNew: false, status: 1 },
  { id: 5, name: '满杯百香果', category: 2, categoryName: '果茶系列', price: 13, originalPrice: 15, image: drinkImages[5], description: '新鲜百香果搭配茉莉绿茶', sales: 1420, rating: 4.6, isHot: false, isNew: false, status: 1 },
  { id: 6, name: '超级莓莓莓', category: 2, categoryName: '果茶系列', price: 19, originalPrice: 22, image: drinkImages[6], description: '三重莓果的酸甜碰撞', sales: 980, rating: 4.8, isHot: false, isNew: true, status: 1 },
  { id: 7, name: '生椰拿铁', category: 3, categoryName: '咖啡系列', price: 16, originalPrice: 19, image: drinkImages[7], description: '生椰乳搭配意式浓缩', sales: 3200, rating: 4.9, isHot: true, isNew: false, status: 1 },
  { id: 8, name: '美式咖啡', category: 3, categoryName: '咖啡系列', price: 10, originalPrice: 12, image: drinkImages[8], description: '经典美式，醇厚回甘', sales: 2800, rating: 4.5, isHot: false, isNew: false, status: 1 },
  { id: 9, name: '焦糖玛奇朵', category: 3, categoryName: '咖啡系列', price: 18, originalPrice: 22, image: drinkImages[9], description: '焦糖风味搭配绵密奶泡', sales: 1560, rating: 4.7, isHot: false, isNew: false, status: 1 },
  { id: 10, name: '芒果冰沙', category: 4, categoryName: '冰沙系列', price: 15, originalPrice: 18, image: drinkImages[10], description: '新鲜芒果打制冰沙', sales: 890, rating: 4.6, isHot: false, isNew: false, status: 1 },
  { id: 11, name: '奥利奥冰沙', category: 4, categoryName: '冰沙系列', price: 16, originalPrice: 19, image: drinkImages[11], description: '奥利奥碎搭配香草冰沙', sales: 760, rating: 4.5, isHot: false, isNew: true, status: 1 },
  { id: 12, name: '鲜榨橙汁', category: 5, categoryName: '鲜榨果汁', price: 14, originalPrice: 16, image: drinkImages[12], description: '现榨新鲜橙汁', sales: 1100, rating: 4.7, isHot: false, isNew: false, status: 1 },
  { id: 13, name: '西瓜汁', category: 5, categoryName: '鲜榨果汁', price: 12, originalPrice: 14, image: drinkImages[13], description: '清甜多汁鲜榨西瓜', sales: 950, rating: 4.6, isHot: false, isNew: false, status: 1 },
  { id: 14, name: '日落特调', category: 6, categoryName: '特调系列', price: 22, originalPrice: 26, image: drinkImages[14], description: '渐变色彩的视觉与味觉盛宴', sales: 680, rating: 4.9, isHot: false, isNew: true, status: 1 },
  { id: 15, name: '桂花酒酿拿铁', category: 6, categoryName: '特调系列', price: 20, originalPrice: 24, image: drinkImages[15], description: '桂花香气搭配酒酿风味', sales: 520, rating: 4.8, isHot: false, isNew: true, status: 1 }
]

// Mock 数据 - 轮播图（关联饮品图片）
export const banners = [
  { id: 1, title: '新品上市 · 超级莓莓莓', subtitle: '三重莓果的酸甜碰撞，限时8折', bg: 'linear-gradient(135deg, #e74c3c 0%, #c0392b 40%, #f39c12 100%)', image: drinkImages[6], drinkId: 6 },
  { id: 2, title: '生椰拿铁 · 全场最热', subtitle: '生椰乳搭配意式浓缩，好喝到停不下来', bg: 'linear-gradient(135deg, #8B4513 0%, #d4a574 50%, #c0392b 100%)', image: drinkImages[7], drinkId: 7 },
  { id: 3, title: '夏日冰沙节', subtitle: '全场冰沙系列第二杯半价', bg: 'linear-gradient(135deg, #2980b9 0%, #4facfe 50%, #00d2ff 100%)', image: drinkImages[10], drinkId: 10 },
  { id: 4, title: '会员日 · 双倍积分', subtitle: '每周三会员专享双倍积分', bg: 'linear-gradient(135deg, #27ae60 0%, #43e97b 50%, #38f9d7 100%)', image: drinkImages[4], drinkId: 4 }
]

// Mock 数据 - 优惠券
export const coupons = [
  { id: 1, name: '新人专享券', discount: 10, minSpend: 30, type: 'amount', expiry: '2026-03-31', claimed: false, description: '满30减10' },
  { id: 2, name: '果茶8折券', discount: 8, minSpend: 0, type: 'percent', expiry: '2026-03-15', claimed: false, description: '果茶系列8折' },
  { id: 3, name: '满减优惠', discount: 5, minSpend: 20, type: 'amount', expiry: '2026-04-01', claimed: true, description: '满20减5' },
  { id: 4, name: '咖啡买一送一', discount: 0, minSpend: 0, type: 'bogo', expiry: '2026-03-20', claimed: false, description: '咖啡系列买一送一' },
  { id: 5, name: '周末特惠', discount: 15, minSpend: 50, type: 'amount', expiry: '2026-03-10', claimed: false, description: '满50减15' },
  { id: 6, name: '全场9折', discount: 9, minSpend: 0, type: 'percent', expiry: '2026-04-15', claimed: true, description: '全场饮品9折' }
]

// Mock 数据 - 销量统计（最近8周）
export const salesData = {
  weeks: ['第1周', '第2周', '第3周', '第4周', '第5周', '第6周', '第7周', '第8周'],
  series: [
    { name: '经典奶茶', data: [320, 302, 341, 374, 390, 450, 420, 480] },
    { name: '果茶系列', data: [220, 182, 191, 234, 290, 330, 310, 350] },
    { name: '咖啡系列', data: [150, 212, 201, 154, 190, 330, 410, 380] },
    { name: '冰沙系列', data: [98, 77, 101, 99, 140, 180, 160, 200] },
    { name: '鲜榨果汁', data: [80, 90, 110, 120, 100, 130, 140, 150] },
    { name: '特调系列', data: [40, 55, 70, 80, 90, 110, 130, 160] }
  ]
}

// Mock 数据 - 每日销量
export const dailySales = {
  days: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
  data: [186, 205, 310, 198, 256, 420, 380]
}

// Mock 数据 - 订单
export const orders = [
  { id: 'ORD20260201001', items: [{ name: '珍珠奶茶', size: '大杯', quantity: 2, price: 12 }, { name: '生椰拿铁', size: '中杯', quantity: 1, price: 16 }], total: 40, status: 'completed', createTime: '2026-02-01 14:30:00', address: '1号门店自取' },
  { id: 'ORD20260203002', items: [{ name: '杨枝甘露', size: '大杯', quantity: 1, price: 18 }], total: 18, status: 'completed', createTime: '2026-02-03 10:15:00', address: '外卖配送' },
  { id: 'ORD20260210003', items: [{ name: '芋泥波波奶茶', size: '中杯', quantity: 1, price: 16 }, { name: '美式咖啡', size: '大杯', quantity: 1, price: 10 }], total: 26, status: 'delivering', createTime: '2026-02-10 16:45:00', address: '外卖配送' },
  { id: 'ORD20260215004', items: [{ name: '超级莓莓莓', size: '大杯', quantity: 2, price: 19 }], total: 38, status: 'pending', createTime: '2026-02-15 09:20:00', address: '3号门店自取' }
]

// Mock 数据 - 用户
export const users = [
  { username: 'admin', password: '123456', nickname: '管理员', role: 'admin', avatar: PLACEHOLDER_IMG },
  { username: 'user', password: '123456', nickname: '茶饮爱好者', role: 'user', avatar: PLACEHOLDER_IMG }
]

// Mock 数据 - 时间线（门店动态）
export const timeline = [
  { time: '2026-02-25', title: '新品发布', content: '「桂花酒酿拿铁」正式上线，限时特惠！', type: 'primary' },
  { time: '2026-02-20', title: '会员活动', content: '会员积分兑换活动开启，100积分抵10元', type: 'success' },
  { time: '2026-02-15', title: '门店扩张', content: '第50家门店盛大开业，全场饮品买一送一', type: 'warning' },
  { time: '2026-02-10', title: '品质升级', content: '全线产品升级使用有机茶叶原料', type: 'info' },
  { time: '2026-02-01', title: '春节特惠', content: '春节期间全场8折，新春限定款上线', type: 'danger' }
]

// 饮品规格选项
export const sizeOptions = [
  { label: '小杯', value: 'small', extra: 0 },
  { label: '中杯', value: 'medium', extra: 2 },
  { label: '大杯', value: 'large', extra: 4 }
]

export const sugarOptions = [
  { label: '全糖', value: 'full' },
  { label: '七分糖', value: 'seventy' },
  { label: '半糖', value: 'half' },
  { label: '三分糖', value: 'thirty' },
  { label: '无糖', value: 'none' }
]

export const iceOptions = [
  { label: '正常冰', value: 'normal' },
  { label: '少冰', value: 'less' },
  { label: '去冰', value: 'no' },
  { label: '热饮', value: 'hot' }
]
