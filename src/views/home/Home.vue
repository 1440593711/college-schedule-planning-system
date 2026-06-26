<!-- 系统首页页面 -->
<template>
  <!-- 首页最外层容器 -->
  <div class="home-page">
    <!-- 顶部横幅宣传区域 -->
    <section class="hero-banner">
      <div class="hero-content">
        <!-- 系统大标题 -->
        <h1>大学生时间规划管理系统</h1>
        <!-- 系统宣传标语 -->
        <p>科学规划日程 · 高效学习成长 · 达成个人目标</p>
        <!-- 操作按钮组 -->
        <div class="hero-actions">
          <!-- 未登录显示登录跳转按钮 -->
          <el-button v-if="!userStore.isLoggedIn" type="primary" size="large" @click="router.push('/login')">
            立即开始
          </el-button>
          <!-- 已登录跳转日程页面 -->
          <el-button v-else type="primary" size="large" @click="router.push('/schedule')">
            进入我的日程
          </el-button>
          <!-- 注册入口按钮 -->
          <el-button size="large" @click="router.push('/register')">免费注册</el-button>
        </div>
      </div>
    </section>

    <!-- 三大核心功能模块展示区 -->
    <section class="module-section page-container">
      <!-- 区域标题 -->
      <h2 class="section-title">三大核心模块</h2>
      <!-- ElementPlus栅格布局，列间距24 -->
      <el-row :gutter="24">
        <!-- 循环渲染功能模块卡片，自适应屏幕宽度 -->
        <el-col :xs="24" :sm="8" v-for="mod in modules" :key="mod.title">
          <!-- 悬浮阴影卡片，点击跳转对应页面 -->
          <el-card shadow="hover" class="module-card" @click="router.push(mod.path)">
            <!-- 模块彩色图标容器，动态背景色 -->
            <div class="module-icon" :style="{ background: mod.color }">
              <!-- 动态渲染ElementPlus图标组件 -->
              <el-icon :size="32"><component :is="mod.icon" /></el-icon>
            </div>
            <!-- 模块名称 -->
            <h3>{{ mod.title }}</h3>
            <!-- 模块简介 -->
            <p>{{ mod.desc }}</p>
            <!-- 文字链接按钮 -->
            <el-button type="primary" link>了解更多 →</el-button>
          </el-card>
        </el-col>
      </el-row>
    </section>

    <!-- 用户数据统计区域，仅登录后展示 -->
    <section class="stats-section page-container" v-if="userStore.isLoggedIn">
      <h2 class="section-title">我的数据概览</h2>
      <!-- 栅格布局，列间距20 -->
      <el-row :gutter="20">
        <!-- 循环渲染统计卡片 -->
        <el-col :span="6" v-for="s in stats" :key="s.label">
          <el-card shadow="never">
            <div class="stat-card">
              <!-- 统计数字 -->
              <div class="num">{{ s.value }}</div>
              <!-- 统计项名称 -->
              <div class="label">{{ s.label }}</div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </section>

    <!-- 系统功能特色板块 -->
    <section class="feature-section page-container">
      <h2 class="section-title">系统特色</h2>
      <el-row :gutter="20">
        <!-- 循环渲染特色条目 -->
        <el-col :span="6" v-for="f in features" :key="f.title">
          <div class="feature-item">
            <!-- 特色图标，固定蓝色 -->
            <el-icon :size="28" color="#409EFF"><component :is="f.icon" /></el-icon>
            <!-- 特色标题 -->
            <h4>{{ f.title }}</h4>
            <!-- 特色描述文字 -->
            <p>{{ f.desc }}</p>
          </div>
        </el-col>
      </el-row>
    </section>
  </div>
</template>

<script setup>
// 导入vue生命周期、响应式API
import { ref, onMounted } from 'vue'
// 导入路由工具实现页面跳转
import { useRouter } from 'vue-router'
// 导入pinia用户全局状态仓库
import { useUserStore } from '@/stores/user'
// 导入日程、计划、目标相关接口请求函数
import { scheduleApi } from '@/api/schedule'
import { planApi } from '@/api/plan'
import { goalApi } from '@/api/goal'

// 路由实例
const router = useRouter()
// 用户状态仓库实例
const userStore = useUserStore()

// 用户统计数据响应式变量，初始默认0
const stats = ref([
  { label: '今日日程', value: 0 },
  { label: '学习计划', value: 0 },
  { label: '个人目标', value: 0 },
  { label: '完成率', value: '0%' }
])

