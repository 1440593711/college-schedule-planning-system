<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="page-title">目标完成记录</h2>
      <el-button type="primary" @click="showAddDialog = true">
        <el-icon><Plus /></el-icon> 添加记录
      </el-button>
    </div>

    <div class="search-bar">
      <el-input v-model="keyword" placeholder="搜索记录备注" clearable style="width:260px" />
      <el-select v-model="goalFilter" placeholder="筛选目标" clearable style="width:220px">
        <el-option v-for="g in goals" :key="g.id" :label="g.content.slice(0, 30)" :value="g.id" />
      </el-select>
    </div>

    <div v-loading="loading">
      <el-table :data="filteredList" stripe border v-if="filteredList.length">
        <el-table-column prop="date" label="记录日期" width="130" />
        <el-table-column label="关联目标" min-width="200">
          <template #default="{ row }">{{ getGoalContent(row.goalId) }}</template>
        </el-table-column>
        <el-table-column prop="note" label="完成说明" min-width="260" show-overflow-tooltip />
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <EmptyData v-else description="暂无完成记录" />
    </div>

    <el-dialog v-model="showAddDialog" title="添加完成记录" width="480px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="关联目标" prop="goalId">
          <el-select v-model="form.goalId" placeholder="选择目标" style="width:100%">
            <el-option v-for="g in goals" :key="g.id" :label="g.content.slice(0, 40)" :value="g.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="记录日期" prop="date">
          <el-date-picker v-model="form.date" type="date" value-format="YYYY-MM-DD" style="width:100%" />
        </el-form-item>
        <el-form-item label="完成说明" prop="note">
          <el-input v-model="form.note" type="textarea" :rows="3" placeholder="描述本次完成的成果" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleAdd">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { goalApi } from '@/api/goal'
import EmptyData from '@/components/EmptyData.vue'

const userStore = useUserStore()
const loading = ref(false)
const submitting = ref(false)
const list = ref([])
const goals = ref([])
const keyword = ref('')
const goalFilter = ref('')
const showAddDialog = ref(false)
const formRef = ref(null)
const form = reactive({ goalId: null, date: '', note: '' })
const rules = {
  goalId: [{ required: true, message: '请选择目标', trigger: 'change' }],
  date: [{ required: true, message: '请选择日期', trigger: 'change' }],
  note: [{ required: true, message: '请输入说明', trigger: 'blur' }]
}

const filteredList = computed(() => {
  let r = list.value
  if (goalFilter.value) r = r.filter(i => i.goalId === goalFilter.value)
  if (keyword.value) r = r.filter(i => i.note?.includes(keyword.value))
  return r.sort((a, b) => b.date.localeCompare(a.date))
})

function getGoalContent(goalId) {
  return goals.value.find(g => g.id === goalId)?.content || '-'
}

async function fetchData() {
  loading.value = true
  try {
    const [r, g] = await Promise.all([
      goalApi.getRecords({ userId: userStore.userId }),
      goalApi.getList({ userId: userStore.userId })
    ])
    list.value = r
    goals.value = g.filter(i => !i.archived)
  } finally { loading.value = false }
}

async function handleAdd() {
  await formRef.value.validate()
  submitting.value = true
  try {
    await goalApi.createRecord({ ...form, userId: userStore.userId })
    ElMessage.success('记录添加成功')
    showAddDialog.value = false
    Object.assign(form, { goalId: null, date: '', note: '' })
    fetchData()
  } finally { submitting.value = false }
}

function handleDelete(row) {
  ElMessageBox.confirm('确定删除该记录？', '提示', { type: 'warning' })
    .then(async () => {
      await goalApi.removeRecord(row.id)
      ElMessage.success('删除成功')
      fetchData()
    }).catch(() => {})
}

onMounted(fetchData)
</script>
