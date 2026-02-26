# 冰乐茶饮 - 饮料购买网站

## How to Run

```bash
# 克隆项目后，在根目录执行
docker-compose up --build -d

# 访问前端页面
# http://localhost:8081

# 停止服务
docker-compose down
```

如需本地开发：

```bash
cd frontend-admin
npm install
npm run serve
# 访问 http://localhost:8081
```

## Services

| 服务名称 | 目录 | 端口 | 说明 |
|---------|------|------|------|
| frontend-admin | `./frontend-admin` | 8081 | 饮料购买网站前端（Vue 2 + Element UI） |

技术栈：
- Vue 2.6 + Vue Router + Vuex
- Element UI 2.15
- ECharts 5.x（数据图表）
- Nginx（生产环境静态资源服务）
- Docker 多阶段构建（支持 ARM64 / AMD64 跨平台）

## 测试账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 管理员 | admin | 123456 |
| 普通用户 | user | 123456 |

---


## 题目内容

题目：饮料购买网站的用户界面的设计与实现

1-内容构思：进行饮料购买网站的用户界面设计，功能自己设定，言之有理即可（参考 蜜雪冰城、星巴克、瑞幸咖啡 等），
但是需要考虑 表单form（比如饮料品种的新增）、表格table（比如饮料品种的罗列）、图表（比如统计最近几周的销量情况）等控件，各类控件尽量多用些（比如 轮播图、时间线、购买优惠券 等），


2具体实现：针对以上构思内容和功能 给予具体实现，实现技术 基于vue的element-ui；


按这些要求实现

---

### 功能模块说明

| 模块 | 功能 | 涉及控件 |
|------|------|----------|
| 首页 | 轮播图Banner、分类导航、热门推荐、优惠券领取、门店动态时间线、今日数据概览 | Carousel、Card、Tag、Timeline、Badge、Rate |
| 饮品菜单 | 分类筛选、关键词搜索、价格区间滑块、排序、卡片/表格双视图、点单弹窗（杯型/甜度/温度选择） | Table、Select、Input、Slider、Radio、InputNumber、Dialog、Pagination |
| 饮品管理 | 新增/编辑饮品表单、数据表格管理、批量删除、上下架开关、状态筛选 | Form、Table、Switch、Dialog、Checkbox、Rate、Textarea、InputNumber |
| 数据统计 | 周销量趋势图（折线/柱状/面积切换）、品类占比饼图、每日销量柱状图、TOP5排行、销量明细表格 | ECharts（Line/Bar/Pie）、Table、RadioGroup |
| 购物车 | 商品列表、数量调整、删除、清空、优惠券选择、提交订单 | Table、InputNumber、Radio、Button |
| 我的订单 | 订单列表、状态筛选Tab、订单进度Steps、订单详情 | Tabs、Table、Steps、Tag |
| 优惠券中心 | 优惠券统计、领取优惠券、优惠券卡片展示 | Card、Button、Tag |
| 登录 | 用户名密码登录、表单验证、记住我 | Form、Input、Checkbox、Button |

### 项目结构