// 首页三大核心模块静态配置数组
const modules = [
  { title: '个人日程管理', desc: '安排每日任务，设置提醒，高效利用时间', icon: 'Calendar', color: '#409EFF', path: '/schedule' },
  { title: '学习计划管理', desc: '制定学习计划，打卡记录，追踪学习进度', icon: 'Reading', color: '#67C23A', path: '/plan' },
  { title: '个人目标管理', desc: '设定长期目标，追踪进度，记录成就', icon: 'Aim', color: '#E6A23C', path: '/goal' }
]

// 系统四大特色静态配置数组
const features = [
  { title: '智能提醒', desc: '日程到期自动提醒，不错过任何重要事项', icon: 'Bell' },
  { title: '数据统计', desc: '可视化学习进度与目标完成率', icon: 'DataAnalysis' },
  { title: '多端管理', desc: '用户端与管理端分离，权限清晰', icon: 'Monitor' },
  { title: '安全可靠', desc: '登录认证与路由守卫保障数据安全', icon: 'Lock' }
]

// 页面挂载完成生命周期钩子
onMounted(async () => {
  // 未登录直接终止，不请求数据
  if (!userStore.isLoggedIn) return
  try {
    // 获取当前登录用户ID
    const uid = userStore.userId
    // 并行发起三个接口请求，提升加载速度
    const [schedules, plans, allGoals] = await Promise.all([
      scheduleApi.getList({ userId: uid }),
      planApi.getList({ userId: uid }),
      goalApi.getList({ userId: uid })
    ])
    // 过滤掉已归档的目标，只统计有效目标
    const goals = allGoals.filter(g => !g.archived)
    // 获取今日日期字符串 yyyy-MM-dd
    const today = new Date().toISOString().slice(0, 10)
    // 筛选今日创建的日程数量
    const todayCount = schedules.filter(s => s.startTime?.startsWith(today)).length
    // 筛选已完成的日程
    const completed = schedules.filter(s => s.status === 'completed').length
    // 计算日程完成百分比，无日程则显示0%
    const rate = schedules.length ? Math.round(completed / schedules.length * 100) + '%' : '0%'
    // 赋值更新页面统计数据
    stats.value = [
      { label: '今日日程', value: todayCount },
      { label: '学习计划', value: plans.length },
      { label: '个人目标', value: goals.length },
      { label: '完成率', value: rate }
    ]
  } catch { 
    // 接口请求异常静默处理，不弹出报错干扰首页展示
  }
})
</script>

<style scoped>
/* 顶部渐变横幅区域样式 */
.hero-banner {
  background: linear-gradient(135deg, #409EFF 0%, #53a8ff 50%, #667eea 100%);
  color: #fff;
  padding: 80px 20px;
  text-align: center;
}

/* 横幅主标题字号边距 */
.hero-content h1 {
  font-size: 36px;
  margin-bottom: 16px;
}

/* 横幅副标题浅色字体 */
.hero-content p {
  font-size: 18px;
  opacity: 0.9;
  margin-bottom: 32px;
}

/* 横幅按钮弹性居中布局 */
.hero-actions {
  display: flex;
  gap: 16px;
  justify-content: center;
}

/* 所有板块统一标题样式 */
.section-title {
  text-align: center;
  font-size: 24px;
  margin-bottom: 32px;
  color: #303133;
}

/* 功能模块卡片基础样式 */
.module-card {
  text-align: center;
  cursor: pointer;
  transition: transform 0.3s;
  margin-bottom: 20px;
}

/* 卡片上浮hover动效 */
.module-card:hover {
  transform: translateY(-4px);
}

/* 模块图标容器：圆形居中色块 */
.module-icon {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  margin: 0 auto 16px;
}

.module-card h3 {
  margin-bottom: 8px;
  color: #303133;
}

.module-card p {
  color: #909399;
  font-size: 14px;
  margin-bottom: 12px;
}

/* 数据统计板块上下内边距 */
.stats-section {
  background: #fff;
  padding-top: 40px;
  padding-bottom: 40px;
}

/* 系统特色板块底部留白 */
.feature-section {
  padding-bottom: 60px;
}

/* 特色条目居中布局 */
.feature-item {
  text-align: center;
  padding: 20px;
}

.feature-item h4 {
  margin: 12px 0 8px;
  color: #303133;
}

.feature-item p {
  font-size: 13px;
  color: #909399;
}
</style>