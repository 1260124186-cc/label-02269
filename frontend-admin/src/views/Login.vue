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
          <!-- 登录/注册 Tab 切换 -->
          <div class="auth-tabs">
            <span
              class="auth-tab"
              :class="{ active: activeTab === 'login' }"
              @click="switchTab('login')"
            >登录</span>
            <span
              class="auth-tab"
              :class="{ active: activeTab === 'register' }"
              @click="switchTab('register')"
            >注册</span>
          </div>
          <p class="login-subtitle">{{ activeTab === 'login' ? '登录后享受更多会员权益' : '注册成为会员，享受专属优惠' }}</p>

          <!-- ========== 登录表单 ========== -->
          <el-form
            v-show="activeTab === 'login'"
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

          <!-- ========== 注册表单 ========== -->
          <el-form
            v-show="activeTab === 'register'"
            ref="registerForm"
            :model="registerForm"
            :rules="registerRules"
            class="login-form"
            @submit.native.prevent="handleRegister"
          >
            <el-form-item prop="username">
              <el-input
                v-model="registerForm.username"
                prefix-icon="el-icon-user"
                placeholder="请设置用户名"
                clearable
              ></el-input>
            </el-form-item>
            <el-form-item prop="nickname">
              <el-input
                v-model="registerForm.nickname"
                prefix-icon="el-icon-s-custom"
                placeholder="请输入昵称"
                clearable
              ></el-input>
            </el-form-item>
            <el-form-item prop="phone">
              <el-input
                v-model="registerForm.phone"
                prefix-icon="el-icon-phone"
                placeholder="请输入手机号"
                clearable
                maxlength="11"
              ></el-input>
            </el-form-item>
            <el-form-item prop="password">
              <el-input
                v-model="registerForm.password"
                prefix-icon="el-icon-lock"
                placeholder="请设置密码（至少6位）"
                show-password
                clearable
              ></el-input>
            </el-form-item>
            <el-form-item prop="confirmPassword">
              <el-input
                v-model="registerForm.confirmPassword"
                prefix-icon="el-icon-lock"
                placeholder="请再次输入密码"
                show-password
                clearable
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-button
                type="primary"
                :loading="registerLoading"
                class="login-btn"
                @click="handleRegister"
              >
                {{ registerLoading ? '注册中...' : '注 册' }}
              </el-button>
            </el-form-item>
          </el-form>

        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { users } from '@/mock/data'
import { hashPassword } from '@/utils/security'

