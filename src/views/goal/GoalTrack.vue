<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="page-title">目标进度追踪</h2>
      <el-button @click="router.push('/goal')">返回目标列表</el-button>
    </div>

    <div v-loading="loading">
      <template v-if="goals.length">
        <el-card v-for="goal in goals" :key="goal.id" shadow="hover" style="margin-bottom:20px">
          <div class="track-header">
            <h3>{{ goal.content }}</h3>
            <el-tag :type="goal.status === 'completed' ? 'success' : 'primary'" size="small">
              {{ goal.status === 'completed' ? '已完成' : '进行中' }}
            </el-tag>
          </div>
          <el-progress :percentage="goal.percent" :stroke-width="18" :text-inside="true" :color="progressColor(goal.percent)" style="margin:16px 0" />
          <div class="track-controls">
            <span>调整进度：</span>
            <el-slider v-model="goal.percent" :min="0" :max="100" style="flex:1; margin:0 16px" @change="(val) => updateProgress(goal, val)" />
            <el-button type="success" size="small" v-if="goal.percent >= 100 && goal.status !== 'completed'" @click="markComplete(goal)">
              标记完成
            </el-button>
          </div>
          <div class="milestone" v-if="getRecords(goal.id).length">
            <p class="milestone-title">进度里程碑：</p>
            <el-timeline>
              <el-timeline-item v-for="r in getRecords(goal.id)" :key="r.id" :timestamp="r.date" placement="top">
                {{ r.note }}
              </el-timeline-item>
            </el-timeline>
          </div>
        </el-card>
      </template>
      <EmptyData v-else description="暂无进行中的目标" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { goalApi } from '@/api/goal'
import EmptyData from '@/components/EmptyData.vue'

const router = useRouter()
const userStore = useUserStore()
const loading = ref(false)
const goals = ref([])
const records = ref([])

function progressColor(p) {
  if (p >= 100) return '#67C23A'
  if (p >= 60) return '#409EFF'
  return '#E6A23C'
}

function getRecords(goalId) {
  return records.value.filter(r => r.goalId === goalId)
}

async function fetchData() {
  loading.value = true
  try {
    const [g, r] = await Promise.all([
      goalApi.getList({ userId: userStore.userId }),
      goalApi.getRecords({ userId: userStore.userId })
    ])
    goals.value = g.filter(i => !i.archived && i.status === 'active')
    records.value = r
  } finally { loading.value = false }
}

async function updateProgress(goal, val) {
  await goalApi.update(goal.id, { ...goal, percent: val })
  ElMessage.success('进度已更新')
}

async function markComplete(goal) {
  await goalApi.update(goal.id, { ...goal, status: 'completed', percent: 100 })
  ElMessage.success('目标已完成！')
  fetchData()
}

onMounted(fetchData)
</script>

<style scoped>
.track-header { display: flex; justify-content: space-between; align-items: center; }
.track-header h3 { font-size: 16px; }
.track-controls { display: flex; align-items: center; font-size: 14px; color: #606266; }
.milestone { margin-top: 16px; border-top: 1px dashed #ebeef5; padding-top: 12px; }
.milestone-title { font-size: 13px; color: #909399; margin-bottom: 8px; }
</style>
