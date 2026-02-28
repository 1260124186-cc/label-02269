<template>
  <div class="cart-page page-container">
    <h3 class="section-title">购物车</h3>

    <div v-if="cart.length === 0" class="empty-cart card-section">
      <i class="el-icon-shopping-cart-2 empty-icon"></i>
      <p>购物车空空如也</p>
      <el-button type="primary" round @click="$router.push('/menu')">去点单</el-button>
    </div>

    <template v-else>
      <el-row :gutter="24">
        <!-- 左侧：商品列表 -->
        <el-col :span="16">
          <div class="card-section cart-list-section">
            <div class="cart-list-header">
              <span class="cart-list-title">商品清单 ({{ cartCount }}件)</span>
              <el-button type="text" class="clear-btn" @click="clearCart">
                <i class="el-icon-delete"></i> 清空
              </el-button>
            </div>
            <div class="cart-items">
              <div v-for="(row, index) in cart" :key="index" class="cart-item">
                <div class="cart-item-img">
                  <img v-if="row.image" v-lazy-img="row.image" :alt="row.name" />
                  <span v-else class="cart-item-emoji">🧋</span>
                </div>
                <div class="cart-item-info">
                  <div class="cart-item-name">{{ row.name }}</div>
                  <div class="cart-item-spec">
                    <el-tag size="mini" effect="plain">{{ row.size }}</el-tag>
                    <el-tag size="mini" effect="plain">{{ row.sugar }}</el-tag>
                    <el-tag size="mini" effect="plain">{{ row.ice }}</el-tag>
                  </div>
                </div>
                <div class="cart-item-price">¥{{ row.price }}</div>
                <div class="cart-item-quantity">
                  <el-input-number v-model="row.quantity" :min="1" :max="20" size="mini" controls-position="right" @change="updateQuantity(index, row.quantity)"></el-input-number>
                </div>
                <div class="cart-item-subtotal">¥{{ (row.price * row.quantity).toFixed(2) }}</div>
                <el-button type="text" class="cart-item-delete" @click="removeItem(index)">
                  <i class="el-icon-close"></i>
                </el-button>
              </div>
            </div>
          </div>
        </el-col>

        <!-- 右侧：结算区 -->
        <el-col :span="8">
          <!-- 优惠券选择 -->
          <div class="card-section coupon-section">
            <h4 class="coupon-title">
              <i class="el-icon-present"></i> 优惠券
            </h4>
            <div class="coupon-section-inner">
              <div v-if="availableCoupons.length === 0" class="no-coupon-tip">暂无可用优惠券，去优惠券中心领取吧</div>
              <el-radio-group v-else v-model="selectedCoupon" class="coupon-select">
                <el-radio :label="0" border size="small" class="coupon-radio">不使用</el-radio>
                <el-radio v-for="c in availableCoupons" :key="c.id" :label="c.id" border size="small" class="coupon-radio">
                  {{ c.name }} ({{ c.description }})
                </el-radio>
              </el-radio-group>
            </div>
          </div>

          <!-- 结算卡片 -->
          <div class="card-section checkout-card">
            <h4 class="checkout-title">订单结算</h4>
            <div class="checkout-row">
              <span>商品件数</span>
              <span>{{ cartCount }} 件</span>
            </div>
            <div class="checkout-row">
              <span>商品总价</span>
              <span>¥{{ cartTotal }}</span>
            </div>
            <div class="checkout-row" v-if="couponDiscount > 0">
              <span>优惠券抵扣</span>
              <span class="discount-text">-¥{{ couponDiscount }}</span>
            </div>
            <el-divider></el-divider>
            <div class="checkout-total">
              <span>应付金额</span>
              <span class="total-price">¥{{ finalTotal }}</span>
            </div>
            <el-button type="primary" round :loading="submitting" @click="submitOrder" class="checkout-btn">
              提交订单
            </el-button>
          </div>
        </el-col>
      </el-row>
    </template>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'

export default {
  name: 'CartView',
  data() {
    return {
      selectedCoupon: 0,
      submitting: false
    }
  },
  computed: {
    ...mapGetters(['cartCount', 'cartTotal', 'claimedCoupons']),
    cart() {
      return this.$store.state.cart
    },
    availableCoupons() {
      return this.claimedCoupons
    },
    /**
     * 计算优惠券抵扣金额
     * - amount 类型：满足最低消费后直接减免固定金额
     * - percent 类型：按折扣比例计算减免（如 8 折 → 减免 20%）
     * - bogo 类型：暂不计算抵扣
     */
    couponDiscount() {
      if (!this.selectedCoupon) return 0
      const coupon = this.availableCoupons.find(c => c.id === this.selectedCoupon)
      if (!coupon) return 0
      const total = parseFloat(this.cartTotal)
      if (coupon.type === 'amount') {
        if (coupon.minSpend && total < coupon.minSpend) return 0
        return coupon.discount
      } else if (coupon.type === 'percent') {
        return Math.round(total * (10 - coupon.discount) / 10 * 100) / 100
      }
      return 0
    },
    /** 最终应付金额 = 商品总价 - 优惠券抵扣，最低为 0 */
    finalTotal() {
      return Math.max(0, (parseFloat(this.cartTotal) - this.couponDiscount)).toFixed(2)
    }
  },
  methods: {
    /**
     * 更新购物车中指定商品的数量
     * @param {number} index - 商品在购物车中的索引
     * @param {number} quantity - 新数量
     */
    updateQuantity(index, quantity) {
      this.$store.commit('UPDATE_CART_ITEM', { index, quantity })
    },
    /** 移除购物车中指定位置的商品（需用户确认） */
    removeItem(index) {
      this.$confirm('确定要移除该商品吗？', '提示', { type: 'warning' }).then(() => {
        this.$store.commit('REMOVE_CART_ITEM', index)
        this.$message.success('已移除')
      }).catch(() => {})
    },
    /** 清空购物车所有商品（需用户确认） */
    clearCart() {
      this.$confirm('确定要清空购物车吗？', '提示', { type: 'warning' }).then(() => {
        this.$store.commit('CLEAR_CART')
        this.$message.success('购物车已清空')
      }).catch(() => {})
    },
    /**
     * 提交订单
     * 模拟 800ms 网络延迟后调用 Vuex submitOrder action
     * 成功后跳转到订单列表页
     */
    submitOrder() {
      this.submitting = true
      setTimeout(() => {
        this.$store.dispatch('submitOrder', {
          items: this.cart,
          total: this.finalTotal,
          couponId: this.selectedCoupon
        }).then(orderId => {
          this.submitting = false
          this.selectedCoupon = 0
          this.$message.success('订单提交成功！订单号：' + orderId)
          this.$router.push('/orders')
        })
      }, 800)
    }
  }
}
</script>

