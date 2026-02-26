<template>
  <div class="login-page">
    <div class="login-bg">
      <div class="bg-circle c1"></div>
      <div class="bg-circle c2"></div>
      <div class="bg-circle c3"></div>
    </div>
    <div class="login-container">
      <div class="login-left">
        <div class="brand-info">
          <div class="brand-logo">🧋</div>
          <h1 class="brand-name">冰乐茶饮</h1>
          <p class="brand-slogan">新鲜好茶，快乐每一天</p>
          <div class="brand-features">
            <div class="feature-item">
              <i class="el-icon-check"></i>
              <span>100+ 精选饮品</span>
            </div>
            <div class="feature-item">
              <i class="el-icon-check"></i>
              <span>新鲜现制 品质保证</span>
            </div>
            <div class="feature-item">
              <i class="el-icon-check"></i>
              <span>会员专享 超值优惠</span>
            </div>
          </div>
        </div>
      </div>
      <div class="login-right">
        <div class="login-card">
          <h2 class="login-title">欢迎登录</h2>
          <p class="login-subtitle">登录后享受更多会员权益</p>
          <el-form
            ref="loginForm"
            :model="form"
            :rules="rules"
            class="login-form"
            @submit.native.prevent="handleLogin"
          >
            <el-form-item prop="username">
              <el-input
                v-model="form.username"
                prefix-icon="el-icon-user"
                placeholder="请输入用户名"
                clearable
              ></el-input>
            </el-form-item>
            <el-form-item prop="password">
              <el-input
                v-model="form.password"
                prefix-icon="el-icon-lock"
                placeholder="请输入密码"
                show-password
                clearable
              ></el-input>
            </el-form-item>
            <el-form-item>
              <div class="login-options">
                <span></span>
                <el-link type="primary" :underline="false" @click="$message.info('请联系管理员重置密码')">忘记密码？</el-link>
              </div>
            </el-form-item>
            <el-form-item>
              <el-button
                type="primary"
                :loading="loading"
                class="login-btn"
                @click="handleLogin"
              >
                {{ loading ? '登录中...' : '登 录' }}
              </el-button>
            </el-form-item>
          </el-form>
          <div class="login-footer">
            <span class="footer-text">测试账号：admin / 123456 或 user / 123456</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { users } from '@/mock/data'

export default {
  name: 'LoginView',
  data() {
    return {
      form: {
        username: '',
        password: ''
      },
      rules: {
        username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
        password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
      },
      loading: false
    }
  },
  methods: {
    handleLogin() {
      this.$refs.loginForm.validate(valid => {
        if (!valid) return
        this.loading = true
        setTimeout(() => {
          const user = users.find(
            u => u.username === this.form.username && u.password === this.form.password
          )
          if (user) {
            this.$store.dispatch('login', {
              username: user.username,
              nickname: user.nickname,
              role: user.role
            })
            this.$message.success(`欢迎回来，${user.nickname}！`)
            this.$router.push('/home')
          } else {
            this.$message.error('用户名或密码错误')
          }
          this.loading = false
        }, 800)
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
  position: relative;
  overflow: hidden;
}

.login-bg {
  position: absolute;
  inset: 0;
  .bg-circle {
    position: absolute;
    border-radius: 50%;
    opacity: 0.15;
  }
  .c1 {
    width: 400px; height: 400px;
    background: $primary-color;
    top: -100px; right: -100px;
  }
  .c2 {
    width: 300px; height: 300px;
    background: $secondary-color;
    bottom: -80px; left: -80px;
  }
  .c3 {
    width: 200px; height: 200px;
    background: $info-color;
    top: 50%; left: 10%;
  }
}

.login-container {
  display: flex;
  width: 880px;
  min-height: 520px;
  background: $bg-card;
  border-radius: $radius-lg;
  box-shadow: $shadow-lg;
  overflow: hidden;
  position: relative;
  z-index: 1;
}

.login-left {
  flex: 1;
  background: linear-gradient(135deg, $primary-color 0%, #c0392b 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: $spacing-xxl;
}

.brand-info {
  color: #fff;
  text-align: center;
}

.brand-logo {
  font-size: 64px;
  margin-bottom: $spacing-md;
}

.brand-name {
  font-size: 36px;
  font-weight: 700;
  margin-bottom: $spacing-sm;
  letter-spacing: 2px;
  color: #fff;
}

.brand-slogan {
  font-size: $font-lg;
  opacity: 0.9;
  margin-bottom: $spacing-xl;
}

.brand-features {
  text-align: left;
  .feature-item {
    display: flex;
    align-items: center;
    gap: $spacing-sm;
    margin-bottom: $spacing-md;
    font-size: $font-md;
    opacity: 0.9;
    i {
      background: rgba(255,255,255,0.2);
      border-radius: 50%;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
    }
  }
}

.login-right {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: $spacing-xxl;
}

.login-card {
  width: 100%;
  max-width: 340px;
}

.login-title {
  font-size: $font-xxl;
  font-weight: 700;
  color: $text-primary;
  margin-bottom: $spacing-xs;
}

.login-subtitle {
  font-size: $font-sm;
  color: $text-secondary;
  margin-bottom: $spacing-xl;
}

.login-form {
  .el-input__inner {
    height: 44px;
    border-radius: $radius-sm;
  }
}

.login-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.login-btn {
  width: 100%;
  height: 44px;
  font-size: $font-lg;
  border-radius: $radius-sm;
  letter-spacing: 4px;
}

.login-footer {
  text-align: center;
  margin-top: $spacing-md;
  .footer-text {
    font-size: $font-xs;
    color: $text-secondary;
    background: $bg-section;
    padding: $spacing-xs $spacing-md;
    border-radius: $radius-sm;
  }
}
</style>
