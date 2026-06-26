<!-- 进度统计 -->
<template>
  <!-- 页面外层容器 -->
  <div class="page-container">
    <!-- 页面头部标题 -->
    <div class="page-header">
      <h2 class="page-title">学习进度统计</h2>
    </div>

    <!-- 数据概览卡片行 -->
    <el-row :gutter="16" style="margin-bottom:20px">
      <!-- 遍历渲染统计卡片 -->
      <el-col :span="6" v-for="s in summaryStats" :key="s.label">
        <el-card shadow="never">
          <div class="stat-card">
            <!-- 统计数值，动态设置文字颜色 -->
            <div class="num" :style="{ color: s.color }">{{ s.value }}</div>
            <!-- 统计项名称 -->
            <div class="label">{{ s.label }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 主体内容区域，加载时显示loading动画 -->
    <div v-loading="loading">
      <!-- 有计划数据时，渲染进度卡片列表 -->
      <el-row :gutter="20" v-if="plans.length">
        <el-col :span="12" v-for="plan in plans" :key="plan.id">
          <el-card shadow="hover" style="margin-bottom:16px">
            <!-- 计划标题 -->
            <h3 style="margin-bottom:12px">{{ plan.title }}</h3>
            <!-- 进度条，动态设置进度条颜色 -->
            <el-progress :percentage="plan.progress" :stroke-width="16" :color="progressColor(plan.progress)" />
            <!-- 计划附属信息：打卡次数、累计时长、状态标签 -->
            <div class="plan-meta">
              <span>打卡 {{ getCheckInCount(plan.id) }} 次</span>
              <span>累计 {{ getTotalDuration(plan.id) }} 分钟</span>
              <!-- 根据审核状态展示不同类型标签与文字 -->
              <el-tag :type="plan.status === 'approved' ? 'success' : 'warning'" size="small">
                {{ plan.status === 'approved' ? '进行中' : '待审核' }}
              </el-tag>
            </div>
          </el-card>
        </el-col>
      </el-row>
      <!-- 无数据时展示空状态组件 -->
      <EmptyData v-else description="暂无学习计划数据" />
    </div>
  </div>
</template>

<script setup>
// 导入Vue组合式API
import { ref, computed, onMounted } from 'vue'
// 导入用户状态仓库
import { useUserStore } from '@/stores/user'
// 导入计划相关接口
import { planApi } from '@/api/plan'
// 导入自定义空数据组件
import EmptyData from '@/components/EmptyData.vue'

// 初始化用户仓库
const userStore = useUserStore()
// 页面加载状态
const loading = ref(false)
// 存储所有学习计划数据
const plans = ref([])
// 存储所有打卡记录数据
const checkIns = ref([])

// 计算属性：汇总四大统计指标数据
const summaryStats = computed(() => {
  // 累加所有打卡时长
  const totalDuration = checkIns.value.reduce((s, c) => s + (c.duration || 0), 0)
  // 计算所有计划的平均进度
  const avgProgress = plans.value.length
    ? Math.round(plans.value.reduce((s, p) => s + p.progress, 0) / plans.value.length)
    : 0
  // 组装统计项：名称、数值、文字颜色
  return [
    { label: '计划总数', value: plans.value.length, color: '#409EFF' },
    { label: '打卡总次数', value: checkIns.value.length, color: '#67C23A' },
    { label: '累计学习(分钟)', value: totalDuration, color: '#E6A23C' },
    { label: '平均进度', value: avgProgress + '%', color: '#F56C6C' }
  ]
})

/**
 * 根据计划ID统计对应打卡次数
 * @param {number} planId 计划ID
 * @returns 打卡次数
 */
function getCheckInCount(planId) {
  return checkIns.value.filter(c => c.planId === planId).length
}

/**
 * 根据计划ID统计累计学习时长
 * @param {number} planId 计划ID
 * @returns 累计分钟数
 */
function getTotalDuration(planId) {
  return checkIns.value.filter(c => c.planId === planId).reduce((s, c) => s + c.duration, 0)
}

/**
 * 根据进度百分比返回进度条对应颜色
 * @param {number} p 进度值
 * @returns 颜色值
 */
function progressColor(p) {
  if (p >= 80) return '#67C23A'    // 高进度-绿色
  if (p >= 50) return '#409EFF'    // 中进度-蓝色
  return '#E6A23C'                 // 低进度-橙色
}

// 页面挂载完成后，并行请求计划列表、打卡记录数据
onMounted(async () => {
  loading.value = true
  try {
    const [p, c] = await Promise.all([
      planApi.getList({ userId: userStore.userId }),
      planApi.getCheckIns({ userId: userStore.userId })
    ])
    plans.value = p
    checkIns.value = c
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
/* 计划信息行布局、间距、文字样式 */
.plan-meta { 
  display: flex; 
  gap: 16px; 
  margin-top: 12px; 
  font-size: 13px; 
  color: #909399; 
  align-items: center; 
}
</style>