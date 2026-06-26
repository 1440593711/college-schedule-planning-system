 <!-- 计划列表 -->
<template>
  <!-- 页面整体容器 -->
  <div class="page-container">
    <!-- 页面头部：标题 + 新增按钮 -->
    <div class="page-header">
      <h2 class="page-title">学习计划列表</h2>
      <!-- 点击跳转到新增计划页面 -->
      <el-button type="primary" @click="router.push('/plan/edit')">
        <el-icon><Plus /></el-icon> 新增计划
      </el-button>
    </div>

    <!-- 搜索筛选区域：关键词搜索 + 状态筛选 -->
    <div class="search-bar">
      <!-- 计划标题搜索框，支持一键清空 -->
      <el-input v-model="keyword" placeholder="搜索计划标题" clearable style="width:260px" />
      <!-- 审核状态下拉筛选框，支持清空选项 -->
      <el-select v-model="statusFilter" placeholder="审核状态" clearable style="width:140px">
        <el-option label="已通过" value="approved" />
        <el-option label="待审核" value="pending" />
        <el-option label="已拒绝" value="rejected" />
      </el-select>
    </div>

    <!-- 列表区域，加载中显示loading动画 -->
    <div v-loading="loading">
      <!-- 有数据时展示卡片列表 -->
      <el-row :gutter="16" v-if="filteredList.length">
        <!-- 遍历渲染学习计划卡片，自适应布局 -->
        <el-col :xs="24" :sm="12" v-for="item in filteredList" :key="item.id">
          <el-card shadow="hover" class="plan-card">
            <!-- 卡片头部：标题 + 状态标签 -->
            <div class="card-header">
              <h3>{{ item.title }}</h3>
              <!-- 根据状态动态设置标签样式与文字 -->
              <el-tag :type="statusType(item.status)" size="small">{{ statusLabel(item.status) }}</el-tag>
            </div>
            <!-- 计划目标描述 -->
            <p class="target">{{ item.target }}</p>
            <!-- 进度条展示计划完成进度 -->
            <el-progress :percentage="item.progress" :stroke-width="10" />
            <!-- 卡片底部：创建时间 + 操作按钮 -->
            <div class="card-footer">
              <span class="date">创建于 {{ item.createTime }}</span>
              <div>
                <!-- 编辑按钮，跳转编辑页 -->
                <el-button type="primary" link @click="router.push(`/plan/edit/${item.id}`)">编辑</el-button>
                <!-- 删除按钮，触发删除弹窗 -->
                <el-button type="danger" link @click="handleDelete(item)">删除</el-button>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
      <!-- 无数据时展示空状态组件 -->
      <EmptyData v-else description="暂无学习计划">
        <el-button type="primary" @click="router.push('/plan/edit')">创建第一个计划</el-button>
      </EmptyData>
    </div>
  </div>
</template>

<script setup>
// 导入Vue组合式API
import { ref, computed, onMounted } from 'vue'
// 导入路由工具
import { useRouter } from 'vue-router'
// 导入Element-plus弹窗、消息提示组件
import { ElMessage, ElMessageBox } from 'element-plus'
// 导入用户状态仓库
import { useUserStore } from '@/stores/user'
// 导入学习计划接口请求方法
import { planApi } from '@/api/plan'
// 导入自定义空数据组件
import EmptyData from '@/components/EmptyData.vue'

// 路由实例
const router = useRouter()
// 用户仓库实例
const userStore = useUserStore()

// 加载状态
const loading = ref(false)
// 学习计划原始列表
const list = ref([])
// 搜索关键词
const keyword = ref('')
// 状态筛选条件
const statusFilter = ref('')

// 计算属性：根据关键词和状态筛选列表数据
const filteredList = computed(() => {
  let r = list.value
  // 按标题模糊搜索
  if (keyword.value) r = r.filter(i => i.title.includes(keyword.value))
  // 按审核状态筛选
  if (statusFilter.value) r = r.filter(i => i.status === statusFilter.value)
  return r
})

/**
 * 根据状态返回标签样式类型
 * @param {string} s 状态标识
 * @returns {string} 标签类型
 */
function statusType(s) {
  return { approved: 'success', pending: 'warning', rejected: 'danger' }[s] || 'info'
}

/**
 * 状态标识转为中文文本
 * @param {string} s 状态标识
 * @returns {string} 中文状态名
 */
function statusLabel(s) {
  return { approved: '已通过', pending: '待审核', rejected: '已拒绝' }[s] || s
}

/**
 * 获取学习计划列表数据
 */
async function fetchData() {
  loading.value = true
  try {
    // 调用接口，查询当前用户的计划列表
    list.value = await planApi.getList({ userId: userStore.userId })
  } finally {
    // 请求结束关闭加载状态
    loading.value = false
  }
}

/**
 * 删除学习计划
 * @param {Object} item 当前计划项
 */
function handleDelete(item) {
  // 弹出删除确认框
  ElMessageBox.confirm(`删除计划「${item.title}」？`, '提示', { type: 'warning' })
    .then(async () => {
      // 调用删除接口
      await planApi.remove(item.id)
      ElMessage.success('删除成功')
      // 重新刷新列表
      fetchData()
    }).catch(() => {
      // 取消删除，不执行操作
    })
}

// 页面挂载完成后请求列表数据
onMounted(fetchData)
</script>

<style scoped>
/* 计划卡片底部外边距 */
.plan-card { margin-bottom: 16px; }
/* 卡片头部布局 */
.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.card-header h3 { font-size: 16px; }
/* 计划目标文本样式 */
.target { font-size: 13px; color: #909399; margin-bottom: 12px; }
/* 卡片底部布局 */
.card-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; }
/* 创建时间文本样式 */
.date { font-size: 12px; color: #c0c4cc; }
</style>