```
label-02269/
├── docker-compose.yml              # Docker 编排
├── .gitignore                      # Git 忽略规则
├── README.md                       # 项目说明
└── frontend-admin/                 # 前端项目
    ├── Dockerfile                  # Docker 多阶段构建文件
    ├── .dockerignore               # Docker 构建忽略规则
    ├── .eslintrc.js                # ESLint 配置
    ├── jest.config.js              # Jest 测试配置
    ├── nginx.conf                  # Nginx 配置
    ├── package.json                # 依赖配置
    ├── package-lock.json           # 依赖锁定文件
    ├── babel.config.js             # Babel 配置
    ├── vue.config.js               # Vue CLI 配置
    ├── public/
    │   └── index.html              # HTML 入口
    ├── tests/
    │   └── unit/
    │       ├── __mocks__/
    │       │   ├── fileMock.js     # 图片文件 mock
    │       │   └── styleMock.js    # 样式文件 mock
    │       ├── mockData.spec.js    # Mock 数据完整性测试
    │       ├── store.spec.js       # Vuex Store 测试
    │       ├── router.spec.js      # 路由守卫测试
    │       ├── login.spec.js       # 登录组件测试
    │       └── security.spec.js    # 安全工具测试
    └── src/
        ├── main.js                 # 应用入口
        ├── App.vue                 # 根组件
        ├── router/
        │   └── index.js            # 路由配置
        ├── store/
        │   └── index.js            # Vuex 状态管理
        ├── mock/
        │   └── data.js             # Mock 数据
        ├── img/                    # 饮品图片资源
        │   ├── zhenzhu.webp        # 珍珠奶茶
        │   ├── yuni.webp           # 芋泥波波奶茶
        │   ├── heitang.webp        # 黑糖鹿丸鲜奶
        │   ├── yangzhiganlu.webp   # 杨枝甘露
        │   ├── baixiangguo.webp    # 满杯百香果
        │   ├── meimeimei.webp      # 超级莓莓莓
        │   ├── shengye.webp        # 生椰拿铁
        │   ├── meishi.webp         # 美式咖啡
        │   ├── jiaotang.webp       # 焦糖玛奇朵
        │   ├── mangguo.webp        # 芒果冰沙
        │   ├── aoliao.webp         # 奥利奥冰沙
        │   ├── chengzhi.webp       # 鲜榨橙汁
        │   ├── xigua.webp          # 西瓜汁
        │   ├── riluo.webp          # 日落特调
        │   └── guihua.webp         # 桂花酒酿拿铁
        ├── styles/
        │   ├── variables.scss      # SCSS 变量
        │   └── global.scss         # 全局样式
        ├── layout/
        │   └── MainLayout.vue      # 主布局
        └── views/
            ├── Login.vue           # 登录页
            ├── Home.vue            # 首页
            ├── Menu.vue            # 饮品菜单
            ├── Manage.vue          # 饮品管理
            ├── Statistics.vue      # 数据统计
            ├── Cart.vue            # 购物车
            ├── Orders.vue          # 我的订单
            └── Coupons.vue         # 优惠券中心
```
---

## Mock 数据说明

本项目为纯前端项目，**不依赖后端 API**，所有数据均通过本地 Mock 实现。Mock 数据集中管理在 `frontend-admin/src/mock/data.js` 中，通过 ES Module 导出供各组件直接引用。

### 数据来源与架构

```
src/mock/data.js          ← 唯一数据源（所有 Mock 数据集中定义）
    ↓ import
src/store/index.js        ← Vuex Store 初始化时加载 Mock 数据
    ↓ state
各页面组件 (views/*.vue)   ← 通过 Vuex 读取/操作数据
```

数据在运行时通过 `localStorage` 持久化，页面刷新后仍可保留用户操作（如购物车、订单等）。

### Mock 数据模块一览

| 数据模块 | 导出名称 | 说明 | 数据量 |
|---------|---------|------|--------|
| 饮品分类 | `categories` | 6 大品类（经典奶茶、果茶、咖啡、冰沙、鲜榨果汁、特调） | 6 条 |
| 饮品列表 | `drinks` | 完整饮品信息（名称、价格、分类、评分、销量、上下架状态等） | 15 条 |
| 轮播图 | `banners` | 首页 Banner，关联饮品 ID | 4 条 |
| 优惠券 | `coupons` | 满减券、折扣券、买一送一等类型 | 6 条 |
| 周销量统计 | `salesData` | 最近 8 周各品类销量数据（用于 ECharts 图表） | 6 品类 × 8 周 |
| 每日销量 | `dailySales` | 周一至周日每日销量 | 7 天 |
| 订单 | `orders` | 预置订单（含不同状态：已完成、配送中、待处理） | 4 条 |
| 用户 | `users` | 测试账号（admin / user） | 2 条 |
| 门店动态 | `timeline` | 时间线数据（新品发布、会员活动等） | 5 条 |
| 饮品规格 | `sizeOptions` / `sugarOptions` / `iceOptions` | 杯型（3）、甜度（5）、温度（4）选项 | 12 条 |

