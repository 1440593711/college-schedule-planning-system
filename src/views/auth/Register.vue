<!-- 用户注册页面 -->
<template>
  <!-- 页面外层容器，渐变背景居中卡片 -->
  <div class="auth-page">
    <!-- 注册白色卡片容器 -->
    <div class="auth-card">
      <!-- 头部LOGO与标题区域 -->
      <div class="auth-header">
        <!-- 系统logo图标 -->
        <img src="/vite.svg" alt="LOGO" class="auth-logo" />
        <!-- 页面主标题 -->
        <h2>用户注册</h2>
        <!-- 系统副标题说明 -->
        <p>加入大学生时间规划管理系统</p>
      </div>
      <!-- ElementPlus表单，绑定实例、数据、校验规则 -->
      <el-form ref="formRef" :model="form" :rules="rules" label-width="0">
        <!-- 用户名校验项 -->
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="用户名" prefix-icon="User" size="large" />
        </el-form-item>
        <!-- 真实姓名输入校验项 -->
        <el-form-item prop="name">
          <el-input v-model="form.name" placeholder="真实姓名" prefix-icon="Postcard" size="large" />
        </el-form-item>
        <!-- 密码输入框，支持显示/隐藏密码 -->
        <el-form-item prop="password">
          <el-input v-model="form.password" type="password" placeholder="密码（至少6位）" prefix-icon="Lock" size="large" show-password />
        </el-form-item>
        <!-- 确认密码输入框 -->
        <el-form-item prop="confirmPassword">
          <el-input v-model="form.confirmPassword" type="password" placeholder="确认密码" prefix-icon="Lock" size="large" show-password />
        </el-form-item>
        <!-- 提交注册按钮 -->
        <el-form-item>
          <el-button type="primary" size="large" :loading="loading" style="width:100%" @click="handleRegister">
            注 册
          </el-button>
        </el-form-item>
      </el-form>
      <!-- 底部跳转登录入口 -->
      <div class="auth-footer">
        已有账号？<router-link to="/login">返回登录</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
// 引入Vue响应式API
import { ref, reactive } from 'vue'
// 引入路由工具用于页面跳转
import { useRouter } from 'vue-router'
// ElementPlus消息提示
import { ElMessage } from 'element-plus'
// 引入用户Pinia仓库，存放注册接口逻辑
import { useUserStore } from '@/stores/user'

// 路由实例
const router = useRouter()
// 用户状态仓库实例
const userStore = useUserStore()
// 表单DOM实例，用于手动触发表单校验
const formRef = ref(null)
// 注册按钮加载状态
const loading = ref(false)

// 表单双向绑定数据对象
const form = reactive({ username: '', name: '', password: '', confirmPassword: '' })

/**
 * 自定义校验函数：校验两次输入密码是否一致
 * @param rule 校验规则对象
 * @param value 当前确认密码值
 * @param callback 校验回调
 */
const validateConfirm = (rule, value, callback) => {
  if (value !== form.password) callback(new Error('两次密码不一致'))
  else callback()
}

// 完整表单校验规则
const rules = {
  // 用户名校验：非空必填
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  // 姓名校验：非空必填
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }, // 必填
    { min: 6, message: '密码至少6位', trigger: 'blur' } // 长度限制
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' }, // 必填
    { validator: validateConfirm, trigger: 'blur' } // 自定义密码一致性校验
  ]
}

// 注册核心异步函数
async function handleRegister() {
  // 执行全局表单校验，失败直接进入catch
  await formRef.value.validate()
  // 开启加载动画
  loading.value = true
  try {
    // 调用pinia仓库注册接口，传递全部表单数据
    await userStore.register(form)
    // 注册成功提示
    ElMessage.success('注册成功，请登录')
    // 跳转登录页面
    router.push('/login')
  } catch (e) {
    // 注册失败弹窗，优先展示后端返回错误信息
    ElMessage.error(e.message || '注册失败')
  } finally {
    // 无论成功失败，关闭按钮加载状态
    loading.value = false
  }
}
</script>

<style scoped>
/* 页面全局布局：铺满屏幕、卡片居中、渐变紫背景 */
.auth-page {
  min-height: 100vh; /* 占满可视窗口高度 */
  display: flex;
  align-items: center; /* 垂直居中 */
  justify-content: center; /* 水平居中 */
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

/* 注册卡片宽、内边距、圆角、阴影层次感 */
.auth-card {
  width: 420px;
  padding: 40px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
}

/* 头部标题居中，底部外边距 */
.auth-header {
  text-align: center;
  margin-bottom: 30px;
}

/* LOGO图片尺寸与间距 */
.auth-logo {
  width: 48px;
  height: 48px;
  margin-bottom: 12px;
}

.auth-header h2 {
  font-size: 24px;
  color: #303133;
}

.auth-header p {
  color: #909399;
  font-size: 14px;
  margin-top: 6px;
}

/* 底部文字居中灰色 */
.auth-footer {
  text-align: center;
  font-size: 14px;
  color: #909399;
}

/* 登录链接蓝色无下划线 */
.auth-footer a {
  color: #409EFF;
  text-decoration: none;
}
</style>