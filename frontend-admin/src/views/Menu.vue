<template>
  <div class="menu-page page-container">
    <h3 class="section-title">饮品菜单</h3>

    <!-- 筛选区 -->
    <div class="card-section filter-bar">
      <el-row :gutter="16" type="flex" align="middle">
        <el-col :span="6">
          <el-input v-model="search" placeholder="搜索饮品名称" prefix-icon="el-icon-search" clearable @input="handleFilter"></el-input>
        </el-col>
        <el-col :span="5">
          <el-select v-model="filterCategory" placeholder="选择分类" clearable @change="handleFilter">
            <el-option v-for="cat in categories" :key="cat.id" :label="cat.icon + ' ' + cat.name" :value="cat.id"></el-option>
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select v-model="sortBy" placeholder="排序方式" @change="handleFilter">
            <el-option label="默认排序" value="default"></el-option>
            <el-option label="价格从低到高" value="priceAsc"></el-option>
            <el-option label="价格从高到低" value="priceDesc"></el-option>
            <el-option label="销量最高" value="sales"></el-option>
            <el-option label="评分最高" value="rating"></el-option>
          </el-select>
        </el-col>
        <el-col :span="5">
          <div class="price-filter">
            <el-input-number v-model="priceRange[0]" :min="0" :max="priceRange[1]" size="small" controls-position="right" placeholder="最低价" @change="handleFilter"></el-input-number>
            <span class="price-sep">-</span>
            <el-input-number v-model="priceRange[1]" :min="priceRange[0]" :max="50" size="small" controls-position="right" placeholder="最高价" @change="handleFilter"></el-input-number>
          </div>
        </el-col>
        <el-col :span="4">
          <span class="price-label">价格: ¥{{ priceRange[0] }} - ¥{{ priceRange[1] }}</span>
        </el-col>
      </el-row>
    </div>

    <!-- 视图切换 -->
    <div class="view-toggle">
      <el-radio-group v-model="viewMode" size="small">
        <el-radio-button label="card"><i class="el-icon-menu"></i> 卡片</el-radio-button>
        <el-radio-button label="table"><i class="el-icon-s-grid"></i> 表格</el-radio-button>
      </el-radio-group>
      <span class="result-count">共 {{ filteredDrinks.length }} 款饮品</span>
    </div>

    <!-- 卡片视图 - 使用 CSS Grid 实现响应式折行和等高 -->
    <div v-if="viewMode === 'card'" class="card-view">
      <div class="menu-card-grid">
        <div class="menu-card-col" v-for="drink in paginatedDrinks" :key="drink.id">
          <el-card shadow="hover" class="menu-drink-card" :body-style="{ padding: '0' }">
            <div class="drink-img" :style="{ background: getDrinkBg(drink.category) }">
              <img v-lazy-img="drink.image" :alt="drink.name" class="drink-real-img" />
              <div class="drink-tags">
                <el-tag v-if="drink.isNew" size="mini" type="danger">新品</el-tag>
                <el-tag v-if="drink.isHot" size="mini" type="warning">热卖</el-tag>
              </div>
            </div>
            <div class="drink-body">
              <h4>{{ drink.name }}</h4>
              <p class="desc">{{ drink.description }}</p>
              <div class="meta-row">
                <span class="price">¥{{ drink.price }}</span>
                <span class="sales">月售{{ drink.sales }}</span>
              </div>
              <el-button type="primary" size="small" round @click="openOrder(drink)">
                <i class="el-icon-shopping-cart-2"></i> 加入购物车
              </el-button>
            </div>
          </el-card>
        </div>
      </div>
    </div>

    <!-- 表格视图 -->
    <div v-else class="card-section">
      <el-table :data="paginatedDrinks" stripe style="width: 100%" :header-cell-style="{ background: '#faf7f4' }">
        <el-table-column type="index" label="#" width="50"></el-table-column>
        <el-table-column label="饮品" min-width="200">
          <template slot-scope="{ row }">
            <div class="table-drink-info">
              <div class="table-drink-icon" :style="{ background: getDrinkBg(row.category) }">
                <img v-lazy-img="row.image" :alt="row.name" class="table-drink-img" />
              </div>
              <div>
                <div class="table-drink-name">
                  {{ row.name }}
                  <el-tag v-if="row.isNew" size="mini" type="danger">新</el-tag>
                  <el-tag v-if="row.isHot" size="mini" type="warning">热</el-tag>
                </div>
                <div class="table-drink-desc">{{ row.description }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="categoryName" label="分类" width="100">
          <template slot-scope="{ row }">
            <el-tag size="small" effect="plain">{{ row.categoryName }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="价格" width="120" sortable>
          <template slot-scope="{ row }">
            <span class="price-text">¥{{ row.price }}</span>
            <span style="text-decoration:line-through;color:#bdc3c7;font-size:12px;margin-left:4px">¥{{ row.originalPrice }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="sales" label="月销量" width="100" sortable></el-table-column>
        <el-table-column label="评分" width="100" sortable prop="rating">
          <template slot-scope="{ row }">
            <span style="color:#f39c12">★</span> {{ row.rating }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template slot-scope="{ row }">
            <el-button type="primary" size="mini" round @click="openOrder(row)">加入购物车</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 分页 -->
    <div class="pagination-wrap">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next"
        :total="filteredDrinks.length"
        :page-size="pageSize"
        :page-sizes="[8, 12, 16]"
        :current-page.sync="currentPage"
        @size-change="pageSize = $event; currentPage = 1"
      ></el-pagination>
    </div>

    <!-- 点单弹窗 -->
    <el-dialog :title="'加入购物车 - ' + (orderDrink ? orderDrink.name : '')" :visible.sync="orderVisible" width="480px" :close-on-click-modal="false">
      <div v-if="orderDrink" class="order-dialog order-dialog-body">
        <div class="order-drink-header">
          <div class="order-drink-icon" :style="{ background: getDrinkBg(orderDrink.category) }">
            <img v-lazy-img="orderDrink.image" :alt="orderDrink.name" class="order-drink-img" />
          </div>
          <div>
            <h3>{{ orderDrink.name }}</h3>
            <p>{{ orderDrink.description }}</p>
          </div>
        </div>
        <el-form label-width="80px" class="order-form">
          <el-form-item label="杯型">
            <el-radio-group v-model="orderForm.size">
              <el-radio-button v-for="s in sizeOptions" :key="s.value" :label="s.value">
                {{ s.label }} <span v-if="s.extra">+¥{{ s.extra }}</span>
              </el-radio-button>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="甜度">
            <el-radio-group v-model="orderForm.sugar" size="small">
              <el-radio-button v-for="s in sugarOptions" :key="s.value" :label="s.value">{{ s.label }}</el-radio-button>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="温度">
            <el-radio-group v-model="orderForm.ice" size="small">
              <el-radio-button v-for="s in iceOptions" :key="s.value" :label="s.value">{{ s.label }}</el-radio-button>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="数量">
            <el-input-number v-model="orderForm.quantity" :min="1" :max="20" size="small" controls-position="right"></el-input-number>
          </el-form-item>
          <el-form-item label="备注">
            <el-input v-model="orderForm.remark" placeholder="如有特殊要求请备注" size="small"></el-input>
          </el-form-item>
        </el-form>
        <div class="order-total">
          合计：<span class="price-text">¥{{ orderTotal }}</span>
        </div>
      </div>
      <span slot="footer">
        <el-button @click="orderVisible = false">取消</el-button>
        <el-button type="primary" :loading="addingCart" @click="confirmOrder">加入购物车</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { categories, sizeOptions, sugarOptions, iceOptions } from '@/mock/data'

export default {
  name: 'MenuView',
  data() {
    return {
      categories,
      sizeOptions,
      sugarOptions,
      iceOptions,
      search: '',
      filterCategory: null,
      sortBy: 'default',
      priceRange: [0, 50],
      viewMode: 'card',
      currentPage: 1,
      pageSize: 8,
      orderVisible: false,
      orderDrink: null,
      addingCart: false,
      orderForm: {
        size: 'medium',
        sugar: 'seventy',
        ice: 'normal',
        quantity: 1,
        remark: ''
      }
    }
  },
  computed: {
    /** 获取所有上架中的饮品（从 Vuex getter 获取） */
    allDrinks() {
      return this.$store.getters.activeDrinks
    },
    /**
     * 根据搜索关键词、分类、价格区间、排序方式过滤并排序饮品列表
     * 过滤链：关键词搜索 → 分类筛选 → 价格区间 → 排序
     */
    filteredDrinks() {
      let list = [...this.allDrinks]
      if (this.search) {
        list = list.filter(d => d.name.includes(this.search))
      }
      if (this.filterCategory) {
        list = list.filter(d => d.category === this.filterCategory)
      }
      list = list.filter(d => d.price >= this.priceRange[0] && d.price <= this.priceRange[1])
      if (this.sortBy === 'priceAsc') list.sort((a, b) => a.price - b.price)
      else if (this.sortBy === 'priceDesc') list.sort((a, b) => b.price - a.price)
      else if (this.sortBy === 'sales') list.sort((a, b) => b.sales - a.sales)
      else if (this.sortBy === 'rating') list.sort((a, b) => b.rating - a.rating)
      return list
    },
    paginatedDrinks() {
      const start = (this.currentPage - 1) * this.pageSize
      return this.filteredDrinks.slice(start, start + this.pageSize)
    },
    /**
     * 计算当前点单的总价
     * 总价 = (饮品基础价 + 杯型加价) × 数量
     */
    orderTotal() {
      if (!this.orderDrink) return 0
      const sizeExtra = this.sizeOptions.find(s => s.value === this.orderForm.size)?.extra || 0
      return ((this.orderDrink.price + sizeExtra) * this.orderForm.quantity).toFixed(2)
    }
  },
  created() {
    const cat = this.$route.query.category
    if (cat) this.filterCategory = Number(cat)
    const drinkId = this.$route.query.drinkId
    if (drinkId) {
      const drink = this.allDrinks.find(d => d.id === Number(drinkId))
      if (drink) {
        this.$nextTick(() => { this.openOrder(drink) })
      }
    }
  },
  methods: {
    /** 筛选条件变更时重置分页到第一页 */
    handleFilter() {
      this.currentPage = 1
    },
    /**
     * 根据饮品分类 ID 返回对应的渐变背景色
     * 用于卡片和表格中饮品图片的背景装饰
     * @param {number} categoryId - 分类 ID
     * @returns {string} CSS 渐变背景值
     */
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
    /**
     * 获取分类的 emoji 图标
     * @param {number} categoryId - 分类 ID
     * @returns {string} emoji 图标
     */
    getCategoryIcon(categoryId) {
      const cat = this.categories.find(c => c.id === categoryId)
      return cat ? cat.icon : '🧋'
    },
    /**
     * 打开点单弹窗，初始化规格选项为默认值
     * @param {Object} drink - 选中的饮品对象
     */
    openOrder(drink) {
      this.orderDrink = drink
      this.orderForm = { size: 'medium', sugar: 'seventy', ice: 'normal', quantity: 1, remark: '' }
      this.orderVisible = true
    },
    /**
     * 确认加入购物车
     * 将选中的饮品及规格（杯型/甜度/温度/数量）组装后提交到 Vuex
     * 模拟 500ms 延迟以展示 loading 效果
     */
    confirmOrder() {
      this.addingCart = true
      const sizeLabel = this.sizeOptions.find(s => s.value === this.orderForm.size)?.label || '中杯'
      const sizeExtra = this.sizeOptions.find(s => s.value === this.orderForm.size)?.extra || 0
      setTimeout(() => {
        this.$store.dispatch('addToCart', {
          id: this.orderDrink.id,
          name: this.orderDrink.name,
          price: this.orderDrink.price + sizeExtra,
          size: sizeLabel,
          sugar: this.sugarOptions.find(s => s.value === this.orderForm.sugar)?.label || '',
          ice: this.iceOptions.find(s => s.value === this.orderForm.ice)?.label || '',
          image: this.orderDrink.image,
          quantity: this.orderForm.quantity,
          remark: this.orderForm.remark
        })
        this.$message.success(`已将 ${this.orderForm.quantity} 杯 ${this.orderDrink.name} 加入购物车`)
        this.addingCart = false
        this.orderVisible = false
      }, 500)
    }
  }
}
</script>

<style lang="scss" scoped>
.filter-bar {
  margin-bottom: $spacing-md;
  .el-select { width: 100%; }
}

.price-label {
  font-size: $font-sm;
  color: $text-secondary;
}

.price-filter {
  display: flex;
  align-items: center;
  gap: 4px;
  .el-input-number {
    width: 90px;
  }
  .price-sep {
    color: $text-secondary;
    font-size: $font-sm;
  }
}

.view-toggle {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: $spacing-md;
  .result-count {
    font-size: $font-sm;
    color: $text-secondary;
  }
}

/* 卡片网格 - 响应式折行和等高 */
.menu-card-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: $spacing-md;
}

.menu-card-col {
  display: flex;
}

.menu-drink-card {
  width: 100%;
  display: flex;
  flex-direction: column;
  margin-bottom: 0;
  .drink-img {
    height: 140px;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    .drink-emoji { font-size: 56px; }
    .drink-real-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .drink-tags {
      position: absolute;
      top: $spacing-sm;
      left: $spacing-sm;
      display: flex;
      gap: 4px;
    }
  }
  .drink-body {
    padding: $spacing-md;
    flex: 1;
    display: flex;
    flex-direction: column;
    h4 {
      font-size: $font-lg;
      color: $text-primary;
      margin-bottom: $spacing-xs;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .desc {
      font-size: $font-xs;
      color: $text-secondary;
      margin-bottom: $spacing-sm;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .meta-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: $spacing-sm;
      .price {
        color: $primary-color;
        font-size: $font-xl;
        font-weight: 700;
        white-space: nowrap;
      }
      .sales {
        font-size: $font-xs;
        color: $text-secondary;
        white-space: nowrap;
      }
    }
    .el-button { width: 100%; margin-top: auto; }
  }
}

/* 表格内饮品信息 */
.table-drink-info {
  display: flex;
  align-items: center;
  gap: $spacing-sm;
}
.table-drink-icon {
  width: 40px;
  height: 40px;
  border-radius: $radius-sm;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
  overflow: hidden;
  .table-drink-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}
.table-drink-name {
  font-weight: 600;
  color: $text-primary;
  .el-tag { margin-left: 4px; }
}
.table-drink-desc {
  font-size: $font-xs;
  color: $text-secondary;
}

.pagination-wrap {
  display: flex;
  justify-content: center;
  margin-top: $spacing-lg;
}

/* 点单弹窗 - 规格选择组件美化、高度统一 */
.order-dialog-body {
  .order-form {
    ::v-deep .el-form-item__label {
      color: $text-primary;
      font-weight: 600;
      font-size: $font-md;
      padding-right: 12px;
    }
    ::v-deep .el-form-item {
      margin-bottom: $spacing-lg;
    }
    ::v-deep .el-form-item__content .el-radio-group {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    ::v-deep .el-radio-button {
      margin: 0;
      .el-radio-button__inner {
        min-height: 38px;
        line-height: 36px;
        padding: 0 16px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: $radius-md;
        border: 1px solid $border-light;
        background: $bg-section;
        color: $text-regular;
        font-size: $font-sm;
        transition: all 0.2s ease;
        box-shadow: none;
      }
      &:not(:first-child) .el-radio-button__inner {
        margin-left: 0;
      }
      &.is-active .el-radio-button__inner {
        background: linear-gradient(135deg, $primary-color, $primary-light);
        border-color: $primary-color;
        color: #fff;
        box-shadow: 0 2px 8px rgba(231, 76, 60, 0.25);
      }
      &:hover:not(.is-active) .el-radio-button__inner {
        border-color: $primary-color;
        color: $primary-color;
        background: rgba(231, 76, 60, 0.06);
      }
    }
    ::v-deep .el-input-number {
      width: 130px;
      .el-input__inner {
        padding-left: 12px;
        padding-right: 36px;
      }
    }
  }
}
.order-dialog {
  .order-drink-header {
    display: flex;
    align-items: center;
    gap: $spacing-md;
    margin-bottom: $spacing-lg;
    padding-bottom: $spacing-md;
    border-bottom: 1px solid $border-light;
    h3 { font-size: $font-lg; color: $text-primary; }
    p { font-size: $font-sm; color: $text-secondary; }
  }
  .order-drink-icon {
    width: 60px;
    height: 60px;
    border-radius: $radius-md;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32px;
    flex-shrink: 0;
    overflow: hidden;
    .order-drink-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
  .order-total {
    text-align: right;
    font-size: $font-lg;
    padding-top: $spacing-md;
    border-top: 1px solid $border-light;
  }
}

/* ===== 响应式适配 ===== */

/* 平板（<= 992px） */
@media screen and (max-width: 992px) {
  .menu-card-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  .filter-bar .el-row {
    flex-wrap: wrap;
    .el-col {
      margin-bottom: $spacing-sm;
    }
  }
}

/* 手机（<= 768px） */
@media screen and (max-width: 768px) {
  .menu-card-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: $spacing-sm;
  }
  .filter-bar {
    .el-row {
      flex-wrap: wrap;
    }
  }
  .price-filter {
    .el-input-number {
      width: 70px;
    }
  }
}

/* 超小屏幕（<= 480px） */
@media screen and (max-width: 480px) {
  .menu-card-grid {
    grid-template-columns: 1fr;
  }
}
</style>