### 如何修改 Mock 数据

直接编辑 `src/mock/data.js` 即可。例如新增一款饮品：

```js
// src/mock/data.js
export const drinks = [
  // ... 已有饮品
  {
    id: 16,
    name: '新品饮料',
    category: 1,
    categoryName: '经典奶茶',
    price: 15,
    originalPrice: 18,
    image: drinkImages[1], // 可复用已有图片或添加新图片
    description: '新品描述',
    sales: 0,
    rating: 5.0,
    isHot: false,
    isNew: true,
    status: 1
  }
]
```

### 切换为真实 API

如需对接后端，建议：
1. 在 `src/api/` 目录下创建接口模块（如 `drinks.js`、`orders.js`）
2. 使用 Axios 发起请求（项目已安装 `axios` 依赖）
3. 修改 Vuex actions，将 Mock 数据替换为 API 调用
4. 可通过环境变量 `VUE_APP_USE_MOCK=true/false` 控制是否使用 Mock

---

## 测试说明

### 测试框架

| 工具 | 版本 | 用途 |
|------|------|------|
| Jest | ^27.5.1 | 测试运行器 & 断言库 |
| @vue/test-utils | ^1.3.6 | Vue 组件测试工具 |
| vue-jest | ^3.0.7 | `.vue` 文件转换器 |
| babel-jest | ^30.2.0 | JS/ES Module 转换器 |

### 测试配置

测试配置文件：`frontend-admin/jest.config.js`

```js
module.exports = {
  testEnvironment: 'jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',                              // @ 别名映射
    '\\.(jpg|jpeg|png|gif|webp|svg)$': '<rootDir>/tests/unit/__mocks__/fileMock.js',  // 图片 mock
    '\\.(css|scss|sass)$': '<rootDir>/tests/unit/__mocks__/styleMock.js'              // 样式 mock
  },
  transform: {
    '^.+\\.vue$': 'vue-jest',   // Vue 单文件组件
    '^.+\\.js$': 'babel-jest'   // JavaScript 文件
  },
  testMatch: ['**/tests/unit/**/*.spec.js'],  // 测试文件匹配规则
  transformIgnorePatterns: ['/node_modules/(?!element-ui)']  // element-ui 需要转换
}
```

### 测试用例概览

| 测试文件 | 覆盖模块 | 测试内容 |
|---------|---------|---------|
| `mockData.spec.js` | Mock 数据完整性 | 数据结构校验、字段完整性、数据关联一致性（分类/饮品/轮播图/优惠券/销量/规格/用户） |
| `store.spec.js` | Vuex Store | 用户登录/登出、购物车 CRUD、饮品管理 CRUD、优惠券领取、订单提交与状态推进 |
| `router.spec.js` | 路由守卫 | 未登录重定向、管理员权限校验、页面访问控制 |
| `login.spec.js` | Login 组件 | 表单渲染、数据绑定、验证规则、loading 状态 |
| `security.spec.js` | 安全工具 | SHA-256 密码哈希、CSRF Token 生成与存储、文件大小验证 |

### 运行测试

```bash
cd frontend-admin

# 运行所有测试（详细输出）
npm test

# 运行测试并生成覆盖率报告
npm run test:coverage

# 运行单个测试文件
npx jest tests/unit/store.spec.js --verbose

# 运行匹配关键词的测试
npx jest --testNamePattern="购物车" --verbose
```

### 编写新测试

测试文件放在 `frontend-admin/tests/unit/` 目录下，命名格式为 `*.spec.js`。

```js
// tests/unit/example.spec.js

// 1. Mock 图片资源（所有测试文件都需要）
jest.mock('@/assets', () => ({
  getDrinkImage: jest.fn(id => `drink-${id}.webp`),
  getImage: jest.fn(name => `${name}.webp`),
  PLACEHOLDER_IMG: 'placeholder.svg',
  getAllImages: jest.fn(() => ({}))
}), { virtual: false })

// 2. 编写测试
describe('模块名称', () => {
  test('应该做某件事', () => {
    expect(true).toBe(true)
  })
})
```

