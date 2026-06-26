<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="page-title">今日任务列表</h2>
      <el-button @click="router.push('/schedule')">返回日程首页</el-button>
    </div>

    <el-alert :title="`今天是 ${todayStr}，共 ${list.length} 项任务`" type="info" show-icon :closable="false" style="margin-bottom:20px" />

    <div class="search-bar">
      <el-input v-model="keyword" placeholder="搜索任务" clearable style="width:260px" />
    </div>

    <div v-loading="loading">
      <el-timeline v-if="filteredList.length">
        <el-timeline-item
          v-for="item in filteredList"
          :key="item.id"
          :timestamp="item.startTime"
          :type="item.status === 'completed' ? 'success' : 'primary'"
          :hollow="item.status === 'completed'"
        >
          <el-card shadow="never">
            <div class="task-item">
              <div>
                <h4>{{ item.title }}</h4>
                <p>{{ item.content }}</p>
                <el-tag size="small" type="info">提醒：{{ item.remindTime }}</el-tag>
              </div>
              <div class="task-actions">
                <el-button v-if="item.status !== 'completed'" type="success" size="small" @click="markComplete(item)">完成</el-button>
                <el-button type="primary" size="small" @click="router.push(`/schedule/edit/${item.id}`)">编辑</el-button>
              </div>
            </div>
          </el-card>
        </el-timeline-item>
      </el-timeline>
      <EmptyData v-else description="今日暂无任务，好好休息吧~" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { scheduleApi } from '@/api/schedule'
import EmptyData from '@/components/EmptyData.vue'

const router = useRouter()
const userStore = useUserStore()
const loading = ref(false)
const list = ref([])
const keyword = ref('')
const todayStr = new Date().toLocaleDateString('zh-CN')

const filteredList = computed(() => {
  if (!keyword.value) return list.value
  return list.value.filter(i => i.title.includes(keyword.value))
})

async function fetchData() {
  loading.value = true
  try {
    const all = await scheduleApi.getList({ userId: userStore.userId })
    const today = new Date().toISOString().slice(0, 10)
    list.value = all.filter(s => s.startTime?.startsWith(today))
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
  } finally {
    loading.value = false
  }
}

async function markComplete(item) {
  await scheduleApi.update(item.id, { ...item, status: 'completed' })
  ElMessage.success('任务已完成')
  fetchData()
}

onMounted(fetchData)
</script>

<style scoped>
.task-item { display: flex; justify-content: space-between; align-items: center; }
.task-item h4 { margin-bottom: 6px; }
.task-item p { font-size: 13px; color: #909399; margin-bottom: 6px; }
.task-actions { display: flex; gap: 8px; flex-shrink: 0; }
</style>
