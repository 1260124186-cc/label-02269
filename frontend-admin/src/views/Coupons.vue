<template>
  <div class="coupons-page page-container">
    <h3 class="section-title">优惠券中心</h3>

    <!-- 优惠券统计 -->
    <div class="coupon-stats-grid">
      <div class="stat-item stat-available">
        <div class="stat-icon-wrap">
          <span class="stat-icon-emoji" aria-hidden="true">🎁</span>
        </div>
        <div class="stat-main">
          <div class="stat-num">{{ availableCount }}</div>
          <div class="stat-text">可领取</div>
          <div class="stat-desc">待领取优惠券数量</div>
        </div>
      </div>
      <div class="stat-item stat-claimed">
        <div class="stat-icon-wrap">
          <span class="stat-icon-emoji" aria-hidden="true">✅</span>
        </div>
        <div class="stat-main">
          <div class="stat-num">{{ claimedCount }}</div>
          <div class="stat-text">已领取</div>
          <div class="stat-desc">已放入账户的优惠券</div>
        </div>
      </div>
      <div class="stat-item stat-total">
        <div class="stat-icon-wrap">
          <span class="stat-icon-emoji" aria-hidden="true">📋</span>
        </div>
        <div class="stat-main">
          <div class="stat-num">{{ couponList.length }}</div>
          <div class="stat-text">全部</div>
          <div class="stat-desc">优惠券中心总数</div>
        </div>
      </div>
    </div>

    <!-- 优惠券列表 - 使用 CSS Grid 响应式折行 -->
    <div class="coupon-grid">
      <div class="coupon-grid-item" v-for="coupon in couponList" :key="coupon.id">
        <div class="coupon-card-lg" :class="{ claimed: coupon.claimed, expired: isCouponExpired(coupon) }">
          <div class="coupon-top" :style="{ background: isCouponExpired(coupon) ? '#95a5a6' : (coupon.claimed ? '#bdc3c7' : 'linear-gradient(135deg, #e74c3c, #ff6b6b)') }">
            <div class="coupon-value-lg" v-if="coupon.type === 'amount'">
              <span class="symbol">¥</span><span class="num">{{ coupon.discount }}</span>
            </div>
            <div class="coupon-value-lg" v-else-if="coupon.type === 'percent'">
              <span class="num">{{ coupon.discount }}</span><span class="symbol">折</span>
            </div>
            <div class="coupon-value-lg" v-else>
              <span class="num bogo">买1送1</span>
            </div>
            <div class="coupon-desc-lg">{{ coupon.description }}</div>
          </div>
          <div class="coupon-bottom">
            <div class="coupon-name-lg">{{ coupon.name }}</div>
            <div class="coupon-expiry-lg">
              <i class="el-icon-time"></i> 有效期至 {{ coupon.expiry }}
            </div>
            <el-button
              :type="isCouponExpired(coupon) ? 'info' : (coupon.claimed ? 'info' : 'danger')"
              size="small"
              round
              :disabled="coupon.claimed || isCouponExpired(coupon)"
              @click="claimCoupon(coupon)"
              class="claim-btn"
            >
              {{ isCouponExpired(coupon) ? '已过期' : (coupon.claimed ? '已领取' : '立即领取') }}
            </el-button>
          </div>
          <div class="coupon-circle left"></div>
          <div class="coupon-circle right"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CouponsView',
  data() {
    return {}
  },
  computed: {
    couponList() {
      return this.$store.state.coupons
    },
    availableCount() {
      return this.couponList.filter(c => !c.claimed && !this.isCouponExpired(c)).length
    },
    claimedCount() {
      return this.couponList.filter(c => c.claimed && !this.isCouponExpired(c)).length
    }
  },
  methods: {
    /**
     * 判断优惠券是否过期
     * @param {Object} coupon - 优惠券对象
     * @returns {boolean} true 表示已过期，false 表示未过期
     */
    isCouponExpired(coupon) {
      return this.$store.getters.isCouponExpired(coupon)
    },
    /**
     * 领取优惠券
     * 调用 Vuex mutation 将优惠券标记为已领取
     * @param {Object} coupon - 优惠券对象
     */
    claimCoupon(coupon) {
      if (this.isCouponExpired(coupon)) {
        this.$message.error('该优惠券已过期，无法领取')
        return
      }
      this.$store.commit('CLAIM_COUPON', coupon.id)
      this.$message.success(`成功领取「${coupon.name}」`)
    }
  }

}
</script>

<style lang="scss" scoped>
.coupon-stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: $spacing-lg;
  margin-bottom: $spacing-xl;
}

