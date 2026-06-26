<!-- 管理员后台整体布局框架（侧边栏+顶部导航+内容区） -->
<template>
  <!-- ElementPlus布局外层容器，整体分侧边栏+右侧区域 -->
  <el-container class="admin-layout">
    <!-- 左侧固定侧边栏 -->
    <el-aside width="220px" class="admin-aside">
      <!-- 侧边栏顶部LOGO区域 -->
      <div class="admin-logo">
        <img src="/vite.svg" alt="LOGO" class="logo" />
        <span>管理后台</span>
      </div>
      <!-- 侧边导航菜单，开启路由自动跳转 -->
      <el-menu
        :default-active="route.path"  
        router                         
        background-color="#304156"    
        text-color="#bfcbd9"        
        active-text-color="#409EFF" 
      >
        <!-- 第一组菜单：日程管理模块 -->
        <el-menu-item-group title="日程管理（组长）">
          <el-menu-item index="/admin/schedules">
            <el-icon><Calendar /></el-icon>
            <span>全校日程管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/schedule-categories">
            <el-icon><Collection /></el-icon>
            <span>日程分类配置</span>
          </el-menu-item>
        </el-menu-item-group>

        <!-- 第二组菜单：学习计划模块 -->
        <el-menu-item-group title="学习计划（组员1）">
          <el-menu-item index="/admin/plans">
            <el-icon><Reading /></el-icon>
            <span>全部计划管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/plan-review">
            <el-icon><Checked /></el-icon>
            <span>计划审核管理</span>
          </el-menu-item>
        </el-menu-item-group>

        <!-- 第三组菜单：个人目标模块 -->
        <el-menu-item-group title="个人目标（组员2）">
          <el-menu-item index="/admin/goals">
            <el-icon><Aim /></el-icon>
            <span>全局目标管理</span>
          </el-menu-item>
          <el-menu-item index="/admin/goal-archive">
            <el-icon><FolderOpened /></el-icon>
            <span>目标归档管理</span>
          </el-menu-item>
        </el-menu-item-group>
      </el-menu>
    </el-aside>

    <!-- 右侧区域：顶部栏 + 页面内容 -->
    <el-container>
      <!-- 顶部导航栏 -->
      <el-header class="admin-header">
        <!-- 获取路由meta里配置的页面标题，无则默认管理后台 -->
        <span class="page-title">{{ route.meta.title || '管理后台' }}</span>
        <!-- 右侧功能按钮组 -->
        <div class="header-right">
          <!-- 跳转前台首页按钮 -->
          <el-button size="small" @click="router.push('/')">返回前台</el-button>
          <!-- 退出登录按钮 -->
          <el-button type="danger" size="small" @click="handleLogout">退出</el-button>
        </div>
      </el-header>

      <!-- 主内容区域，嵌套路由渲染子页面 -->
      <el-main class="admin-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
// 导入路由实例：获取当前路由、页面跳转
import { useRoute, useRouter } from 'vue-router'
// ElementPlus确认弹窗组件，退出登录二次确认
import { ElMessageBox } from 'element-plus'
// 用户全局状态仓库，提供登出方法
import { useUserStore } from '@/stores/user'

// 当前路由实例，读取路径、页面标题meta
const route = useRoute()
// 路由跳转工具实例
const router = useRouter()
// 用户仓库实例
const userStore = useUserStore()

/**
 * 退出登录处理函数
 */
function handleLogout() {
  // 弹出确认提示框
  ElMessageBox.confirm('确定退出？', '提示', { type: 'warning' })
    .then(() => {
      // 确认：清除登录状态
      userStore.logout()
      // 跳转登录页
      router.push('/login')
    })
    .catch(() => {
      // 取消弹窗，不做任何操作
    })
}
</script>

<style scoped>
/* 整体布局占满整个浏览器视口高度 */
.admin-layout {
  height: 100vh;
}

/* 侧边栏容器样式，纵向超出自动滚动 */
.admin-aside {
  background: #304156;
  overflow-y: auto;
}

/* 侧边顶部logo行：水平排列居中 */
.admin-logo {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
}

/* logo图标尺寸 */
.admin-logo .logo {
  width: 28px;
  height: 28px;
}

/* 顶部导航栏：左右两端分布内容，底部阴影区分层级 */
.admin-header {
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

/* 顶部页面标题文字样式 */
.page-title {
  font-size: 18px;
  font-weight: 600;
}

/* 顶部右侧按钮组横向排列留间隙 */
.header-right {
  display: flex;
  gap: 8px;
}

/* 主内容区浅灰背景区分页面卡片 */
.admin-main {
  background: #f0f2f5;
}
</style>