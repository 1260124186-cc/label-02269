<template>
  <div class="statistics-page page-container">
    <h3 class="section-title">数据统计</h3>

    <!-- 顶部数据卡片 - 使用 CSS Grid 响应式 -->
    <div class="stat-cards-grid">
      <div class="stat-card-col" v-for="item in summaryCards" :key="item.label">
        <div class="summary-card" :style="{ background: item.bg }">
          <div class="summary-icon"><i :class="item.icon"></i></div>
          <div class="summary-info">
            <div class="summary-value">{{ item.value }}</div>
            <div class="summary-label">{{ item.label }}</div>
          </div>
          <div class="summary-trend" :class="item.up ? 'up' : 'down'">
            <i :class="item.up ? 'el-icon-top' : 'el-icon-bottom'"></i>
            {{ item.trend }}
          </div>
        </div>
      </div>
    </div>

    <!-- 图表区域 - 使用 IntersectionObserver 懒加载 -->
    <el-row :gutter="16" class="chart-row">
      <el-col :span="16">
        <div class="card-section chart-card" ref="weeklyChartWrap" data-chart="weekly">
          <div class="chart-header">
            <h4 class="chart-title">近8周各品类销量趋势</h4>
            <el-radio-group v-model="chartType" size="mini">
              <el-radio-button label="line">折线图</el-radio-button>
              <el-radio-button label="bar">柱状图</el-radio-button>
              <el-radio-button label="area">面积图</el-radio-button>
            </el-radio-group>
          </div>
          <div ref="weeklyChart" class="chart-box">
            <div v-if="!chartLoaded.weekly" class="chart-placeholder">
              <i class="el-icon-data-line"></i>
              <span>图表加载中...</span>
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="card-section chart-card" ref="pieChartWrap" data-chart="pie">
          <h4 class="chart-title">品类销量占比</h4>
          <div ref="pieChart" class="chart-box">
            <div v-if="!chartLoaded.pie" class="chart-placeholder">
              <i class="el-icon-pie-chart"></i>
              <span>图表加载中...</span>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="chart-row">
      <el-col :span="12">
        <div class="card-section chart-card" ref="dailyChartWrap" data-chart="daily">
          <h4 class="chart-title">本周每日销量</h4>
          <div ref="dailyChart" class="chart-box">
            <div v-if="!chartLoaded.daily" class="chart-placeholder">
              <i class="el-icon-s-data"></i>
              <span>图表加载中...</span>
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="12">
        <div class="card-section chart-card" ref="topChartWrap" data-chart="top">
          <h4 class="chart-title">热门饮品 TOP 5</h4>
          <div ref="topChart" class="chart-box">
            <div v-if="!chartLoaded.top" class="chart-placeholder">
              <i class="el-icon-s-marketing"></i>
              <span>图表加载中...</span>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 销量明细表格 -->
    <div class="card-section">
      <h4 class="chart-title" style="margin-bottom:16px">品类销量明细</h4>
      <el-table :data="categoryStats" stripe :header-cell-style="{ background: '#faf7f4', fontWeight: '600' }">
        <el-table-column type="index" label="#" width="50"></el-table-column>
        <el-table-column prop="name" label="品类名称" min-width="120"></el-table-column>
        <el-table-column v-for="(week, idx) in salesData.weeks" :key="idx" :label="week" :prop="'w' + idx" min-width="80">
          <template slot-scope="{ row }">{{ row.data[idx] }}</template>
        </el-table-column>
        <el-table-column label="总计" min-width="80">
          <template slot-scope="{ row }">
            <span style="font-weight:700;color:#e74c3c">{{ row.total }}</span>
          </template>
        </el-table-column>
        <el-table-column label="趋势" min-width="80">
          <template slot-scope="{ row }">
            <span :style="{ color: row.data[7] >= row.data[6] ? '#27ae60' : '#e74c3c' }">
              <i :class="row.data[7] >= row.data[6] ? 'el-icon-top' : 'el-icon-bottom'"></i>
              {{ Math.abs(row.data[7] - row.data[6]) }}
            </span>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>
import echarts from '@/utils/echarts'
import { salesData, dailySales, drinks } from '@/mock/data'

