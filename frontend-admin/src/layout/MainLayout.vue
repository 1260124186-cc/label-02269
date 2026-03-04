<template>
  <div class="main-layout">
    <header class="layout-header">
      <div class="header-inner">
        <div class="logo" @click="$router.push('/home')">
          <span class="logo-icon">🧋</span>
          <span class="logo-text">冰乐茶饮</span>
        </div>
        <el-menu
          :default-active="activeMenu"
          mode="horizontal"
          class="nav-menu"
          @select="handleMenuSelect"
          background-color="transparent"
          text-color="#4a4a4a"
          active-text-color="#e74c3c"
        >
          <el-menu-item index="/home">
            <i class="el-icon-s-home"></i>首页
          </el-menu-item>
          <el-menu-item index="/menu">
            <i class="el-icon-food"></i>饮品菜单
          </el-menu-item>
          <el-menu-item v-if="isAdmin" index="/manage">
            <i class="el-icon-setting"></i>饮品管理
          </el-menu-item>
          <el-menu-item v-if="isAdmin" index="/statistics">
            <i class="el-icon-data-analysis"></i>数据统计
          </el-menu-item>
          <el-menu-item index="/coupons">
            <i class="el-icon-present"></i>优惠券
          </el-menu-item>
        </el-menu>
        <div class="header-right">
          <el-badge :value="cartCount" :hidden="cartCount === 0" class="cart-badge">
            <el-button
              icon="el-icon-shopping-cart-2"
              circle
              size="small"
              @click="$router.push('/cart')"
            ></el-button>
          </el-badge>
          <el-dropdown trigger="click" @command="handleCommand">
            <div class="user-info">
              <el-avatar :size="32" icon="el-icon-user-solid" style="background:#e74c3c"></el-avatar>
              <span class="user-name">{{ userNickname }}</span>
              <i class="el-icon-arrow-down"></i>
            </div>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item icon="el-icon-tickets" command="orders">我的订单</el-dropdown-item>
              <el-dropdown-item icon="el-icon-present" command="coupons">优惠券</el-dropdown-item>
              <el-dropdown-item icon="el-icon-switch-button" command="logout" divided>退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
      </div>
    </header>
    <main class="layout-main">
      <!--
        keep-alive 缓存常用页面组件实例，避免重复渲染
        include: 仅缓存 Home/Menu/Statistics 等浏览型页面
        exclude: Manage 等管理页面不缓存，确保数据实时性
        max: 最多缓存 5 个组件实例，超出时 LRU 淘汰
      -->
      <keep-alive :include="['HomeView', 'MenuView', 'StatisticsView', 'CouponsView']" :max="5">
        <router-view />
      </keep-alive>
    </main>
    <footer class="layout-footer">
      <div class="footer-inner">
        <div class="footer-brand">
          <span class="logo-icon">🧋</span>
          <span>冰乐茶饮</span>
        </div>
        <div class="footer-links">
          <!-- 占位链接：功能页面待后续开发 -->
          <a href="javascript:void(0)" class="footer-link" @click="$message.info('关于我们页面建设中')">关于我们</a>
          <el-divider direction="vertical"></el-divider>
          <a href="javascript:void(0)" class="footer-link" @click="$message.info('门店查询功能建设中')">门店查询</a>
          <el-divider direction="vertical"></el-divider>
          <a href="javascript:void(0)" class="footer-link" @click="$message.info('加盟合作页面建设中')">加盟合作</a>
          <el-divider direction="vertical"></el-divider>
          <a href="javascript:void(0)" class="footer-link" @click="$message.info('客服功能建设中')">联系客服</a>
        </div>
        <div class="footer-copyright">© 2026 冰乐茶饮 All Rights Reserved</div>
      </div>
    </footer>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'

