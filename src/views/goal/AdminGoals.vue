<template>
  <div>
    <div class="search-bar">
      <el-input v-model="keyword" placeholder="搜索目标/用户ID" clearable style="width:260px" />
      <el-select v-model="statusFilter" placeholder="状态" clearable style="width:120px">
        <el-option label="进行中" value="active" />
        <el-option label="已完成" value="completed" />
      </el-select>
      <el-button type="primary" @click="fetchData"><el-icon><Search /></el-icon> 搜索</el-button>
    </div>

    <el-table :data="filteredList" v-loading="loading" stripe border>
      <el-table-column prop="id" label="ID" width="60" />
      <el-table-column prop="userId" label="用户ID" width="80" />
      <el-table-column prop="content" label="目标内容" min-width="220" show-overflow-tooltip />
      <el-table-column label="进度" width="140">
        <template #default="{ row }">
          <el-progress :percentage="row.percent" :stroke-width="8" />
        </template>
      </el-table-column>
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 'completed' ? 'success' : 'primary'" size="small">
            {{ row.status === 'completed' ? '已完成' : '进行中' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间" width="120" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="openEdit(row)">编辑</el-button>
          <el-button type="warning" link @click="handleArchive(row)" v-if="!row.archived">归档</el-button>
          <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" title="编辑目标" width="520px" destroy-on-close>
      <el-form ref="formRef" :model="editForm" :rules="rules" label-width="90px">
        <el-form-item label="内容" prop="content"><el-input v-model="editForm.content" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="进度"><el-slider v-model="editForm.percent" :min="0" :max="100" /></el-form-item>
        <el-form-item label="状态">
          <el-select v-model="editForm.status" style="width:100%">
            <el-option label="进行中" value="active" />
            <el-option label="已完成" value="completed" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { goalApi } from '@/api/goal'

const loading = ref(false)
const submitting = ref(false)
const list = ref([])
const keyword = ref('')
const statusFilter = ref('')
const dialogVisible = ref(false)
const formRef = ref(null)
const editForm = reactive({ id: null, content: '', percent: 0, status: 'active', userId: null, createTime: '', archived: false })
const rules = { content: [{ required: true, message: '必填', trigger: 'blur' }] }

const filteredList = computed(() => {
  let r = list.value.filter(i => !i.archived)
  if (statusFilter.value) r = r.filter(i => i.status === statusFilter.value)
  if (keyword.value) r = r.filter(i => i.content.includes(keyword.value) || String(i.userId).includes(keyword.value))
  return r
})

async function fetchData() {
  loading.value = true
  try { list.value = await goalApi.getList() } finally { loading.value = false }
}

function openEdit(row) { Object.assign(editForm, row); dialogVisible.value = true }

async function handleSave() {
  await formRef.value.validate()
  submitting.value = true
  try {
    await goalApi.update(editForm.id, { ...editForm })
    ElMessage.success('保存成功')
    dialogVisible.value = false
    fetchData()
  } finally { submitting.value = false }
}

function handleArchive(row) {
  ElMessageBox.confirm(`归档目标？`, '提示', { type: 'warning' })
    .then(async () => {
      await goalApi.update(row.id, { ...row, archived: true })
      ElMessage.success('已归档')
      fetchData()
    }).catch(() => {})
}

function handleDelete(row) {
  ElMessageBox.confirm('确定删除？', '提示', { type: 'warning' })
    .then(async () => {
      await goalApi.remove(row.id)
      ElMessage.success('删除成功')
      fetchData()
    }).catch(() => {})
}

onMounted(fetchData)
</script>
