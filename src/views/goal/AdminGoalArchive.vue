<template>
  <div>
    <el-row :gutter="16" style="margin-bottom:16px">
      <el-col :span="8">
        <el-card shadow="never"><div class="stat-card"><div class="num">{{ archivedList.length }}</div><div class="label">已归档目标</div></div></el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="never"><div class="stat-card"><div class="num" style="color:#67C23A">{{ completedCount }}</div><div class="label">已完成</div></div></el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="never"><div class="stat-card"><div class="num" style="color:#909399">{{ activeArchivedCount }}</div><div class="label">未完成归档</div></div></el-card>
      </el-col>
    </el-row>

    <div class="search-bar">
      <el-input v-model="keyword" placeholder="搜索归档目标" clearable style="width:260px" />
    </div>

    <el-table :data="filteredList" v-loading="loading" stripe border>
      <el-table-column prop="id" label="ID" width="60" />
      <el-table-column prop="userId" label="用户ID" width="80" />
      <el-table-column prop="content" label="目标内容" min-width="220" show-overflow-tooltip />
      <el-table-column label="进度" width="120">
        <template #default="{ row }">{{ row.percent }}%</template>
      </el-table-column>
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 'completed' ? 'success' : 'info'" size="small">
            {{ row.status === 'completed' ? '已完成' : '未完成' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间" width="120" />
      <el-table-column label="操作" width="180" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="handleRestore(row)">恢复</el-button>
          <el-button type="danger" link @click="handleDelete(row)">永久删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <EmptyData v-if="!loading && !filteredList.length" description="暂无归档目标" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { goalApi } from '@/api/goal'
import EmptyData from '@/components/EmptyData.vue'

const loading = ref(false)
const list = ref([])
const keyword = ref('')

const archivedList = computed(() => list.value.filter(i => i.archived))
const completedCount = computed(() => archivedList.value.filter(i => i.status === 'completed').length)
const activeArchivedCount = computed(() => archivedList.value.filter(i => i.status !== 'completed').length)

const filteredList = computed(() => {
  let r = archivedList.value
  if (keyword.value) r = r.filter(i => i.content.includes(keyword.value))
  return r
})

async function fetchData() {
  loading.value = true
  try { list.value = await goalApi.getList() } finally { loading.value = false }
}

function handleRestore(row) {
  ElMessageBox.confirm(`恢复目标到活跃列表？`, '提示', { type: 'info' })
    .then(async () => {
      await goalApi.update(row.id, { ...row, archived: false })
      ElMessage.success('已恢复')
      fetchData()
    }).catch(() => {})
}

function handleDelete(row) {
  ElMessageBox.confirm('永久删除该归档目标？此操作不可恢复', '警告', { type: 'error' })
    .then(async () => {
      await goalApi.remove(row.id)
      ElMessage.success('已永久删除')
      fetchData()
    }).catch(() => {})
}

onMounted(fetchData)
</script>