export default {
  name: 'LoginView',
  data() {
    /** 确认密码校验器 */
    const validateConfirmPassword = (rule, value, callback) => {
      if (value !== this.registerForm.password) {
        callback(new Error('两次输入的密码不一致'))
      } else {
        callback()
      }
    }
    /** 用户名唯一性校验器 */
    const validateUniqueUsername = (rule, value, callback) => {
      const allUsers = this.getAllUsers()
      if (allUsers.find(u => u.username === value)) {
        callback(new Error('该用户名已被注册'))
      } else {
        callback()
      }
    }
    /** 手机号格式校验器 */
    const validatePhone = (rule, value, callback) => {
      if (value && !/^1[3-9]\d{9}$/.test(value)) {
        callback(new Error('请输入正确的手机号'))
      } else {
        callback()
      }
    }

    return {
      /** 当前激活的 Tab：login / register */
      activeTab: 'login',
      // ---- 登录表单 ----
      form: {
        username: '',
        password: ''
      },
      rules: {
        username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
        ]
      },
      loading: false,
      // ---- 注册表单 ----
      registerForm: {
        username: '',
        nickname: '',
        phone: '',
        password: '',
        confirmPassword: ''
      },
      registerRules: {
        username: [
          { required: true, message: '请设置用户名', trigger: 'blur' },
          { min: 3, max: 20, message: '用户名长度为 3-20 个字符', trigger: 'blur' },
          { pattern: /^[a-zA-Z0-9_]+$/, message: '用户名只能包含字母、数字和下划线', trigger: 'blur' },
          { validator: validateUniqueUsername, trigger: 'blur' }
        ],
        nickname: [
          { required: true, message: '请输入昵称', trigger: 'blur' },
          { min: 2, max: 16, message: '昵称长度为 2-16 个字符', trigger: 'blur' }
        ],
        phone: [
          { required: true, message: '请输入手机号', trigger: 'blur' },
          { validator: validatePhone, trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请设置密码', trigger: 'blur' },
          { min: 6, max: 32, message: '密码长度为 6-32 个字符', trigger: 'blur' }
        ],
        confirmPassword: [
          { required: true, message: '请再次输入密码', trigger: 'blur' },
          { validator: validateConfirmPassword, trigger: 'blur' }
        ]
      },
      registerLoading: false
    }
  },
  methods: {
    /**
     * 获取所有用户（Mock 预置 + 已注册用户）
     * @returns {Array} 用户列表
     */
    getAllUsers() {
      const registered = JSON.parse(localStorage.getItem('drink_registered_users') || '[]')
      return [...users, ...registered]
    },

    /**
     * 切换登录/注册 Tab
     * 切换时重置对应表单的校验状态
     * @param {string} tab - 'login' 或 'register'
     */
    switchTab(tab) {
      this.activeTab = tab
      this.$nextTick(() => {
        if (tab === 'login' && this.$refs.registerForm) {
          this.$refs.registerForm.clearValidate()
        }
        if (tab === 'register' && this.$refs.loginForm) {
          this.$refs.loginForm.clearValidate()
        }
      })
    },

    /**
     * 处理登录
     * 1. 表单校验 → 2. 密码 SHA-256 哈希 → 3. 比对用户（含已注册用户）→ 4. 登录成功跳转
     */
    handleLogin() {
      this.$refs.loginForm.validate(async (valid) => {
        if (!valid) return
        this.loading = true
        try {
          const passwordHash = await hashPassword(this.form.password)
          // 模拟网络延迟
          await new Promise(resolve => setTimeout(resolve, 800))

          const allUsers = this.getAllUsers()
          const inputHash = passwordHash
          const user = allUsers.find(u => u.username === this.form.username)

          if (user) {
            // 对用户密码做哈希后比对
            const storedHash = await hashPassword(user.password)
            if (inputHash === storedHash) {
              this.$store.dispatch('login', {
                username: user.username,
                nickname: user.nickname,
                role: user.role,
                phone: user.phone || '',
                registerTime: user.registerTime || ''
              })
              this.$message.success(`欢迎回来，${user.nickname}！`)
              this.$router.push('/home')
            } else {
              this.$message.error('用户名或密码错误')
            }
          } else {
            this.$message.error('用户名或密码错误')
          }
        } catch (err) {
          this.$message.error('登录失败，请重试')
        } finally {
          this.loading = false
        }
      })
    },

    /**
     * 处理注册
     * 1. 表单校验 → 2. 用户名唯一性检查 → 3. 写入 localStorage → 4. 自动登录
     */
    handleRegister() {
      this.$refs.registerForm.validate(async (valid) => {
        if (!valid) return
        this.registerLoading = true
        try {
          // 模拟网络延迟
          await new Promise(resolve => setTimeout(resolve, 800))

          // 再次检查用户名唯一性（防止并发）
          const allUsers = this.getAllUsers()
          if (allUsers.find(u => u.username === this.registerForm.username)) {
            this.$message.error('该用户名已被注册，请更换')
            return
          }

          // 构建新用户对象
          const newUser = {
            username: this.registerForm.username,
            password: this.registerForm.password,
            nickname: this.registerForm.nickname,
            phone: this.registerForm.phone,
            role: 'user',
            registerTime: new Date().toLocaleString('zh-CN', { hour12: false })
          }

          // 持久化到 localStorage（已注册用户列表）
          const registered = JSON.parse(localStorage.getItem('drink_registered_users') || '[]')
          registered.push(newUser)
          localStorage.setItem('drink_registered_users', JSON.stringify(registered))

          // 注册成功后自动登录
          this.$store.dispatch('login', {
            username: newUser.username,
            nickname: newUser.nickname,
            role: newUser.role,
            phone: newUser.phone,
            registerTime: newUser.registerTime
          })

          this.$message.success(`注册成功！欢迎你，${newUser.nickname}`)
          this.$router.push('/home')
        } catch (err) {
          this.$message.error('注册失败，请重试')
        } finally {
          this.registerLoading = false
        }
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
  text-align: center;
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

/* 登录/注册 Tab 切换 */
.auth-tabs {
  display: flex;
  justify-content: center;
  gap: $spacing-xl;
  margin-bottom: $spacing-sm;
}

.auth-tab {
  font-size: 22px;
  font-weight: 600;
  color: $text-secondary;
  cursor: pointer;
  padding-bottom: $spacing-xs;
  border-bottom: 3px solid transparent;
  transition: all 0.3s ease;
  user-select: none;

  &:hover {
    color: $primary-color;
  }

  &.active {
    color: $text-primary;
    border-bottom-color: $primary-color;
  }
}
</style>
