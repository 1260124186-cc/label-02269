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
    ├── nginx.conf                  # Nginx 配置
    ├── package.json                # 依赖配置
    ├── package-lock.json           # 依赖锁定文件
    ├── babel.config.js             # Babel 配置
    ├── vue.config.js               # Vue CLI 配置
    ├── public/
    │   └── index.html              # HTML 入口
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
