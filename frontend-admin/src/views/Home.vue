<template>
  <div class="home-page">
    <!-- 轮播图 -->
    <section class="banner-section">
      <el-carousel height="360px" :interval="4000" arrow="hover" indicator-position="outside">
        <el-carousel-item v-for="item in banners" :key="item.id">
          <div class="banner-item" :style="{ background: item.bg }">
            <div class="banner-content">
              <h2 class="banner-title">{{ item.title }}</h2>
              <p class="banner-subtitle">{{ item.subtitle }}</p>
              <el-button type="primary" round size="medium" class="banner-btn" @click="goToDrink(item.drinkId)">
                立即查看 <i class="el-icon-arrow-right"></i>
              </el-button>
            </div>
            <div class="banner-img-wrap">
              <img :src="item.image" :alt="item.title" class="banner-drink-img" />
            </div>
          </div>
        </el-carousel-item>
      </el-carousel>
    </section>

    <div class="page-container">
      <!-- 分类导航 -->
      <section class="category-section card-section">
        <h3 class="section-title">饮品分类</h3>
        <el-row :gutter="16">
          <el-col :span="4" v-for="cat in categories" :key="cat.id">
            <div class="category-card" @click="goMenu(cat.id)">
              <span class="cat-icon">{{ cat.icon }}</span>
              <span class="cat-name">{{ cat.name }}</span>
            </div>
          </el-col>
        </el-row>
      </section>

      <!-- 热门饮品 -->
      <section class="hot-section">
        <h3 class="section-title">热门推荐</h3>
        <el-row :gutter="16">
          <el-col :span="6" v-for="drink in hotDrinks" :key="drink.id">
            <el-card shadow="hover" class="drink-card" :body-style="{ padding: '0' }">
              <div class="drink-image" :style="{ background: getDrinkBg(drink.category) }">
                <img :src="drink.image" :alt="drink.name" class="drink-img" />
                <el-tag v-if="drink.isNew" size="mini" type="danger" class="tag-new">新品</el-tag>
                <el-tag v-if="drink.isHot" size="mini" type="warning" class="tag-hot">
                  <i class="el-icon-star-on"></i> 热卖
                </el-tag>
              </div>
              <div class="drink-info">
                <h4 class="drink-name">{{ drink.name }}</h4>
                <p class="drink-desc">{{ drink.description }}</p>
                <div class="drink-meta">
                  <div class="drink-price">
                    <span class="current-price">¥{{ drink.price }}</span>
                    <span class="original-price">¥{{ drink.originalPrice }}</span>
                  </div>
                  <span class="drink-sales">月售 {{ drink.sales }}</span>
                </div>
                <div class="drink-rating">
                  <el-rate :value="drink.rating" disabled show-score text-color="#f39c12" score-template="{value}" :size="12"></el-rate>
                </div>
                <el-button type="primary" size="small" round class="add-cart-btn" @click="quickAdd(drink)">
                  <i class="el-icon-shopping-cart-2"></i> 加入购物车
                </el-button>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </section>

      <el-row :gutter="24" class="coupon-timeline-row">
        <!-- 优惠券 -->
        <el-col :span="14">
          <section class="coupon-section card-section equal-height-card">
            <h3 class="section-title">限时优惠券</h3>
            <div class="coupon-list">
              <div
                v-for="coupon in displayCoupons"
                :key="coupon.id"
                class="coupon-card"
                :class="{ claimed: coupon.claimed }"
              >
                <div class="coupon-left">
                  <div class="coupon-value" v-if="coupon.type === 'amount'">
                    <span class="symbol">¥</span>
                    <span class="amount">{{ coupon.discount }}</span>
                  </div>
                  <div class="coupon-value" v-else-if="coupon.type === 'percent'">
                    <span class="amount">{{ coupon.discount }}</span>
                    <span class="symbol">折</span>
                  </div>
                  <div class="coupon-value" v-else>
                    <span class="amount bogo">买1送1</span>
                  </div>
                  <div class="coupon-condition">{{ coupon.description }}</div>
                </div>
                <div class="coupon-right">
                  <div class="coupon-name">{{ coupon.name }}</div>
                  <div class="coupon-expiry">有效期至 {{ coupon.expiry }}</div>
                  <el-button
                    :type="coupon.claimed ? 'info' : 'danger'"
                    size="mini"
                    round
                    :disabled="coupon.claimed"
                    @click="claimCoupon(coupon)"
                  >
                    {{ coupon.claimed ? '已领取' : '立即领取' }}
                  </el-button>
                </div>
              </div>
            </div>
          </section>
        </el-col>

        <!-- 门店动态时间线 -->
        <el-col :span="10">
          <section class="timeline-section card-section equal-height-card">
            <h3 class="section-title">门店动态</h3>
            <el-timeline>
              <el-timeline-item
                v-for="item in timeline"
                :key="item.time"
                :timestamp="item.time"
                placement="top"
                :type="item.type"
              >
                <el-card shadow="never" class="timeline-card">
                  <h4>{{ item.title }}</h4>
                  <p>{{ item.content }}</p>
                </el-card>
              </el-timeline-item>
            </el-timeline>
          </section>
        </el-col>
      </el-row>

      <!-- 数据概览 - 仅管理员可见 -->
      <section v-if="isAdmin" class="stats-overview card-section">
        <h3 class="section-title">今日概览</h3>
        <el-row :gutter="16">
          <el-col :span="6" v-for="stat in statsOverview" :key="stat.label">
            <div class="stat-card" :style="{ borderLeft: `4px solid ${stat.color}` }">
              <div class="stat-icon" :style="{ background: stat.color + '15', color: stat.color }">
                <i :class="stat.icon"></i>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stat.value }}</div>
                <div class="stat-label">{{ stat.label }}</div>
              </div>
            </div>
          </el-col>
        </el-row>
      </section>
    </div>
  </div>
