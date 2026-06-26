<!-- 前台全局通用布局，所有前台页面共用此框架 -->
<template>
  <!-- 外层容器：弹性纵向布局，实现页脚固定底部 -->
  <div class="front-layout">
    <!-- 顶部导航栏，粘性置顶不滚动消失 -->
    <header class="front-header">
      <div class="header-inner">
        <!-- Logo与系统名称，点击跳转首页 -->
        <div class="logo-area" @click="router.push('/')">
          <img src="/vite.svg" alt="LOGO" class="logo" />
          <span class="site-name">大学生时间规划管理系统</span>
        </div>

        <!-- 中间导航菜单区域 -->
        <nav class="nav-menu">
          <!-- 首页固定导航链接 -->
          <router-link to="/" class="nav-item">首页</router-link>
          <!-- 仅登录用户展示三大业务下拉菜单 -->
          <template v-if="userStore.isLoggedIn">
            <!-- 日程管理悬浮下拉菜单 -->
            <el-dropdown trigger="hover">
              <span class="nav-item dropdown-link">
                日程管理 <el-icon><ArrowDown /></el-icon>
              </span>
              <!-- 下拉菜单插槽 -->
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="router.push('/schedule')">日程首页</el-dropdown-item>
                  <el-dropdown-item @click="router.push('/schedule/today')">今日任务</el-dropdown-item>
                  <el-dropdown-item @click="router.push('/schedule/reminders')">提醒中心</el-dropdown-item>
                  <el-dropdown-item @click="router.push('/schedule/edit')">新增日程</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>

            <!-- 学习计划悬浮下拉菜单 -->
            <el-dropdown trigger="hover">
              <span class="nav-item dropdown-link">
                学习计划 <el-icon><ArrowDown /></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="router.push('/plan')">计划列表</el-dropdown-item>
                  <el-dropdown-item @click="router.push('/plan/checkin')">打卡记录</el-dropdown-item>
                  <el-dropdown-item @click="router.push('/plan/stats')">进度统计</el-dropdown-item>
                  <el-dropdown-item @click="router.push('/plan/edit')">新增计划</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>

            <!-- 个人目标悬浮下拉菜单 -->
            <el-dropdown trigger="hover">
              <span class="nav-item dropdown-link">
                个人目标 <el-icon><ArrowDown /></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="router.push('/goal')">目标列表</el-dropdown-item>
                  <el-dropdown-item @click="router.push('/goal/track')">进度追踪</el-dropdown-item>
                  <el-dropdown-item @click="router.push('/goal/records')">完成记录</el-dropdown-item>
                  <el-dropdown-item @click="router.push('/goal/edit')">新增目标</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </nav>

        <!-- 右上角操作区：区分登录/未登录状态渲染 -->
        <div class="header-actions">
          <!-- 已登录：用户名、管理员后台入口、退出按钮 -->
          <template v-if="userStore.isLoggedIn">
            <span class="user-name">{{ userStore.userInfo?.name }}</span>
            <!-- 管理员账号才显示后台入口按钮 -->
            <el-button v-if="userStore.isAdmin" type="warning" size="small" @click="router.push('/admin/schedules')">
              管理后台
            </el-button>
            <el-button type="danger" size="small" @click="handleLogout">退出</el-button>
          </template>
          <!-- 未登录：展示登录、注册按钮 -->
          <template v-else>
            <el-button type="primary" size="small" @click="router.push('/login')">登录</el-button>
            <el-button size="small" @click="router.push('/register')">注册</el-button>
          </template>
        </div>
      </div>
    </header>

    <!-- 路由出口，渲染各业务子页面 -->
    <main class="front-main">
      <router-view />
    </main>

    <!-- 页面底部：友情链接+版权声明 -->
    <footer class="front-footer">
      <div class="footer-inner">
        <!-- 外部教育平台链接，新窗口打开 -->
        <div class="footer-links">
          <span class="footer-label">友情链接：</span>
          <a href="https://www.moe.gov.cn" target="_blank">教育部</a>
          <a href="https://www.chsi.com.cn" target="_blank">学信网</a>
          <a href="https://www.icourse163.org" target="_blank">中国大学MOOC</a>
          <a href="https://github.com" target="_blank">GitHub</a>
        </div>
        <!-- 系统版权文案 -->
        <p class="copyright">
          &copy; 2026 大学生时间规划管理系统 | 三人小组联合开发 | All Rights Reserved
        </p>
      </div>
    </footer>
  </div>
</template>

<script setup>
// 路由跳转工具
import { useRouter } from 'vue-router'
// ElementPlus确认弹窗，退出登录二次确认
import { ElMessageBox } from 'element-plus'
// Pinia用户全局状态仓库，存储登录、角色信息
import { useUserStore } from '@/stores/user'

// 路由实例
const router = useRouter()
// 用户状态仓库实例
const userStore = useUserStore()

/**
 * 退出登录处理函数
 * 弹出确认框，确认后清除登录态并跳转登录页
 */
function handleLogout() {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', { type: 'warning' })
    .then(() => {
      userStore.logout() // 调用仓库登出方法
      router.push('/login') // 跳转登录页面
    })
    .catch(() => {
      // 取消弹窗，不执行任何操作
    })
}
</script>

<style scoped>
/* 页面整体：最小铺满屏幕高度，纵向弹性布局 */
.front-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* 顶部导航：白色背景、悬浮置顶、层级最高防止遮挡 */
.front-header {
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  position: sticky;
  top: 0;
  z-index: 100;
}

/* 头部内容容器：限制最大宽度、居中、统一高度 */
.header-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

/* Logo行：水平居中对齐，鼠标点击手势 */
.logo-area {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}
.logo {
  width: 36px;
  height: 36px;
}
.site-name {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

/* 导航菜单横向排列，等间距 */
.nav-menu {
  display: flex;
  gap: 24px;
  align-items: center;
}
.nav-item {
  color: #606266;
  text-decoration: none;
  font-size: 14px;
  cursor: pointer;
  transition: color 0.3s;
}
/* 导航hover / 当前路由激活高亮蓝色 */
.nav-item:hover,
.nav-item.router-link-active {
  color: #409EFF;
}
.dropdown-link {
  display: flex;
  align-items: center;
  gap: 4px;
}

/* 右上角按钮区域横向排列 */
.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}
.user-name {
  font-size: 14px;
  color: #606266;
}

/* 主内容区浅灰背景区分头尾 */
.front-main {
  background: #f5f7fa;
}

/* 页脚深色背景、浅色文字 */
.front-footer {
  background: #303133;
  color: #c0c4cc;
  padding: 24px 20px;
}
.footer-inner {
  max-width: 1200px;
  margin: 0 auto;
  text-align: center;
}
.footer-links {
  margin-bottom: 12px;
}
.footer-label {
  margin-right: 8px;
}
/* 友情链接hover变色 */
.footer-links a {
  color: #c0c4cc;
  text-decoration: none;
  margin: 0 12px;
  transition: color 0.3s;
}
.footer-links a:hover {
  color: #409EFF;
}
.copyright {
  font-size: 13px;
}
</style>