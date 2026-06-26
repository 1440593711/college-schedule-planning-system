<!-- 新增计划 -->
<template>
  <!-- 页面外层容器 -->
  <div class="page-container">
    <!-- 页面头部：动态标题 + 返回按钮 -->
    <div class="page-header">
      <!-- 编辑/新增切换标题 -->
      <h2 class="page-title">{{ isEdit ? '编辑学习计划' : '新增学习计划' }}</h2>
      <!-- 返回上一页按钮 -->
      <el-button @click="router.back()">返回</el-button>
    </div>

    <!-- 表单卡片区域 -->
    <el-card shadow="never" style="max-width:680px">
      <!-- 表单组件，绑定数据、校验规则，设置标签宽度与加载状态 -->
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px" v-loading="pageLoading">
        <!-- 计划标题表单项 -->
        <el-form-item label="计划标题" prop="title">
          <el-input v-model="form.title" placeholder="如：四级备考计划" />
        </el-form-item>

        <!-- 学习目标文本域 -->
        <el-form-item label="学习目标" prop="target">
          <el-input v-model="form.target" type="textarea" :rows="4" placeholder="描述你的学习目标和期望成果" />
        </el-form-item>

        <!-- 进度滑块选择器 -->
        <el-form-item label="当前进度" prop="progress">
          <el-slider v-model="form.progress" :min="0" :max="100" show-input />
        </el-form-item>

        <!-- 创建日期选择器 -->
        <el-form-item label="创建日期" prop="createTime">
          <el-date-picker v-model="form.createTime" type="date" value-format="YYYY-MM-DD" style="width:100%" />
        </el-form-item>

        <!-- 操作按钮组 -->
        <el-form-item>
          <!-- 提交按钮，区分新增/编辑文案，展示加载状态 -->
          <el-button type="primary" :loading="submitting" @click="handleSubmit">
            {{ isEdit ? '保存修改' : '提交计划' }}
          </el-button>
          <!-- 仅编辑页展示删除按钮 -->
          <el-button v-if="isEdit" type="danger" @click="handleDelete">删除计划</el-button>
          <!-- 取消并返回 -->
          <el-button @click="router.back()">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
// 引入Vue组合式API
import { ref, reactive, computed, onMounted } from 'vue'
// 引入路由相关方法
import { useRouter, useRoute } from 'vue-router'
// 引入Element Plus 消息提示、确认弹窗组件
import { ElMessage, ElMessageBox } from 'element-plus'
// 引入用户状态仓库
import { useUserStore } from '@/stores/user'
// 引入学习计划接口请求函数
import { planApi } from '@/api/plan'

// 路由实例
const router = useRouter()
// 当前路由实例，用于获取路由参数
const route = useRoute()
// 用户仓库实例
const userStore = useUserStore()

// 表单DOM实例，用于表单校验
const formRef = ref(null)
// 页面整体加载状态
const pageLoading = ref(false)
// 表单提交加载状态
const submitting = ref(false)

// 计算属性：根据路由是否携带id，判断当前为编辑模式还是新增模式
const isEdit = computed(() => !!route.params.id)

// 表单数据对象
const form = reactive({
  title: '',        // 计划标题
  target: '',       // 学习目标
  progress: 0,      // 完成进度
  createTime: new Date().toISOString().slice(0, 10), // 默认当前日期
  status: 'pending' // 审核状态，默认待审核
})

// 表单校验规则
const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  target: [{ required: true, message: '请输入目标', trigger: 'blur' }],
  createTime: [{ required: true, message: '请选择日期', trigger: 'change' }]
}

// 页面挂载完成后执行
onMounted(async () => {
  // 非编辑页面直接返回
  if (!isEdit.value) return
  pageLoading.value = true
  try {
    // 根据路由id查询单条计划数据，回填表单
    const data = await planApi.getById(route.params.id)
    Object.assign(form, data)
  } finally {
    pageLoading.value = false
  }
})

/**
 * 表单提交处理
 */
async function handleSubmit() {
  // 执行全局表单校验
  await formRef.value.validate()
  submitting.value = true
  try {
    // 拼接请求参数，携带当前用户ID
    const payload = { ...form, userId: userStore.userId }
    if (isEdit.value) {
      // 编辑：调用更新接口
      await planApi.update(route.params.id, payload)
      ElMessage.success('修改成功')
    } else {
      // 新增：调用创建接口，指定状态为待审核
      await planApi.create({ ...payload, status: 'pending' })
      ElMessage.success('计划已提交，等待审核')
    }
    // 提交完成跳转回计划列表页
    router.push('/plan')
  } finally {
    submitting.value = false
  }
}

/**
 * 删除当前学习计划
 */
function handleDelete() {
  // 弹出删除确认框
  ElMessageBox.confirm('确定删除该计划？', '提示', { type: 'warning' })
    .then(async () => {
      // 调用删除接口
      await planApi.remove(route.params.id)
      ElMessage.success('删除成功')
      // 删除后返回列表页
      router.push('/plan')
    }).catch(() => {
      // 取消删除，无操作
    })
}
</script>