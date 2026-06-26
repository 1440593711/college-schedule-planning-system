<template>
  <div>
    <div class="page-header" style="margin-bottom:16px">
      <el-button type="primary" @click="openAdd"><el-icon><Plus /></el-icon> 新增分类</el-button>
    </div>

    <el-table :data="list" v-loading="loading" stripe border>
      <el-table-column prop="id" label="ID" width="60" />
      <el-table-column prop="name" label="分类名称" min-width="140">
        <template #default="{ row }">
          <el-tag :color="row.color" effect="dark" style="border:none">{{ row.name }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="color" label="颜色值" width="120" />
      <el-table-column prop="sort" label="排序" width="80" />
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="openEdit(row)">编辑</el-button>
          <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑分类' : '新增分类'" width="460px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="名称" prop="name"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="颜色" prop="color">
          <el-color-picker v-model="form.color" />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="form.sort" :min="1" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { scheduleApi } from '@/api/schedule'

const loading = ref(false)
const submitting = ref(false)
const list = ref([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
const form = reactive({ id: null, name: '', color: '#409EFF', sort: 1 })
const rules = { name: [{ required: true, message: '请输入名称', trigger: 'blur' }] }

async function fetchData() {
  loading.value = true
  try { list.value = await scheduleApi.getCategories() } finally { loading.value = false }
}

function openAdd() {
  isEdit.value = false
  Object.assign(form, { id: null, name: '', color: '#409EFF', sort: list.value.length + 1 })
  dialogVisible.value = true
}

function openEdit(row) {
  isEdit.value = true
  Object.assign(form, row)
  dialogVisible.value = true
}

async function handleSubmit() {
  await formRef.value.validate()
  submitting.value = true
  try {
    if (isEdit.value) {
      await scheduleApi.updateCategory(form.id, { ...form })
      ElMessage.success('修改成功')
    } else {
      await scheduleApi.createCategory({ name: form.name, color: form.color, sort: form.sort })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchData()
  } finally { submitting.value = false }
}

function handleDelete(row) {
  ElMessageBox.confirm(`删除分类「${row.name}」？`, '提示', { type: 'warning' })
    .then(async () => {
      await scheduleApi.removeCategory(row.id)
      ElMessage.success('删除成功')
      fetchData()
    }).catch(() => {})
}

onMounted(fetchData)
</script>
