<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="page-title">日程提醒中心</h2>
      <el-button @click="router.push('/schedule')">返回日程首页</el-button>
    </div>

    <el-row :gutter="16" style="margin-bottom:20px">
      <el-col :span="8">
        <el-card shadow="never"><div class="stat-card"><div class="num">{{ list.length }}</div><div class="label">全部提醒</div></div></el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="never"><div class="stat-card"><div class="num" style="color:#E6A23C">{{ upcomingCount }}</div><div class="label">即将到期</div></div></el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="never"><div class="stat-card"><div class="num" style="color:#F56C6C">{{ overdueCount }}</div><div class="label">已过期</div></div></el-card>
      </el-col>
    </el-row>

    <div class="search-bar">
      <el-input v-model="keyword" placeholder="搜索提醒事项" clearable style="width:260px" />
    </div>

    <div v-loading="loading">
      <el-table :data="filteredList" stripe border v-if="filteredList.length">
        <el-table-column prop="title" label="日程标题" min-width="160" />
        <el-table-column prop="remindTime" label="提醒时间" width="170" />
        <el-table-column prop="startTime" label="开始时间" width="170" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getRemindType(row)" size="small">{{ getRemindLabel(row) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160">
          <template #default="{ row }">
            <el-button type="primary" link @click="router.push(`/schedule/edit/${row.id}`)">查看</el-button>
            <el-button type="success" link v-if="row.status !== 'completed'" @click="markComplete(row)">完成</el-button>
          </template>
        </el-table-column>
      </el-table>
      <EmptyData v-else description="暂无提醒事项" />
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

const filteredList = computed(() => {
  if (!keyword.value) return list.value
  return list.value.filter(i => i.title.includes(keyword.value))
})

const upcomingCount = computed(() => list.value.filter(i => getRemindType(i) === 'warning').length)
const overdueCount = computed(() => list.value.filter(i => getRemindType(i) === 'danger').length)

function getRemindType(row) {
  if (row.status === 'completed') return 'success'
  const now = new Date()
  const remind = new Date(row.remindTime?.replace(' ', 'T'))
  const start = new Date(row.startTime?.replace(' ', 'T'))
  if (now > start) return 'danger'
  if (now >= remind) return 'warning'
  return 'info'
}

function getRemindLabel(row) {
  const map = { success: '已完成', danger: '已过期', warning: '即将到期', info: '待提醒' }
  return map[getRemindType(row)]
}

async function fetchData() {
  loading.value = true
  try {
    const all = await scheduleApi.getList({ userId: userStore.userId })
    list.value = all.filter(s => s.remindTime).sort((a, b) => a.remindTime.localeCompare(b.remindTime))
  } finally {
    loading.value = false
  }
}

async function markComplete(row) {
  await scheduleApi.update(row.id, { ...row, status: 'completed' })
  ElMessage.success('已标记完成')
  fetchData()
}

onMounted(fetchData)
</script>
