<template>
  <div class="orders-page page-container">
    <h3 class="section-title">我的订单</h3>

    <!-- 订单状态筛选 -->
    <div class="orders-wrapper">
      <div class="orders-tab-bar">
        <el-tabs v-model="activeTab" @tab-click="handleTabClick">
          <el-tab-pane label="全部订单" name="all"></el-tab-pane>
          <el-tab-pane label="待处理" name="pending"></el-tab-pane>
          <el-tab-pane label="配送中" name="delivering"></el-tab-pane>
          <el-tab-pane label="已完成" name="completed"></el-tab-pane>
        </el-tabs>
      </div>

      <!-- 订单列表 -->
      <div class="orders-list">
        <div v-for="order in filteredOrders" :key="order.id" class="order-card">
          <div class="order-header">
            <div class="order-id">
              <i class="el-icon-document"></i>
              订单号：{{ order.id }}
            </div>
            <el-tag :type="statusType(order.status)" size="small" effect="dark">
              {{ statusText(order.status) }}
            </el-tag>
          </div>

          <div class="order-items">
            <div v-for="(item, idx) in order.items" :key="idx" class="order-item-row">
              <span class="item-name">🧋 {{ item.name }}</span>
              <el-tag size="mini" effect="plain">{{ item.size }}</el-tag>
              <span class="item-price">¥{{ item.price }}</span>
              <span class="item-qty">x{{ item.quantity }}</span>
              <span class="item-subtotal">¥{{ item.price * item.quantity }}</span>
            </div>
          </div>

          <div class="order-footer">
            <div class="order-meta">
              <span><i class="el-icon-time"></i> {{ order.createTime }}</span>
              <span><i class="el-icon-location-outline"></i> {{ order.address }}</span>
            </div>
            <div class="order-total">
              合计：<span class="price-text">¥{{ order.total }}</span>
            </div>
          </div>

          <!-- 订单进度 -->
          <el-steps v-if="order.status !== 'completed'" :active="getStepActive(order.status)" size="mini" class="order-steps" finish-status="success">
            <el-step title="下单成功" icon="el-icon-document-checked"></el-step>
            <el-step title="制作中" icon="el-icon-loading"></el-step>
            <el-step title="配送中" icon="el-icon-truck"></el-step>
            <el-step title="已完成" icon="el-icon-circle-check"></el-step>
          </el-steps>
        </div>
      </div>

      <div v-if="filteredOrders.length === 0" class="empty-state">
        <i class="el-icon-document empty-icon"></i>
        <p>暂无相关订单</p>
      </div>
    </div>
  </div>
</template>

<script>
import { orders as mockOrders } from '@/mock/data'

export default {
  name: 'OrdersView',
  data() {
    return {
      activeTab: 'all'
    }
  },
  computed: {
    /**
     * 合并 mock 预置订单和用户实际提交的订单
     * store 中的订单排在前面（最新的在最前）
     */
    orderList() {
      // 合并 mock 订单和用户提交的订单，按时间倒序
      const storeOrders = this.$store.state.orders || []
      return [...storeOrders, ...mockOrders]
    },
    filteredOrders() {
      if (this.activeTab === 'all') return this.orderList
      return this.orderList.filter(o => o.status === this.activeTab)
    }
  },
  methods: {
    /** Tab 切换回调（预留扩展，如加载动画等） */
    handleTabClick() {},
    /**
     * 将订单状态码转换为中文显示文本
     * @param {string} status - 状态码（pending/delivering/completed）
     * @returns {string} 中文状态文本
     */
    statusText(status) {
      const map = { pending: '待处理', delivering: '配送中', completed: '已完成' }
      return map[status] || status
    },
    /**
     * 将订单状态码转换为 Element UI Tag 的 type 属性
     * @param {string} status - 状态码
     * @returns {string} Tag 类型（warning/空字符串/success）
     */
    statusType(status) {
      const map = { pending: 'warning', delivering: '', completed: 'success' }
      return map[status] || 'info'
    },
    /** 将订单状态映射为 el-steps 的 active 步骤索引 */
    getStepActive(status) {
      const map = { pending: 1, delivering: 2, completed: 3 }
      return map[status] || 0
    }
  }
}
</script>

<style lang="scss" scoped>
/* 整体容器 */
.orders-wrapper {
  background: $bg-card;
  border-radius: $radius-md;
  box-shadow: $shadow-sm;
  border: 1px solid $border-light;
  overflow: hidden;
}

/* Tab 栏 */
.orders-tab-bar {
  padding: $spacing-sm $spacing-lg 0;
  border-bottom: 1px solid $border-light;
  background: $bg-section;

  ::v-deep .el-tabs__header {
    margin-bottom: 0;
  }
  ::v-deep .el-tabs__nav-wrap::after {
    display: none;
  }
  ::v-deep .el-tabs__item {
    font-size: $font-md;
    font-weight: 500;
    color: $text-secondary;
    &.is-active {
      color: $primary-color;
      font-weight: 600;
    }
    &:hover {
      color: $primary-color;
    }
  }
  ::v-deep .el-tabs__active-bar {
    background-color: $primary-color;
  }
}

/* 订单列表 */
.orders-list {
  padding: 0;
}

.order-card {
  padding: $spacing-lg;
  border-bottom: 1px solid $border-light;
  transition: background 0.2s;
  &:hover {
    background: rgba($primary-color, 0.02);
  }
  &:last-child {
    border-bottom: none;
  }
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: $spacing-md;
  .order-id {
    font-weight: 600;
    color: $text-primary;
    font-size: $font-md;
    i { margin-right: 4px; }
  }
}

/* 订单商品行 */
.order-items {
  background: $bg-section;
  border-radius: $radius-sm;
  padding: $spacing-sm $spacing-md;
  margin-bottom: $spacing-md;
}

.order-item-row {
  display: flex;
  align-items: center;
  padding: $spacing-xs 0;
  font-size: $font-sm;
  color: $text-regular;
  gap: $spacing-sm;

  &:not(:last-child) {
    border-bottom: 1px dashed $border-light;
  }

  .item-name {
    flex: 1;
    font-weight: 500;
    color: $text-primary;
  }
  .item-price {
    width: 50px;
    text-align: right;
    color: $text-secondary;
  }
  .item-qty {
    width: 30px;
    text-align: center;
    color: $text-secondary;
  }
  .item-subtotal {
    width: 60px;
    text-align: right;
    font-weight: 600;
    color: $primary-color;
  }
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.order-meta {
  display: flex;
  gap: $spacing-lg;
  font-size: $font-sm;
  color: $text-secondary;
  i { margin-right: 4px; }
}

.order-total {
  font-size: $font-lg;
}

.order-steps {
  margin-top: $spacing-md;
  padding-top: $spacing-md;
  border-top: 1px dashed $border-light;
}

.empty-state {
  text-align: center;
  padding: $spacing-xxl;
  .empty-icon {
    font-size: 48px;
    color: $text-placeholder;
    display: block;
    margin-bottom: $spacing-md;
  }
  p { color: $text-secondary; }
}
</style>