export default {
  name: 'MainLayout',
  computed: {
    ...mapGetters(['cartCount', 'isLoggedIn']),
    activeMenu() {
      return this.$route.path
    },
    userNickname() {
      return this.$store.state.user?.nickname || '用户'
    },
    isAdmin() {
      return this.$store.state.user?.role === 'admin'
    }
  },
  methods: {
    /**
     * 导航菜单选中回调
     * 避免重复导航到当前路由（会触发 NavigationDuplicated 警告）
     * @param {string} index - 菜单项的 index（即路由路径）
     */
    handleMenuSelect(index) {
      if (this.$route.path !== index) {
        this.$router.push(index)
      }
    },
    /**
     * 用户下拉菜单命令处理
     * @param {string} command - 命令标识（logout/orders/coupons）
     */
    handleCommand(command) {
      if (command === 'logout') {
        this.$confirm('确定要退出登录吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.$store.dispatch('logout')
          this.$router.replace('/login')
          this.$message.success('已退出登录')
        }).catch(() => {})
      } else if (command === 'orders') {
        this.handleMenuSelect('/orders')
      } else if (command === 'coupons') {
        this.handleMenuSelect('/coupons')
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.main-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.layout-header {
  background: $bg-card;
  box-shadow: $shadow-sm;
  position: sticky;
  top: 0;
  z-index: 100;
  border-bottom: 1px solid $border-light;
}

.header-inner {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  padding: 0 $spacing-lg;
  height: 64px;
  overflow: hidden;
}

.logo {
  display: flex;
  align-items: center;
  cursor: pointer;
  margin-right: $spacing-xl;
  flex-shrink: 0;
  .logo-icon {
    font-size: 28px;
    margin-right: $spacing-sm;
  }
  .logo-text {
    font-size: $font-xl;
    font-weight: 700;
    color: $primary-color;
    letter-spacing: 1px;
  }
}

.nav-menu {
  flex: 1;
  border-bottom: none !important;
  overflow-x: auto;
  overflow-y: hidden;
  white-space: nowrap;
  /* 隐藏水平滚动条但保留滚动功能 */
  scrollbar-width: none;
  -ms-overflow-style: none;
  &::-webkit-scrollbar {
    display: none;
  }
  .el-menu-item {
    font-size: $font-md;
    font-weight: 500;
    padding: 0 $spacing-md;
    border-radius: $radius-sm;
    margin: 0 2px;
    transition: all 0.3s ease;
    white-space: nowrap;
    flex-shrink: 0;
    i {
      margin-right: 4px;
    }
    &:hover {
      background: linear-gradient(135deg, rgba(231, 76, 60, 0.08), rgba(243, 156, 18, 0.08)) !important;
      color: $primary-color !important;
    }
    &.is-active {
      background: rgba(231, 76, 60, 0.1) !important;
      color: $primary-color !important;
    }
  }
}

.header-right {
  display: flex;
  align-items: center;
  gap: $spacing-md;
  flex-shrink: 0;
}

.cart-badge {
  margin-right: $spacing-sm;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  gap: $spacing-sm;
  padding: $spacing-xs $spacing-sm;
  border-radius: $radius-lg;
  transition: background 0.3s;
  &:hover {
    background: $bg-section;
  }
  .user-name {
    font-size: $font-sm;
    color: $text-regular;
    max-width: 80px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.layout-main {
  flex: 1;
  background: $bg-color;
}

.layout-footer {
  background: $bg-dark;
  color: #ecf0f1;
  padding: $spacing-xl 0;
}

.footer-inner {
  max-width: 1200px;
  margin: 0 auto;
  text-align: center;
  padding: 0 $spacing-lg;
}

.footer-brand {
  font-size: $font-xl;
  font-weight: 600;
  margin-bottom: $spacing-md;
  .logo-icon {
    margin-right: $spacing-sm;
  }
}

.footer-links {
  margin-bottom: $spacing-md;
  .footer-link {
    cursor: pointer;
    font-size: $font-sm;
    color: #bdc3c7;
    text-decoration: none;
    transition: color 0.3s;
    &:hover {
      color: #fff;
    }
  }
}

.footer-copyright {
  font-size: $font-xs;
  color: #7f8c8d;
}

/* ===== 响应式适配 ===== */

/* 平板及以下（<= 992px） */
@media screen and (max-width: 992px) {
  .header-inner {
    padding: 0 $spacing-md;
  }
  .logo {
    margin-right: $spacing-md;
  }
  .nav-menu .el-menu-item {
    padding: 0 $spacing-sm;
    font-size: $font-sm;
  }
  .footer-links {
    .footer-link {
      font-size: $font-xs;
    }
  }
}

/* 手机（<= 768px） */
@media screen and (max-width: 768px) {
  .header-inner {
    padding: 0 $spacing-sm;
  }
  .logo {
    margin-right: $spacing-sm;
    .logo-text {
      display: none;
    }
    .logo-icon {
      font-size: 22px;
    }
  }
  .nav-menu {
    min-width: 0;
    .el-menu-item {
      padding: 0 $spacing-xs;
      font-size: $font-xs;
      i {
        display: none;
      }
    }
  }
  .user-info .user-name {
    display: none;
  }
  .footer-inner {
    padding: 0 $spacing-sm;
  }
}
</style>