export default {
  name: 'StatisticsView',
  data() {
    return {
      salesData,
      dailySales,
      chartType: 'line',
      summaryCards: [
        { label: '本周总销量', value: '2,156', icon: 'el-icon-goods', bg: 'linear-gradient(135deg, #e74c3c, #ff6b6b)', trend: '12.5%', up: true },
        { label: '本周营收', value: '¥38,920', icon: 'el-icon-money', bg: 'linear-gradient(135deg, #f39c12, #f5576c)', trend: '8.3%', up: true },
        { label: '新增用户', value: '356', icon: 'el-icon-user', bg: 'linear-gradient(135deg, #4facfe, #00f2fe)', trend: '5.2%', up: true },
        { label: '客单价', value: '¥18.5', icon: 'el-icon-data-line', bg: 'linear-gradient(135deg, #43e97b, #38f9d7)', trend: '2.1%', up: false }
      ],
      weeklyChartInstance: null,
      pieChartInstance: null,
      dailyChartInstance: null,
      topChartInstance: null,
      /** 记录每个图表是否已懒加载渲染 */
      chartLoaded: {
        weekly: false,
        pie: false,
        daily: false,
        top: false
      },
      /** IntersectionObserver 实例 */
      chartObserver: null
    }
  },
  computed: {
    categoryStats() {
      return this.salesData.series.map(s => ({
        name: s.name,
        data: s.data,
        total: s.data.reduce((a, b) => a + b, 0)
      }))
    }
  },
  watch: {
    chartType() {
      // 仅在图表已懒加载完成时才重新渲染
      if (this.chartLoaded.weekly) {
        this.renderWeeklyChart()
      }
    }
  },
  mounted() {
    /**
     * 使用 IntersectionObserver 实现图表懒加载
     * 当图表容器进入视口时才初始化 ECharts 实例并渲染
     * 减少首屏渲染开销，提升页面加载速度
     */
    this.chartObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const chartName = entry.target.dataset.chart
          if (chartName && !this.chartLoaded[chartName]) {
            this.chartLoaded[chartName] = true
            this.$nextTick(() => {
              this.renderChartByName(chartName)
            })
            this.chartObserver.unobserve(entry.target)
          }
        }
      })
    }, {
      rootMargin: '100px'
    })

    const wrapRefs = ['weeklyChartWrap', 'pieChartWrap', 'dailyChartWrap', 'topChartWrap']
    wrapRefs.forEach(ref => {
      if (this.$refs[ref]) {
        this.chartObserver.observe(this.$refs[ref])
      }
    })

    window.addEventListener('resize', this.handleResize)

    // 使用 ResizeObserver 监听图表容器尺寸变化（CSS 断点切换时触发）
    this.chartResizeObserver = new ResizeObserver(() => {
      this.resizeAllCharts()
    })
    const chartRefs = ['weeklyChart', 'pieChart', 'dailyChart', 'topChart']
    chartRefs.forEach(ref => {
      if (this.$refs[ref]) {
        this.chartResizeObserver.observe(this.$refs[ref])
      }
    })
  },
  beforeDestroy() {
    if (this.chartObserver) {
      this.chartObserver.disconnect()
      this.chartObserver = null
    }
    if (this.chartResizeObserver) {
      this.chartResizeObserver.disconnect()
      this.chartResizeObserver = null
    }
    if (this._resizeTimer) clearTimeout(this._resizeTimer)
    window.removeEventListener('resize', this.handleResize)
    this.weeklyChartInstance?.dispose()
    this.pieChartInstance?.dispose()
    this.dailyChartInstance?.dispose()
    this.topChartInstance?.dispose()
  },
  methods: {
    /** 窗口 resize 时同步调整所有图表尺寸 */
    handleResize() {
      if (this._resizeTimer) clearTimeout(this._resizeTimer)
      this._resizeTimer = setTimeout(() => {
        this.resizeAllCharts()
      }, 100)
    },
    /** 立即 resize 所有图表实例 */
    resizeAllCharts() {
      this.weeklyChartInstance?.resize()
      this.pieChartInstance?.resize()
      this.dailyChartInstance?.resize()
      this.topChartInstance?.resize()
    },
    /**
     * 根据图表名称调用对应的渲染方法
     * 供 IntersectionObserver 回调使用
     */
    renderChartByName(name) {
      const map = {
        weekly: 'renderWeeklyChart',
        pie: 'renderPieChart',
        daily: 'renderDailyChart',
        top: 'renderTopChart'
      }
      if (map[name] && typeof this[map[name]] === 'function') {
        this[map[name]]()
      }
    },
    /**
     * 渲染周销量趋势图（支持折线/柱状/面积三种图表类型切换）
     * 面积图实际是带 areaStyle 的折线图
     */
    renderWeeklyChart() {
      if (!this.weeklyChartInstance) {
        this.weeklyChartInstance = echarts.init(this.$refs.weeklyChart)
      }
      const colors = ['#e74c3c', '#f39c12', '#3498db', '#2ecc71', '#9b59b6', '#1abc9c']
      const series = this.salesData.series.map((s, i) => ({
        name: s.name,
        type: this.chartType === 'area' ? 'line' : this.chartType,
        data: s.data,
        smooth: true,
        areaStyle: this.chartType === 'area' ? { opacity: 0.15 } : undefined,
        itemStyle: { color: colors[i] }
      }))
      this.weeklyChartInstance.setOption({
        tooltip: { trigger: 'axis' },
        legend: { bottom: 0 },
        grid: { top: 20, right: 20, bottom: 40, left: 50 },
        xAxis: { type: 'category', data: this.salesData.weeks, boundaryGap: this.chartType === 'bar' },
        yAxis: { type: 'value' },
        series
      }, true)
    },
    /** 渲染品类销量占比环形饼图 */
    renderPieChart() {
      this.pieChartInstance = echarts.init(this.$refs.pieChart)
      const data = this.salesData.series.map(s => ({
        name: s.name,
        value: s.data.reduce((a, b) => a + b, 0)
      }))
      this.pieChartInstance.setOption({
        tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
        legend: { bottom: 0, type: 'scroll' },
        color: ['#e74c3c', '#f39c12', '#3498db', '#2ecc71', '#9b59b6', '#1abc9c'],
        series: [{
          type: 'pie',
          radius: ['40%', '65%'],
          center: ['50%', '45%'],
          label: { formatter: '{b}\n{d}%', fontSize: 12 },
          data,
          emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.2)' } }
        }]
      })
    },
    /** 渲染本周每日销量柱状图（渐变色柱体） */
    renderDailyChart() {
      this.dailyChartInstance = echarts.init(this.$refs.dailyChart)
      this.dailyChartInstance.setOption({
        tooltip: { trigger: 'axis' },
        grid: { top: 20, right: 20, bottom: 30, left: 50 },
        xAxis: { type: 'category', data: this.dailySales.days },
        yAxis: { type: 'value' },
        series: [{
          type: 'bar',
          data: this.dailySales.data,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#e74c3c' },
              { offset: 1, color: '#f39c12' }
            ]),
            borderRadius: [6, 6, 0, 0]
          },
          barWidth: '40%'
        }]
      })
    },
    /** 渲染热门饮品 TOP5 水平条形图（按销量降序取前5，再反转以便最高的在最上方） */
    renderTopChart() {
      this.topChartInstance = echarts.init(this.$refs.topChart)
      const top5 = [...drinks].sort((a, b) => b.sales - a.sales).slice(0, 5).reverse()
      this.topChartInstance.setOption({
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { top: 10, right: 40, bottom: 10, left: 100 },
        xAxis: { type: 'value' },
        yAxis: { type: 'category', data: top5.map(d => d.name) },
        series: [{
          type: 'bar',
          data: top5.map(d => d.sales),
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: '#e74c3c' },
              { offset: 1, color: '#f39c12' }
            ]),
            borderRadius: [0, 6, 6, 0]
          },
          barWidth: '50%',
          label: { show: true, position: 'right', formatter: '{c}' }
        }]
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.stat-cards-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: $spacing-md;
  margin-bottom: $spacing-lg;
}