</template>

<script>
import { banners, categories, timeline } from '@/mock/data'

export default {
  name: 'HomeView',
  data() {
    return {
      banners,
      categories,
      timeline,
      displayCoupons: [],
      statsOverview: [
        { label: '今日订单', value: '328', icon: 'el-icon-document', color: '#e74c3c' },
        { label: '今日营收', value: '¥5,680', icon: 'el-icon-money', color: '#f39c12' },
        { label: '在线用户', value: '1,256', icon: 'el-icon-user', color: '#3498db' },
        { label: '好评率', value: '98.5%', icon: 'el-icon-star-on', color: '#27ae60' }
      ]
    }
  },
  computed: {
    isAdmin() {
      return this.$store.getters.isAdmin
    },
    hotDrinks() {
      return this.$store.getters.activeDrinks.filter(d => d.isHot || d.isNew).slice(0, 4)
    }
  },
  methods: {
    getDrinkBg(categoryId) {
      const bgs = {
        1: 'linear-gradient(135deg, #ffecd2, #fcb69f)',
        2: 'linear-gradient(135deg, #a8edea, #fed6e3)',
        3: 'linear-gradient(135deg, #d4a574, #c68642)',
        4: 'linear-gradient(135deg, #89f7fe, #66a6ff)',
        5: 'linear-gradient(135deg, #f6d365, #fda085)',
        6: 'linear-gradient(135deg, #f6d365, #e74c3c)'
      }
      return bgs[categoryId] || bgs[1]
    },
    getCategoryIcon(categoryId) {
      const cat = this.categories.find(c => c.id === categoryId)
      return cat ? cat.icon : '🧋'
    },
    goMenu(categoryId) {
      this.$router.push({ path: '/menu', query: { category: categoryId } })
    },
    goToDrink(drinkId) {
      this.$router.push({ path: '/menu', query: { drinkId } })
    },
    quickAdd(drink) {
      this.$store.dispatch('addToCart', {
        id: drink.id,
        name: drink.name,
        price: drink.price,
        size: '中杯',
        sugar: '七分糖',
        ice: '正常冰',
        image: drink.image,
        quantity: 1
      })
      this.$message.success(`已将 ${drink.name} 加入购物车`)
    },
    claimCoupon(coupon) {
      this.$store.commit('CLAIM_COUPON', coupon.id)
      this.displayCoupons = [...this.$store.state.coupons]
      this.$message.success(`成功领取「${coupon.name}」`)
    }
  },
  created() {
    this.displayCoupons = [...this.$store.state.coupons]
  }
}
</script>

<style lang="scss" scoped>
.banner-section {
  margin-bottom: $spacing-lg;
  padding: 0 $spacing-lg;
  padding-top: $spacing-lg;
  max-width: 1200px;
  margin-left: auto;
  margin-right: auto;

  ::v-deep .el-carousel__container {
    border-radius: $radius-lg;
    overflow: hidden;
    box-shadow: $shadow-md;
  }

  ::v-deep .el-carousel__indicators--outside {
    margin-top: $spacing-sm;
    .el-carousel__indicator .el-carousel__button {
      width: 28px;
      height: 4px;
      border-radius: 2px;
      background: #d0c8c0;
      opacity: 0.5;
    }
    .el-carousel__indicator.is-active .el-carousel__button {
      background: $primary-color;
      opacity: 1;
      width: 36px;
    }
  }
}

.banner-item {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 8%;
  position: relative;
  overflow: hidden;
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.05) 100%);
    z-index: 0;
  }
}

.banner-content {
  text-align: left;
  color: #fff;
  z-index: 1;
  max-width: 50%;
}

.banner-img-wrap {
  z-index: 1;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: rgba(255,255,255,0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  animation: float 4s ease-in-out infinite;
  .banner-drink-img {
    width: 180px;
    height: 180px;
    object-fit: cover;
    border-radius: 50%;
    box-shadow: 0 8px 32px rgba(0,0,0,0.2);
  }
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-12px); }
}

.banner-title {
  font-size: 40px;
  font-weight: 800;
  margin-bottom: $spacing-sm;
  text-shadow: 0 2px 12px rgba(0,0,0,0.25);
  letter-spacing: 2px;
  color: #fff !important;
}

