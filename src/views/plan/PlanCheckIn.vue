<!-- 打卡记录 -->
<template>
  <!-- 页面外层容器 -->
  <div class="page-container">
    <!-- 页面头部：标题 + 新增打卡按钮 -->
    <div class="page-header">
      <h2 class="page-title">学习打卡记录</h2>
      <el-button type="primary" @click="showAddDialog = true">
        <el-icon><Plus /></el-icon> 新增打卡
      </el-button>
    </div>

    <!-- 搜索筛选区域：备注搜索、关联计划筛选 -->
    <div class="search-bar">
      <!-- 备注关键词搜索框，支持一键清空 -->
      <el-input v-model="keyword" placeholder="搜索备注" clearable style="width:260px" />
      <!-- 按学习计划筛选下拉框 -->
      <el-select v-model="planFilter" placeholder="筛选计划" clearable style="width:200px">
        <el-option v-for="p in plans" :key="p.id" :label="p.title" :value="p.id" />
      </el-select>
    </div>

    <!-- 表格区域，加载时显示loading动画 -->
    <div v-loading="loading">
      <!-- 有数据时展示打卡记录表格 -->
      <el-table :data="filteredList" stripe border v-if="filteredList.length">
        <el-table-column prop="date" label="打卡日期" width="130" />
        <!-- 拼接关联计划名称 -->
        <el-table-column label="关联计划" min-width="160">
          <template #default="{ row }">{{ getPlanTitle(row.planId) }}</template>
        </el-table-column>
        <el-table-column prop="duration" label="学习时长(分钟)" width="140" />
        <!-- 备注列，超出文字悬浮提示 -->
        <el-table-column prop="note" label="备注" min-width="200" show-overflow-tooltip />
        <!-- 操作列：删除按钮 -->
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <!-- 无数据时展示空状态组件 -->
      <EmptyData v-else description="暂无打卡记录，开始你的第一次打卡吧" />
    </div>

    <!-- 新增打卡弹窗，关闭时销毁弹窗内容 -->
    <el-dialog v-model="showAddDialog" title="新增打卡" width="480px" destroy-on-close>
      <!-- 新增打卡表单，绑定数据与校验规则 -->
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <!-- 选择关联计划 -->
        <el-form-item label="关联计划" prop="planId">
          <el-select v-model="form.planId" placeholder="选择计划" style="width:100%">
            <el-option v-for="p in plans" :key="p.id" :label="p.title" :value="p.id" />
          </el-select>
        </el-form-item>
        <!-- 选择打卡日期 -->
        <el-form-item label="打卡日期" prop="date">
          <el-date-picker v-model="form.date" type="date" value-format="YYYY-MM-DD" style="width:100%" />
        </el-form-item>
        <!-- 设置学习时长，限制数值范围 -->
        <el-form-item label="学习时长" prop="duration">
          <el-input-number v-model="form.duration" :min="1" :max="600" style="width:100%" />
        </el-form-item>
        <!-- 填写备注信息 -->
        <el-form-item label="备注" prop="note">
          <el-input v-model="form.note" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <!-- 弹窗底部按钮 -->
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleAdd">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
// 导入Vue组合式API
import { ref, reactive, computed, onMounted } from 'vue'
// 导入ElementPlus消息提示、确认弹窗组件
import { ElMessage, ElMessageBox } from 'element-plus'
// 导入用户状态仓库
import { useUserStore } from '@/stores/user'
// 导入计划相关接口
import { planApi } from '@/api/plan'
// 导入自定义空数据组件
import EmptyData from '@/components/EmptyData.vue'

// 初始化用户仓库
const userStore = useUserStore()

const loading = ref(false)    // 表格区域加载状态
const submitting = ref(false) // 表单提交加载状态
const list = ref([])          // 打卡记录原始数据
const plans = ref([])         // 用户所属学习计划列表
const keyword = ref('')       // 备注搜索关键词
const planFilter = ref('')    // 计划筛选条件
const showAddDialog = ref(false) // 控制新增弹窗显示/隐藏
const formRef = ref(null)     // 表单实例，用于校验

// 新增打卡表单数据
const form = reactive({ 
  planId: null, 
  date: '', 
  duration: 60, 
  note: '' 
})

// 表单校验规则
const rules = {
  planId: [{ required: true, message: '请选择计划', trigger: 'change' }],
  date: [{ required: true, message: '请选择日期', trigger: 'change' }],
  duration: [{ required: true, message: '请输入时长', trigger: 'blur' }]
}

// 计算属性：根据筛选条件过滤数据，并按日期倒序排列
const filteredList = computed(() => {
  let r = list.value
  // 按选中的计划筛选
  if (planFilter.value) r = r.filter(i => i.planId === planFilter.value)
  // 按备注关键词模糊搜索
  if (keyword.value) r = r.filter(i => i.note?.includes(keyword.value))
  // 日期从新到旧排序
  return r.sort((a, b) => b.date.localeCompare(a.date))
})

/**
 * 根据计划ID匹配对应计划名称
 * @param {number} planId 计划ID
 * @returns 计划名称
 */
function getPlanTitle(planId) {
  return plans.value.find(p => p.id === planId)?.title || '-'
}

/**
 * 异步获取打卡记录、所属计划列表
 */
async function fetchData() {
  loading.value = true
  try {
    // 并行请求两个接口，获取当前用户打卡数据和计划列表
    const [checkIns, planList] = await Promise.all([
      planApi.getCheckIns({ userId: userStore.userId }),
      planApi.getList({ userId: userStore.userId })
    ])
    list.value = checkIns
    plans.value = planList
  } finally {
    loading.value = false
  }
}

/**
 * 新增打卡记录
 */
async function handleAdd() {
  // 执行表单校验
  await formRef.value.validate()
  submitting.value = true
  try {
    // 调用新增打卡接口
    await planApi.createCheckIn({ ...form, userId: userStore.userId })
    ElMessage.success('打卡成功')
    // 关闭弹窗、重置表单、刷新列表
    showAddDialog.value = false
    Object.assign(form, { planId: null, date: '', duration: 60, note: '' })
    fetchData()
  } finally {
    submitting.value = false
  }
}

/**
 * 删除单条打卡记录
 * @param {Object} row 当前行数据
 */
function handleDelete(row) {
  // 弹出删除确认框
  ElMessageBox.confirm('确定删除该打卡记录？', '提示', { type: 'warning' })
    .then(async () => {
      // 调用删除接口
      await planApi.removeCheckIn(row.id)
      ElMessage.success('删除成功')
      // 刷新列表
      fetchData()
    }).catch(() => {})
}

// 页面挂载后加载数据
onMounted(fetchData)
</script>