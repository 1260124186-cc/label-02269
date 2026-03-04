const { defineConfig } = require('@vue/cli-service')
const CompressionPlugin = require('compression-webpack-plugin')
const isProduction = process.env.NODE_ENV === 'production'

module.exports = defineConfig({
  transpileDependencies: true,
  lintOnSave: false,
  devServer: {
    port: 8081,
    host: '0.0.0.0'
  },
  css: {
    loaderOptions: {
      scss: {
        additionalData: `@use "@/styles/variables.scss" as *;`
      }
    }
  },

  // 生产环境不生成 source map，减少构建体积
  productionSourceMap: false,

  /**
   * Webpack 性能优化配置
   * 1. splitChunks - 将第三方库拆分为独立 chunk，利用浏览器缓存
   * 2. 路由懒加载的组件会自动生成独立 chunk（已在 router/index.js 中配置）
   * 3. Gzip 压缩 - 生产环境预压缩静态资源
   */
  configureWebpack: config => {
    const plugins = []

    // 生产环境启用 Gzip 预压缩
    if (isProduction) {
      plugins.push(
        new CompressionPlugin({
          algorithm: 'gzip',
          test: /\.(js|css|html|svg|json)$/,
          threshold: 10240, // 大于 10KB 才压缩
          minRatio: 0.8,
          deleteOriginalAssets: false // 保留原文件，Nginx 可按需选择
        })
      )
    }

    return {
      plugins,
      optimization: {
        splitChunks: {
          chunks: 'all',
          maxInitialRequests: 6,
          maxAsyncRequests: 8,
          minSize: 20000,
          cacheGroups: {
            // Element UI 单独打包（约 700KB gzip 后约 180KB）
            elementUI: {
              name: 'chunk-element-ui',
              test: /[\\/]node_modules[\\/]element-ui/,
              priority: 30,
              reuseExistingChunk: true
            },
            // ECharts 单独打包（体积最大，按需引入后约 300KB）
            echarts: {
              name: 'chunk-echarts',
              test: /[\\/]node_modules[\\/](echarts|zrender)/,
              priority: 25,
              reuseExistingChunk: true
            },
            // Vue 全家桶（vue + vuex + vue-router + vue-i18n）
            vue: {
              name: 'chunk-vue',
              test: /[\\/]node_modules[\\/](vue|vuex|vue-router|vue-i18n)/,
              priority: 20,
              reuseExistingChunk: true
            },
            // Axios 及其他工具库
            libs: {
              name: 'chunk-libs',
              test: /[\\/]node_modules[\\/]/,
              priority: 10,
              reuseExistingChunk: true,
              minChunks: 2
            }
          }
        }
      },
      // 生产环境性能提示
      performance: isProduction ? {
        hints: 'warning',
        maxEntrypointSize: 512000,  // 入口文件 500KB 警告
        maxAssetSize: 1024000       // 单个资源 1MB 警告
      } : false
    }
  },

  /**
   * 生产环境额外优化
   * - 移除 console.log 和 debugger
   * - 图片内联优化
   */
  chainWebpack: config => {
    // 生产环境移除 console
    if (isProduction) {
      config.optimization.minimizer('terser').tap(args => {
        args[0].terserOptions.compress = {
          ...args[0].terserOptions.compress,
          drop_console: true,
          drop_debugger: true,
          pure_funcs: ['console.log', 'console.info']
        }
        return args
      })
    }

    // 图片资源优化 - 小于 8KB 的图片内联为 base64
    config.module
      .rule('images')
      .set('parser', {
        dataUrlCondition: {
          maxSize: 8 * 1024 // 8KB
        }
      })

    // SVG 优化 - 小于 4KB 的 SVG 内联
    config.module
      .rule('svg')
      .set('parser', {
        dataUrlCondition: {
          maxSize: 4 * 1024
        }
      })

    // 生产环境：为 chunk 添加内容哈希，利用长期缓存
    if (isProduction) {
      config.output
        .filename('js/[name].[contenthash:8].js')
        .chunkFilename('js/[name].[contenthash:8].js')
    }
  }
})