.stat-item {
  background: $bg-card;
  padding: $spacing-lg;
  border-radius: $radius-md;
  box-shadow: $shadow-sm;
  transition: all 0.3s ease;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: $spacing-md;
  border-left: 4px solid transparent;
  min-height: 100px;
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0,0,0,0.1);
    .stat-icon-wrap {
      transform: scale(1.08);
    }
  }
  .stat-icon-wrap {
    width: 52px;
    height: 52px;
    border-radius: $radius-md;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    flex-shrink: 0;
    transition: transform 0.3s ease;
  }
  .stat-icon-emoji {
    display: block;
    font-size: 28px;
    line-height: 1;
    text-align: center;
    user-select: none;
  }
  &.stat-available .stat-icon-emoji { font-size: 28px; }
  &.stat-claimed .stat-icon-emoji {
    font-size: 24px;
  }
  &.stat-total .stat-icon-emoji { font-size: 26px; }
  .stat-main {
    flex: 1;
    min-width: 0;
  }
  .stat-num {
    font-size: 28px;
    font-weight: 700;
    line-height: 1.2;
    transition: color 0.3s ease;
  }
  .stat-text {
    font-size: $font-md;
    font-weight: 600;
    margin-top: 2px;
    transition: color 0.3s ease;
  }
  .stat-desc {
    font-size: $font-xs;
    color: $text-secondary;
    margin-top: $spacing-xs;
    line-height: 1.4;
  }
  &.stat-available {
    border-left-color: #e74c3c;
    .stat-icon-wrap { background: rgba(231, 76, 60, 0.12); color: #e74c3c; }
    .stat-num { color: #e74c3c; }
    .stat-text { color: $text-primary; }
  }
  &.stat-claimed {
    border-left-color: #27ae60;
    .stat-icon-wrap { background: rgba(39, 174, 96, 0.12); color: #27ae60; }
    .stat-num { color: #27ae60; }
    .stat-text { color: $text-primary; }
  }
  &.stat-total {
    border-left-color: #3498db;
    .stat-icon-wrap { background: rgba(52, 152, 219, 0.12); color: #3498db; }
    .stat-num { color: #3498db; }
    .stat-text { color: $text-primary; }
  }
}

.coupon-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: $spacing-md;
}

.coupon-grid-item {
  display: flex;
}

.coupon-card-lg {
  background: $bg-card;
  border-radius: $radius-md;
  overflow: hidden;
  box-shadow: $shadow-sm;
  position: relative;
  transition: all 0.3s;
  width: 100%;
  display: flex;
  flex-direction: column;
  &:hover {
    box-shadow: $shadow-md;
    transform: translateY(-4px);
  }
  &.claimed {
    opacity: 0.7;
  }
  &.expired {
    opacity: 0.5;
    filter: grayscale(100%);
  }
}

.coupon-top {
  padding: $spacing-lg;
  color: #fff;
  text-align: center;
}

.coupon-value-lg {
  .symbol { font-size: $font-lg; }
  .num { font-size: 40px; font-weight: 700; }
  .bogo { font-size: $font-xxl; }
}

.coupon-desc-lg {
  font-size: $font-sm;
  opacity: 0.9;
  margin-top: $spacing-xs;
}

.coupon-bottom {
  padding: $spacing-md;
  text-align: center;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.coupon-name-lg {
  font-size: $font-lg;
  font-weight: 600;
  color: $text-primary;
  margin-bottom: $spacing-xs;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.coupon-expiry-lg {
  font-size: $font-xs;
  color: $text-secondary;
  margin-bottom: $spacing-md;
}

.claim-btn {
  width: 80%;
  margin: 0 auto;
}

.coupon-circle {
  position: absolute;
  width: 20px;
  height: 20px;
  background: $bg-color;
  border-radius: 50%;
  top: 50%;
  transform: translateY(-50%);
  &.left { left: -10px; }
  &.right { right: -10px; }
}

/* ===== 响应式适配 ===== */

@media screen and (max-width: 992px) {
  .coupon-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media screen and (max-width: 768px) {
  .coupon-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: $spacing-sm;
  }
  .coupon-stats-grid {
    grid-template-columns: 1fr;
    gap: $spacing-md;
  }
  .stat-item {
    padding: $spacing-md;
    min-height: 88px;
    .stat-icon-wrap {
      width: 44px;
      height: 44px;
      font-size: 20px;
    }
    .stat-num {
      font-size: 24px;
    }
    .stat-desc {
      font-size: 11px;
    }
  }
}

@media screen and (max-width: 480px) {
  .coupon-grid {
    grid-template-columns: 1fr;
  }
}
</style>
