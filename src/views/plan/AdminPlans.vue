<template>
  <!-- 搜索栏：关键词输入+搜索按钮 -->
  <div class="search-bar">
    <el-input v-model="keyword" placeholder="搜索计划/用户ID" clearable style="width:260px" />
    <el-button type="primary" @click="fetchData"><el-icon><Search /></el-icon> 搜索</el-button>
  </div>

  <!-- 计划数据表格，加载动画、隔行变色、边框 -->
  <el-table :data="filteredList" v-loading="loading" stripe border>
    <el-table-column prop="id" label="ID" width="60" />
    <el-table-column prop="userId" label="用户ID" width="80" />
    <el-table-column prop="title" label="计划标题" min-width="140" />
    <el-table-column prop="target" label="学习目标" min-width="200" show-overflow-tooltip />
    <!-- 进度条展示百分比 -->
    <el-table-column label="进度" width="140">
      <template #default="{ row }">
        <el-progress :percentage="row.progress" :stroke-width="8" />
      </template>
    </el-table-column>
    <el-table-column prop="createTime" label="创建时间" width="120" />
    <!-- 审核状态标签，动态颜色文字 -->
    <el-table-column label="状态" width="90">
      <template #default="{ row }">
        <el-tag :type="statusType(row.status)" size="small">{{ statusLabel(row.status) }}</el-tag>
      </template>
    </el-table-column>
    <!-- 右侧固定操作栏：编辑、删除 -->
    <el-table-column label="操作" width="160" fixed="right">
      <template #default="{ row }">
        <el-button type="primary" link @click="openEdit(row)">编辑</el-button>
        <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
      </template>
    </el-table-column>
  </el-table>

  <!-- 编辑弹窗，关闭销毁表单 -->
  <el-dialog v-model="dialogVisible" title="编辑计划" width="520px" destroy-on-close>
    <!-- 绑定表单实例、表单数据、校验规则 -->
    <el-form ref="formRef" :model="editForm" :rules="rules" label-width="90px">
      <el-form-item label="标题" prop="title"><el-input v-model="editForm.title" /></el-form-item>
      <el-form-item label="目标" prop="target"><el-input v-model="editForm.target" type="textarea" :rows="3" /></el-form-item>
      <el-form-item label="进度"><el-slider v-model="editForm.progress" :min="0" :max="100" /></el-form-item>
      <el-form-item label="状态">
        <el-select v-model="editForm.status" style="width:100%">
          <el-option label="已通过" value="approved" />
          <el-option label="待审核" value="pending" />
          <el-option label="已拒绝" value="rejected" />
        </el-select>
      </el-form-item>
    </el-form>
    <!-- 弹窗底部自定义按钮 -->
    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSave">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
// 导入Vue基础API
import { ref, reactive, computed, onMounted } from 'vue'
// 弹窗、消息提示组件
import { ElMessage, ElMessageBox } from 'element-plus'
// 组员1学习计划接口
import { planApi } from '@/api/plan'

const loading = ref(false)        // 表格加载状态
const submitting = ref(false)     // 弹窗保存按钮加载状态
const list = ref([])              // 后端原始计划数组
const keyword = ref('')           // 搜索关键词
const dialogVisible = ref(false)  // 编辑弹窗显隐控制
const formRef = ref(null)         // 表单DOM实例，用于校验

// 编辑表单响应式对象，回显/提交全部字段
const editForm = reactive({
  id: null, title: '', target: '', progress: 0, status: 'pending', userId: null, createTime: ''
})
// 表单校验规则：标题必填
const rules = { title: [{ required: true, message: '必填', trigger: 'blur' }] }

/**
 * 计算属性：模糊过滤表格数据
 * 匹配计划标题 或 用户ID
 */
const filteredList = computed(() => {
  if (!keyword.value) return list.value
  return list.value.filter(i => i.title.includes(keyword.value) || String(i.userId).includes(keyword.value))
})

// 状态对应tag颜色
function statusType(s) { return { approved: 'success', pending: 'warning', rejected: 'danger' }[s] || 'info' }
// 状态中文文字转换
function statusLabel(s) { return { approved: '已通过', pending: '待审核', rejected: '已拒绝' }[s] || s }

/** 请求全部计划列表 */
async function fetchData() {
  loading.value = true
  try { list.value = await planApi.getList() } finally { loading.value = false }
}

/** 打开编辑弹窗，赋值当前行数据到表单 */
function openEdit(row) {
  Object.assign(editForm, row)
  dialogVisible.value = true
}

/** 保存编辑内容 */
async function handleSave() {
  await formRef.value.validate() // 执行表单校验
  submitting.value = true
  try {
    await planApi.update(editForm.id, { ...editForm }) // 提交更新接口
    ElMessage.success('保存成功')
    dialogVisible.value = false
    fetchData() // 刷新表格
  } finally { submitting.value = false }
}

/** 删除单条计划，二次确认弹窗 */
function handleDelete(row) {
  ElMessageBox.confirm(`删除「${row.title}」？`, '提示', { type: 'warning' })
    .then(async () => {
      await planApi.remove(row.id)
      ElMessage.success('删除成功')
      fetchData()
    }).catch(() => {})
}

// 页面挂载自动加载数据
onMounted(fetchData)
</script>