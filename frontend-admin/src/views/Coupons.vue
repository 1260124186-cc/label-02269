<template>
  <div class="coupons-page page-container">
    <h3 class="section-title">优惠券中心</h3>

    <!-- 优惠券统计 -->
    <div class="coupon-stats-grid">
      <div class="stat-item" style="border-left:4px solid #e74c3c">
        <div class="stat-num" style="color:#e74c3c">{{ availableCount }}</div>
        <div class="stat-text">可领取</div>
      </div>
      <div class="stat-item" style="border-left:4px solid #27ae60">
        <div class="stat-num" style="color:#27ae60">{{ claimedCount }}</div>
        <div class="stat-text">已领取</div>
      </div>
      <div class="stat-item" style="border-left:4px solid #7f8c8d">
        <div class="stat-num" style="color:#7f8c8d">{{ couponList.length }}</div>
        <div class="stat-text">全部</div>
      </div>
    </div>

    <!-- 优惠券列表 - 使用 CSS Grid 响应式折行 -->
    <div class="coupon-grid">
      <div class="coupon-grid-item" v-for="coupon in couponList" :key="coupon.id">
        <div class="coupon-card-lg" :class="{ claimed: coupon.claimed }">
          <div class="coupon-top" :style="{ background: coupon.claimed ? '#bdc3c7' : 'linear-gradient(135deg, #e74c3c, #ff6b6b)' }">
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
              :type="coupon.claimed ? 'info' : 'danger'"
              size="small"
              round
              :disabled="coupon.claimed"
              @click="claimCoupon(coupon)"
              class="claim-btn"
            >
              {{ coupon.claimed ? '已领取' : '立即领取' }}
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
      return this.couponList.filter(c => !c.claimed).length
    },
    claimedCount() {
      return this.couponList.filter(c => c.claimed).length
    }
  },
  methods: {
    /**
     * 领取优惠券
     * 调用 Vuex mutation 将优惠券标记为已领取
     * @param {Object} coupon - 优惠券对象
     */
    claimCoupon(coupon) {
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
  gap: $spacing-md;
  margin-bottom: $spacing-lg;
}

.stat-item {
  background: $bg-card;
  padding: $spacing-lg;
  border-radius: $radius-md;
  box-shadow: $shadow-sm;
  transition: all 0.3s ease;
  cursor: pointer;
  &:hover {
    transform: translateY(-6px);
    box-shadow: 0 8px 24px rgba(0,0,0,0.12);
    background: linear-gradient(135deg, rgba(231,76,60,0.05), rgba(243,156,18,0.05));
    .stat-num {
      color: $primary-color !important;
    }
    .stat-text {
      color: $text-primary;
    }
  }
  .stat-num {
    font-size: 32px;
    font-weight: 700;
    transition: color 0.3s ease;
  }
  .stat-text {
    font-size: $font-sm;
    color: $text-secondary;
    margin-top: $spacing-xs;
    transition: color 0.3s ease;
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
  .stat-item {
    padding: $spacing-md;
    .stat-num {
      font-size: 24px;
    }
  }
}

@media screen and (max-width: 480px) {
  .coupon-grid {
    grid-template-columns: 1fr;
  }
}
</style>
