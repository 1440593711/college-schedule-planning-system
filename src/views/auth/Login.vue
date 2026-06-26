<template>
  <!-- 登录页面最外层容器，铺满视口居中登录卡片 -->
  <div class="auth-page">
    <!-- 登录白色卡片容器 -->
    <div class="auth-card">
      <!-- 头部logo+标题区域 -->
      <div class="auth-header">
        <!-- 系统logo图片 -->
        <img src="/vite.svg" alt="LOGO" class="auth-logo" />
        <!-- 页面大标题 -->
        <h2>用户登录</h2>
        <!-- 系统副标题 -->
        <p>大学生时间规划管理系统</p>
      </div>
      <!-- ElementPlus表单，绑定表单实例、数据、校验规则，回车触发登录 -->
      <el-form ref="formRef" :model="form" :rules="rules" label-width="0" @keyup.enter="handleLogin">
        <!-- 用户名校验项 -->
        <el-form-item prop="username">
          <!-- 用户名输入框，前置用户图标、大尺寸 -->
          <el-input v-model="form.username" placeholder="用户名" prefix-icon="User" size="large" />
        </el-form-item>
        <!-- 密码校验项 -->
        <el-form-item prop="password">
          <!-- 密码输入框，密码类型、显示密码切换、锁图标 -->
          <el-input v-model="form.password" type="password" placeholder="密码" prefix-icon="Lock" size="large" show-password />
        </el-form-item>
        <!-- 登录按钮表单项 -->
        <el-form-item>
          <!-- 登录主按钮，加载状态，宽度100%，点击执行登录 -->
          <el-button type="primary" size="large" :loading="loading" style="width:100%" @click="handleLogin">
            登 录
          </el-button>
        </el-form-item>
      </el-form>
      <!-- 底部注册跳转文字 -->
      <div class="auth-footer">
        还没有账号？<router-link to="/register">立即注册</router-link>
      </div>
      <!-- 分割线，中间文字测试账号 -->
      <el-divider>测试账号</el-divider>
      <!-- 测试账号标签容器 -->
      <div class="test-accounts">
        <!-- 管理员账号标签，点击自动填充账号密码 -->
        <el-tag size="small" @click="fillAccount('admin','123456')">管理员 admin/123456</el-tag>
        <!-- 普通用户账号标签，点击自动填充账号密码 -->
        <el-tag size="small" type="success" @click="fillAccount('zhangsan','123456')">用户 zhangsan/123456</el-tag>
      </div>
    </div>
  </div>
</template>

<script setup>
// 导入vue基础响应式API
import { ref, reactive } from 'vue'
// 导入路由工具函数，页面跳转、获取路由参数
import { useRouter, useRoute } from 'vue-router'
// ElementPlus全局消息提示弹窗
import { ElMessage } from 'element-plus'
// 导入用户全局状态仓库(pinia)，存放登录逻辑、用户信息
import { useUserStore } from '@/stores/user'

// 创建路由跳转实例
const router = useRouter()
// 获取当前路由信息（用于获取登录前跳转来源地址）
const route = useRoute()
// 实例化用户状态仓库
const userStore = useUserStore()
// 表单DOM实例，用于手动触发表单校验
const formRef = ref(null)
// 登录加载状态，控制按钮loading动画
const loading = ref(false)

// 表单双向绑定数据对象
const form = reactive({ username: '', password: '' })
// 表单校验规则
const rules = {
  // 用户名校验：非空必填提示，失去焦点校验
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  // 密码校验：非空必填提示，失去焦点校验
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

/**
 * 自动填充测试账号
 * @param u 用户名
 * @param p 密码
 */
function fillAccount(u, p) {
  form.username = u
  form.password = p
}

// 登录核心异步方法
async function handleLogin() {
  // 手动执行全部表单校验，校验不通过会抛出异常进入catch
  await formRef.value.validate()
  // 开启加载状态
  loading.value = true
  try {
    // 调用pinia仓库登录接口方法
    await userStore.login(form.username, form.password)
    // 登录成功提示
    ElMessage.success('登录成功')
    // 获取登录前原本要访问的页面地址，无则跳转首页
    const redirect = route.query.redirect || '/'
    // 路由跳转至目标页面
    router.push(redirect)
  } catch (e) {
    // 登录失败弹窗，优先使用接口返回错误信息
    ElMessage.error(e.message || '登录失败')
  } finally {
    // 无论成功失败，关闭按钮加载状态
    loading.value = false
  }
}
</script>

<style scoped>
/* 登录页面全局布局：渐变背景、垂直水平居中 */
.auth-page {
  min-height: 100vh; /* 占满浏览器可视高度 */
  display: flex;
  align-items: center; /* 垂直居中 */
  justify-content: center; /* 水平居中 */
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); /* 紫蓝渐变背景 */
}

/* 登录白色卡片宽高、圆角阴影 */
.auth-card {
  width: 420px; /* 固定卡片宽度 */
  padding: 40px;
  background: #fff;
  border-radius: 12px; /* 圆角 */
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15); /* 卡片阴影增强层次感 */
}

/* 头部标题区域居中、底部外边距 */
.auth-header {
  text-align: center;
  margin-bottom: 30px;
}

/* logo尺寸与底部间距 */
.auth-logo {
  width: 48px;
  height: 48px;
  margin-bottom: 12px;
}

/* 登录大标题文字样式 */
.auth-header h2 {
  font-size: 24px;
  color: #303133;
}

/* 系统副标题灰色小字 */
.auth-header p {
  color: #909399;
  font-size: 14px;
  margin-top: 6px;
}

/* 底部注册文字居中、灰色 */
.auth-footer {
  text-align: center;
  font-size: 14px;
  color: #909399;
}

/* 注册链接蓝色无下划线 */
.auth-footer a {
  color: #409EFF;
  text-decoration: none;
}

/* 测试标签弹性布局，自动换行、水平居中 */
.test-accounts {
  display: flex;
  gap: 8px;
  justify-content: center;
  flex-wrap: wrap;
}

/* 测试标签鼠标悬浮变手型 */
.test-accounts .el-tag {
  cursor: pointer;
}
</style>