.banner-subtitle {
  font-size: $font-lg;
  opacity: 0.95;
  margin-bottom: $spacing-lg;
  text-shadow: 0 1px 6px rgba(0,0,0,0.15);
  color: #fff !important;
}

.banner-btn {
  font-size: $font-md;
  padding: 12px 32px;
  box-shadow: 0 4px 16px rgba(231, 76, 60, 0.35);
  transition: all 0.3s;
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(231, 76, 60, 0.45);
  }
}

/* 分类 */
.category-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: $spacing-md;
  border-radius: $radius-md;
  cursor: pointer;
  transition: all 0.3s;
  background: $bg-section;
  &:hover {
    background: #fff3f0;
    transform: translateY(-4px);
    box-shadow: $shadow-sm;
  }
  .cat-icon {
    font-size: 36px;
    margin-bottom: $spacing-sm;
  }
  .cat-name {
    font-size: $font-sm;
    color: $text-regular;
    font-weight: 500;
  }
}

/* 饮品卡片 */
.drink-card {
  margin-bottom: $spacing-md;
  .drink-image {
    height: 160px;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    border-radius: $radius-md $radius-md 0 0;
    .drink-emoji {
      font-size: 64px;
    }
    .drink-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .tag-new, .tag-hot {
      position: absolute;
      top: $spacing-sm;
    }
    .tag-new { right: $spacing-sm; }
    .tag-hot { left: $spacing-sm; }
  }
  .drink-info {
    padding: $spacing-md;
  }
  .drink-name {
    font-size: $font-lg;
    font-weight: 600;
    color: $text-primary;
    margin-bottom: $spacing-xs;
  }
  .drink-desc {
    font-size: $font-xs;
    color: $text-secondary;
    margin-bottom: $spacing-sm;
  }
  .drink-meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: $spacing-sm;
  }
  .current-price {
    color: $primary-color;
    font-size: $font-xl;
    font-weight: 700;
  }
  .original-price {
    color: $text-placeholder;
    font-size: $font-xs;
    text-decoration: line-through;
    margin-left: $spacing-xs;
  }
  .drink-sales {
    font-size: $font-xs;
    color: $text-secondary;
  }
  .drink-rating {
    margin-bottom: $spacing-sm;
  }
  .add-cart-btn {
    width: 100%;
  }
}

/* 优惠券 */
.coupon-timeline-row {
  display: flex !important;
  flex-wrap: wrap;
  & > .el-col {
    display: flex;
  }
}

.equal-height-card {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.coupon-list {
  display: flex;
  flex-direction: column;
  gap: $spacing-md;
}

.coupon-card {
  display: flex;
  border-radius: $radius-md;
  overflow: hidden;
  border: 1px solid $border-light;
  background: #fff;
  transition: all 0.3s;
  &:hover {
    box-shadow: $shadow-sm;
  }
  &.claimed {
    opacity: 0.6;
    .coupon-left {
      background: #bdc3c7;
    }
  }
}

.coupon-left {
  width: 120px;
  background: linear-gradient(135deg, $primary-color, $primary-light);
  color: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: $spacing-md;
  flex-shrink: 0;
  .coupon-value {
    display: flex;
    align-items: baseline;
    .symbol { font-size: $font-md; }
    .amount { font-size: 32px; font-weight: 700; }
    .bogo { font-size: $font-lg; }
  }
  .coupon-condition {
    font-size: $font-xs;
    opacity: 0.9;
    margin-top: $spacing-xs;
  }
}

.coupon-right {
  flex: 1;
  padding: $spacing-md;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: $spacing-xs;
  .coupon-name {
    font-size: $font-md;
    font-weight: 600;
    color: $text-primary;
  }
  .coupon-expiry {
    font-size: $font-xs;
    color: $text-secondary;
  }
}

/* 时间线 */
.timeline-section {
  .timeline-card {
    h4 {
      font-size: $font-md;
      color: $text-primary;
      margin-bottom: $spacing-xs;
    }
    p {
      font-size: $font-sm;
      color: $text-secondary;
    }
  }
}

/* 数据概览 */
.stat-card {
  display: flex;
  align-items: center;
  gap: $spacing-md;
  padding: $spacing-lg;
  background: $bg-card;
  border-radius: $radius-md;
  box-shadow: $shadow-sm;
  transition: all 0.3s ease;
  cursor: pointer;
  &:hover {
    transform: translateY(-4px);
    box-shadow: $shadow-md;
    border-left-width: 5px !important;
  }
  &:hover .stat-icon {
    transform: scale(1.1);
  }
  .stat-icon {
    width: 48px;
    height: 48px;
    border-radius: $radius-md;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    transition: transform 0.3s ease;
  }
  .stat-value {
    font-size: $font-xxl;
    font-weight: 700;
    color: $text-primary;
  }
  .stat-label {
    font-size: $font-sm;
    color: $text-secondary;
  }
}
</style>
