<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="page-title">我的目标列表</h2>
      <el-button type="primary" @click="router.push('/goal/edit')">
        <el-icon><Plus /></el-icon> 新增目标
      </el-button>
    </div>

    <div class="search-bar">
      <el-input v-model="keyword" placeholder="搜索目标内容" clearable style="width:260px" />
      <el-select v-model="statusFilter" placeholder="状态筛选" clearable style="width:140px">
        <el-option label="进行中" value="active" />
        <el-option label="已完成" value="completed" />
      </el-select>
    </div>

    <div v-loading="loading">
      <el-row :gutter="16" v-if="filteredList.length">
        <el-col :xs="24" :sm="12" v-for="item in filteredList" :key="item.id">
          <el-card shadow="hover" class="goal-card">
            <div class="card-top">
              <el-tag :type="item.status === 'completed' ? 'success' : 'primary'" size="small">
                {{ item.status === 'completed' ? '已完成' : '进行中' }}
              </el-tag>
              <span class="date">{{ item.createTime }}</span>
            </div>
            <h3>{{ item.content }}</h3>
            <el-progress :percentage="item.percent" :stroke-width="10" :color="progressColor(item.percent)" />
            <div class="card-actions">
              <el-button type="primary" link @click="router.push(`/goal/edit/${item.id}`)">编辑</el-button>
              <el-button type="success" link @click="router.push('/goal/track')">追踪</el-button>
              <el-button type="danger" link @click="handleDelete(item)">删除</el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>
      <EmptyData v-else description="暂无目标，设定你的第一个目标吧">
        <el-button type="primary" @click="router.push('/goal/edit')">新增目标</el-button>
      </EmptyData>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { goalApi } from '@/api/goal'
import EmptyData from '@/components/EmptyData.vue'

const router = useRouter()
const userStore = useUserStore()
const loading = ref(false)
const list = ref([])
const keyword = ref('')
const statusFilter = ref('')

const filteredList = computed(() => {
  let r = list.value.filter(i => !i.archived)
  if (keyword.value) r = r.filter(i => i.content.includes(keyword.value))
  if (statusFilter.value) r = r.filter(i => i.status === statusFilter.value)
  return r
})

function progressColor(p) {
  if (p >= 100) return '#67C23A'
  if (p >= 60) return '#409EFF'
  return '#E6A23C'
}

async function fetchData() {
  loading.value = true
  try { list.value = await goalApi.getList({ userId: userStore.userId }) } finally { loading.value = false }
}

function handleDelete(item) {
  ElMessageBox.confirm(`删除目标「${item.content.slice(0, 20)}...」？`, '提示', { type: 'warning' })
    .then(async () => {
      await goalApi.remove(item.id)
      ElMessage.success('删除成功')
      fetchData()
    }).catch(() => {})
}

onMounted(fetchData)
</script>

<style scoped>
.goal-card { margin-bottom: 16px; }
.card-top { display: flex; justify-content: space-between; margin-bottom: 8px; }
.date { font-size: 12px; color: #c0c4cc; }
.goal-card h3 { font-size: 15px; margin-bottom: 12px; line-height: 1.5; }
.card-actions { margin-top: 12px; border-top: 1px solid #ebeef5; padding-top: 8px; }
</style>