<style lang="scss" scoped>
.empty-cart {
  text-align: center;
  padding: $spacing-xxl;
  .empty-icon {
    font-size: 64px;
    color: $text-placeholder;
    display: block;
    margin-bottom: $spacing-md;
  }
  p {
    color: $text-secondary;
    margin-bottom: $spacing-md;
  }
}

/* 商品列表 */
.cart-list-section {
  padding: 0;
}

.cart-list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: $spacing-md $spacing-lg;
  border-bottom: 1px solid $border-light;
}

.cart-list-title {
  font-size: $font-lg;
  font-weight: 600;
  color: $text-primary;
}

.clear-btn {
  color: $text-secondary;
  font-size: $font-sm;
  &:hover { color: $danger-color; }
}

.cart-items {
  padding: 0;
}

.cart-item {
  display: flex;
  align-items: center;
  padding: $spacing-md $spacing-lg;
  border-bottom: 1px solid $border-light;
  transition: background 0.2s;
  &:hover {
    background: $bg-section;
  }
  &:last-child {
    border-bottom: none;
  }
}

.cart-item-img {
  width: 56px;
  height: 56px;
  border-radius: $radius-sm;
  overflow: hidden;
  flex-shrink: 0;
  background: $bg-section;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: $spacing-md;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .cart-item-emoji {
    font-size: 28px;
  }
}

.cart-item-info {
  flex: 1;
  min-width: 0;
}

.cart-item-name {
  font-weight: 600;
  color: $text-primary;
  margin-bottom: 4px;
  font-size: $font-md;
}

.cart-item-spec {
  display: flex;
  gap: 4px;
}

.cart-item-price {
  width: 60px;
  text-align: center;
  color: $text-regular;
  font-size: $font-md;
}

.cart-item-quantity {
  width: 100px;
  display: flex;
  justify-content: center;
  ::v-deep .el-input-number {
    width: 90px;
    .el-input__inner {
      padding-left: 8px;
      padding-right: 30px;
    }
  }
}

.cart-item-subtotal {
  width: 70px;
  text-align: right;
  font-weight: 700;
  color: $primary-color;
  font-size: $font-lg;
}

.cart-item-delete {
  margin-left: $spacing-sm;
  color: $text-placeholder;
  font-size: 18px;
  padding: 4px;
  &:hover {
    color: $danger-color;
  }
}

/* 优惠券区 - 内容垂直居中 */
.coupon-section {
  margin-bottom: $spacing-md;
  display: flex;
  flex-direction: column;
  min-height: 160px;
}

.coupon-title {
  font-size: $font-md;
  font-weight: 600;
  color: $text-primary;
  margin-bottom: $spacing-sm;
  flex-shrink: 0;
  i {
    color: $primary-color;
    margin-right: 4px;
  }
}

.coupon-section-inner {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.no-coupon-tip {
  font-size: $font-sm;
  color: $text-secondary;
  padding: $spacing-sm 0;
}

.coupon-select {
  display: flex;
  flex-direction: column;
  gap: $spacing-xs;
  /* 优惠券 radio 垂直居中对齐 */
  ::v-deep .el-radio {
    display: flex;
    align-items: center;
    margin-right: 0;
    padding: 0 10px;

    .el-radio__input {
      display: flex;
      align-items: center;
    }
    .el-radio__label {
      line-height: 1.5;
      display: flex;
      align-items: center;
    }
    .el-radio__inner {
      margin-top: 0;
    }
  }
}

.coupon-radio {
  margin-right: 0 !important;
  margin-left: 0 !important;
  width: 100%;
}

/* 结算卡片 */
.checkout-card {
  position: sticky;
  top: 88px;
}

.checkout-title {
  font-size: $font-lg;
  font-weight: 600;
  color: $text-primary;
  margin-bottom: $spacing-md;
}

.checkout-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: $spacing-xs 0;
  font-size: $font-md;
  color: $text-regular;
}

.discount-text {
  color: $success-color;
  font-weight: 500;
}

.checkout-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: $spacing-sm 0;
  font-size: $font-lg;
  font-weight: 600;
  color: $text-primary;
}

.total-price {
  font-size: $font-xxl;
  font-weight: 700;
  color: $primary-color;
}

.checkout-btn {
  width: 100%;
  margin-top: $spacing-md;
  height: 44px;
  font-size: $font-lg;
  letter-spacing: 2px;
}
</style>
