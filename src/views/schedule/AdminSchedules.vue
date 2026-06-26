<template>
  <div>
    <div class="search-bar">
      <el-input v-model="keyword" placeholder="搜索日程/用户" clearable style="width:260px" @keyup.enter="fetchData" />
      <el-select v-model="statusFilter" placeholder="状态" clearable @change="fetchData" style="width:120px">
        <el-option label="待完成" value="pending" />
        <el-option label="已完成" value="completed" />
      </el-select>
      <el-button type="primary" @click="fetchData"><el-icon><Search /></el-icon> 搜索</el-button>
    </div>

    <el-table :data="filteredList" v-loading="loading" stripe border>
      <el-table-column prop="id" label="ID" width="60" />
      <el-table-column prop="userId" label="用户ID" width="80" />
      <el-table-column prop="title" label="标题" min-width="140" />
      <el-table-column prop="content" label="内容" min-width="180" show-overflow-tooltip />
      <el-table-column prop="startTime" label="开始时间" width="160" />
      <el-table-column prop="remindTime" label="提醒时间" width="160" />
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 'completed' ? 'success' : 'warning'" size="small">
            {{ row.status === 'completed' ? '已完成' : '待完成' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="openEdit(row)">编辑</el-button>
          <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 编辑弹窗 -->
    <el-dialog v-model="dialogVisible" title="编辑日程" width="520px" destroy-on-close>
      <el-form ref="formRef" :model="editForm" :rules="rules" label-width="90px">
        <el-form-item label="标题" prop="title"><el-input v-model="editForm.title" /></el-form-item>
        <el-form-item label="内容" prop="content"><el-input v-model="editForm.content" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="开始时间" prop="startTime">
          <el-date-picker v-model="editForm.startTime" type="datetime" format="YYYY-MM-DD HH:mm" value-format="YYYY-MM-DD HH:mm" style="width:100%" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="editForm.status" style="width:100%">
            <el-option label="待完成" value="pending" />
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
import { scheduleApi } from '@/api/schedule'

const loading = ref(false)
const submitting = ref(false)
const list = ref([])
const keyword = ref('')
const statusFilter = ref('')
const dialogVisible = ref(false)
const formRef = ref(null)
const editForm = reactive({ id: null, title: '', content: '', startTime: '', status: 'pending', userId: null, remindTime: '', categoryId: null })
const rules = { title: [{ required: true, message: '必填', trigger: 'blur' }] }

const filteredList = computed(() => {
  let r = list.value
  if (statusFilter.value) r = r.filter(i => i.status === statusFilter.value)
  if (keyword.value) r = r.filter(i => i.title.includes(keyword.value) || String(i.userId).includes(keyword.value))
  return r
})

async function fetchData() {
  loading.value = true
  try { list.value = await scheduleApi.getList() } finally { loading.value = false }
}

function openEdit(row) {
  Object.assign(editForm, row)
  dialogVisible.value = true
}

async function handleSave() {
  await formRef.value.validate()
  submitting.value = true
  try {
    await scheduleApi.update(editForm.id, { ...editForm })
    ElMessage.success('保存成功')
    dialogVisible.value = false
    fetchData()
  } finally { submitting.value = false }
}

function handleDelete(row) {
  ElMessageBox.confirm(`删除「${row.title}」？`, '提示', { type: 'warning' })
    .then(async () => {
      await scheduleApi.remove(row.id)
      ElMessage.success('删除成功')
      fetchData()
    }).catch(() => {})
}

onMounted(fetchData)
</script>
