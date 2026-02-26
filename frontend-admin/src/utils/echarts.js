/**
 * ECharts 按需引入模块
 *
 * 完整引入 echarts 约 800KB（gzip 后约 250KB），按需引入可减少至约 300KB。
 * 本项目使用的图表类型：折线图、柱状图、饼图、面积图
 *
 * 如需新增图表类型，在此文件中添加对应的 import 和 use 即可。
 * 参考文档：https://echarts.apache.org/handbook/zh/basics/import
 */

// 核心模块（必须）
import * as echarts from 'echarts/core'

// 图表类型
import { LineChart, BarChart, PieChart } from 'echarts/charts'

// 组件（按需选择）
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DatasetComponent
} from 'echarts/components'

// 渲染器 - Canvas 性能更好，SVG 适合少量图表
import { CanvasRenderer } from 'echarts/renderers'

// 注册所需模块
echarts.use([
  // 图表
  LineChart,
  BarChart,
  PieChart,
  // 组件
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent,
  DatasetComponent,
  // 渲染器
  CanvasRenderer
])

export default echarts
