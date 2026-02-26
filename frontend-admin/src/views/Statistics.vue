<template>
  <div class="statistics-page page-container">
    <h3 class="section-title">数据统计</h3>

    <!-- 顶部数据卡片 -->
    <el-row :gutter="16" class="stat-cards">
      <el-col :span="6" v-for="item in summaryCards" :key="item.label">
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
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="16">
      <el-col :span="16">
        <div class="card-section">
          <div class="chart-header">
            <h4 class="chart-title">近8周各品类销量趋势</h4>
            <el-radio-group v-model="chartType" size="mini">
              <el-radio-button label="line">折线图</el-radio-button>
              <el-radio-button label="bar">柱状图</el-radio-button>
              <el-radio-button label="area">面积图</el-radio-button>
            </el-radio-group>
          </div>
          <div ref="weeklyChart" class="chart-box"></div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="card-section">
          <h4 class="chart-title">品类销量占比</h4>
          <div ref="pieChart" class="chart-box"></div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="16">
      <el-col :span="12">
        <div class="card-section">
          <h4 class="chart-title">本周每日销量</h4>
          <div ref="dailyChart" class="chart-box"></div>
        </div>
      </el-col>
      <el-col :span="12">
        <div class="card-section">
          <h4 class="chart-title">热门饮品 TOP 5</h4>
          <div ref="topChart" class="chart-box"></div>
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
import * as echarts from 'echarts'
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
      topChartInstance: null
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
      this.renderWeeklyChart()
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.renderWeeklyChart()
      this.renderPieChart()
      this.renderDailyChart()
      this.renderTopChart()
    })
    window.addEventListener('resize', this.handleResize)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
    this.weeklyChartInstance?.dispose()
    this.pieChartInstance?.dispose()
    this.dailyChartInstance?.dispose()
    this.topChartInstance?.dispose()
  },
  methods: {
    handleResize() {
      this.weeklyChartInstance?.resize()
      this.pieChartInstance?.resize()
      this.dailyChartInstance?.resize()
      this.topChartInstance?.resize()
    },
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
.stat-cards {
  margin-bottom: $spacing-lg;
}

.summary-card {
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
  }
  .summary-label {
    font-size: $font-sm;
    opacity: 0.9;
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
}
</style>
