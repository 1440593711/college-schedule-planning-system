<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="page-title">{{ isEdit ? '编辑目标' : '新增目标' }}</h2>
      <el-button @click="router.back()">返回</el-button>
    </div>

    <el-card shadow="never" style="max-width:680px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px" v-loading="pageLoading">
        <el-form-item label="目标内容" prop="content">
          <el-input v-model="form.content" type="textarea" :rows="4" placeholder="描述你想要达成的目标" />
        </el-form-item>
        <el-form-item label="完成进度" prop="percent">
          <el-slider v-model="form.percent" :min="0" :max="100" show-input />
        </el-form-item>
        <el-form-item label="目标状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio value="active">进行中</el-radio>
            <el-radio value="completed">已完成</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="创建日期" prop="createTime">
          <el-date-picker v-model="form.createTime" type="date" value-format="YYYY-MM-DD" style="width:100%" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="submitting" @click="handleSubmit">{{ isEdit ? '保存修改' : '创建目标' }}</el-button>
          <el-button v-if="isEdit" type="danger" @click="handleDelete">删除目标</el-button>
          <el-button @click="router.back()">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { goalApi } from '@/api/goal'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const formRef = ref(null)
const pageLoading = ref(false)
const submitting = ref(false)
const isEdit = computed(() => !!route.params.id)

const form = reactive({
  content: '', percent: 0, status: 'active',
  createTime: new Date().toISOString().slice(0, 10), archived: false
})

const rules = {
  content: [{ required: true, message: '请输入目标内容', trigger: 'blur' }],
  createTime: [{ required: true, message: '请选择日期', trigger: 'change' }]
}

onMounted(async () => {
  if (!isEdit.value) return
  pageLoading.value = true
  try {
    const data = await goalApi.getById(route.params.id)
    Object.assign(form, data)
  } finally { pageLoading.value = false }
})

async function handleSubmit() {
  await formRef.value.validate()
  submitting.value = true
  try {
    const payload = { ...form, userId: userStore.userId }
    if (form.percent >= 100) payload.status = 'completed'
    if (isEdit.value) {
      await goalApi.update(route.params.id, payload)
      ElMessage.success('修改成功')
    } else {
      await goalApi.create(payload)
      ElMessage.success('创建成功')
    }
    router.push('/goal')
  } finally { submitting.value = false }
}

function handleDelete() {
  ElMessageBox.confirm('确定删除该目标？', '提示', { type: 'warning' })
    .then(async () => {
      await goalApi.remove(route.params.id)
      ElMessage.success('删除成功')
      router.push('/goal')
    }).catch(() => {})
}
</script>
