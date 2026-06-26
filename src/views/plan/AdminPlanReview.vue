<template>
  <!-- 顶部提示警告框 -->
  <el-alert title="待审核计划需要管理员审批后方可生效" type="warning" show-icon :closable="false" style="margin-bottom:16px" />

  <!-- 筛选搜索区域：状态下拉 + 标题搜索框 -->
  <div class="search-bar">
    <!-- 审核状态筛选下拉，切换自动刷新表格 -->
    <el-select v-model="statusFilter" placeholder="审核状态" clearable @change="fetchData" style="width:140px">
      <el-option label="待审核" value="pending" />
      <el-option label="已通过" value="approved" />
      <el-option label="已拒绝" value="rejected" />
    </el-select>
    <!-- 标题模糊搜索框 -->
    <el-input v-model="keyword" placeholder="搜索计划标题" clearable style="width:260px" />
  </div>

  <!-- 计划数据表格，加载动画、隔行变色、边框 -->
  <el-table :data="filteredList" v-loading="loading" stripe border>
    <el-table-column prop="id" label="ID" width="60" />
    <el-table-column prop="userId" label="用户ID" width="80" />
    <el-table-column prop="title" label="计划标题" min-width="140" />
    <!-- 文字超长悬浮提示 -->
    <el-table-column prop="target" label="学习目标" min-width="200" show-overflow-tooltip />
    <el-table-column prop="createTime" label="提交时间" width="120" />
    <!-- 状态标签，动态颜色+文字 -->
    <el-table-column label="状态" width="90">
      <template #default="{ row }">
        <el-tag :type="statusType(row.status)" size="small">{{ statusLabel(row.status) }}</el-tag>
      </template>
    </el-table-column>
    <!-- 右侧固定操作栏：仅待审核显示通过/拒绝按钮 -->
    <el-table-column label="操作" width="200" fixed="right">
      <template #default="{ row }">
        <el-button v-if="row.status === 'pending'" type="success" link @click="handleReview(row, 'approved')">通过</el-button>
        <el-button v-if="row.status === 'pending'" type="danger" link @click="handleReview(row, 'rejected')">拒绝</el-button>
        <el-button type="primary" link @click="viewDetail(row)">详情</el-button>
      </template>
    </el-table-column>
  </el-table>

  <!-- 计划详情弹窗 -->
  <el-dialog v-model="detailVisible" title="计划详情" width="500px">
    <el-descriptions :column="1" border v-if="currentPlan">
      <el-descriptions-item label="标题">{{ currentPlan.title }}</el-descriptions-item>
      <el-descriptions-item label="目标">{{ currentPlan.target }}</el-descriptions-item>
      <el-descriptions-item label="进度">{{ currentPlan.progress }}%</el-descriptions-item>
      <el-descriptions-item label="用户ID">{{ currentPlan.userId }}</el-descriptions-item>
      <el-descriptions-item label="状态">{{ statusLabel(currentPlan.status) }}</el-descriptions-item>
    </el-descriptions>
  </el-dialog>
</template>

<script setup>
// 导入vue核心API
import { ref, computed, onMounted } from 'vue'
// 弹窗、消息提示组件
import { ElMessage, ElMessageBox } from 'element-plus'
// 导入组员1学习计划接口
import { planApi } from '@/api/plan'

// 表格加载状态
const loading = ref(false)
// 原始全部计划列表
const list = ref([])
// 搜索关键词
const keyword = ref('')
// 审核状态筛选条件，默认只看等待审核
const statusFilter = ref('pending')
// 详情弹窗显示控制
const detailVisible = ref(false)
// 当前查看详情的单条计划数据
const currentPlan = ref(null)

/**
 * 计算属性：根据筛选条件过滤表格数据
 * 状态筛选 + 标题模糊搜索
 */
const filteredList = computed(() => {
  let r = list.value
  // 状态过滤
  if (statusFilter.value) r = r.filter(i => i.status === statusFilter.value)
  // 标题包含关键词过滤
  if (keyword.value) r = r.filter(i => i.title.includes(keyword.value))
  return r
})

/** 根据状态返回tag标签颜色类型 */
function statusType(s) { return { approved: 'success', pending: 'warning', rejected: 'danger' }[s] || 'info' }
/** 根据状态返回中文文本 */
function statusLabel(s) { return { approved: '已通过', pending: '待审核', rejected: '已拒绝' }[s] || s }

/** 拉取全部计划列表接口 */
async function fetchData() {
  loading.value = true
  try { 
    // 调用接口获取所有用户计划
    list.value = await planApi.getList() 
  } finally { 
    loading.value = false 
  }
}

/** 打开详情弹窗，赋值当前行数据 */
function viewDetail(row) { 
  currentPlan.value = row; 
  detailVisible.value = true 
}

/** 审核操作：通过 / 拒绝 修改状态 */
function handleReview(row, status) {
  const action = status === 'approved' ? '通过' : '拒绝'
  // 二次确认弹窗
  ElMessageBox.confirm(`确定${action}计划「${row.title}」？`, '审核确认', { type: 'warning' })
    .then(async () => {
      // 调用更新接口，覆盖原有数据并修改审核状态
      await planApi.update(row.id, { ...row, status })
      ElMessage.success(`已${action}`)
      // 审核完成刷新列表
      fetchData()
    }).catch(() => {
      // 取消弹窗无操作
    })
}

// 页面加载完成自动请求数据
onMounted(fetchData)
</script>