.stat-card-col {
  display: flex;
}

.summary-card {
  width: 100%;
  display: flex;
  align-items: center;
  padding: $spacing-lg;
  border-radius: $radius-md;
  color: #fff;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
  cursor: pointer;
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0,0,0,0.2);
  }
  &:hover .summary-icon {
    transform: scale(1.1);
  }
  .summary-icon {
    width: 48px;
    height: 48px;
    background: rgba(255,255,255,0.2);
    border-radius: $radius-md;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    margin-right: $spacing-md;
    transition: transform 0.3s ease;
  }
  .summary-info { flex: 1; }
  .summary-value {
    font-size: $font-xxl;
    font-weight: 700;
    white-space: nowrap;
  }
  .summary-label {
    font-size: $font-sm;
    opacity: 0.9;
    white-space: nowrap;
  }
  .summary-trend {
    font-size: $font-sm;
    background: rgba(255,255,255,0.2);
    padding: 2px 8px;
    border-radius: 12px;
    &.up { color: #d4efdf; }
    &.down { color: #fadbd8; }
  }
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: $spacing-md;
}

.chart-title {
  font-size: $font-lg;
  font-weight: 600;
  color: $text-primary;
}

.chart-box {
  height: 320px;
  width: 100%;
  position: relative;
  overflow: hidden;
}

/* 图表行等高对齐 */
.chart-row {
  display: flex !important;
  flex-wrap: wrap;
  margin-bottom: 0;
  & > .el-col {
    display: flex;
    min-width: 0;
  }
}

.chart-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  overflow: hidden;
  .chart-box {
    flex: 1;
    height: auto;
    min-height: 280px;
  }
}

/* 图表懒加载占位符 */
.chart-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #bdc3c7;
  i {
    font-size: 36px;
    margin-bottom: 8px;
  }
  span {
    font-size: 13px;
  }
}

/* ===== 响应式适配 ===== */

@media screen and (max-width: 992px) {
  .stat-cards-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .chart-box {
    height: 260px;
  }
  .chart-row > .el-col {
    flex: 0 0 100%;
    max-width: 100%;
  }
}

@media screen and (max-width: 768px) {
  .stat-cards-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: $spacing-sm;
  }
  .summary-card {
    padding: $spacing-md;
    .summary-icon {
      width: 36px;
      height: 36px;
      font-size: 18px;
      margin-right: $spacing-sm;
    }
    .summary-value {
      font-size: $font-xl;
    }
  }
  .chart-box {
    height: 220px;
  }
}
</style>
