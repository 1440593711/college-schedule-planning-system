<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="page-title">{{ isEdit ? '编辑日程' : '新增日程' }}</h2>
      <el-button @click="router.back()">返回</el-button>
    </div>

    <el-card shadow="never" style="max-width:680px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px" v-loading="pageLoading">
        <el-form-item label="日程标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入日程标题" />
        </el-form-item>
        <el-form-item label="日程内容" prop="content">
          <el-input v-model="form.content" type="textarea" :rows="4" placeholder="请输入详细内容" />
        </el-form-item>
        <el-form-item label="分类" prop="categoryId">
          <el-select v-model="form.categoryId" placeholder="选择分类" style="width:100%">
            <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="开始时间" prop="startTime">
          <el-date-picker v-model="form.startTime" type="datetime" placeholder="选择开始时间" format="YYYY-MM-DD HH:mm" value-format="YYYY-MM-DD HH:mm" style="width:100%" />
        </el-form-item>
        <el-form-item label="提醒时间" prop="remindTime">
          <el-date-picker v-model="form.remindTime" type="datetime" placeholder="选择提醒时间" format="YYYY-MM-DD HH:mm" value-format="YYYY-MM-DD HH:mm" style="width:100%" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio value="pending">待完成</el-radio>
            <el-radio value="completed">已完成</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="submitting" @click="handleSubmit">{{ isEdit ? '保存修改' : '创建日程' }}</el-button>
          <el-button v-if="isEdit" type="danger" @click="handleDelete">删除日程</el-button>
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
import { scheduleApi } from '@/api/schedule'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const formRef = ref(null)
const pageLoading = ref(false)
const submitting = ref(false)
const categories = ref([])

const isEdit = computed(() => !!route.params.id)

const form = reactive({
  title: '', content: '', categoryId: null,
  startTime: '', remindTime: '', status: 'pending'
})

const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入内容', trigger: 'blur' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  remindTime: [{ required: true, message: '请选择提醒时间', trigger: 'change' }]
}

onMounted(async () => {
  pageLoading.value = true
  try {
    categories.value = await scheduleApi.getCategories()
    if (isEdit.value) {
      const data = await scheduleApi.getById(route.params.id)
      Object.assign(form, data)
    }
  } finally {
    pageLoading.value = false
  }
})

async function handleSubmit() {
  await formRef.value.validate()
  submitting.value = true
  try {
    const payload = { ...form, userId: userStore.userId }
    if (isEdit.value) {
      await scheduleApi.update(route.params.id, payload)
      ElMessage.success('修改成功')
    } else {
      await scheduleApi.create(payload)
      ElMessage.success('创建成功')
    }
    router.push('/schedule')
  } finally {
    submitting.value = false
  }
}

function handleDelete() {
  ElMessageBox.confirm('确定删除该日程？', '提示', { type: 'warning' })
    .then(async () => {
      await scheduleApi.remove(route.params.id)
      ElMessage.success('删除成功')
      router.push('/schedule')
    }).catch(() => {})
}
</script>