---

## 部署说明

### 方式一：Docker 部署（推荐）

项目使用 Docker 多阶段构建，支持 `linux/amd64` 和 `linux/arm64` 架构。

```bash
# 1. 构建并启动
docker-compose up --build -d

# 2. 查看运行状态
docker-compose ps

# 3. 查看日志
docker-compose logs -f frontend-admin

# 4. 停止服务
docker-compose down
```

**Dockerfile 构建流程：**

```
阶段 1 (build)：node:18-alpine
  → npm install → npm run build → 生成 dist/

阶段 2 (production)：nginx:1.25-alpine
  → 复制 dist/ 到 Nginx html 目录
  → 使用自定义 nginx.conf
  → 暴露 80 端口
```

**docker-compose.yml 配置：**

| 配置项 | 值 | 说明 |
|-------|-----|------|
| 端口映射 | `8081:80` | 宿主机 8081 → 容器 80 |
| 重启策略 | `unless-stopped` | 异常退出自动重启 |
| 时区 | `Asia/Shanghai` | 中国时区 |

### 方式二：手动构建部署

```bash
cd frontend-admin

# 1. 安装依赖
npm install

# 2. 构建生产版本
npm run build

# 3. 将 dist/ 目录部署到 Web 服务器（Nginx / Apache / CDN）
```

### Nginx 生产配置

项目已提供 `frontend-admin/nginx.conf`，包含以下优化：

| 配置 | 说明 |
|------|------|
| `try_files $uri $uri/ /index.html` | SPA 路由 history 模式支持 |
| 静态资源缓存 `expires 1y` | JS/CSS/图片等长期缓存 |
| `Cache-Control: public, immutable` | 不可变资源标记 |
| Gzip 压缩 | 对 JS/CSS/JSON/XML 等启用压缩，最小 1000 字节 |

**生产环境优化建议：**

1. **HTTPS**：在 Nginx 中配置 SSL 证书
2. **CDN**：将静态资源（图片、JS、CSS）托管到 CDN
3. **域名**：修改 `nginx.conf` 中的 `server_name` 为实际域名
4. **日志**：添加 `access_log` 和 `error_log` 配置
5. **安全头**：添加 `X-Frame-Options`、`X-Content-Type-Options`、`Content-Security-Policy` 等

### 环境变量

可在项目根目录创建 `.env` 文件配置环境变量：

```bash
# .env.production
VUE_APP_BASE_URL=https://your-domain.com
VUE_APP_USE_MOCK=false
```

---

## 版本控制说明

### Git 使用规范

#### 分支管理策略

| 分支 | 用途 | 命名规范 |
|------|------|---------|
| `main` | 生产分支，保持稳定可发布状态 | — |
| `develop` | 开发主分支，集成最新功能 | — |
| `feature/*` | 功能开发分支 | `feature/add-coupon-module` |
| `bugfix/*` | Bug 修复分支 | `bugfix/fix-cart-total` |
| `hotfix/*` | 紧急修复分支（从 main 拉出） | `hotfix/fix-login-crash` |
| `release/*` | 发布准备分支 | `release/v1.1.0` |

#### 工作流程

```
main ← release/* ← develop ← feature/*
                            ← bugfix/*
main ← hotfix/*
```

1. 从 `develop` 创建 `feature/*` 分支进行开发
2. 开发完成后提交 PR 合并回 `develop`
3. 发布前从 `develop` 创建 `release/*` 分支进行测试
4. 测试通过后合并到 `main` 并打 Tag
5. 紧急修复从 `main` 创建 `hotfix/*`，修复后同时合并到 `main` 和 `develop`

#### 提交消息格式

采用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

```
<type>(<scope>): <subject>

<body>

<footer>
```

**type 类型：**

