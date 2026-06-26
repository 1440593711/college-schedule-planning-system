<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="page-title">日程首页</h2>
      <el-button type="primary" @click="router.push('/schedule/edit')">
        <el-icon><Plus /></el-icon> 新增日程
      </el-button>
    </div>

    <!-- 快捷入口 -->
    <el-row :gutter="16" class="quick-nav">
      <el-col :span="8">
        <el-card shadow="hover" class="quick-card" @click="router.push('/schedule/today')">
          <el-icon :size="28" color="#409EFF"><Clock /></el-icon>
          <span>今日任务</span>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="quick-card" @click="router.push('/schedule/reminders')">
          <el-icon :size="28" color="#E6A23C"><Bell /></el-icon>
          <span>提醒中心</span>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="quick-card" @click="router.push('/schedule/edit')">
          <el-icon :size="28" color="#67C23A"><EditPen /></el-icon>
          <span>新增/编辑</span>
        </el-card>
      </el-col>
    </el-row>

    <!-- 搜索 -->
    <div class="search-bar">
      <el-input v-model="keyword" placeholder="搜索日程标题" clearable style="width:260px" @clear="fetchData" @keyup.enter="fetchData">
        <template #append><el-button @click="fetchData"><el-icon><Search /></el-icon></el-button></template>
      </el-input>
      <el-select v-model="statusFilter" placeholder="状态筛选" clearable @change="fetchData" style="width:140px">
        <el-option label="待完成" value="pending" />
        <el-option label="已完成" value="completed" />
      </el-select>
    </div>

    <!-- 日程列表 -->
    <div v-loading="loading">
      <el-row :gutter="16" v-if="filteredList.length">
        <el-col :xs="24" :sm="12" :md="8" v-for="item in filteredList" :key="item.id">
          <el-card shadow="hover" class="schedule-card">
            <div class="card-top">
              <el-tag :type="item.status === 'completed' ? 'success' : 'warning'" size="small">
                {{ item.status === 'completed' ? '已完成' : '待完成' }}
              </el-tag>
              <span class="time">{{ item.startTime }}</span>
            </div>
            <h3>{{ item.title }}</h3>
            <p class="content">{{ item.content }}</p>
            <div class="card-actions">
              <el-button type="primary" link @click="router.push(`/schedule/edit/${item.id}`)">编辑</el-button>
              <el-button type="success" link v-if="item.status !== 'completed'" @click="markComplete(item)">完成</el-button>
              <el-button type="danger" link @click="handleDelete(item)">删除</el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>
      <EmptyData v-else description="暂无日程，点击右上角新增">
        <el-button type="primary" @click="router.push('/schedule/edit')">新增日程</el-button>
      </EmptyData>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { scheduleApi } from '@/api/schedule'
import EmptyData from '@/components/EmptyData.vue'

const router = useRouter()
const userStore = useUserStore()
const loading = ref(false)
const list = ref([])
const keyword = ref('')
const statusFilter = ref('')

const filteredList = computed(() => {
  let result = list.value
  if (keyword.value) {
    result = result.filter(i => i.title.includes(keyword.value))
  }
  if (statusFilter.value) {
    result = result.filter(i => i.status === statusFilter.value)
  }
  return result
})

async function fetchData() {
  loading.value = true
  try {
    list.value = await scheduleApi.getList({ userId: userStore.userId })
  } finally {
    loading.value = false
  }
}

async function markComplete(item) {
  await scheduleApi.update(item.id, { ...item, status: 'completed' })
  ElMessage.success('已标记完成')
  fetchData()
}

function handleDelete(item) {
  ElMessageBox.confirm(`确定删除「${item.title}」？`, '提示', { type: 'warning' })
    .then(async () => {
      await scheduleApi.remove(item.id)
      ElMessage.success('删除成功')
      fetchData()
    }).catch(() => {})
}

onMounted(fetchData)
</script>

<style scoped>
.quick-nav { margin-bottom: 20px; }
.quick-card {
  display: flex; align-items: center; gap: 12px;
  cursor: pointer; transition: transform 0.3s; padding: 16px;
}
.quick-card:hover { transform: translateY(-2px); }
.schedule-card { margin-bottom: 16px; }
.card-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.time { font-size: 12px; color: #909399; }
.schedule-card h3 { font-size: 16px; margin-bottom: 8px; }
.content { font-size: 13px; color: #606266; margin-bottom: 12px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.card-actions { border-top: 1px solid #ebeef5; padding-top: 8px; }
</style>