| 类型 | 说明 | 示例 |
|------|------|------|
| `feat` | 新功能 | `feat(cart): 添加优惠券选择功能` |
| `fix` | Bug 修复 | `fix(store): 修复购物车总价计算错误` |
| `docs` | 文档更新 | `docs: 更新 README 部署说明` |
| `style` | 代码格式（不影响逻辑） | `style: 统一缩进为 2 空格` |
| `refactor` | 重构（非新功能/非修复） | `refactor(mock): 抽取数据到独立模块` |
| `test` | 测试相关 | `test(store): 添加订单模块测试` |
| `chore` | 构建/工具变更 | `chore: 升级 Element UI 到 2.15.14` |
| `perf` | 性能优化 | `perf(menu): 优化饮品列表渲染性能` |

#### .gitignore 说明

项目已配置以下忽略规则：

```gitignore
**/node_modules/       # 依赖目录
**/package-lock.json   # 锁定文件（按需保留）
**/dist/               # 构建产物
.idea/ .vscode/        # IDE 配置
.DS_Store              # macOS 系统文件
.env .env.local        # 环境变量（含敏感信息）
npm-debug.log*         # 调试日志
docker-compose.override.yml  # Docker 本地覆盖配置
```

---

## 代码规范说明

### ESLint 配置

配置文件：`frontend-admin/.eslintrc.js`

```js
module.exports = {
  root: true,
  env: { node: true },
  extends: [
    'plugin:vue/essential',    // Vue 2 基础规则
    'eslint:recommended'       // ESLint 推荐规则
  ],
  parserOptions: {
    parser: '@babel/eslint-parser'  // 支持最新 JS 语法
  },
  rules: {
    'no-console': 'off',       // 允许 console（开发阶段）
    'no-debugger': 'off',      // 允许 debugger（开发阶段）
    'no-unused-vars': 'warn'   // 未使用变量仅警告
  }
}
```

### 运行 Lint 检查

```bash
cd frontend-admin

# 检查代码规范
npm run lint

# 自动修复可修复的问题
npx vue-cli-service lint --fix
```

### 代码风格指南

#### 文件与命名

| 类型 | 规范 | 示例 |
|------|------|------|
| Vue 组件文件 | PascalCase | `Home.vue`、`MainLayout.vue` |
| JS 工具文件 | camelCase | `data.js`、`security.js` |
| 样式文件 | kebab-case | `variables.scss`、`global.scss` |
| 图片资源 | 全小写拼音/英文 | `zhenzhu.webp`、`meishi.webp` |
| 组件名 | PascalCase（多词） | `<MainLayout>`、`<DrinkCard>` |
| 变量/函数 | camelCase | `cartTotal`、`getDrinkImage()` |
| 常量 | UPPER_SNAKE_CASE | `PLACEHOLDER_IMG` |
| Vuex mutation | UPPER_SNAKE_CASE | `ADD_TO_CART`、`SET_USER` |
| Vuex action | camelCase | `addToCart`、`submitOrder` |
| CSS 类名 | kebab-case | `.login-title`、`.drink-card` |

#### Vue 组件规范

- 使用 `Options API`（Vue 2 项目）
- 组件选项顺序：`name` → `components` → `props` → `data` → `computed` → `watch` → `methods` → 生命周期钩子
- 模板中使用 `v-for` 时必须绑定 `:key`
- 避免 `v-if` 和 `v-for` 同时使用在同一元素上

#### 样式规范

- 使用 SCSS 预处理器
- 全局变量定义在 `src/styles/variables.scss`
- 全局样式定义在 `src/styles/global.scss`
- 组件样式使用 `<style scoped>` 避免污染
- 通过 `vue.config.js` 自动注入 SCSS 变量

### 最佳实践

1. **状态管理**：全局状态使用 Vuex，组件内部状态使用 `data`
2. **数据持久化**：通过 `localStorage` 持久化关键数据（用户信息、购物车、订单）
3. **路由守卫**：使用 `beforeEach` 进行登录校验和权限控制
4. **图片管理**：通过 `@/assets` 统一管理图片资源，便于后续切换 CDN
5. **Mock 数据**：集中管理在 `src/mock/data.js`，便于后续替换为真实 API
6. **安全措施**：密码前端 SHA-256 哈希、CSRF Token 防护、文件大小验证

---
